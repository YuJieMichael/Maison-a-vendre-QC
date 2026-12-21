-- Private consent ledger; the public endpoint requires confirmation before dispatch.
create table private.maison_newsletter_subscriptions (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (email=lower(btrim(email)) and length(email) between 3 and 254),
  language text not null check (language in ('fr','en','zh')),
  requested_at timestamptz not null default now(),
  confirmed_at timestamptz,
  withdrawn_at timestamptz,
  delivery_state text not null default 'sending' check (delivery_state in ('sending','accepted','failed')),
  confirmation_hash text not null unique check (confirmation_hash ~ '^[a-f0-9]{64}$'),
  unsubscribe_token text not null unique check (unsubscribe_token ~ '^[a-f0-9]{64}$'),
  consent_version text not null check (consent_version='property-alerts-2026-12')
);
create table private.maison_newsletter_consent_events (
  id bigint generated always as identity primary key,
  subscription_id uuid not null references private.maison_newsletter_subscriptions(id),
  event text not null check (event in ('requested','confirmed','withdrawn')),
  consent_version text not null,
  occurred_at timestamptz not null default now()
);
create index maison_newsletter_consent_subscription_idx on private.maison_newsletter_consent_events(subscription_id);
create table private.maison_newsletter_rate_limits (
  day date not null,
  client_hash text not null check (client_hash ~ '^[a-f0-9]{64}$'),
  count integer not null check (count between 1 and 10),
  primary key(day,client_hash)
);
alter table private.maison_newsletter_subscriptions enable row level security;
alter table private.maison_newsletter_consent_events enable row level security;
alter table private.maison_newsletter_rate_limits enable row level security;
revoke all on private.maison_newsletter_subscriptions, private.maison_newsletter_consent_events, private.maison_newsletter_rate_limits from public, anon, authenticated, service_role;

create function public.request_maison_newsletter(p_email text,p_language text,p_client_hash text,p_confirmation_hash text,p_unsubscribe_token text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare
  today date := (now() at time zone 'America/Toronto')::date;
  existing private.maison_newsletter_subscriptions;
  receipt uuid;
  cancellation_token text;
begin
  if p_email is null or p_email<>lower(btrim(p_email)) or length(p_email)>254 or p_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or p_language is null or p_language not in ('fr','en','zh')
    or p_client_hash is null or p_client_hash !~ '^[a-f0-9]{64}$'
    or p_confirmation_hash is null or p_confirmation_hash !~ '^[a-f0-9]{64}$'
    or p_unsubscribe_token is null or p_unsubscribe_token !~ '^[a-f0-9]{64}$' then
    return jsonb_build_object('status','invalid');
  end if;
  -- A site-wide lock bounds total delivery attempts and avoids duplicate races.
  perform pg_catalog.pg_advisory_xact_lock(723197);
  delete from private.maison_newsletter_rate_limits where day<today-1;
  if coalesce((select sum(count) from private.maison_newsletter_rate_limits where day=today),0)>=500
    or coalesce((select count from private.maison_newsletter_rate_limits where day=today and client_hash=p_client_hash),0)>=10 then
    return jsonb_build_object('status','rate_limited');
  end if;
  insert into private.maison_newsletter_rate_limits(day,client_hash,count) values(today,p_client_hash,1)
    on conflict(day,client_hash) do update set count=maison_newsletter_rate_limits.count+1;
  select * into existing from private.maison_newsletter_subscriptions where email=p_email for update;
  if found and existing.withdrawn_at is null then
    -- Confirmed addresses and recently accepted deliveries receive a generic receipt.
    if existing.confirmed_at is not null or
      (existing.delivery_state='accepted' and existing.requested_at>now()-interval '15 minutes') then
      return jsonb_build_object('status','pending');
    end if;
    if existing.delivery_state='sending' and existing.requested_at>now()-interval '15 minutes' then
      return jsonb_build_object('status','busy');
    end if;
  end if;
  insert into private.maison_newsletter_subscriptions(email,language,confirmation_hash,unsubscribe_token,consent_version)
    values(p_email,p_language,p_confirmation_hash,p_unsubscribe_token,'property-alerts-2026-12')
    on conflict(email) do update set language=excluded.language,requested_at=now(),confirmed_at=null,withdrawn_at=null,
      confirmation_hash=excluded.confirmation_hash,delivery_state='sending',consent_version=excluded.consent_version
    returning id,unsubscribe_token into receipt,cancellation_token;
  insert into private.maison_newsletter_consent_events(subscription_id,event,consent_version) values(receipt,'requested','property-alerts-2026-12');
  return jsonb_build_object('status','send','unsubscribe_token',cancellation_token);
end $$;

create function public.mark_maison_newsletter_delivery(p_confirmation_hash text,p_success boolean)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  if p_confirmation_hash is null or p_success is null then return false; end if;
  update private.maison_newsletter_subscriptions
    set delivery_state=case when p_success then 'accepted' else 'failed' end
    where confirmation_hash=p_confirmation_hash and delivery_state='sending';
  return found;
end $$;

create function public.update_maison_newsletter(p_action text,p_token text)
returns boolean language plpgsql security definer set search_path='' as $$
declare
  subscriber private.maison_newsletter_subscriptions;
begin
  if p_action is null or p_action not in ('confirm','unsubscribe') or p_token is null or p_token !~ '^[a-f0-9]{64}$' then return false; end if;
  if p_action='confirm' then
    select * into subscriber from private.maison_newsletter_subscriptions where confirmation_hash=p_token for update;
    if not found or subscriber.withdrawn_at is not null then return false; end if;
    if subscriber.confirmed_at is not null then return true; end if;
    if subscriber.requested_at<=now()-interval '24 hours' then return false; end if;
    update private.maison_newsletter_subscriptions set confirmed_at=now() where id=subscriber.id;
    insert into private.maison_newsletter_consent_events(subscription_id,event,consent_version)
      values(subscriber.id,'confirmed',subscriber.consent_version);
    insert into private.traffic_metric_rollups(day,event,source,listing_reference,count)
      values((now() at time zone 'America/Toronto')::date,'newsletter_subscription_success','unknown','',1)
      on conflict(day,event,source,listing_reference) do update set count=traffic_metric_rollups.count+1;
    return true;
  end if;
  select * into subscriber from private.maison_newsletter_subscriptions where unsubscribe_token=p_token for update;
  if not found then return false; end if;
  if subscriber.withdrawn_at is not null then return true; end if;
  update private.maison_newsletter_subscriptions set withdrawn_at=now() where id=subscriber.id;
  insert into private.maison_newsletter_consent_events(subscription_id,event,consent_version)
    values(subscriber.id,'withdrawn',subscriber.consent_version);
  return true;
end $$;

revoke all on function public.request_maison_newsletter(text,text,text,text,text), public.update_maison_newsletter(text,text), public.mark_maison_newsletter_delivery(text,boolean) from public, anon, authenticated;
grant execute on function public.request_maison_newsletter(text,text,text,text,text), public.update_maison_newsletter(text,text), public.mark_maison_newsletter_delivery(text,boolean) to service_role;
alter table private.traffic_metric_rollups drop constraint traffic_metric_rollups_event_check;
alter table private.traffic_metric_rollups add constraint traffic_metric_rollups_event_check
  check (event in ('site_visit','property_view','enquiry_success','site_search','search_no_results','listing_impression','favorite_saved','comparison_open','viewing_start','seller_start','calculator_use','newsletter_signup_start','specialist_motel_referral','specialist_daycare_referral','seller_submission_success','commercial_enquiry_success','newsletter_subscription_success'));

CREATE OR REPLACE FUNCTION public.get_traffic_summary(p_days integer DEFAULT 30)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  last_day date := (now() at time zone 'America/Toronto')::date;
  first_day date;
  result jsonb;
begin
  if auth.uid() is null or not coalesce(private.is_staff(),false) then
    raise exception 'verified_staff_required' using errcode='42501';
  end if;
  if p_days is null or p_days not between 1 and 90 then raise exception 'invalid_days'; end if;
  first_day=last_day-(p_days-1);
  with selected as (
    select * from private.traffic_metric_rollups where day between first_day and last_day
  ), source_totals as (
    select source,
      coalesce(sum(count) filter(where event='site_visit'),0) as site_visit,
      coalesce(sum(count) filter(where event='property_view'),0) as property_view,
      coalesce(sum(count) filter(where event='enquiry_success'),0) as enquiry_success,
      coalesce(sum(count) filter(where event not in ('site_visit','property_view','enquiry_success')),0) as engagement_count
    from selected group by source
  ), daily_totals as (
    select d.day::date as day,
      coalesce(sum(r.count) filter(where r.event='site_visit'),0) as site_visit,
      coalesce(sum(r.count) filter(where r.event='property_view'),0) as property_view,
      coalesce(sum(r.count) filter(where r.event='enquiry_success'),0) as enquiry_success,
      coalesce(sum(r.count) filter(where r.event not in ('site_visit','property_view','enquiry_success')),0) as engagement_count
    from pg_catalog.generate_series(first_day::timestamp,last_day::timestamp,interval '1 day') as d(day)
    left join selected r on r.day=d.day::date group by d.day
  ), property_totals as (
    select listing_reference as reference,
      coalesce(sum(count) filter(where event='property_view'),0) as property_view,
      coalesce(sum(count) filter(where event='enquiry_success'),0) as enquiry_success
    from selected where listing_reference<>'' and event in ('property_view','enquiry_success') group by listing_reference
  )
  select jsonb_build_object(
    'started_at',(select started_at from private.traffic_metric_settings where singleton),
    'days',p_days,
    'engagement_started_at',(select engagement_started_at from private.traffic_metric_settings where singleton),
    'engagement',(select jsonb_object_agg(e.event,coalesce((select sum(count) from selected where event=e.event),0)) from unnest(array['site_search','search_no_results','listing_impression','favorite_saved','comparison_open','viewing_start','seller_start','calculator_use','newsletter_signup_start','specialist_motel_referral','specialist_daycare_referral','seller_submission_success','commercial_enquiry_success','newsletter_subscription_success']) e(event)),
    'totals',jsonb_build_object(
      'site_visit',coalesce((select sum(count) from selected where event='site_visit'),0),
      'property_view',coalesce((select sum(count) from selected where event='property_view'),0),
      'enquiry_success',coalesce((select sum(count) from selected where event='enquiry_success'),0),
      'engagement_count',coalesce((select sum(count) from selected where event not in ('site_visit','property_view','enquiry_success')),0)),
    'sources',coalesce((select jsonb_agg(to_jsonb(s) order by s.site_visit desc,s.source) from source_totals s),'[]'::jsonb),
    'daily',coalesce((select jsonb_agg(to_jsonb(d) order by d.day) from daily_totals d),'[]'::jsonb),
    'properties',coalesce((select jsonb_agg(to_jsonb(p) order by p.property_view desc,p.enquiry_success desc,p.reference) from property_totals p),'[]'::jsonb)
  ) into result;
  return result;
end $function$
;

-- Extend aggregate first-party measurement without adding personal identifiers or search text.
alter table private.traffic_metric_rollups drop constraint if exists traffic_metric_rollups_event_check;
alter table private.traffic_metric_rollups add constraint traffic_metric_rollups_event_check
  check (event in ('site_visit','property_view','enquiry_success','site_search','search_no_results','listing_impression','favorite_saved','comparison_open','viewing_start','seller_start','calculator_use','newsletter_signup_start','specialist_motel_referral','specialist_daycare_referral','seller_submission_success','commercial_enquiry_success'));
alter table private.traffic_metric_settings add column if not exists engagement_started_at timestamptz not null default now();

CREATE OR REPLACE FUNCTION public.record_site_metric(p_event text, p_source text, p_reference text, p_client_hash text)
 RETURNS boolean
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  metric_day date := (now() at time zone 'America/Toronto')::date;
  reference_value text := '';
  existing_rate private.traffic_metric_rate_limits;
  daily_count bigint;
begin
  if p_event is null or p_event not in ('site_visit','property_view','site_search','search_no_results','listing_impression','favorite_saved','comparison_open','viewing_start','seller_start','calculator_use','newsletter_signup_start','specialist_motel_referral','specialist_daycare_referral')
    or p_source is null or p_source not in ('direct','google','bing','facebook','instagram','linkedin','wechat','xiaohongshu','other','unknown')
    or p_client_hash is null or length(p_client_hash)<>64 or p_client_hash !~ '^[a-f0-9]{64}$'
    or p_reference is null or length(p_reference)>36
  then return false; end if;
  if p_event not in ('property_view','listing_impression','favorite_saved') then
    if p_reference<>'' then return false; end if;
  else
    if p_reference !~ '^([0-9]+|[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$' then return false; end if;
    select p.listing_number::text into reference_value from public.published_listings p
      where p.listing_number::text=p_reference or p.id::text=lower(p_reference);
    if not found then return false; end if;
  end if;

  -- Serialize the bounded counters so simultaneous requests cannot overrun the
  -- per-client limit or the site-wide soft cap. A rejected hit returns false.
  perform pg_catalog.pg_advisory_xact_lock(723096);
  delete from private.traffic_metric_rate_limits where day < metric_day-1;
  select coalesce(sum(r.count),0) into daily_count from private.traffic_metric_rollups r
    where r.day=metric_day and r.event in ('site_visit','property_view','site_search','search_no_results','listing_impression','favorite_saved','comparison_open','viewing_start','seller_start','calculator_use','newsletter_signup_start','specialist_motel_referral','specialist_daycare_referral');
  if daily_count>=50000 then return false; end if;
  select * into existing_rate from private.traffic_metric_rate_limits
    where day=metric_day and client_hash=p_client_hash for update;
  if found and existing_rate.window_start>now()-interval '15 minutes' and existing_rate.count>=120 then return false; end if;
  insert into private.traffic_metric_rate_limits(day,client_hash,window_start,count)
    values(metric_day,p_client_hash,now(),1)
  on conflict(day,client_hash) do update set
    count=case when traffic_metric_rate_limits.window_start<=now()-interval '15 minutes' then 1 else traffic_metric_rate_limits.count+1 end,
    window_start=case when traffic_metric_rate_limits.window_start<=now()-interval '15 minutes' then now() else traffic_metric_rate_limits.window_start end;
  insert into private.traffic_metric_rollups(day,event,source,listing_reference,count)
    values(metric_day,p_event,p_source,reference_value,1)
  on conflict(day,event,source,listing_reference) do update set count=traffic_metric_rollups.count+1;
  return true;
end $function$
;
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
    'engagement',(select jsonb_object_agg(e.event,coalesce((select sum(count) from selected where event=e.event),0)) from unnest(array['site_search','search_no_results','listing_impression','favorite_saved','comparison_open','viewing_start','seller_start','calculator_use','newsletter_signup_start','specialist_motel_referral','specialist_daycare_referral','seller_submission_success','commercial_enquiry_success']) e(event)),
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
CREATE OR REPLACE FUNCTION public.collect_enquiry_with_metrics(p_id uuid, p_payload jsonb, p_client_hash text, p_source text DEFAULT 'unknown'::text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  enquiry public.enquiries;
  new_receipt uuid;
  reference_value text := '';
  requested_reference text;
  source_value text;
  metrics_started_at timestamptz;
begin
  -- The existing validator, duplicate lock, payload equality and enquiry rate
  -- limits remain authoritative. A failure rolls back the entire transaction.
  perform public.collect_enquiry(p_id,p_payload,p_client_hash);
  select * into enquiry from public.enquiries where id=p_id;
  select started_at into metrics_started_at from private.traffic_metric_settings where singleton;
  if enquiry.created_at<metrics_started_at or enquiry.deleted_at is not null then return; end if;
  insert into private.traffic_enquiry_receipts(enquiry_id) values(p_id)
    on conflict(enquiry_id) do nothing returning enquiry_id into new_receipt;
  if new_receipt is null then return; end if;
  source_value=case when p_source in ('direct','google','bing','facebook','instagram','linkedin','wechat','xiaohongshu','other','unknown') then p_source else 'unknown' end;
  requested_reference=enquiry.payload->>'listingReference';
  if requested_reference is not null and length(requested_reference)<=36 then
    select p.listing_number::text into reference_value from public.published_listings p
      where p.listing_number::text=requested_reference or p.id::text=lower(requested_reference);
  end if;
  -- Non-property enquiries and listings that are no longer public still count
  -- as successful enquiries, without inventing an active property reference.
  insert into private.traffic_metric_rollups(day,event,source,listing_reference,count)
    values((enquiry.created_at at time zone 'America/Toronto')::date,'enquiry_success',source_value,coalesce(reference_value,''),1)
  on conflict(day,event,source,listing_reference) do update set count=traffic_metric_rollups.count+1;
  -- Commercial enquiry classifications are based on the validated intake or an
  -- existing authoritative public listing, never on contact details.
  if enquiry.created_at >= (select engagement_started_at from private.traffic_metric_settings where singleton) and (
     enquiry.payload->>'propertyType' in ('commercial','business','hotel-motel','daycare') or
     exists(select 1 from public.published_listings p where p.listing_number::text=reference_value
       and p.property->>'type' in ('commercial','business','hotel-motel','daycare'))) then
    insert into private.traffic_metric_rollups(day,event,source,listing_reference,count)
      values((enquiry.created_at at time zone 'America/Toronto')::date,'commercial_enquiry_success',source_value,'',1)
    on conflict(day,event,source,listing_reference) do update set count=traffic_metric_rollups.count+1;
  end if;
end $function$
;

-- Count completed seller submissions from the authoritative transition; retries
-- that no longer find an uploading record cannot increment this counter twice.
create or replace function private.record_listing_submission_success()
returns trigger language plpgsql security definer set search_path='' as $$
begin
  insert into private.traffic_metric_rollups(day,event,source,listing_reference,count)
    values((now() at time zone 'America/Toronto')::date,'seller_submission_success','unknown','',1)
  on conflict(day,event,source,listing_reference) do update set count=traffic_metric_rollups.count+1;
  return new;
end;
$$;
revoke all on function private.record_listing_submission_success() from public,anon,authenticated,service_role;
drop trigger if exists record_listing_submission_success on public.listing_submissions;
create trigger record_listing_submission_success after update of status on public.listing_submissions
for each row when (old.status='uploading' and new.status='pending')
execute function private.record_listing_submission_success();

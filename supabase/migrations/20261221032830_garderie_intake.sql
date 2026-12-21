-- Separate storage and RPCs for Garderie. No Maison tables, queues or grants are modified.
create schema garderie_private;
revoke all on schema garderie_private from public, anon, authenticated;

create table garderie_private.intake (
  reference bigint generated always as identity primary key,
  request_id uuid not null unique,
  kind text not null check (kind in ('enquiry','viewing','documents','criteria','seller-enquiry','listing')),
  payload jsonb not null,
  fingerprint text not null,
  received_at timestamptz not null default now()
);
create table garderie_private.rate_limits (
  bucket date not null,
  subject text not null,
  count integer not null,
  primary key(bucket,subject)
);
create table garderie_private.newsletter (
  email text primary key,
  language text not null check (language in ('fr','en','zh')),
  state text not null check (state in ('pending','confirmed','unsubscribed')),
  consent_at timestamptz not null,
  consent_source text not null,
  confirmation uuid not null unique,
  expires_at timestamptz not null,
  unsubscribe uuid not null unique,
  confirmed_at timestamptz,
  unsubscribed_at timestamptz
);
alter table garderie_private.intake enable row level security;
alter table garderie_private.rate_limits enable row level security;
alter table garderie_private.newsletter enable row level security;
revoke all on all tables in schema garderie_private from public, anon, authenticated;

create function garderie_private.apply_limit(p_subject text,p_limit integer)
returns void language plpgsql set search_path = pg_catalog, garderie_private as $$
declare seen integer;
begin
  delete from rate_limits where bucket < current_date - 2;
  insert into rate_limits(bucket,subject,count) values(current_date,p_subject,1)
    on conflict(bucket,subject) do update set count=rate_limits.count+1
    returning count into seen;
  if seen>p_limit then raise exception 'garderie_rate_limit'; end if;
end;
$$;
revoke all on function garderie_private.apply_limit(text,integer) from public, anon, authenticated;

create function public.garderie_capture_intake(p_id uuid,p_kind text,p_payload jsonb,p_fingerprint text,p_client text)
returns bigint language plpgsql security definer set search_path = pg_catalog, garderie_private as $$
declare saved intake%rowtype;
begin
  perform pg_advisory_xact_lock(hashtextextended(p_id::text,0));
  select * into saved from intake where request_id=p_id;
  if found then
    if saved.fingerprint<>p_fingerprint or saved.kind<>p_kind then raise exception 'garderie_conflict'; end if;
    return saved.reference;
  end if;
  perform garderie_private.apply_limit('intake:'||p_client,30);
  perform garderie_private.apply_limit('contact:'||(p_payload->>'contactBudgetKey'),12);
  insert into intake(request_id,kind,payload,fingerprint)
    values(p_id,p_kind,p_payload-'contactBudgetKey',p_fingerprint) returning * into saved;
  return saved.reference;
end;
$$;

create function public.garderie_begin_newsletter(p_email text,p_language text,p_client text,p_contact text)
returns jsonb language plpgsql security definer set search_path = pg_catalog, garderie_private as $$
declare subscriber newsletter%rowtype;
begin
  perform garderie_private.apply_limit('newsletter:'||p_client,15);
  perform garderie_private.apply_limit('newsletter-contact:'||p_contact,5);
  perform pg_advisory_xact_lock(hashtextextended(p_email,1));
  select * into subscriber from newsletter where email=p_email;
  if found and (subscriber.state='confirmed' or (subscriber.state='pending' and subscriber.expires_at>now())) then
    return jsonb_build_object('state',subscriber.state,'language',subscriber.language,'confirmation',subscriber.confirmation,'unsubscribe',subscriber.unsubscribe);
  end if;
  insert into newsletter(email,language,state,consent_at,consent_source,confirmation,expires_at,unsubscribe)
  values(p_email,p_language,'pending',now(),'garderie-buyer-banner-v1',gen_random_uuid(),now()+interval '24 hours',gen_random_uuid())
  on conflict(email) do update set language=excluded.language,state=excluded.state,consent_at=excluded.consent_at,
    consent_source=excluded.consent_source,confirmation=excluded.confirmation,expires_at=excluded.expires_at,
    unsubscribe=excluded.unsubscribe,confirmed_at=null,unsubscribed_at=null
  returning * into subscriber;
  return jsonb_build_object('state',subscriber.state,'language',subscriber.language,'confirmation',subscriber.confirmation,'unsubscribe',subscriber.unsubscribe);
end;
$$;

create function public.garderie_newsletter_link(p_token uuid,p_action text)
returns boolean language plpgsql security definer set search_path = pg_catalog, garderie_private as $$
begin
  if p_action='confirm' then
    update newsletter set state='confirmed',confirmed_at=now()
    where confirmation=p_token and state='pending' and expires_at>now();
  elsif p_action='unsubscribe' then
    update newsletter set state='unsubscribed',unsubscribed_at=now()
    where unsubscribe=p_token and state in ('pending','confirmed');
  else
    return false;
  end if;
  return found;
end;
$$;

create function public.garderie_intake_ready()
returns boolean language sql security definer set search_path = pg_catalog, garderie_private as $$
  select to_regclass('garderie_private.intake') is not null and to_regclass('garderie_private.newsletter') is not null
$$;

revoke all on function public.garderie_capture_intake(uuid,text,jsonb,text,text),
  public.garderie_begin_newsletter(text,text,text,text), public.garderie_newsletter_link(uuid,text),
  public.garderie_intake_ready() from public, anon, authenticated;
grant execute on function public.garderie_capture_intake(uuid,text,jsonb,text,text),
  public.garderie_begin_newsletter(text,text,text,text), public.garderie_newsletter_link(uuid,text),
  public.garderie_intake_ready() to service_role;

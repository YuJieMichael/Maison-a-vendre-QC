begin;

-- Snapshot only the accounts that exist when this migration first runs.
-- Re-running this migration never grants eligibility to newly registered users.
do $$
begin
  if to_regclass('private.permanent_listing_entitlements') is null then
    create table private.permanent_listing_entitlements (
      user_id uuid primary key references auth.users(id) on delete cascade,
      granted_at timestamptz not null default now()
    );
    insert into private.permanent_listing_entitlements(user_id)
      select id from auth.users;
  end if;
end $$;
alter table private.permanent_listing_entitlements enable row level security;
revoke all on private.permanent_listing_entitlements from public,anon,authenticated;
alter table public.listing_submissions add column if not exists submitted_by uuid references auth.users(id) on delete set null;

-- The identity must be confirmed. Future active staff also receive eligibility.
-- This helper is server-only because it accepts arbitrary account IDs.
create or replace function private.has_permanent_listing_entitlement(p_user_id uuid)
returns boolean language sql stable security definer set search_path='' as $$
  select exists (
    select 1 from auth.users u
    where u.id=p_user_id and u.email_confirmed_at is not null
      and (
        exists (select 1 from private.permanent_listing_entitlements e where e.user_id=u.id)
        or exists (select 1 from public.staff_members s where s.user_id=u.id and s.active and s.role in ('owner','operator'))
      )
  );
$$;
revoke all on function private.has_permanent_listing_entitlement(uuid) from public,anon,authenticated;
grant execute on function private.has_permanent_listing_entitlement(uuid) to service_role;

-- A logged-in visitor can see the status of their own entitlement only.
create or replace function private.current_listing_permanence()
returns boolean language sql stable security definer set search_path='' as $$
  select private.has_permanent_listing_entitlement(auth.uid());
$$;
create or replace function public.current_listing_permanence()
returns boolean language sql stable security invoker set search_path='' as $$
  select private.current_listing_permanence();
$$;
revoke all on function private.current_listing_permanence(),public.current_listing_permanence() from public,anon,authenticated;
grant execute on function private.current_listing_permanence(),public.current_listing_permanence() to authenticated;

-- Anonymous retries may never take over an authenticated reservation.
create or replace function public.reserve_listing(p_id uuid,p_fingerprint text,p_property jsonb,p_contact jsonb,p_paths text[],p_client_hash text)
returns text language plpgsql security definer set search_path='' as $$
declare existing public.listing_submissions; n integer;
begin
  perform pg_catalog.pg_advisory_xact_lock(723093);
  select * into existing from public.listing_submissions where id=p_id;
  if found then
    if existing.submitted_by is not null or existing.fingerprint<>p_fingerprint then raise exception 'conflict'; end if;
    return existing.status;
  end if;
  if p_fingerprint !~ '^[a-f0-9]{64}$' or p_client_hash !~ '^[a-f0-9]{64}$' or cardinality(p_paths) not between 1 and 4 then raise exception 'invalid'; end if;
  if exists(select 1 from unnest(p_paths) path where path !~ ('^'||p_id::text||'/[0-3]\.(jpg|png|webp)$')) then raise exception 'invalid_path'; end if;
  delete from public.enquiry_rate_limits where window_start < now()-interval '2 days';
  insert into public.enquiry_rate_limits values('listing:'||p_client_hash,now(),1)
  on conflict(bucket) do update set count=case when enquiry_rate_limits.window_start<now()-interval '1 day' then 1 else enquiry_rate_limits.count+1 end,
    window_start=case when enquiry_rate_limits.window_start<now()-interval '1 day' then now() else enquiry_rate_limits.window_start end returning count into n;
  if n>5 then raise exception 'rate_limit'; end if;
  insert into public.enquiry_rate_limits values('listing:global',now(),1)
  on conflict(bucket) do update set count=case when enquiry_rate_limits.window_start<now()-interval '1 day' then 1 else enquiry_rate_limits.count+1 end,
    window_start=case when enquiry_rate_limits.window_start<now()-interval '1 day' then now() else enquiry_rate_limits.window_start end returning count into n;
  if n>100 then raise exception 'rate_limit'; end if;
  insert into public.listing_submissions(id,fingerprint,property,contact,photo_paths,free_listing)
    values(p_id,p_fingerprint,p_property,p_contact,p_paths,true);
  return 'uploading';
end $$;

-- The Edge Function verifies a bearer token with Auth before passing this ID.
-- The legacy anonymous RPC remains unchanged, including its 30-day offer.
create or replace function public.reserve_authenticated_listing(
  p_id uuid,p_fingerprint text,p_property jsonb,p_contact jsonb,p_paths text[],p_client_hash text,p_user_id uuid
) returns text language plpgsql security definer set search_path='' as $$
declare existing public.listing_submissions; result text;
begin
  if not exists(select 1 from auth.users u where u.id=p_user_id and u.email_confirmed_at is not null) then
    raise exception 'verified_identity_required' using errcode='42501';
  end if;
  perform pg_catalog.pg_advisory_xact_lock(723093);
  select * into existing from public.listing_submissions where id=p_id;
  if found then
    if existing.submitted_by is distinct from p_user_id or existing.fingerprint<>p_fingerprint then raise exception 'conflict'; end if;
    return existing.status;
  end if;
  if coalesce(p_property @> '{"confidential":true}'::jsonb,false) then
    result:=public.reserve_confidential_listing(p_id,p_fingerprint,p_property,p_contact,p_paths,p_client_hash);
  else
    result:=public.reserve_listing(p_id,p_fingerprint,p_property,p_contact,p_paths,p_client_hash);
  end if;
  update public.listing_submissions
    set submitted_by=p_user_id,
        permanent_publication=private.has_permanent_listing_entitlement(p_user_id)
    where id=p_id;
  return result;
end $$;
revoke all on function public.reserve_authenticated_listing(uuid,text,jsonb,jsonb,text[],text,uuid) from public,anon,authenticated;
grant execute on function public.reserve_authenticated_listing(uuid,text,jsonb,jsonb,text[],text,uuid) to service_role;

-- Reuse the protected, audit-approved 100046 virtual tour from the recovery snapshot.
create or replace function private.reviewed_listing_public_details(p_id uuid,p_property jsonb)
returns jsonb language sql stable set search_path='' as $$
  select private.listing_public_details(p_property) || coalesce((
    select jsonb_build_object('virtualTourUrl',b.submission#>>'{property,virtualTourUrl}')
      from private.permanent_publication_recovery b
      where b.listing_id=p_id and b.submission->>'listing_number'='100046'
        and b.submission#>>'{property,virtualTourUrl}'=p_property->>'virtualTourUrl'
        and (b.submission#>>'{property,virtualTourUrl}') ~ '^https://www\.youtube\.com/(watch\?v=|embed/|shorts/)[A-Za-z0-9_-]{11}([&?][A-Za-z0-9_=%&-]+)?$'
  ),'{}'::jsonb);
$$;
revoke all on function private.reviewed_listing_public_details(uuid,jsonb) from public,anon,authenticated,service_role;

update public.published_listings p
set property=p.property || jsonb_build_object('virtualTourUrl',b.submission#>>'{property,virtualTourUrl}')
from private.permanent_publication_recovery b
join public.listing_submissions s on s.id=b.listing_id
where p.id=b.listing_id and s.listing_number=100046 and s.permanent_publication
  and (b.submission#>>'{property,virtualTourUrl}')=s.property->>'virtualTourUrl'
  and (b.submission#>>'{property,virtualTourUrl}') ~ '^https://www\.youtube\.com/(watch\?v=|embed/|shorts/)[A-Za-z0-9_-]{11}([&?][A-Za-z0-9_=%&-]+)?$';

-- Preserve the owner-approved audited original gallery for restored listing 100046.
-- Every other listing still undergoes the existing approved gallery validation.
create or replace function private.review_listing(p_id uuid,p_revision integer,p_decision text,p_note text default '')
returns void language plpgsql security definer set search_path='' as $$
declare s public.listing_submissions; note text:=btrim(coalesce(p_note,'')); event text; next_expiry timestamptz;
begin
  if auth.uid() is null or not private.is_staff() then raise exception 'staff_mfa_required' using errcode='42501'; end if;
  select * into s from public.listing_submissions where id=p_id for update;
  if not found or p_revision is null or s.revision<>p_revision or s.status='uploading' then raise exception 'conflict' using errcode='40001'; end if;
  if p_decision is null or p_decision not in ('published','rejected') or length(note)>2000 then raise exception 'invalid' using errcode='22023'; end if;
  if s.status=p_decision then raise exception 'conflict' using errcode='40001'; end if;
  if p_decision='rejected' and note='' then raise exception 'reason_required' using errcode='22023'; end if;
  next_expiry:=s.expires_at;
  if p_decision='published' then
    if s.status='expired' then raise exception 'renew_required' using errcode='22023'; end if;
    if exists(select 1 from unnest(s.photo_paths) path where (
      (s.property#>>'{source,provider}'='centris' and path ~ '^/centris/[0-9]{7,8}/[0-9]{3}\.webp$')
      or (s.listing_number=100046 and s.permanent_publication and path ~ '^/centris/15262438/(00[1-9]|0[1-5][0-9]|06[01])\.webp$')
      or exists(select 1 from storage.objects where bucket_id='listing-photos' and name=path)
    ) is not true) then raise exception 'photos_missing'; end if;
    if s.free_listing then
      if s.expires_at is null then next_expiry:=now()+make_interval(days=>private.free_listing_days());
      elsif s.expires_at<=now() then raise exception 'renew_required' using errcode='22023'; end if;
    end if;
    insert into public.published_listings(id,property,photo_paths) values(p_id,private.reviewed_listing_public_details(s.id,s.property),s.photo_paths);
    event:=case when s.status='rejected' then 'listing_restored' else 'listing_published' end;
  else
    delete from public.published_listings where id=p_id;
    event:=case when s.status='published' then 'listing_withdrawn' else 'listing_rejected' end;
  end if;
  update public.listing_submissions set status=p_decision,revision=revision+1,review_note=note,expires_at=next_expiry where id=p_id;
  insert into public.audit_events(actor_id,action,metadata) values(auth.uid(),event,jsonb_build_object(
    'listing_id',p_id,'listing_number',s.listing_number,'title',s.property->>'title',
    'from_status',s.status,'to_status',p_decision,'note',note,'revision',s.revision+1,'expires_at',next_expiry));
end $$;

commit;

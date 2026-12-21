-- Defense in depth for expiry, renewals and notification completion.
alter function private.free_listing_days() set search_path to '';

CREATE OR REPLACE FUNCTION private.expire_free_listings()
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare s public.listing_submissions; n integer:=0;
begin
  for s in select * from public.listing_submissions where free_listing and not permanent_publication and status='published' and expires_at<=now()
    order by expires_at for update skip locked loop
    delete from public.published_listings where id=s.id;
    update public.listing_submissions set status='expired',revision=revision+1 where id=s.id;
    insert into public.audit_events(actor_id,action,metadata) values(null,'listing_expired',jsonb_build_object(
      'listing_id',s.id,'listing_number',s.listing_number,'title',s.property->>'title','actor_label','Automatic expiry',
      'from_status','published','to_status','expired','revision',s.revision+1,'expires_at',s.expires_at));
    n:=n+1;
  end loop;
  return n;
end $function$
;
CREATE OR REPLACE FUNCTION private.renew_free_listing(p_id uuid, p_revision integer, p_days integer, p_note text DEFAULT ''::text)
 RETURNS timestamp with time zone
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare s public.listing_submissions; note text:=btrim(coalesce(p_note,'')); next_expiry timestamptz;
begin
  if auth.uid() is null or not private.is_staff() then raise exception 'staff_mfa_required' using errcode='42501'; end if;
  if p_days is null or p_days not between 1 and 365 or length(note)>2000 then raise exception 'invalid' using errcode='22023'; end if;
  select * into s from public.listing_submissions where id=p_id for update;
  if not found or p_revision is null or s.revision<>p_revision then raise exception 'conflict' using errcode='40001'; end if;
  if s.permanent_publication or not s.free_listing or s.status not in ('published','expired') then raise exception 'not_renewable' using errcode='22023'; end if;
  next_expiry:=greatest(coalesce(s.expires_at,now()),now())+make_interval(days=>p_days);
  if s.status='expired' then
    if exists(select 1 from unnest(s.photo_paths) path where not exists(select 1 from storage.objects where bucket_id='listing-photos' and name=path)) then raise exception 'photos_missing'; end if;
    insert into public.published_listings(id,property,photo_paths) values(p_id,private.listing_public_details(s.property),s.photo_paths);
  end if;
  update public.listing_submissions set status='published',revision=revision+1,expires_at=next_expiry,
    reminder_sent_at=null,expiry_notice_sent_at=null,review_note=case when note='' then review_note else note end where id=p_id;
  insert into public.audit_events(actor_id,action,metadata) values(auth.uid(),'listing_renewed',jsonb_build_object(
    'listing_id',p_id,'listing_number',s.listing_number,'title',s.property->>'title',
    'from_status',s.status,'to_status','published','note',note,'revision',s.revision+1,'days',p_days,'expires_at',next_expiry));
  return next_expiry;
end $function$
;
CREATE OR REPLACE FUNCTION public.claim_listing_notices()
 RETURNS jsonb
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO ''
AS $function$
  select coalesce(jsonb_agg(row_data order by row_data->>'expiresAt'),'[]'::jsonb) from (
    select jsonb_build_object('id',id,'kind','reminder','reference',listing_number,'title',property->>'title',
      'expiresAt',expires_at,'email',contact->>'email','name',contact->>'name') row_data
    from public.listing_submissions
    where free_listing and not permanent_publication and status='published' and reminder_sent_at is null
      and expires_at>now() and expires_at<=now()+interval '7 days' and contact->>'email' is not null
    union all
    select jsonb_build_object('id',id,'kind','expired','reference',listing_number,'title',property->>'title',
      'expiresAt',expires_at,'email',contact->>'email','name',contact->>'name')
    from public.listing_submissions
    where free_listing and not permanent_publication and status='expired' and expiry_notice_sent_at is null
      and expires_at>now()-interval '7 days' and contact->>'email' is not null
    limit 20
  ) q;
$function$
;
CREATE OR REPLACE FUNCTION public.complete_listing_notice(p_id uuid, p_kind text, p_expires_at timestamp with time zone)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
begin
  if p_kind='reminder' then
    update public.listing_submissions set reminder_sent_at=now() where id=p_id and free_listing and not permanent_publication and status='published' and reminder_sent_at is null and expires_at=p_expires_at;
  elsif p_kind='expired' then
    update public.listing_submissions set expiry_notice_sent_at=now() where id=p_id and free_listing and not permanent_publication and status='expired' and expiry_notice_sent_at is null and expires_at=p_expires_at;
  else raise exception 'invalid' using errcode='22023'; end if;
end $function$
;

-- Cover existing foreign keys used by account deletion, ownership and review lookups.
create index if not exists wanted_requests_reviewed_by_idx on private.wanted_requests(reviewed_by);
create index if not exists audit_events_actor_idx on public.audit_events(actor_id);
create index if not exists enquiries_batch_id_idx on public.enquiries(batch_id);
create index if not exists listing_submissions_submitted_by_idx on public.listing_submissions(submitted_by);
create index if not exists project_files_owner_id_idx on public.project_files(owner_id);

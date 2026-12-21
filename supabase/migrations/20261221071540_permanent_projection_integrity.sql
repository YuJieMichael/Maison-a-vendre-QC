-- Permanent publication must match its public projection at transaction commit.
-- The existing authorized review workflow remains atomic: it may change the
-- submission and projection in either order within one transaction.
create or replace function private.check_permanent_listing_projection()
returns trigger language plpgsql security definer set search_path='' as $$
declare affected_ids uuid[]; listing_id uuid; listing_status text;
begin
  if tg_op='DELETE' then affected_ids:=array[old.id];
  elsif tg_op='INSERT' then affected_ids:=array[new.id];
  else affected_ids:=array[old.id,new.id]; end if;
  for listing_id in select distinct unnest(affected_ids) loop
    select s.status into listing_status from public.listing_submissions s
      where s.id=listing_id and s.permanent_publication;
    if found and ((listing_status='published') is distinct from
        exists(select 1 from public.published_listings p where p.id=listing_id)) then
      raise exception 'permanent_listing_publication_mismatch' using errcode='23514';
    end if;
  end loop;
  return null;
end;
$$;
revoke all on function private.check_permanent_listing_projection() from public,anon,authenticated,service_role;

drop trigger if exists permanent_submission_projection_integrity on public.listing_submissions;
create constraint trigger permanent_submission_projection_integrity
after insert or update on public.listing_submissions
deferrable initially deferred for each row
when (new.permanent_publication)
execute function private.check_permanent_listing_projection();

drop trigger if exists permanent_public_projection_integrity on public.published_listings;
create constraint trigger permanent_public_projection_integrity
after insert or update or delete on public.published_listings
deferrable initially deferred for each row
execute function private.check_permanent_listing_projection();

-- Fail migration if existing permanent publication is already inconsistent.
do $$ begin
  if exists(select 1 from public.listing_submissions s
    where s.permanent_publication and ((s.status='published') is distinct from
      exists(select 1 from public.published_listings p where p.id=s.id))) then
    raise exception 'preexisting_permanent_listing_publication_mismatch' using errcode='23514';
  end if;
end $$;

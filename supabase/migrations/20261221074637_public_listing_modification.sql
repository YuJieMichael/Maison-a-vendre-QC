-- Public modification dates reflect substantive publication changes, not rebuild times.
alter table public.published_listings add column updated_at timestamptz;
update public.published_listings p
set updated_at=greatest(p.published_at,coalesce((
  select max(a.created_at) from public.audit_events a
  where a.action in ('listing_published','listing_restored','listing_price_updated','listing_category_updated','listing_open_house_updated','listing_property_video_added','listing_keywords_changed')
    and (a.metadata->>'listing_id'=p.id::text or a.metadata->>'listing_number'=p.listing_number::text
      or a.metadata->>'reference'=p.listing_number::text
      or (a.action='listing_keywords_changed' and (a.metadata->'listing_ids') ? p.id::text))
),p.published_at));
set constraints all immediate;
alter table public.published_listings alter column updated_at set not null;
alter table public.published_listings alter column updated_at set default now();

create function private.touch_public_listing_modified_at()
returns trigger language plpgsql set search_path='' as $$
begin
  if tg_op='INSERT' then
    new.updated_at=greatest(clock_timestamp(),new.published_at);
  elsif new.property is distinct from old.property
     or new.photo_paths is distinct from old.photo_paths
     or new.video_path is distinct from old.video_path
     or new.listing_number is distinct from old.listing_number
     or new.search_keywords is distinct from old.search_keywords then
    new.updated_at=greatest(clock_timestamp(),old.updated_at);
  else
    new.updated_at=old.updated_at;
  end if;
  return new;
end $$;
revoke all on function private.touch_public_listing_modified_at() from public,anon,authenticated,service_role;
create trigger published_listing_modified_at before insert or update on public.published_listings
for each row execute function private.touch_public_listing_modified_at();

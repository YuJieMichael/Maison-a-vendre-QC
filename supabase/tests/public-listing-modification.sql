begin;
insert into storage.objects(bucket_id,name) values('listing-photos','00000000-0000-4000-8000-000000000921/0.png');
insert into public.listing_submissions(id,fingerprint,property,contact,photo_paths,status,permanent_publication)
values('00000000-0000-4000-8000-000000000921',repeat('f',64),'{"title":"Modified-time fixture"}','{}',array['00000000-0000-4000-8000-000000000921/0.png'],'published',true);
insert into public.published_listings(id,property,photo_paths) select id,private.listing_public_details(property),photo_paths
from public.listing_submissions where id='00000000-0000-4000-8000-000000000921';
do $$
declare original timestamptz;
begin
  select updated_at into original from public.published_listings where id='00000000-0000-4000-8000-000000000921';
  if original is null then raise exception 'Missing initial public modification time'; end if;
  update public.published_listings set updated_at='2000-01-01',property=property where id='00000000-0000-4000-8000-000000000921';
  if (select updated_at from public.published_listings where id='00000000-0000-4000-8000-000000000921')<>original then
    raise exception 'No-op changed public modification time'; end if;
  perform pg_sleep(0.02);
  update public.published_listings set property=property||'{"title":"Revised fixture"}' where id='00000000-0000-4000-8000-000000000921';
  if (select updated_at from public.published_listings where id='00000000-0000-4000-8000-000000000921')<=original then
    raise exception 'Substantive revision did not update modification time'; end if;
end $$;
rollback;

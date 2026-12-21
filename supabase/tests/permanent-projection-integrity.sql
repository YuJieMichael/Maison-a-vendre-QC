-- Disposable integration assertions. Never run against production.
begin;
insert into auth.users(id,email,email_confirmed_at) values('00000000-0000-4000-8000-000000000810','projection-staff@example.test',now());
insert into public.staff_members(user_id,role) values('00000000-0000-4000-8000-000000000810','owner');
insert into storage.objects(bucket_id,name) values('listing-photos','00000000-0000-4000-8000-000000000811/0.png');
insert into public.listing_submissions(id,fingerprint,property,contact,photo_paths,status,permanent_publication)
values('00000000-0000-4000-8000-000000000811',repeat('a',64),'{"title":"Private fixture"}','{}',array['00000000-0000-4000-8000-000000000811/0.png'],'published',true);
insert into public.published_listings(id,property,photo_paths) select id,private.listing_public_details(property),photo_paths from public.listing_submissions where id='00000000-0000-4000-8000-000000000811';

set constraints all immediate;
do $$ begin
  begin
    delete from public.published_listings where id='00000000-0000-4000-8000-000000000811';
    raise exception 'accidental deletion permitted';
  exception when check_violation then null;
  end;
  begin
    update public.listing_submissions set status='rejected' where id='00000000-0000-4000-8000-000000000811';
    raise exception 'inconsistent withdrawal permitted';
  exception when check_violation then null;
  end;
  if not exists(select 1 from public.published_listings where id='00000000-0000-4000-8000-000000000811') then raise exception 'projection lost'; end if;
end $$;

set constraints all deferred;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000810","aal":"aal1"}',true);
select public.review_listing('00000000-0000-4000-8000-000000000811',0,'rejected','Authorized withdrawal');
reset role;
set constraints all immediate;
do $$ begin
  if exists(select 1 from public.published_listings where id='00000000-0000-4000-8000-000000000811') then raise exception 'manual withdrawal broken'; end if;
end $$;

set constraints all deferred;
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000000810","aal":"aal1"}',true);
select public.review_listing('00000000-0000-4000-8000-000000000811',1,'published','Authorized republication');
reset role;
set constraints all immediate;
do $$ begin
  if not exists(select 1 from public.listing_submissions s join public.published_listings p on p.id=s.id where s.id='00000000-0000-4000-8000-000000000811' and s.permanent_publication and s.status='published' and s.expires_at is null and not s.free_listing) then raise exception 'manual republication broken'; end if;
end $$;
rollback;

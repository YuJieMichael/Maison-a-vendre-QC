begin;
do $$ begin
  if (select count(*) from private.permanent_listing_entitlements)<>3 then raise exception 'entitlement snapshot changed'; end if;
  if not private.has_permanent_listing_entitlement('00000000-0000-4000-8000-000000001001')
     or not private.has_permanent_listing_entitlement('00000000-0000-4000-8000-000000001002')
     or private.has_permanent_listing_entitlement('00000000-0000-4000-8000-000000001003')
     or not private.has_permanent_listing_entitlement('00000000-0000-4000-8000-000000001004')
     or private.has_permanent_listing_entitlement('00000000-0000-4000-8000-000000001005') then raise exception 'wrong eligibility'; end if;
  if has_function_privilege('anon','public.current_listing_permanence()','execute')
    or has_function_privilege('authenticated','public.reserve_authenticated_listing(uuid,text,jsonb,jsonb,text[],text,uuid)','execute')
    or has_table_privilege('authenticated','private.permanent_listing_entitlements','select') then raise exception 'privilege leakage'; end if;
end $$;
update auth.users set email='renamed@example.test' where id='00000000-0000-4000-8000-000000001002';
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000001002","aal":"aal1"}',true);
do $$ begin
  if not public.current_listing_permanence() then raise exception 'entitlement lost after email change'; end if;
end $$;
reset role;

-- Build owner, internal, future operator and ordinary authenticated listings via the actual service-role RPC.
do $$
declare uid uuid; listing_id uuid; seq int:=0;
begin
  for uid in select u.id from auth.users u where email_confirmed_at is not null order by id loop
    seq:=seq+1;
    listing_id:=('00000000-0000-4000-8000-00000000200'||seq)::uuid;
    perform public.reserve_authenticated_listing(listing_id,repeat('a',64),'{"title":"Client property","city":"Brossard"}',
      '{"email":"owner@example.test"}',array[listing_id::text||'/0.png'],repeat(seq::text,64),uid);
    if public.reserve_authenticated_listing(listing_id,repeat('a',64),'{"title":"Client property","city":"Brossard"}',
      '{"email":"owner@example.test"}',array[listing_id::text||'/0.png'],repeat(seq::text,64),uid)<>'uploading' then raise exception 'retry conflict'; end if;
    begin
      perform public.reserve_listing(listing_id,repeat('a',64),'{}','{}',array[listing_id::text||'/0.png'],repeat('d',64));
      raise exception 'anonymous takeover accepted';
    exception when others then
      if sqlerrm<>'conflict' then raise; end if;
    end;
    insert into storage.objects(bucket_id,name) values('listing-photos',listing_id::text||'/0.png');
    update public.listing_submissions set status='pending' where listing_submissions.id=listing_id;
  end loop;
end $$;
-- An anonymous contact address matching an eligible account does not confer eligibility.
select public.reserve_listing('00000000-0000-4000-8000-000000002005',repeat('e',64),'{"title":"Anonymous property"}',
  '{"email":"owner@example.test"}',array['00000000-0000-4000-8000-000000002005/0.png'],repeat('e',64));
insert into storage.objects(bucket_id,name) values('listing-photos','00000000-0000-4000-8000-000000002005/0.png');
update public.listing_submissions set status='pending' where id='00000000-0000-4000-8000-000000002005';

set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000001001","aal":"aal1"}',true);
select public.review_listing(('00000000-0000-4000-8000-00000000200'||n)::uuid,0,'published','') from generate_series(1,5) n;
reset role;
do $$ begin
  if (select count(*) from public.listing_submissions where permanent_publication and status='published' and not free_listing and expires_at is null)<>3 then raise exception 'permanent account publication failed'; end if;
  if (select count(*) from public.listing_submissions where free_listing and expires_at between now()+interval '29 days' and now()+interval '31 days')<>2 then raise exception 'ordinary free month lost'; end if;
end $$;

-- Simulated 30-day, one-year and multi-year expiry assignments cannot alter the sticky policy.
update public.listing_submissions set permanent_publication=false,free_listing=true,expires_at=now()-interval '30 days' where permanent_publication;
update public.listing_submissions set free_listing=true,expires_at=now()-interval '365 days' where permanent_publication;
update public.listing_submissions set free_listing=true,expires_at=now()-interval '5 years' where permanent_publication;
update public.listing_submissions set expires_at=now()-interval '1 minute' where free_listing;
do $$ begin
  if private.expire_free_listings()<>2 then raise exception 'expiry policy mismatch'; end if;
  if private.expire_free_listings()<>0 then raise exception 'expiry repeated'; end if;
  if (select count(*) from public.published_listings)<>3 then raise exception 'permanent property removed'; end if;
  if jsonb_array_length(public.claim_listing_notices())<>2 then raise exception 'permanent notice leak'; end if;
end $$;

-- Manual withdrawal and republication remain available through the canonical staff workflow.
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000001001","aal":"aal1"}',true);
select public.review_listing('00000000-0000-4000-8000-000000002001',1,'rejected','Authorized withdrawal');
select public.review_listing('00000000-0000-4000-8000-000000002001',2,'published','Authorized republication');
reset role;
do $$ begin
  if not exists(select 1 from public.listing_submissions where id='00000000-0000-4000-8000-000000002001' and permanent_publication and status='published' and expires_at is null) then raise exception 'republication lost protection'; end if;
end $$;
-- The entitlement exists for the unconfirmed account, but cannot be exercised yet.
do $$ begin
  begin
    perform public.reserve_authenticated_listing('00000000-0000-4000-8000-000000002006',repeat('b',64),
      '{"title":"Unverified"}','{"email":"unconfirmed@example.test"}',
      array['00000000-0000-4000-8000-000000002006/0.png'],repeat('b',64),'00000000-0000-4000-8000-000000001003');
    raise exception 'unverified reservation accepted';
  exception when insufficient_privilege then null; end;
  if exists(select 1 from public.listing_submissions where id='00000000-0000-4000-8000-000000002006') then raise exception 'unverified reservation persisted'; end if;
end $$;

-- A failed publication leaves the permanent submission pending and preserves its revision.
select public.reserve_authenticated_listing('00000000-0000-4000-8000-000000002007',repeat('b',64),
  '{"title":"Failed publication fixture"}','{"email":"client@example.test"}',
  array['00000000-0000-4000-8000-000000002007/0.png'],repeat('b',64),'00000000-0000-4000-8000-000000001002');
update public.listing_submissions set status='pending' where id='00000000-0000-4000-8000-000000002007';
set local role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-4000-8000-000000001001","aal":"aal1"}',true);
do $$ begin
  begin
    perform public.review_listing('00000000-0000-4000-8000-000000002007',0,'published','');
    raise exception 'missing gallery was published';
  exception when others then
    if sqlerrm<>'photos_missing' then raise; end if;
  end;
end $$;
reset role;
do $$ begin
  if not exists(select 1 from public.listing_submissions where id='00000000-0000-4000-8000-000000002007' and status='pending' and revision=0 and permanent_publication)
    or exists(select 1 from public.published_listings where id='00000000-0000-4000-8000-000000002007')
    or exists(select 1 from public.audit_events where metadata->>'listing_id'='00000000-0000-4000-8000-000000002007' and action='listing_published')
  then raise exception 'failed publication was not atomic'; end if;
end $$;
rollback;

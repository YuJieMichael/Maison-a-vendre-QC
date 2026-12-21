-- Disposable test only. Never run this against production.
begin;
do $$
declare listing_id uuid:=gen_random_uuid(); enquiry_id uuid:=gen_random_uuid(); listing_reference text; payload jsonb;
begin
  if has_function_privilege('anon','public.record_site_metric(text,text,text,text)','execute')
    or has_function_privilege('authenticated','public.record_site_metric(text,text,text,text)','execute') then raise exception 'metric ingestion RPC exposed'; end if;
  if not public.record_site_metric('site_search','direct','',repeat('a',64)) then raise exception 'valid search not recorded'; end if;
  if public.record_site_metric('site_search','direct','private search terms',repeat('a',64))
    or public.record_site_metric('listing_impression','direct','999999999999',repeat('a',64))
    or public.record_site_metric('seller_submission_success','direct','',repeat('a',64))
    or public.record_site_metric('commercial_enquiry_success','direct','',repeat('a',64)) then raise exception 'invalid or client-forged success accepted'; end if;

  perform public.reserve_listing(listing_id,repeat('b',64),'{"title":"Isolated commercial fixture","type":"business"}','{"email":"fixture@example.test"}',array[listing_id::text||'/0.png'],repeat('c',64));
  update public.listing_submissions set status='pending' where id=listing_id;
  update public.listing_submissions set status='pending' where id=listing_id;
  if (select coalesce(sum(count),0) from private.traffic_metric_rollups where event='seller_submission_success')<>1 then raise exception 'seller transition missing or duplicated'; end if;
  update public.listing_submissions set status='published',expires_at=now()+interval '30 days' where id=listing_id;
  insert into public.published_listings(id,property,photo_paths) select id,private.listing_public_details(property),photo_paths from public.listing_submissions where id=listing_id;
  select listing_number::text into listing_reference from public.published_listings where id=listing_id;
  if not public.record_site_metric('listing_impression','direct',listing_reference,repeat('a',64)) then raise exception 'public impression not recorded'; end if;
  if not public.record_site_metric('favorite_saved','direct',listing_reference,repeat('a',64)) then raise exception 'favorite not recorded'; end if;

  payload=jsonb_build_object('kind','buyer','name','Fixture','email','fixture@example.test','propertyType','business','listingReference',listing_reference);
  perform public.collect_enquiry_with_metrics(enquiry_id,payload,repeat('d',64),'direct');
  perform public.collect_enquiry_with_metrics(enquiry_id,payload,repeat('d',64),'direct');
  if (select coalesce(sum(count),0) from private.traffic_metric_rollups where event='commercial_enquiry_success')<>1 then raise exception 'commercial conversion missing or duplicated'; end if;
  if (select coalesce(sum(count),0) from private.traffic_metric_rollups where event='enquiry_success')<>1 then raise exception 'existing enquiry conversion changed'; end if;
end $$;
rollback;

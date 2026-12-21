begin;
do $$
declare
  address text:='newsletter-test@example.test';
  c text:=repeat('a',64); u text:=repeat('b',64); ip text:=repeat('c',64);
  before_count bigint;
begin
  if has_function_privilege('anon','public.request_maison_newsletter(text,text,text,text,text)','execute')
     or has_function_privilege('authenticated','public.update_maison_newsletter(text,text)','execute')
     or has_table_privilege('service_role','private.maison_newsletter_subscriptions','select') then raise exception 'Newsletter privilege leak'; end if;
  if (public.request_maison_newsletter(address,'fr',ip,c,u)->>'status')<>'send' then raise exception 'Initial opt-in failed'; end if;
  if not public.mark_maison_newsletter_delivery(c,true) then raise exception 'Delivery receipt failed'; end if;
  if (public.request_maison_newsletter(address,'fr',ip,repeat('d',64),repeat('e',64))->>'status')<>'pending' then raise exception 'Duplicate opt-in should be suppressed'; end if;
  if (select confirmed_at from private.maison_newsletter_subscriptions s where s.email=address) is not null then raise exception 'No confirmation yet'; end if;
  select coalesce(sum(count),0) into before_count from private.traffic_metric_rollups where event='newsletter_subscription_success';
  if not public.update_maison_newsletter('confirm',c) or not public.update_maison_newsletter('confirm',c) then raise exception 'Confirmation must be idempotent'; end if;
  if (select sum(count) from private.traffic_metric_rollups where event='newsletter_subscription_success')<>before_count+1 then raise exception 'Duplicate success count'; end if;
  if not public.update_maison_newsletter('unsubscribe',u) or not public.update_maison_newsletter('unsubscribe',u) then raise exception 'Withdrawal must be idempotent'; end if;
  if public.update_maison_newsletter('confirm',c) then raise exception 'Old link reactivated withdrawal'; end if;
  if (public.request_maison_newsletter(address,'en',ip,repeat('d',64),repeat('e',64))->>'status')<>'send' then raise exception 'Fresh explicit consent could not restart'; end if;
  if public.update_maison_newsletter('confirm',c) then raise exception 'Stale confirmation link worked'; end if;
  if (select count(*) from private.maison_newsletter_consent_events where event='confirmed')<>1 then raise exception 'Confirmation ledger duplicated'; end if;
end $$;
rollback;

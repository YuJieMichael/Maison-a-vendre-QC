-- Preserve supported transaction fields and reviewed public descriptions while keeping
-- confidential location, contact, media and arbitrary nested fields private.
create or replace function private.project_confidential_listing() returns trigger
language plpgsql set search_path='' as $$
declare submitted jsonb;
begin
  select property into submitted from public.listing_submissions where id=new.id;
  if not coalesce(submitted @> '{"confidential":true}'::jsonb,false) then return new; end if;
  if coalesce(submitted#>>'{commercial,scope}','') not in ('property','business','both') then
    raise exception 'invalid_confidential_listing' using errcode='22023';
  end if;
  new.property := (
    select jsonb_object_agg(key,value) from jsonb_each(submitted)
    where key=any(array['title','city','district','price','type','description','mode',
                        'parking','parkingSpaces','streetParking','outdoor','daycareSubsidy','confidential','transaction','rentPrice'])
  ) || jsonb_build_object('commercial', jsonb_strip_nulls(jsonb_build_object(
    'scope',submitted#>'{commercial,scope}',
    'rooms',submitted#>'{commercial,rooms}',
    'capacity',submitted#>'{commercial,capacity}'
  )));
  if jsonb_typeof(submitted->'descriptionTranslations')='object'
    and not exists(
      select 1 from unnest(array['fr','en','zh']) lang
      where jsonb_typeof(submitted->'descriptionTranslations'->lang) is distinct from 'string'
         or char_length(btrim(submitted->'descriptionTranslations'->>lang)) not between 1 and 3000
    ) then
    new.property := new.property || jsonb_build_object('descriptionTranslations',jsonb_build_object(
      'fr',submitted#>>'{descriptionTranslations,fr}',
      'en',submitted#>>'{descriptionTranslations,en}',
      'zh',submitted#>>'{descriptionTranslations,zh}'
    ));
  end if;
  new.photo_paths := array[]::text[];
  new.video_path := null;
  return new;
end $$;
revoke all on function private.project_confidential_listing() from public,anon,authenticated;

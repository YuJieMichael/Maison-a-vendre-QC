import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import {commercialPages,commercialPlan,commercialSelection} from '../scripts/commercial-plan.mjs';
import {lodgingMetrics,operatingMargin} from '../public/commercial-calculators.mjs';
import {faqItems} from '../src/faq-data.ts';

const resources=JSON.parse(await readFile(new URL('../public/ressources/index.json',import.meta.url)));
const listing=(reference,type,label,extra={})=>({reference,type,transaction:'sale',real:true,
  features:[{key:'Genre de commerce',value:{fr:label}}],...extra});

test('restaurant filters use structured sale data and exclude confidential, rental and generic businesses',()=>{
  const listings=[
    listing('1','business','Restauration rapide'),
    listing('2','business','Dépanneur',{title:'Near a restaurant'}),
    listing('3','commercial','Restaurant'),
    listing('4','business','Restaurant',{confidential:true}),
    listing('5','business','Restaurant',{transaction:'rent'}),
    listing('6','business','Restaurant',{real:false}),
  ];
  assert.deepEqual(commercialSelection('restaurants',listings).map(item=>item.reference),['1']);
  assert.equal(commercialSelection('hotels',[listing('7','hotel-motel','Motel, Hôtel/motel')]).length,0);
  assert.equal(commercialSelection('motels',[listing('7','hotel-motel','Motel, Hôtel/motel')]).length,1);
});

test('removing inventory closes only the corresponding transactional index gate',()=>{
  const restaurant=listing('1','business','Restauration rapide');
  const previous=commercialPlan([restaurant],resources);
  assert(previous.get('restaurants-for-sale').indexable);
  const current=commercialPlan([],resources);
  assert(!current.get('restaurants-for-sale').indexable);
  assert(current.get('restaurant-acquisition').indexable);
  assert(!current.get('laurentides-lodging').indexable);
  assert(current.get('commercial-hub').indexable);
});

test('every approved commercial guide, collection and calculator has a direct hub link',()=>{
  const hub=commercialPages.find(page=>page.id==='commercial-hub');
  assert.deepEqual([...hub.related].sort(),commercialPages.filter(page=>page.id!==hub.id).map(page=>page.id).sort());
});

test('publication gate rejects conflicts, incomplete localizations and undiscoverable pages',()=>{
  const fixture=structuredClone(commercialPages);
  fixture.find(page=>page.id==='commercial-hub').related=fixture[0].related.filter(id=>id!=='income-properties'&&id!=='commercial-building');
  for(const page of fixture)if(page.id!=='income-properties'){
    page.related=page.related.filter(id=>id!=='income-properties');
  }
  assert.throws(()=>commercialPlan([],resources,fixture),/No crawlable route from the FAQ to income-properties/);
  assert.throws(()=>commercialPlan([],resources,commercialPages,{existingPaths:['/fr/commercial/']}),/Duplicate commercial pathname/);
  const missing=structuredClone(commercialPages);
  delete missing[1].editions.zh;
  assert.throws(()=>commercialPlan([],resources,missing),/Incomplete commercial localization/);
});

test('the approved discovery link only changes the dedicated FAQ',()=>{
  for(const language of ['en','fr','zh']){
    assert.equal(faqItems('hub',language).find(item=>item.id==='faq-actifs-locaux').href,`/${language}/commercial/`);
    assert.equal(faqItems('business',language).find(item=>item.id==='faq-actifs-locaux').href,undefined);
  }
});

test('restaurant margin handles exact, negative and invalid scenarios',()=>{
  assert.deepEqual(operatingMargin(100000,75000),{profit:25000,ratio:.25});
  assert.deepEqual(operatingMargin(100000,125000),{profit:-25000,ratio:-.25});
  assert.deepEqual(operatingMargin(100000,0),{profit:100000,ratio:1});
  for(const [revenue,expense] of [[0,1],[-1,1],[10,-1],[NaN,0],[10,Infinity]])assert.equal(operatingMargin(revenue,expense),null);
});

test('hotel metrics use consistent room-night denominators and handle no sales',()=>{
  assert.deepEqual(lodgingMetrics(100,80,12000),{occupancy:.8,adr:150,revpar:120});
  assert.deepEqual(lodgingMetrics(100,0,0),{occupancy:0,adr:null,revpar:0});
  for(const values of [[0,0,0],[30,60,200],[100,0,20],[100,2.5,50],[NaN,0,0]])assert.equal(lodgingMetrics(...values),null);
});

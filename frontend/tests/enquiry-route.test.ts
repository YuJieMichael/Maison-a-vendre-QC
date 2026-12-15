import {describe,it,expect} from 'vitest';
import {readEnquiryPreset,readViewingRequest,readDocumentRequest} from '../src/lib/enquiry-route';
import {hotelAcquisitionHref} from '../src/hotel-acquisition-copy';

describe('hotel enquiry route',()=>{
  it.each(['en','fr','zh'] as const)('keeps a public %s intent across a full page reload',lang=>{
    const url=new URL(hotelAcquisitionHref(lang),'https://maisonavendreqc.ca');
    expect(readEnquiryPreset(url.hash)).toBe('hotel-motel');
    expect(readEnquiryPreset(url.hash)).toBe('hotel-motel');
  });
  it('does not override a property enquiry or interpret unrecognized intent',()=>{
    for(const hash of ['#acheter','#vendre?propertyType=hotel-motel&intent=hotel-acquisition','#acheter?propertyType=land&intent=hotel-acquisition','#acheter?propertyType=hotel-motel&intent=hotel-acquisition&listing=100001','#acheter?propertyType=hotel-motel&propertyType=house&intent=hotel-acquisition','#acheter?propertyType=hotel-motel&intent=hotel-acquisition&intent=other'])expect(readEnquiryPreset(hash)).toBe('');
  });
});

it('preselects only supported categories for the new commercial entry paths',()=>{
  expect(readEnquiryPreset('#acheter?propertyType=business&intent=commercial-acquisition')).toBe('business');
  expect(readEnquiryPreset('#acheter?propertyType=daycare&intent=commercial-acquisition')).toBe('daycare');
  expect(readEnquiryPreset('#acheter?propertyType=restaurant&intent=commercial-acquisition')).toBe('');
  expect(readEnquiryPreset('#acheter?propertyType=house&intent=commercial-acquisition')).toBe('');
  expect(readEnquiryPreset('#acheter?propertyType=business&intent=commercial-acquisition&listing=100051')).toBe('');
});

it('recognizes a direct viewing link with exactly one property reference and intent',()=>{
  expect(readViewingRequest('#acheter?listing=100024&intent=viewing')).toBe(true);
  expect(readViewingRequest('#acheter?listing=00000000-0000-5000-8000-000000000024&intent=viewing')).toBe(true);
  for(const hash of ['#acheter?intent=viewing','#acheter?listing=100024','#acheter?listing=100024&intent=nda','#acheter?listing=100024&intent=viewing&intent=nda','#acheter?listing=100024&listing=100025&intent=viewing','#vendre?listing=100024&intent=viewing']){
    expect(readViewingRequest(hash)).toBe(false);
  }
});

describe('confidential property request route',()=>{
 it('requires one real-format property reference and one explicit NDA intent',async()=>{
  const {readConfidentialRequest}=await import('../src/lib/enquiry-route');
  expect(readConfidentialRequest('#acheter?listing=100024&intent=nda')).toBe(true);
  expect(readConfidentialRequest('#acheter?listing=00000000-0000-5000-8000-000000000024&intent=nda')).toBe(true);
  for(const hash of ['#acheter?intent=nda','#vendre?listing=100024&intent=nda','#acheter?listing=100024','#acheter?listing=100024&intent=nda&intent=other','#acheter?listing=100024&listing=100025&intent=nda','#acheter?listing=bad&intent=nda'])expect(readConfidentialRequest(hash)).toBe(false);
 });
});

it('keeps document requests distinct from NDA and rejects ambiguous property links',()=>{
 expect(readDocumentRequest('#acheter?listing=100024&intent=documents')).toBe(true);
 expect(readDocumentRequest('#acheter?listing=00000000-0000-5000-8000-000000000024&intent=documents')).toBe(true);
 for(const hash of ['#acheter?intent=documents','#acheter?listing=100024&intent=nda','#acheter?listing=100024&intent=documents&intent=viewing','#acheter?listing=100024&listing=100025&intent=documents','#vendre?listing=100024&intent=documents'])expect(readDocumentRequest(hash)).toBe(false);
});

// @vitest-environment jsdom
import {beforeEach,afterEach,it,expect,vi} from 'vitest';
import {advanceNewsletterTime,newsletterDelay,newsletterSessionKey,newsletterSuppressed,readNewsletterTime,saveNewsletterTime,suppressNewsletter} from '../src/lib/newsletter-session';
beforeEach(()=>{localStorage.clear();sessionStorage.clear();});
afterEach(()=>vi.restoreAllMocks());
it('accumulates only visible time and caps at sixty seconds',()=>{
 expect(advanceNewsletterTime(20000,30000,false)).toBe(20000);
 expect(advanceNewsletterTime(20000,30000,true)).toBe(50000);
 expect(advanceNewsletterTime(50000,30000,true)).toBe(newsletterDelay);
 expect(advanceNewsletterTime(20000,-500,true)).toBe(20000);
});
it('retains time across page navigation and handles invalid stored values',()=>{
 expect(saveNewsletterTime(42000)).toBe(true);expect(readNewsletterTime()).toBe(42000);
 sessionStorage.setItem(newsletterSessionKey,'bad');expect(readNewsletterTime()).toBe(0);
 sessionStorage.setItem(newsletterSessionKey,'999999');expect(readNewsletterTime()).toBe(60000);
});
it('suppresses dismissal for exactly seven days and confirmed subscriptions permanently',()=>{
 suppressNewsletter(false,1000);expect(newsletterSuppressed(1001)).toBe(true);
 expect(newsletterSuppressed(1000+7*86400000)).toBe(false);
 suppressNewsletter(true,1000);expect(newsletterSuppressed(1000+3650*86400000)).toBe(true);
});
it('does not show when device storage is inaccessible',()=>{
 vi.spyOn(Storage.prototype,'getItem').mockImplementation(()=>{throw Error('blocked');});
 expect(newsletterSuppressed()).toBe(true);expect(readNewsletterTime()).toBeNull();
});

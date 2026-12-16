export function installGoogleAdsMeasurement(config: {
  origin: string;
  tagId?: string;
  analyticsId?: string;
  buyer?: string;
  seller?: string;
  mount: string;
}): void;
export function trackGoogleAdsLead(kind: 'buyer' | 'seller', requestId: string): void;

export function sellerMeasurementAllowed(): boolean;
export function trackSellerPopupEvent(event:'seller_popup_impression'|'seller_popup_dismissed'|'seller_popup_cta_clicked',details?:{language?:string;placement?:'desktop'|'mobile'}):boolean;
export function trackSellerListingSubmitted(requestId:string):void;
export function trackSellerFunnelEvent(event:'seller_listing_started'|'seller_offer_cta_clicked',language:'fr'|'en'|'zh'):boolean;

export function trackNewsletterEvent(event:'newsletter_banner_view'|'newsletter_banner_dismiss'|'newsletter_banner_submit'|'newsletter_banner_success'|'newsletter_banner_error',language:'fr'|'en'|'zh'):boolean;

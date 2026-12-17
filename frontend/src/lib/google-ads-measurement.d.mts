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
export function trackSellerListingSubmitted(requestId:string):void;
export function trackSellerFunnelEvent(event:'seller_listing_started'|'seller_offer_cta_clicked',language:'fr'|'en'|'zh'):boolean;

export function trackNewsletterEvent(event:'newsletter_banner_view'|'newsletter_banner_dismiss'|'newsletter_banner_submit'|'newsletter_banner_success'|'newsletter_banner_error',language:'fr'|'en'|'zh'):boolean;
export function trackPropertyEnquiryEvent(event:'property_viewing_cta_click'|'property_viewing_form_open'|'property_viewing_form_submit'|'property_viewing_request_success'|'property_question_click'|'property_question_form_open'|'property_question_form_submit'|'property_question_success',language:'fr'|'en'|'zh',placement?:'top'|'sidebar'|'mobile'|'final'):boolean;

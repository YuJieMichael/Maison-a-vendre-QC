import {createClient} from 'npm:@supabase/supabase-js@2.117.0';
import {createNewsletterHandler} from '../_shared/newsletter-handler.ts';

// Use Maison's established business identity and enquiry mail sender.
// Explicit NEWSLETTER_* settings can override these non-secret defaults.
const settings:Record<string,string|undefined>={
  NEWSLETTER_ENABLED:'true',
  NEWSLETTER_BUSINESS_NAME:'Maison à vendre QC',
  NEWSLETTER_POSTAL_ADDRESS:'1850 avenue Panama, Brossard (Québec) J4W 3C6, Canada',
  NEWSLETTER_CONTACT_EMAIL:'info@maisonavendreqc.ca',
  NEWSLETTER_EMAIL_FROM:Deno.env.get('ENQUIRY_EMAIL_FROM'),
};

Deno.serve(createNewsletterHandler({
  env:name=>Deno.env.get(name)??settings[name],
  createClient:(url,key)=>createClient(url,key,{auth:{persistSession:false}}),
}));

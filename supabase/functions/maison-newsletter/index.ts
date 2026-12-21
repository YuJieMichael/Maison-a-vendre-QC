import {createClient} from 'npm:@supabase/supabase-js@2.117.0';
import {createNewsletterHandler} from '../_shared/newsletter-handler.ts';

Deno.serve(createNewsletterHandler({
  env:name=>Deno.env.get(name),
  createClient:(url,key)=>createClient(url,key,{auth:{persistSession:false}}),
}));

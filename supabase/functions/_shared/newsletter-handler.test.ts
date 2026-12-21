import test from 'node:test';
import assert from 'node:assert/strict';
import {createNewsletterHandler} from './newsletter-handler.ts';
const endpoint='https://project.example.test/functions/v1/maison-newsletter';
const env:Record<string,string>={SUPABASE_ANON_KEY:'browser-key',SUPABASE_URL:'https://project.example.test',SUPABASE_SERVICE_ROLE_KEY:'private-test-key',NEWSLETTER_ENABLED:'true',NEWSLETTER_BUSINESS_NAME:'Example company',NEWSLETTER_POSTAL_ADDRESS:'Example mailing address',NEWSLETTER_CONTACT_EMAIL:'mail@example.test',NEWSLETTER_EMAIL_FROM:'Example <mail@example.test>',RESEND_API_KEY:'test-mail-key'};
function harness(options:{configured?:boolean;result?:unknown;mailStatus?:number}={}){
  const rpcCalls:Array<{name:string,args:Record<string,unknown>}>=[],mail:Array<Record<string,unknown>>=[];
  const handler=createNewsletterHandler({env:name=>options.configured===false&&name==='NEWSLETTER_POSTAL_ADDRESS'?undefined:env[name],
    createClient:()=>({rpc:async(name,args)=>{rpcCalls.push({name,args});return {data:options.result??(name==='request_maison_newsletter'?{status:'send',unsubscribe_token:args.p_unsubscribe_token}:true),error:null};}}),
    fetch:async(_url,init)=>{mail.push(JSON.parse(String(init?.body)));return Response.json({id:'test-receipt'},{status:options.mailStatus??200});}});
  const send=(body:unknown,origin='https://maisonavendreqc.ca',key='browser-key')=>handler(new Request(endpoint,{method:'POST',headers:{origin,apikey:key,'Content-Type':'application/json'},body:JSON.stringify(body)}));
  return {send,rpcCalls,mail};
}
const signup={action:'signup',email:'Buyer@example.test',language:'fr',consent:true};
test('missing sender setup hides capability and refuses signup without writing or sending',async()=>{
  const h=harness({configured:false});
  assert.deepEqual(await (await h.send({action:'status'})).json(),{available:false});
  assert.equal((await h.send(signup)).status,503);assert.equal(h.rpcCalls.length,0);assert.equal(h.mail.length,0);
});
test('rejects untrusted origins, missing key, consent and unrelated fields',async()=>{
  const h=harness();
  assert.equal((await h.send(signup,'https://other.example.test')).status,403);
  assert.equal((await h.send(signup,'https://maisonavendreqc.ca','wrong')).status,401);
  for(const body of [{...signup,consent:false},{...signup,email:'bad'},{...signup,page:'private page'}])assert.equal((await h.send(body)).status,400);
  assert.equal(h.rpcCalls.length,0);assert.equal(h.mail.length,0);
});
test('requests confirmation with language, identity, address and separate unsubscribe URL',async()=>{
  const h=harness();const response=await h.send(signup);
  assert.deepEqual(await response.json(),{status:'pending'});assert.equal(h.rpcCalls[0].name,'request_maison_newsletter');
  assert.equal(h.rpcCalls[0].args.p_email,'buyer@example.test');assert.match(String(h.rpcCalls[0].args.p_confirmation_hash),/^[a-f0-9]{64}$/);
  const message=String(h.mail[0].text);assert.match(message,/#newsletter-confirm\?token=[a-f0-9]{64}/);assert.match(message,/#newsletter-unsubscribe\?token=[a-f0-9]{64}/);
  assert.match(message,/Example mailing address/);assert(!message.includes(String(h.rpcCalls[0].args.p_confirmation_hash)));
});
test('does not send duplicate confirmations or report provider failure as success',async()=>{
  const duplicate=harness({result:{status:'pending'}});assert.deepEqual(await (await duplicate.send(signup)).json(),{status:'pending'});assert.equal(duplicate.mail.length,0);
  const failed=harness({mailStatus:503});assert.equal((await failed.send(signup)).status,503);
  const limited=harness({result:{status:'rate_limited'}});assert.equal((await limited.send(signup)).status,429);assert.equal(limited.mail.length,0);
});
test('confirmation and unsubscribe work with mail disabled, and only via explicit POST',async()=>{
  const h=harness({configured:false,result:true});const raw='a'.repeat(64);
  assert.equal((await h.send({action:'confirm',token:raw})).status,200);
  assert.notEqual(h.rpcCalls[0].args.p_token,raw);
  assert.deepEqual(await (await h.send({action:'unsubscribe',token:raw})).json(),{status:'unsubscribed'});
  assert.equal(h.rpcCalls[1].args.p_token,raw);assert.equal(h.mail.length,0);
});

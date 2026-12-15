const searchHosts = [
  ['google_organic',['google.com','google.ca','google.fr','google.co.uk','google.de','google.com.hk','google.com.tw','google.co.jp']],
  ['bing_organic',['bing.com']],
  ['chatgpt_referral',['chatgpt.com','chat.openai.com']],
  ['perplexity_referral',['perplexity.ai']],
  ['copilot_referral',['copilot.microsoft.com']],
];

export function searchReferral(referrer,location,retained) {
  if (['gclid','gbraid','wbraid','msclkid'].some(key=>location.searchParams.has(key))||
      /^(?:cpc|ppc|paid|paid_search)$/i.test(location.searchParams.get('utm_medium')||''))return 'paid_search';
  if (!referrer)return retained||'direct_or_unavailable';
  try {
    const from=new URL(referrer);
    if (!['http:','https:'].includes(from.protocol))return 'direct_or_unavailable';
    if (from.origin===location.origin)return retained||'direct_or_unavailable';
    const host=from.hostname.replace(/\.$/,'');
    return searchHosts.find(([,hosts])=>hosts.some(domain=>host===domain||host.endsWith('.'+domain)))?.[0]||'other_referral';
  } catch { return 'direct_or_unavailable'; }
}

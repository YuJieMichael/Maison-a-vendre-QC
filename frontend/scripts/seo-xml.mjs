import {languageTag,productionOrigin} from '../src/lib/seo-policy.mjs';

const xml = value => String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[char]));
const schema = 'http://www.sitemaps.org/schemas/sitemap/0.9';
const header = '<?xml version="1.0" encoding="UTF-8"?>\n';

export function alternateLinks(paths) {
  return Object.entries(paths).map(([language,path])=>{
    const tag = language==='x-default'?language:languageTag(language);
    return {tag,url:productionOrigin+path};
  });
}

export function htmlAlternates(paths) {
  return alternateLinks(paths).map(({tag,url})=>`<link rel="alternate" hreflang="${tag}" href="${xml(url)}">`).join('\n');
}

export function sitemapXml(entries) {
  const rows=entries.map(({path,alternates,lastmod,images=[]})=>`<url><loc>${xml(productionOrigin+path)}</loc>`+
    (lastmod?`<lastmod>${xml(lastmod)}</lastmod>`:'')+
    alternateLinks(alternates).map(({tag,url})=>`<xhtml:link rel="alternate" hreflang="${tag}" href="${xml(url)}" />`).join('')+
    images.map(src=>`<image:image><image:loc>${xml(productionOrigin+src)}</image:loc></image:image>`).join('')+'</url>');
  const content=header+`<urlset xmlns="${schema}" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${rows.join('\n')}\n</urlset>\n`;
  if(entries.length>50000 || Buffer.byteLength(content)>50*1024*1024)throw Error('Split sitemap before exceeding the protocol limits');
  if(new Set(entries.map(entry=>entry.path)).size!==entries.length)throw Error('Duplicate canonical sitemap path');
  return content;
}

export function sitemapIndex(paths) {
  return header+`<sitemapindex xmlns="${schema}">\n`+
    paths.map(path=>`<sitemap><loc>${xml(productionOrigin+path)}</loc></sitemap>`).join('\n')+'\n</sitemapindex>\n';
}

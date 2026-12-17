import {faqDocument} from './faq-html.mjs';
import {faqPath} from '../src/faq-data.ts';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {SiteFooter} from '../src/home-editorial.ts';
import {languageHref} from '../src/seo.ts';
import {locales,hub,renderHub,decorateArticle,resourceSitemap} from './resource-seo.mjs';
import {mkdir,readFile, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {publicationIndex} from './resource-publication.mjs';
import {sellerGuide,sellerGuidePath,sellerGuideSlug} from './seller-publication-guide.mjs';

const articlePath = /^\/ressources\/[a-z0-9-]+\/(fr|en|zh)\/(?:index\.html)?$/;

function withPublicFooter(html, lang, pathname) {
  const languageLinks=Object.fromEntries(locales.map(locale=>[locale,languageHref(locale,pathname)]));
  const footer=renderToStaticMarkup(createElement(SiteFooter,{lang,cities:[],languageLinks}));
  return html.replace(/<\/main>(?=\s*<\/div>)/, '</main>'+footer);
}

// Keep crawlable article HTML at its own URL and boot the same app entry as the homepage.
export function resourcePages() {
  let config;
  const inject = (html, tags) => {
    const icon = /<link\b[^>]*\brel=["'](?:shortcut )?icon["']/i.test(html)
      ? '' : '<link rel="icon" href="/favicon.svg?v=navy">';
    const font = '<link rel="preload" href="/fonts/cormorant-garamond-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>';
    return html.replace('</head>', icon + font + tags + '\n</head>');
  };
  return {
    name: 'resource-pages',
    configResolved(value) { config = value; },
    configureServer(server) {
      server.middlewares.use(async (req, res, next) => {
        const pathname = (req.url ?? '').split('?')[0];
        const faq=locales.find(l=>faqPath(l)===pathname||faqPath(l).slice(0,-1)===pathname); const locale=locales.find(l=>hub(l)===pathname || hub(l).slice(0,-1)===pathname);
        if (!faq && !locale && pathname!=="/resources-sitemap.xml" && pathname!=="/ressources/index.json" && !articlePath.test(pathname)) return next();
        try {
          const file = pathname.endsWith('/') ? pathname + 'index.html' : pathname;
          const posts=await publicationIndex(resolve(config.publicDir,'ressources'),{checkFiles:false});
          if(pathname==="/ressources/index.json"){
            res.setHeader("Content-Type","application/json");
            return res.end(JSON.stringify(posts));
          }
          if(pathname==="/resources-sitemap.xml"){
            res.setHeader("Content-Type","application/xml");
            return res.end(resourceSitemap(posts));
          }
          const [, , slug, lang]=pathname.split('/');
          const post=posts.find(p=>p.slug===slug);
          const guide = slug===sellerGuideSlug && locales.includes(lang);
          if (!faq && !locale && !post && !guide) {
            res.statusCode=404;
            return res.end('Resource unavailable');
          }
          const html=faq ? faqDocument(faq) : locale ? renderHub(locale,posts) : guide ? sellerGuide(lang) :
            decorateArticle(await readFile(resolve(config.publicDir,'.'+file),'utf8'),post,lang);
          const entry = '<script type="module" src="/src/main.tsx"></script>';
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(await server.transformIndexHtml(pathname, inject(withPublicFooter(html,faq||locale||lang,pathname), entry)));
        } catch (error) {
          if (error.code === 'ENOENT') return next();
          next(error);
        }
      });
    },
    async writeBundle(options, bundle) {
      const home = bundle['index.html'];
      if (!home || home.type !== 'asset') return;
      const tags = String(home.source).match(/<script\b[^>]*type="module"[^>]*src="[^"]+"[^>]*><\/script>|<link\b[^>]*rel="stylesheet"[^>]*>/g);
      if (!tags?.some(tag => tag.startsWith('<script'))) throw new Error('Missing site entry for resource pages');
      const root = resolve(options.dir, 'ressources');
      const articles = await publicationIndex(root);
      await writeFile(resolve(root,'index.json'),JSON.stringify(articles));
      await writeFile(resolve(options.dir,'resources-sitemap.xml'),resourceSitemap(articles));
      for(const lang of locales){
        const pages=[[hub(lang),renderHub(lang,articles)],[faqPath(lang),faqDocument(lang)],[sellerGuidePath(lang),sellerGuide(lang)]];
        for(const [pathname,html] of pages){
          const dir=resolve(options.dir,'.'+pathname);
          await mkdir(dir,{recursive:true});
          await writeFile(resolve(dir,'index.html'),inject(withPublicFooter(html,lang,pathname),tags.join('\n')));
        }
      }
      for (const post of articles) {
        const {slug,editions}=post;
        for (const lang of Object.keys(editions)) {
          if (!articlePath.test('/ressources/' + slug + '/' + lang + '/')) throw new Error('Invalid resource path');
          const file = resolve(root, slug, lang, 'index.html');
          const html = await readFile(file, 'utf8');
          const pathname='/ressources/'+slug+'/'+lang+'/';
          await writeFile(file, inject(withPublicFooter(decorateArticle(html,post,lang),lang,pathname), tags.join('\n')));
        }
      }
    },
  };
}

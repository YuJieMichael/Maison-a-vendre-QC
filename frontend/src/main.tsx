import './browser-compatibility.css';
import {NewsletterGate} from './newsletter-gate';
import {useButtonMotion} from './button-motion';
import {ResourcesMenu} from './resources-menu';
import {HomeOfferAnnouncement,SiteFooter} from './site-footer';
import type {HomeEditorialSeed} from './home-editorial';
import {resourceIndexPath, selectHomeResources} from './resource-articles';
import {loadPublicListings,usePublicListings} from './lib/public-listings';
import './home-editorial.css';
import {homePath, cityPages, catalogueHref, languageHref, pathLanguage, routeHash, normalizePublicLocation, updateSeo} from "./seo";
import {readCalculatorAmount} from "./lib/calculator-handoff";
import {HomePropertyCollections} from './home-property-collections';
import {homeRentalCopy,type HomeTransaction} from './home-lifestyle';
import {HomeSearchHero} from './home-search-hero';
import {captureAcquisitionSource} from './lib/acquisition-source';
import {installGoogleAdsMeasurement,trackSellerFunnelEvent} from './lib/google-ads-measurement.mjs';
import './google-ads-measurement.css';
import {trackEngagement,trackSiteVisit} from './lib/traffic-metrics';
import {readEnquiryPreset,readConfidentialRequest,readViewingRequest,readDocumentRequest} from './lib/enquiry-route';
import {catalogueLocationChanged,inSiteHref,openInSite,returnToResults,scrollToPageStart} from './lib/public-navigation';
import {SiteUpdate} from "./site-update";
import React, { lazy, Suspense, startTransition, useEffect, useLayoutEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Earth,
  KeyRound,
  Menu,
  X,
} from "lucide-react";
import { ProjectProvider, useProject } from "./project";
import { AuthProvider, useAuth } from "./auth";
import { ProjectStatus } from "./project-status";
import type { Language } from "./seller-copy";
import type { Listing } from './listings-data';
import "./original.css";
import "./styles.css";
import "./publication.css";
import "./navigation.css";
import "./responsive-shell.css";
import "./resources.css";
import "./faq.css";
import "./premium-public.css";
import { publicationCopy } from "./publication-copy";
import { WorkspaceErrorBoundary } from "./workspace-error-boundary";
import { freeListingCopy } from './free-listing-copy';

const NewsletterPreference=lazy(()=>import('./newsletter-preference').then(module=>({default:module.NewsletterPreference})));
const FaqSection=lazy(()=>import('./faq').then(module=>({default:module.FaqSection})));
const Resources=lazy(()=>import('./resources').then(module=>({default:module.Resources})));
const HomeEditorial=lazy(()=>import('./home-editorial').then(module=>({default:module.HomeEditorial})));
const loadAuth = () => import("./auth-page");
const loadPublish = () => import("./publish-property");
const loadListings = () => import("./listings");
const loadWelcomeTax = () => import("./welcome-tax");
const loadEnquiry = () => import("./enquiry");
const loadAdmin = () => import("./admin");
const loadProjects = () => import("./projects");
const loadWanted = () => import('./wanted-board');
function warmRoute(href:string){
  const target=new URL(href,location.href);
  const hash=routeHash(target.pathname,target.search,target.hash).slice(1);
  const load=/^(login|register|forgot-password|reset-password|set-password)/.test(hash)?loadAuth:hash.startsWith("propriet")?loadListings:hash.startsWith("taxe-de-bienvenue")?loadWelcomeTax:hash.startsWith("recherches")?loadWanted:hash.startsWith("acheter")||hash.startsWith("vendre")?loadEnquiry:hash.startsWith("admin")?loadAdmin:hash.startsWith("projects")||hash.startsWith("dashboard")?loadProjects:hash.startsWith("publier")?loadPublish:null;
  if(load)void load().catch(()=>{});
}
const PublishProperty = lazy(() => loadPublish().then(module => ({ default: module.PublishProperty })));
const Dashboard = lazy(() => import("./dashboard").then(module => ({ default: module.Dashboard })));
const Projects = lazy(() => loadProjects().then(module => ({default:module.Projects})));
const SellerFlow = lazy(() => import("./seller-flow").then(module => ({default:module.SellerFlow})));
const AdminPage = lazy(() => loadAdmin().then(module => ({ default: module.AdminPage })));
const EnquiryForm = lazy(() => loadEnquiry().then(module => ({ default: module.EnquiryForm })));
const PublicationEntry = lazy(() => loadEnquiry().then(module => ({ default: module.PublicationEntry })));
const ListingsPage = lazy(() => loadListings().then(module => ({ default: module.ListingsPage })));
const WelcomeTaxPage = lazy(() => loadWelcomeTax().then(module => ({ default: module.WelcomeTaxPage })));
const FeaturedProperties = lazy(() => import("./home-listings").then(module => ({ default: module.FeaturedProperties })));
const AuthPage = lazy(() => loadAuth().then(module => ({ default: module.AuthPage })));
const WantedBoard = lazy(() => loadWanted().then(module=>({default:module.WantedBoard})));
const PropertyModelDemo = lazy(() => import('./property-model-demo').then(module=>({default:module.PropertyModelDemo})));

const labels = { fr: "FR", en: "EN", zh: "中文" };
const notices = {
  fr: {
    search: "La recherche de propriétés n’est pas encore disponible.",
    portal: "L’espace client n’est pas encore disponible.",
    form: "Formulaire de démonstration : aucune information ne sera envoyée.",
    sent: "Démonstration terminée. Votre demande n’a pas été envoyée.",
    nav: "Navigation principale",
  },
  en: {
    search: "Property search is not available yet.",
    portal: "The client portal is not available yet.",
    form: "Demo form: no information will be sent.",
    sent: "Demo completed. Your request has not been sent.",
    nav: "Main navigation",
  },
  zh: {
    search: "房源搜索尚未开放。",
    portal: "客户后台尚未开放。",
    form: "演示表单：不会发送任何资料。",
    sent: "演示完成，您的咨询尚未发送。",
    nav: "主导航",
  },
};

function AdsMeasurementSettings() {
  useEffect(() => {
    installGoogleAdsMeasurement({
      origin: 'https://maisonavendreqc.ca',
      tagId: import.meta.env.VITE_GOOGLE_ADS_TAG_ID,
      analyticsId: import.meta.env.VITE_GOOGLE_ANALYTICS_TAG_ID,
      buyer: import.meta.env.VITE_GOOGLE_ADS_BUYER_LABEL,
      seller: import.meta.env.VITE_GOOGLE_ADS_SELLER_LABEL,
      mount: '#ads-measurement-settings',
    });
  }, []);
  return <span id="ads-measurement-settings" />;
}

type InitialPage = {
  article: HTMLElement | null;
  path: string;
  search: string;
  property: HTMLElement | null;
  catalogue: HTMLElement | null;
  mosaic: HTMLElement | null;
  featured: HTMLElement | null;
  rentals: {host: HTMLElement; items: Listing[]} | null;
  editorial: HomeEditorialSeed | null;
  homeEditorial: HTMLElement | null;
  resourcePreview: HTMLElement | null;
  calculatorPreview: HTMLElement | null;
};

function StaticPreview({content, className, busy}: {content: HTMLElement; className?: string;busy?:boolean}) {
  const target = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const host = target.current!;
    // Move the already rendered public HTML into the React loading state.
    host.append(content);
    return () => { if (content.parentElement === host) content.remove(); };
  }, [content]);
  return <div className={className} ref={target} aria-busy={busy||undefined} inert={busy||undefined} />;
}

function App({initialPage}: {initialPage: InitialPage}) {
  const auth = useAuth();
  const [navigation, setNavigation] = useState(() => {
    captureAcquisitionSource();
    return {hash:normalizePublicLocation(), lang:pathLanguage(location.pathname), keepScroll:false};
  });
  const {hash, lang} = navigation;
  const publishing = hash.startsWith("#publier");
  const wanted = hash.startsWith('#recherches');
  const modelDemo = hash==='#visite-3d';
  const catalogue = hash.startsWith("#proprietes") || hash.startsWith("#propriete/");
  const welcomeTax = hash.startsWith("#taxe-de-bienvenue");
  const selling = hash.startsWith("#vendre");
  const dashboard = hash.startsWith("#dashboard");
  const projects = hash.startsWith('#projects') || dashboard;
  const projectId = /^#projects\/([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})(?:\/|$)/i.exec(hash)?.[1] ?? null;
  const editingProject = !!projectId && hash.endsWith('/edit');
  const demo = hash.startsWith("#demo");
  const admin = hash.startsWith("#admin");
  const legalPage = hash === "#privacy" || hash === "#terms";
  const newsletterPreference=/^#newsletter-(confirm|unsubscribe)(?:\?|$)/.test(hash);
  const browsing = hash.startsWith("#acheter") || hash.startsWith("#propriete/");
  const enquiryReference = new URLSearchParams(hash.split('?')[1] || '').get('listing') || '';
  const enquiryPreset=readEnquiryPreset(hash);
  const viewingRequest=readViewingRequest(hash);
  const confidentialRequest=readConfidentialRequest(hash);
  const documentRequest=readDocumentRequest(hash);
  const authRoute = /^#(login|register|forgot-password|reset-password|set-password|auth\/callback)/.test(hash)
    || new URLSearchParams(location.search).has("code") || new URLSearchParams(location.search).has("error")
    || hash.includes("access_token=") || hash.includes("error_description=") || auth.callbackPending;
  const initialRoute = !authRoute && initialPage.path === location.pathname && initialPage.search === location.search;
  let listingPreview;
  if (initialRoute && initialPage.property && hash.startsWith("#propriete/")) {
    listingPreview = <StaticPreview content={initialPage.property} className="static-property" />;
  } else if (initialRoute && initialPage.catalogue && hash.startsWith("#proprietes")) {
    listingPreview = <StaticPreview content={initialPage.catalogue} className="static-catalogue" />;
  }
  if(initialRoute&&initialPage.calculatorPreview&&hash==='#taxe-de-bienvenue'){
    listingPreview=<StaticPreview content={initialPage.calculatorPreview} busy/>;
  }
  if(initialRoute&&initialPage.resourcePreview&&(hash==="#faq"||hash==="#ressources")){
    listingPreview=<StaticPreview content={initialPage.resourcePreview}/>;
  }
  const [menu, setMenu] = useState(false);
  const menuButton=useRef<HTMLButtonElement>(null);
  const header=useRef<HTMLElement>(null);
  useEffect(()=>{
    const close=(event:KeyboardEvent)=>{
      if(event.key==='Escape'&&!event.defaultPrevented){
        if(menu){setMenu(false);menuButton.current?.focus();}
      }
    };
    const outside=(event:PointerEvent)=>{
      if(!(event.target instanceof Node))return;
      if(menu&&!header.current?.contains(event.target))setMenu(false);
    };
    document.addEventListener('keydown',close);
    document.addEventListener('pointerdown',outside);
    return()=>{
      document.removeEventListener('keydown',close);
      document.removeEventListener('pointerdown',outside);
    };
  },[menu]);
  useEffect(()=>{
    if(menu)header.current?.querySelector<HTMLElement>('.public-nav-panel .main-nav > a')?.focus({preventScroll:true});
  },[menu]);
  const [signingOut, setSigningOut] = useState(false);
  const workspacePage = projects || admin || demo;
  useButtonMotion(!workspacePage);
  const marketplaceHome = !authRoute && /^\/(?:en\/?|fr\/?|zh\/?)?$/.test(location.pathname)
    && ['', '#top', '#approche', '#processus', '#parcours', '#home-property-types', '#locations', '#questions'].includes(hash);
  const publicNavLabels = {en:["Buy","Sell","Menu"],fr:["Acheter","Vendre","Menu"],zh:["买房","卖房","菜单"]}[lang];
  const rentalHref=catalogueHref(lang,"transaction=rent");
  const activeTransaction=new URLSearchParams(hash.split("?")[1]).get("transaction");
  const navHrefs = [catalogueHref(lang,"transaction=sale"), "#publier"];
  const resourcesLabel = { fr: "Ressources", en: "Resources", zh: "资源" }[lang];
  useEffect(()=>{
    const publicView=!hash||['#top','#approche','#processus','#parcours','#locations','#questions'].includes(hash)||catalogue||welcomeTax;
    if(!auth.loading&&!auth.error&&!authRoute&&!auth.staffRole&&publicView)void trackSiteVisit();
  },[auth.loading,auth.error,auth.staffRole,authRoute,hash,catalogue,welcomeTax]);
  useEffect(() => {
    let lastAddress = location.href;
    const change = (event:Event) => {
      warmRoute(location.hash);
      const nextHash=normalizePublicLocation();
      // Gallery history entries are used to close the overlay on Back.
      if (event.type === 'popstate' && location.href === lastAddress) return;
      lastAddress = location.href;
      const nextLang=pathLanguage(location.pathname);
      startTransition(()=>setNavigation({hash:nextHash,lang:nextLang,keepScroll:event.type===catalogueLocationChanged}));
      setMenu(false);
    };
    const resume = (event:PageTransitionEvent) => { if (event.persisted) scrollToPageStart(); };
    const intent=(event:Event)=>{const anchor=(event.target as Element)?.closest?.("a[href]");if(anchor)warmRoute(anchor.getAttribute("href")||"");};
    const follow=(event:MouseEvent)=>{
      const target=(event.target as Element|null);
      if(!event.defaultPrevented&&target?.closest('.home-seller-copy a[href$="#publier"]')){
        trackSellerFunnelEvent('seller_offer_cta_clicked',pathLanguage(location.pathname));
      }
      const specialist=target?.closest<HTMLElement>('[data-specialist-referral]')?.dataset.specialistReferral;
      if(!event.defaultPrevented&&(specialist==='hotel-motel'||specialist==='daycare'))void trackEngagement(specialist==='hotel-motel'?'specialist_motel_referral':'specialist_daycare_referral');
      const href=inSiteHref(event);
      if(href){event.preventDefault();if(target?.closest(".listing-back"))returnToResults(href);else openInSite(href);}
    };
    warmRoute(location.hash);
    addEventListener("hashchange", change);
    addEventListener("popstate", change);
    addEventListener(catalogueLocationChanged, change);
    addEventListener('pageshow', resume);
    document.addEventListener("pointerdown",intent,{passive:true});document.addEventListener("pointerover",intent);document.addEventListener("focusin",intent);document.addEventListener("click",follow);
    return () => {removeEventListener("hashchange", change);removeEventListener("popstate", change);removeEventListener(catalogueLocationChanged, change);removeEventListener('pageshow', resume);document.removeEventListener("pointerdown",intent);document.removeEventListener("pointerover",intent);document.removeEventListener("focusin",intent);document.removeEventListener("click",follow);};
  }, []);
  useLayoutEffect(() => { history.scrollRestoration = 'manual'; }, []);
  useEffect(() => {
    if (hash !== "#faq" && !hash.startsWith("#ressources") && !hash.startsWith("#propriete/") && !/^#proprietes\?(?:.*&)?ville=/.test(hash)) updateSeo(lang,hash);
  }, [lang,hash]);
  useLayoutEffect(() => {
    if (!navigation.keepScroll) scrollToPageStart();
  }, [navigation]);
  return (
    <>
      {signingOut && <p className="account-session" role="status">{{ fr: "Enregistrement et déconnexion…", en: "Saving and signing out…", zh: "正在保存并退出…" }[lang]}</p>}
      <div inert={signingOut} className={auth.user ? "signed-in" : undefined}>
      <ProjectProvider key={auth.user?.id ?? "guest"} projectId={projectId}>
      <header ref={header} className={`site-header public-site-header ${hash.startsWith("#proprietes") || viewingRequest || confidentialRequest ? 'compact-mobile-header' : ''}`}>
        <a className="nav-home" href={homePath(lang)} aria-current={!hash || hash === "#top" ? "page" : undefined} onClick={() => setMenu(false)}><span className="nav-brand-name">Maison à vendre <strong>Québec</strong></span></a>
        <div className={`public-nav-panel${menu ? " is-open" : ""}`}>
        <nav
          id="main-navigation"
          className={`main-nav ${menu ? "is-open" : ""}`}
          aria-label={notices[lang].nav}
        >
          <a href={rentalHref} aria-current={catalogue&&activeTransaction==="rent"?"page":undefined} onClick={()=>setMenu(false)}>{homeRentalCopy[lang].navigation}</a>
          {([0,1,'resources'] as const).map(item => item === 'resources' ? (
            <ResourcesMenu key={item} lang={lang} active={hash === "#faq" || hash.startsWith("#ressources") || welcomeTax} onNavigate={() => setMenu(false)}/>
          ) : (
            <a key={item} className={item === 1 ? "nav-publish" : undefined}
              href={navHrefs[item]} onClick={() => setMenu(false)}
              aria-current={(item === 0 && catalogue && activeTransaction!=="rent") || (item === 1 && publishing) ? "page" : undefined}>
              {publicNavLabels[item]}
            </a>
          ))}
          <a
            className="mobile-workspace-link"
            href="#publier"
            onClick={() => setMenu(false)}
          >
            {
              {
                fr: "Publier une annonce",
                en: "Publish a listing",
                zh: "发布房源",
              }[lang]
            }
          </a>
        </nav>
        <div className="header-actions">
          <div className="language-switch" aria-label={{en:'Language',fr:'Langue',zh:'语言'}[lang]}>
            <Earth aria-hidden="true" />
            {(Object.keys(labels) as Language[]).map((l) => (
              <a
                key={l}
                href={languageHref(l,location.pathname,location.search,location.hash)}
                lang={l}
                className={lang === l ? "active" : ""}
                aria-current={lang === l ? "page" : undefined}
              >
                {labels[l]}
              </a>
            ))}
          </div>
          {auth.user ? <HeaderAccount lang={lang} onLeavingChange={setSigningOut} /> : <a className="header-login" href="#login" onClick={() => setMenu(false)}><KeyRound size={17} aria-hidden="true" />{{ fr: "Mon compte", en: "My account", zh: "用户中心" }[lang]}</a>}
        </div>
        </div>
        <button
            ref={menuButton}
            className="menu-button"
            type="button"
            onClick={() => setMenu(!menu)}
            aria-label={menu?{en:'Close menu',fr:'Fermer le menu',zh:'关闭菜单'}[lang]:{en:'Open menu',fr:'Ouvrir le menu',zh:'打开菜单'}[lang]}
            aria-expanded={menu}
            aria-controls="main-navigation"
          >
            {menu ? <X /> : <Menu />}<span>{publicNavLabels[2]}</span>
          </button>
      </header>
        {(auth.user || dashboard || admin || authRoute) && <AccountSession lang={lang} />}
        <SiteUpdate lang={lang}/>
        <main className={marketplaceHome ? "marketplace-page" : workspacePage ? undefined : "public-page-content"}>
          <WorkspaceErrorBoundary key={initialPage.property && listingPreview ? "initial-property" : undefined} lang={lang} fallback={listingPreview}><Suspense fallback={listingPreview ?? <LoadingWorkspace lang={lang} />}>
          {authRoute ? <AuthPage lang={lang} /> : admin ? <AdminPage lang={lang} /> : newsletterPreference ? <NewsletterPreference key={hash} lang={lang} hash={hash}/> : legalPage ? <LegalPage lang={lang} kind={hash === "#privacy" ? "privacy" : "terms"} /> : wanted ? <WantedBoard lang={lang}/> : modelDemo ? <PropertyModelDemo lang={lang}/> : demo ? <ProjectProvider mode="demo"><Dashboard lang={lang} /></ProjectProvider> : publishing ? <PublishProperty lang={lang} /> : welcomeTax ? <WelcomeTaxPage key={hash} lang={lang} hash={hash}/> : catalogue ? <ListingsPage lang={lang} hash={hash} handoffReady={!auth.loading} metricsReady={!auth.loading&&!auth.error&&!auth.staffRole&&!authRoute} loadingPreview={listingPreview} /> : selling ? <PublicationEntry lang={lang} /> : projects ? (
            auth.loading ? <LoadingWorkspace lang={lang} /> : !auth.user ? <AuthPage lang={lang} /> : !projectId ? <Projects lang={lang}/> : <PrivateWorkspace lang={lang}>{editingProject?<SellerFlow key={projectId} lang={lang}/>:<Dashboard key={projectId} lang={lang} />}</PrivateWorkspace>
          ) : browsing ? auth.loading ? <LoadingWorkspace lang={lang}/> : <EnquiryForm key={`buyer-${enquiryReference}-${enquiryPreset}-${confidentialRequest}-${viewingRequest}-${documentRequest}-${readCalculatorAmount(hash,"buyer")}`} kind="buyer" lang={lang} initialAmount={readCalculatorAmount(hash,"buyer")} listingReference={enquiryReference} initialPropertyType={enquiryPreset} confidentialRequest={confidentialRequest} viewingRequest={viewingRequest} documentRequest={documentRequest} onContinue={() => {location.hash="proprietes";}} /> : hash.startsWith("#ressources/") && initialPage.article ? <StaticPreview content={initialPage.article} /> : hash === "#faq" ? <FaqSection page="hub" lang={lang}/> : hash === "#ressources" ? <Resources lang={lang} title={resourcesLabel} /> : <Home lang={lang} initialPage={initialRoute ? initialPage : undefined} />}
          </Suspense></WorkspaceErrorBoundary>
        </main>
      {!workspacePage && <LiveSiteFooter lang={lang} seed={initialPage.editorial} allowMeasurement={!authRoute&&!newsletterPreference} />}
      <NewsletterGate lang={lang} eligible={!authRoute&&!admin&&!projects&&!demo&&!publishing&&!selling&&!hash.startsWith('#acheter')&&!auth.loading&&!auth.staffRole&&!legalPage&&!newsletterPreference}/>
      </ProjectProvider>
      </div>
    </>
  );
}

function LegalPage({lang,kind}:{lang:Language;kind:'privacy'|'terms'}) {
  const content={
    fr:{privacy:['Confidentialité','Les renseignements soumis dans les formulaires servent à répondre à votre demande et à communiquer avec vous à ce sujet. Les coordonnées de contact d’une annonce restent privées; seuls les détails immobiliers et photos autorisés sont rendus publics après examen. Ne transmettez pas de documents financiers ni de renseignements sensibles. Pour demander l’accès, la correction ou le retrait de vos renseignements, écrivez à info@maisonavendreqc.ca.'],terms:['Conditions d’utilisation','Le catalogue peut contenir des annonces fournies par des vendeurs; vérifiez les renseignements et disponibilités directement avant toute décision. Une demande de contact n’est ni une offre d’achat, ni un mandat de courtage, ni une commande de service. Aucun paiement en ligne ou forfait payant n’est actuellement proposé. Une annonce n’est publiée qu’après examen et autorisation distincte.']},
    en:{privacy:['Privacy policy','Information submitted through forms is used to respond to your request and contact you about it. Contact details for a listing remain private; only approved property details and photos are made public after review. Do not send financial documents or sensitive information. To request access, correction or removal of your information, email info@maisonavendreqc.ca.'],terms:['Terms of use','The catalogue may contain seller-provided listings; verify details and availability directly before making a decision. A contact request is not an offer to purchase, a brokerage contract or an order for a service. Online payments and paid packages are not currently offered. Listings are published only after review and separate authorization.']},
    zh:{privacy:['隐私政策','表单中提交的信息用于回复您的需求并就此与您联系。房源联系信息保持私密；只有经过审核并获准的房屋资料和照片才会公开。请勿提交财务文件或敏感信息。如需查询、更正或删除个人信息，请发邮件至 info@maisonavendreqc.ca。'],terms:['使用条款','房源目录可能包含卖家提供的信息；作出决定前，请直接核实资料和房源状态。提交联系需求不构成购房报价、经纪委托或服务订单。目前网站不提供在线付款或付费套餐。房源须经审核及另行授权后才会发布。']}
  }[lang][kind];
  return <section className="legal-page"><a href="#top">← {{fr:'Accueil',en:'Home',zh:'首页'}[lang]}</a><h1>{content[0]}</h1><p>{content[1]}</p>{kind==='terms'&&<div className="free-listing-terms" id="free-listing"><h2>{freeListingCopy[lang].termsTitle}</h2><ol>{freeListingCopy[lang].terms.map(item=><li key={item}>{item}</li>)}</ol><p><a href="#publier">{publicationCopy[lang].publish} →</a></p></div>}{kind==='privacy'&&<><h2>{{en:'Anonymous wanted cards and private replies',fr:'Recherches anonymes et réponses privées',zh:'匿名求购卡与私密回复'}[lang]}</h2><p>{{en:'With your separate consent, the structured conditions in a wanted card are published after review. Your name, account identifier and email are not displayed on the public card. Replies are visible to the requester, their sender and authorized staff. You can withdraw your card from My wanted cards; it also expires after 90 days. Return to your cards to read replies; this feature does not automatically send notification emails.',fr:'Avec votre consentement distinct, les critères structurés d’une recherche sont publiés après examen. Votre nom, identifiant de compte et courriel ne figurent pas sur la carte publique. Les réponses sont visibles par le demandeur, leur auteur et l’équipe autorisée. Vous pouvez retirer votre carte dans Mes recherches; elle expire aussi après 90 jours. Revenez dans vos recherches pour lire les réponses; cette fonction n’envoie pas automatiquement de courriels.',zh:'经您另行同意，求购卡中的结构化条件会在审核后公开；公开卡片不显示姓名、账号标识或邮箱。回复仅对求购者、回复发送者及获授权团队可见。您可以在“我的求房”中撤回卡片，卡片也会在90天后到期。请返回求购板查看回复，此功能不会自动发送通知邮件。'}[lang]}</p></>}{kind==='privacy'&&<><h2>{{en:'Visit and channel counts',fr:'Comptage des visites et des sources',zh:'访问与渠道统计'}[lang]}</h2><p>{{en:'We record aggregate counts by broad source for visits, visible property cards, property views, searches, favorites, comparisons, form starts, calculator use and specialist referrals. The reporting service also counts completed enquiries and listing submissions from their recorded transactions. This does not send your full URL, search sentence or contact fields to visit analytics. Limited channel labels and a short event ledger are stored only within this tab and used in fixed 30-minute windows. Automatic visit events respect Do Not Track and Global Privacy Control. The server processes the connection IP into a daily hash for abuse limits; confirmed enquiries are counted separately as operational records. Counts may include internal testing and are not unique people.',fr:'Nous comptons par source générale les visites, les cartes d’annonces visibles, les consultations, les recherches, les favoris, les comparaisons, les débuts de formulaires, l’utilisation des calculateurs et les renvois vers les sites spécialisés. Le service de rapport compte aussi les demandes et les soumissions d’annonces confirmées à partir des opérations enregistrées. Les statistiques de visite ne reçoivent ni l’URL complète, ni la phrase de recherche, ni les coordonnées. Des étiquettes de source limitées et un petit registre d’événements sont conservés dans cet onglet et utilisés par fenêtres fixes de 30 minutes. Les événements automatiques respectent Do Not Track et Global Privacy Control. Le serveur transforme l’adresse IP de connexion en empreinte quotidienne pour limiter les abus; les demandes confirmées sont comptées séparément comme opérations. Les comptes peuvent inclure des essais internes et ne représentent pas des personnes uniques.',zh:'我们按大类来源累计访问、可见房源卡片曝光、房源浏览、搜索、收藏、对比、开始填写表单、计算器互动及转至专业网站的次数。报告服务还依据已记录的业务操作统计确认收到的咨询和房源提交。访问统计不接收完整网址、找房句子或联系字段。有限渠道标记和简短事件记录仅保存在当前标签页，归因与去重使用固定30分钟窗口；自动访问事件尊重Do Not Track和Global Privacy Control。服务器为防滥用将连接IP转换为每日哈希，已确认咨询另作业务记录计数。统计可能包含内部测试，不代表独立访客人数。'}[lang]}</p></>}{kind==='privacy'&&<><h2>{{en:'Property alert subscriptions',fr:'Abonnements aux alertes immobilières',zh:'房产提醒订阅'}[lang]}</h2><p>{{en:'When subscriptions are available, we store the email address and language you provide, your consent request, confirmation and withdrawal. We send a confirmation link before enabling alerts. You may withdraw using the unsubscribe link. The mail provider receives your email for delivery. Confirmed subscriptions are counted in aggregate operational reporting.',fr:'Lorsque les abonnements sont disponibles, nous conservons l’adresse courriel et la langue fournies, la demande de consentement, la confirmation et le retrait. Nous envoyons un lien de confirmation avant d’activer les alertes. Vous pouvez vous désabonner au moyen du lien prévu. Le fournisseur de courriel reçoit votre adresse pour effectuer les envois. Les abonnements confirmés sont comptés dans les rapports opérationnels agrégés.',zh:'订阅功能可用时，我们会保存您提交的邮箱和语言，以及同意申请、确认和撤回记录。启用提醒前会发送确认链接，您可使用退订链接随时撤回。邮件服务商会为发送邮件而接收该邮箱。已确认的订阅仅作汇总业务统计。'}[lang]}</p></>}</section>;
}

function HeaderAccount({lang,onLeavingChange}:{lang:Language;onLeavingChange:(value:boolean)=>void}) {
  const auth=useAuth(); const p=useProject(); const [leaving,setLeaving]=useState(false); const [error,setError]=useState("");
  const copy={fr:{account:"Mon compte",logout:"Déconnexion",busy:"Enregistrement…",failed:"Enregistrement impossible. Ouvrez votre espace et réessayez."},en:{account:"My account",logout:"Sign out",busy:"Saving…",failed:"Could not save. Open your workspace and retry."},zh:{account:"用户中心",logout:"退出登录",busy:"正在保存…",failed:"保存失败，请进入工作台重试。"}}[lang];
  async function leave(){if(leaving||p.busy)return;setLeaving(true);onLeavingChange(true);setError("");try{if(!p.isDemo&&p.project&&(p.saveState==="dirty"||p.saveState==="saving"||p.error)&&!await p.saveNow()){setError(copy.failed);return;}await auth.signOut();location.hash="login";}catch{setError(copy.failed);}finally{setLeaving(false);onLeavingChange(false);}}
  return <div className="header-account"><a className="header-account-info" href={auth.staffRole ? "#admin" : "#dashboard"} title={auth.user?.email||undefined}><KeyRound size={17} aria-hidden="true"/><span>{auth.staffRole ? ({fr:"Administration",en:"Administration",zh:"管理后台"}[lang]) : copy.account}</span></a><button className="header-logout" type="button" disabled={leaving||p.busy} onClick={()=>void leave()}>{leaving?copy.busy:copy.logout}</button>{error&&<span className="header-account-error" role="alert">{error}</span>}</div>;
}

function LoadingWorkspace({ lang }: { lang: Language }) {
  const [visible,setVisible]=useState(false);
  useEffect(()=>{const timer=setTimeout(()=>setVisible(true),180);return ()=>clearTimeout(timer);},[]);
  if(!visible)return <div className="workspace-loading" aria-hidden="true"/>;
  return <div className="workspace-loading" role="status">{{ fr: "Chargement de votre espace…", en: "Loading your workspace…", zh: "正在载入您的工作台…" }[lang]}</div>;
}

function PrivateWorkspace({ lang, children }: { lang: Language; children: React.ReactNode }) {
  const p = useProject();
  if (p.loading) return <LoadingWorkspace lang={lang} />;
  if (!p.project) return <div className="workspace-loading"><ProjectStatus lang={lang} /></div>;
  return <>{children}</>;
}

function AccountSession({ lang }: { lang: Language }) {
  const auth = useAuth();
  const t = (fr: string, en: string, zh: string) => ({ fr, en, zh })[lang];
  const authIssue = auth.error && <span role="alert">
    {t("Impossible de vérifier votre compte. Réessayez.", "We could not verify your account status. Please retry.", "无法确认您的账号状态，请重试。")}
    <button type="button" disabled={auth.loading} onClick={() => void auth.refreshAuth()}>{auth.loading ? t("Vérification…", "Checking…", "正在检查…") : t("Réessayer", "Retry", "重试")}</button>
  </span>;
  return authIssue ? <div className="account-session">{authIssue}</div> : null;
}

function LiveHomeEditorial({lang,seed,preview}: {lang:Language; seed?:HomeEditorialSeed|null; preview?:HTMLElement|null}) {
  const [live,setLive] = useState<{lang:Language;articles:HomeEditorialSeed['articles']}>();
  useEffect(()=>{
    // The generated homepage and resource index come from the same build.
    if(seed?.lang===lang)return;
    const controller = new AbortController();
    void fetch(resourceIndexPath,{signal:controller.signal,cache:'no-cache'})
      .then(response=>response.ok?response.json():Promise.reject())
      .then(index=>{if(!controller.signal.aborted && Array.isArray(index))setLive({lang,articles:selectHomeResources(index,lang).slice(0,3)});})
      .catch(()=>{});
    return ()=>controller.abort();
  },[lang,seed]);
  return <Suspense fallback={preview?<StaticPreview content={preview}/>:null}><HomeEditorial lang={lang} articles={live?.lang===lang?live.articles:seed?.lang===lang?seed.articles:[]}/></Suspense>;
}

function LiveSiteFooter({lang, seed, allowMeasurement}: {
  lang: Language;
  seed: HomeEditorialSeed | null;
  allowMeasurement: boolean;
}) {
  const live = usePublicListings();
  const cities = live.loading || live.error ? seed?.cities ?? [] : cityPages(live.items).slice(0, 3);
  const {pathname, search, hash} = location;
  const languageLinks = {
    fr: languageHref('fr', pathname, search, hash),
    en: languageHref('en', pathname, search, hash),
    zh: languageHref('zh', pathname, search, hash),
  };
  return <SiteFooter lang={lang} cities={cities} languageLinks={languageLinks}
    settings={allowMeasurement ? <AdsMeasurementSettings /> : undefined} />;
}

function Home({ lang, initialPage }: { lang: Language; initialPage?: InitialPage }) {
  const [transaction,setTransaction]=useState<HomeTransaction>('');
  const featuredRegion = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!featuredRegion.current || typeof ResizeObserver === 'undefined') return;
    // The listings sit above this anchor. Their loading state can be much shorter than the results.
    const observer = new ResizeObserver(() => {
      if (location.hash === '#processus') {
        document.getElementById('processus')?.scrollIntoView({block:'start',behavior:'instant'});
      }
    });
    observer.observe(featuredRegion.current);
    return () => observer.disconnect();
  }, []);
  const mosaicPreview = initialPage?.mosaic ? <StaticPreview content={initialPage.mosaic} className="static-mosaic-host" /> : undefined;
  const rentals=initialPage?.rentals;
  const canUseFeaturedPreview=transaction===''||(transaction==='sale'&&!!rentals);
  const featuredPreview = initialPage?.featured && canUseFeaturedPreview ? <StaticPreview content={initialPage.featured} /> : undefined;
  return (
    <>
      <HomeOfferAnnouncement lang={lang}/>
      <HomeSearchHero lang={lang} mosaicPreview={mosaicPreview} transaction={transaction} setTransaction={setTransaction}/>
      <div ref={featuredRegion}>
        {rentals&&<InitialRentals lang={lang} content={rentals} hidden={transaction==='sale'}/>}
        <WorkspaceErrorBoundary lang={lang} fallback={featuredPreview}>
          <Suspense fallback={featuredPreview ?? <div className="featured-loading" role="status">{publicationCopy[lang].loading}</div>}><FeaturedProperties lang={lang} loadingPreview={featuredPreview} salesOnly={!!rentals} transaction={transaction}/></Suspense>
        </WorkspaceErrorBoundary>
      </div>
      <HomePropertyCollections lang={lang}/>
      <LiveHomeEditorial lang={lang} seed={initialPage?.editorial} preview={initialPage?.homeEditorial}/>
    </>
  );
}

function InitialRentals({lang, content, hidden}: {lang:Language;content:NonNullable<InitialPage['rentals']>;hidden:boolean}) {
  const wrapper=useRef<HTMLDivElement>(null);
  useLayoutEffect(()=>{
    const parent=wrapper.current!;
    parent.append(content.host);
    return ()=>{if(content.host.parentElement===parent)content.host.remove();};
  },[content]);
  useEffect(()=>{
    let active=true;
    let detach:(()=>void)|undefined;
    void import('./home-rentals-client').then(({attachHomeRentals})=>{
      if(active)detach=attachHomeRentals(content.host,lang,content.items);
    }).catch(()=>{/* Keep the working public listing links if the client chunk fails. */});
    return ()=>{active=false;detach?.();};
  },[content,lang]);
  return <div ref={wrapper} hidden={hidden}/>;
}

if (["www.maisonavendreqc.ca", "proprieteenvente.ca", "www.proprieteenvente.ca"].includes(location.hostname)) {
  location.replace(`https://maisonavendreqc.ca${location.pathname}${location.search}${location.hash}`);
} else {
  const container = document.getElementById("root")!;
  let editorial: HomeEditorialSeed | null = null;
  const editorialSeed = document.getElementById("home-editorial-seed");
  if (editorialSeed?.textContent) {
    try { editorial = JSON.parse(editorialSeed.textContent); } catch { /* Use the current resource index instead. */ }
  }
  const rentalsHost=container.querySelector<HTMLElement>('[data-home-rentals]');
  let rentals: InitialPage['rentals']=null;
  if(rentalsHost){
    try {
      const items=JSON.parse(document.getElementById('home-rentals-seed')?.textContent||'null');
      if(Array.isArray(items)&&items.length)rentals={host:rentalsHost,items};
    } catch { /* Use the combined listing preview. */ }
  }
  const resourceMain=container.querySelector<HTMLElement>(":scope > main.resources-hub");
  let resourcePreview=container.querySelector<HTMLElement>(":scope > main > .faq-hub");
  if(resourceMain){
    resourcePreview=document.createElement("div");
    resourcePreview.className=resourceMain.className;
    resourcePreview.append(...resourceMain.childNodes);
  }
  const initialPage: InitialPage = {
    editorial,
    homeEditorial:container.querySelector(":scope > main.static-home .home-editorial"),
    resourcePreview,
    calculatorPreview:container.querySelector(':scope > main > .welcome-tax-page'),
    article: container.querySelector('article.resource-story'),
    path: location.pathname,
    search: location.search,
    property: container.querySelector(":scope > main.static-property > .static-property-content"),
    catalogue: container.querySelector(":scope > main.static-catalogue > .static-catalogue-content"),
    mosaic: container.querySelector(":scope > main.static-home .static-home-mosaic"),
    featured: container.querySelector(rentals?".static-home-listings > #proprietes":":scope > main.static-home > .static-home-listings"),
    rentals,
  };
  // Begin the public catalogue read and lazy route load before React mounts.
  // The shared request cache lets the catalogue and footer reuse the same response.
  const initialHash=routeHash(location.pathname,location.search,location.hash);
  if(initialHash.startsWith("#proprietes")||initialHash.startsWith("#propriete/")){
    void loadPublicListings().catch(()=>{});
  }
  warmRoute(location.href);
  const root = createRoot(container);
  root.render(
    <React.StrictMode>
      <AuthProvider>
        <App initialPage={initialPage} />
      </AuthProvider>
    </React.StrictMode>,
  );
  if (import.meta.hot) import.meta.hot.dispose(() => root.unmount());
}

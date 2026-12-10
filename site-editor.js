(() => {
 const records=window.studioCaseData;
 const legacy=new Set(['emilia-motion-preview-e84idk5ty-eminyachan.vercel.app','emilia-motion-preview-u6osq87a3-eminyachan.vercel.app']);
 const bundled=new Set(["/assets/15.webp", "/assets/5.webp", "/assets/about-portrait.js", "/assets/about.webp", "/assets/case-covers/behance-brand-01.webp", "/assets/case-covers/behance-brand-02.webp", "/assets/case-covers/behance-brand-03.webp", "/assets/case-covers/behance-portfolio-08.webp", "/assets/case-covers/behance-portfolio-09.webp", "/assets/case-covers/behance-posters-01.webp", "/assets/case-covers/behance-posters-02.webp", "/assets/case-covers/behance-posters-03.webp", "/assets/case-covers/behance-sketching-05.webp", "/assets/case-covers/drive-portfolio-digital-drawing-01.webp", "/assets/case-covers/drive-portfolio-digital-drawing-02.webp", "/assets/case-covers/drive-portfolio-digital-drawing-03.webp", "/assets/case-covers/drive-portfolio-digital-drawing-04.webp", "/assets/case-covers/drive-portfolio-emilia-stationery-01.webp", "/assets/case-covers/drive-portfolio-exhibition-merchandise-01.webp", "/assets/case-covers/drive-portfolio-exhibition-merchandise-02.webp", "/assets/case-covers/drive-portfolio-exhibition-merchandise-03.webp", "/assets/case-covers/drive-portfolio-exhibition-merchandise-04.webp", "/assets/case-covers/drive-portfolio-exhibition-merchandise-08.webp", "/assets/case-covers/drive-portfolio-food-product-packaging-01.webp", "/assets/case-covers/drive-portfolio-food-product-packaging-02.webp", "/assets/case-covers/drive-portfolio-food-product-packaging-03.webp", "/assets/case-covers/drive-portfolio-food-product-packaging-04.webp", "/assets/case-covers/drive-portfolio-food-product-packaging-06.webp", "/assets/case-covers/drive-portfolio-illustrated-collectibles-01.webp", "/assets/case-covers/drive-portfolio-landscape-photography-01.webp", "/assets/case-covers/drive-portfolio-landscape-photography-02.webp", "/assets/case-covers/drive-portfolio-macarol-house-01.webp", "/assets/case-covers/drive-portfolio-nw-campaign-web-01.webp", "/assets/case-covers/drive-portfolio-nw-corporate-01.webp", "/assets/case-covers/drive-portfolio-nw-corporate-02.webp", "/assets/case-covers/drive-portfolio-nw-corporate-03.webp", "/assets/case-covers/drive-portfolio-nw-corporate-04.webp", "/assets/case-covers/drive-portfolio-poster-design-01.webp", "/assets/case-covers/drive-portfolio-sme-brochure-01.webp", "/assets/case-covers/drive-portfolio-sme-brochure-02.webp", "/assets/case-covers/drive-portfolio-studio-character-01.webp", "/assets/case-covers/drive-portfolio-studio-character-02.webp", "/assets/case-covers/drive-portfolio-studio-character-03.webp", "/assets/case-covers/drive-portfolio-studio-character-04.webp", "/assets/case-covers/drive-portfolio-studio-character-05.webp", "/assets/case-covers/portfolio-2026-bif-0.webp", "/assets/case-covers/portfolio-2026-bif-1.webp", "/assets/case-covers/portfolio-2026-bif-2.webp", "/assets/case-covers/portfolio-2026-bif-3.webp", "/assets/case-covers/portfolio-2026-corporate-0.webp", "/assets/case-covers/portfolio-2026-corporate-2.webp", "/assets/case-covers/portfolio-2026-flexipay-0.webp", "/assets/case-covers/portfolio-2026-flexipay-1.webp", "/assets/case-covers/portfolio-2026-flexipay-2.webp", "/assets/case-covers/portfolio-2026-flexipay-3.webp", "/assets/case-covers/portfolio-2026-landing-0.webp", "/assets/case-covers/portfolio-2026-mockup-2.webp", "/assets/case-covers/portfolio-2026-packaging-0.webp", "/assets/case-covers/portfolio-2026-packaging-1.webp", "/assets/case-covers/portfolio-2026-print-0.webp", "/assets/case-covers/portfolio-2026-smartpay-0.webp", "/assets/case-covers/portfolio-2026-training-3.webp", "/assets/case-covers/portfolio-2026-training-4.webp", "/assets/case-covers/portfolio-2026-training-5.webp", "/assets/case-covers/portfolio-2026-training-6.webp", "/assets/case-covers/portfolio-2026-training-7.webp", "/assets/case-covers/portfolio-2026-training-8.webp", "/assets/case-covers/work-website-home.webp", "/assets/case-covers/work-xhs-9445.webp", "/assets/case-covers/work-xhs-9446.webp", "/assets/case-covers/work-xhs-9447.webp", "/assets/emilia-about-motion.mp4", "/assets/emilia-about-portrait.webp", "/assets/emilia.css", "/assets/inline-pricing.js", "/assets/mark.svg", "/assets/monochrome-cases.css", "/assets/social/02.webp", "/assets/social/06.webp", "/assets/social/08.webp", "/assets/social/10.webp", "/assets/social/14.webp", "/assets/social/15.webp", "/assets/social/16.webp", "/assets/social/17.webp", "/assets/social/18.webp", "/assets/social/25.webp", "/assets/social/27.webp", "/assets/social/28.webp", "/assets/studio-cloud-objects.svg", "/assets/studio-cloud-scene.css", "/assets/studio-glass.css", "/assets/studio-gradient-original.png", "/assets/emilia-home-portrait.webp", "/assets/studio-cloud-gradient.webp", "/assets/inter.woff2"]);
 const localAsset=s=>{try{const u=new URL(s,location.origin);return legacy.has(u.hostname)&&bundled.has(u.pathname)?u.pathname+u.search+u.hash:s}catch{return s}};

 const val=(selector,value)=>{if(typeof value==='string'){const n=document.querySelector(selector);if(n&&n.textContent!==value)n.textContent=value}};
 const setImage=(selector,value)=>{if(typeof value==='string'&&value){const n=document.querySelector(selector);if(n&&n.getAttribute('src')!==value)n.src=value}};
 const titleWords=(lang,s)=>{
  if(typeof s!=='string'||!s)return;
  const node=document.querySelector('#process h2'), els=[...node.querySelectorAll('.word .'+lang)];
  if(els.length!==2||els.map(e=>e.textContent).join(lang==='en'?' ':'')===s)return;
  const cut=lang==='en'?s.lastIndexOf(' '):Math.min(s.length,Math.ceil(s.length/2));
  els[0].textContent=cut>0?s.slice(0,cut):s;els[1].textContent=cut>0?s.slice(cut).trimStart():'';
 };
 async function sync(){
  try{
   // Skip the CDN freshness window for the owner immediately after a save.
   let latest='';
   try{latest=localStorage.getItem('emilia-preview-content-v')||''}catch{}
   const url='/api/editor?action=public'+(latest?'&v='+encodeURIComponent(latest):'');
   const r=await fetch(url,{credentials:'omit',signal:AbortSignal.timeout(5500)});
   if(!r.ok)return;
   const {content}=await r.json(), f=content?.fields, cases=content?.cases;
   if(!f||!cases)return;
   window.studioMotionSet?.(content.motion);
   titleWords('en',f.heroTitleEn);titleWords('zh',f.heroTitleZh);
   val('.hero-copy p .en',f.heroTextEn);val('.hero-copy p .zh',f.heroTextZh);
   val('#about h2 .en',f.aboutTitleEn);val('#about h2 .zh',f.aboutTitleZh);
   val('#about p .en',f.aboutTextEn);val('#about p .zh',f.aboutTextZh);
   val('#contact h2 .en',f.contactTitleEn);val('#contact h2 .zh',f.contactTitleZh);
   setImage('.intro-portrait',localAsset(f.heroImage));
   const alts=globalThis.studioAltWorkKeys||[];
   for(const [slug,input] of Object.entries(cases)){
    const c={...input,media:input.media.map(localAsset)};
    if(!records?.[slug])continue;
    Object.assign(records[slug],c);
    const card=document.querySelector('[data-project="'+CSS.escape(slug)+'"]');
    if(card){
     const en=card.querySelector('.en'),zh=card.querySelector('.zh'),im=card.querySelector('img');
     if(en&&en.textContent!==c.title)en.textContent=c.title;if(zh&&zh.textContent!==c.zh)zh.textContent=c.zh;
     if(im&&c.media[0]&&im.getAttribute('src')!==c.media[0])im.src=c.media[0];
    }
    const i=alts.indexOf(slug);
    if(i>=0&&typeof followupWorks!=='undefined'){
     Object.assign(followupWorks[i],c);
     const node=cardNodes[i];if(node){node.firstElementChild.style.backgroundImage='url('+JSON.stringify(c.media[0])+')';delete node.dataset.workSet}
    }
   }
   document.dispatchEvent(new Event('studio-content'));
   if(typeof layout==='function')layout();
  }catch{/* Static content stays visible if the editor store is temporarily unavailable. */}
 }
 sync();
})();

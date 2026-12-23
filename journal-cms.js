/* Dynamic articles use only the public, revision-checked journal payload. */
(function(){
  'use strict';
  const origin='https://riganrootsroutes.com';
  const languages={en:'English',de:'Deutsch',ja:'日本語'};
  const strings={
    en:{journal:'Travel journal',read:'Read the guide',experiences:'Experiences',regions:'Destinations',plan:'Plan your trip',back:'All travel guides',contact:'Contact',privacy:'Privacy notice',loading:'Loading article…',unavailable:'The article is temporarily unavailable.',missing:'This article is not published or could not be found.',retry:'Try again',cta:'Shape your own Nepal journey',ctaCopy:'Tell us about your interests, dates and travel style. We can discuss a journey that fits.'},
    de:{journal:'Reisejournal',read:'Zum Reiseführer',experiences:'Erlebnisse',regions:'Reiseziele',plan:'Reise planen',back:'Alle Reiseführer',contact:'Kontakt',privacy:'Datenschutzhinweis',loading:'Artikel wird geladen…',unavailable:'Der Artikel ist vorübergehend nicht verfügbar.',missing:'Dieser Artikel ist nicht veröffentlicht oder wurde nicht gefunden.',retry:'Erneut versuchen',cta:'Gestalten Sie Ihre persönliche Nepalreise',ctaCopy:'Erzählen Sie uns von Ihren Interessen, Reisedaten und Reisewünschen. Gemeinsam besprechen wir eine passende Reise.'},
    ja:{journal:'ネパール旅行ジャーナル',read:'ガイドを読む',experiences:'体験',regions:'旅行先',plan:'旅行を計画する',back:'すべての旅行ガイド',contact:'お問い合わせ',privacy:'プライバシーについて',loading:'記事を読み込んでいます…',unavailable:'現在この記事を表示できません。',missing:'この記事は公開されていないか、見つかりませんでした。',retry:'再試行',cta:'あなただけのネパール旅行へ',ctaCopy:'ご希望の体験、旅行日程、旅のスタイルをお聞かせください。ご希望に合わせた旅をご相談いただけます。'}
  };
  const el=id=>document.getElementById(id);
  const node=(tag,value,cls)=>{const n=document.createElement(tag);if(value!==undefined)n.textContent=value;if(cls)n.className=cls;return n;};
  const journalPath=lang=>'/journal/'+(lang==='en'?'':lang+'/');
  const localizedPath=(path,lang)=>lang==='en'?path:path+(path.includes('?')?'&':'?')+'lang='+lang;
  const articlePath=(id,lang)=>localizedPath('/journal/article/?article='+encodeURIComponent(id),lang);
  function image(entry,edition){
    const img=node('img');img.alt=edition.alt;img.loading='lazy';img.decoding='async';
    img.addEventListener('error',()=>{img.hidden=true;},{once:true});
    img.src=entry.photo;return img;
  }
  function renderHub(grid,articles,lang){
    const cards=[];
    for(const [id,entry] of Object.entries(articles).reverse()){
      const edition=entry.editions[lang];if(!edition)continue;
      const href=articlePath(id,lang),card=node('article');
      const photoLink=node('a');photoLink.href=href;photoLink.append(image(entry,edition));
      const heading=node('h2'),title=node('a',edition.title);title.href=href;heading.append(title);
      const read=node('a',strings[lang].read+' →','journal-read');read.href=href;read.setAttribute('aria-label',edition.title);
      card.append(photoLink,heading,node('p',edition.intro),read);cards.push(card);
    }
    grid.prepend(...cards);
  }
  function languageUI(lang){
    const t=strings[lang];document.documentElement.lang=lang;
    const labels={cmsExperiences:'experiences',cmsRegions:'regions',cmsJournal:'journal',cmsPlan:'plan',cmsBack:'back',cmsContact:'contact',cmsPrivacy:'privacy',cmsRetry:'retry',cmsCtaTitle:'cta',cmsCtaCopy:'ctaCopy',cmsCtaLink:'plan'};
    for(const [id,key] of Object.entries(labels))el(id).textContent=t[key];
    document.querySelector('.journal-header nav').setAttribute('aria-label',t.journal);
    for(const [id,path] of Object.entries({cmsHome:'/',cmsFooterHome:'/',cmsExperiences:'/experiences/',cmsRegions:'/regions/',cmsPlan:'/plan/',cmsContact:'/contact/',cmsPrivacy:'/privacy/'}))el(id).href=localizedPath(path,lang);
    el('cmsJournal').href=el('cmsBack').href=journalPath(lang);
    el('cmsCtaLink').href=localizedPath('/plan/',lang)+'#planForm';
    el('cmsTitle').textContent=t.journal;el('cmsIntro').textContent=t.loading;
  }
  function setMeta(selector,value){const n=document.querySelector(selector);if(n)n.content=value;}
  function setHead(id,entry,lang,edition){
    const url=origin+articlePath(id,lang);
    document.title=edition.seoTitle;
    setMeta('meta[name="description"]',edition.description);
    const canonical=node('link');canonical.rel='canonical';canonical.href=url;document.head.append(canonical);
    for(const code of Object.keys(entry.editions)){
      const link=node('link');link.rel='alternate';link.hreflang=code;link.href=origin+articlePath(id,code);document.head.append(link);
    }
    const fallback=node('link');fallback.rel='alternate';fallback.hreflang='x-default';fallback.href=origin+articlePath(id,'en');document.head.append(fallback);
    const photo=new URL(entry.photo,origin).href;
    for(const [key,value] of Object.entries({title:edition.seoTitle,description:edition.description,image:photo,url}))setMeta('meta[property="og:'+key+'"]',value);
    for(const [key,value] of Object.entries({title:edition.seoTitle,description:edition.description,image:photo}))setMeta('meta[name="twitter:'+key+'"]',value);
    const schema=node('script');schema.type='application/ld+json';schema.textContent=JSON.stringify({'@context':'https://schema.org','@type':'Article',headline:edition.title,description:edition.description,inLanguage:lang,mainEntityOfPage:url,image:photo,author:{'@type':'Organization',name:'Rigan Roots & Routes',url:origin+'/'},publisher:{'@type':'Organization',name:'Rigan Roots & Routes',url:origin+'/'}}).replace(/</g,'\\u003c');document.head.append(schema);
  }
  function renderArticle(id,entry,requested){
    const lang=entry.editions[requested]?requested:'en',edition=entry.editions[lang];
    languageUI(lang);
    if(lang!==requested)history.replaceState(null,'',articlePath(id,lang));
    const links=el('cmsLanguages');
    for(const code of Object.keys(entry.editions)){
      const a=node('a',languages[code]);a.href=articlePath(id,code);a.lang=code;a.hreflang=code;if(code===lang)a.setAttribute('aria-current','page');links.append(a);
    }
    links.hidden=false;
    el('cmsTitle').textContent=edition.title;el('cmsIntro').textContent=edition.intro;
    const cover=el('cmsCover');cover.alt=edition.alt;cover.addEventListener('error',()=>{cover.hidden=true;},{once:true});cover.src=entry.photo;
    // Plain-text paragraphs and optional ## headings; never interpret editor text as HTML.
    const body=el('cmsBody');let paragraph=[];
    const flush=()=>{if(paragraph.length){body.append(node('p',paragraph.join('\n')));paragraph=[];}};
    for(const line of edition.body.split(/\r?\n/)){
      if(line.startsWith('## ')){flush();body.append(node('h2',line.slice(3).trim()));}
      else if(!line.trim())flush();else paragraph.push(line);
    }
    flush();el('cmsArticle').hidden=false;el('cmsCta').hidden=false;setHead(id,entry,lang,edition);
  }
  document.addEventListener('DOMContentLoaded',async()=>{
    const grid=el('journalCmsGrid'),article=el('cmsArticle');
    if(!grid&&!article)return;
    const params=new URLSearchParams(location.search);
    const candidate=grid?document.documentElement.lang:params.get('lang')||'en',lang=Object.hasOwn(languages,candidate)?candidate:'en';
    if(article){languageUI(lang);el('cmsRetry').addEventListener('click',()=>location.reload());}
    try{
      const content=await window.riganContentReady;
      if(!content){if(article){el('cmsIntro').textContent=strings[lang].unavailable;el('cmsRetry').hidden=false;}return;}
      const articles=window.riganContent.publicJournal(content.journal);
      if(grid){renderHub(grid,articles,lang);return;}
      const id=params.get('article'),entry=articles[id];
      if(!entry){el('cmsIntro').textContent=strings[lang].missing;setMeta('meta[name="robots"]','noindex,follow');return;}
      renderArticle(id,entry,lang);
      window.riganAnalytics?.setItem("journal",id);
    }catch(error){if(article){el('cmsIntro').textContent=strings[lang].unavailable;el('cmsRetry').hidden=false;}}
  });
})();

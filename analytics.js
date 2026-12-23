(function(){
  'use strict';
  // Enable only after the GA4 property and Google tag automatic detection settings have been reviewed.
  const PROPERTY_PRIVACY_APPROVED = true; // Owner confirmed the GA4 privacy setup.
  const MEASUREMENT_ID = 'G-0064L0NFLH';
  const sourceMedia = Object.freeze({instagram:['organic_social','paid_social'],facebook:['organic_social','paid_social'],tiktok:['organic_social','paid_social'],linkedin:['organic_social','paid_social'],google:['organic','cpc'],newsletter:['email'],partner:['referral']});
  const campaigns = Object.freeze({'always-on':'Always on','spring-nepal':'Spring Nepal','autumn-nepal':'Autumn Nepal','private-journeys':'Private journeys','signature-experiences':'Signature experiences','travel-journal':'Travel journal','trade-partnerships':'Trade partnerships'});
  const landingPages=Object.freeze({'/':'Homepage','/experiences/':'All experiences','/regions/':'Destinations','/journal/':'Travel journal','/journal/de/':'German travel journal','/journal/ja/':'Japanese travel journal','/plan/':'Plan your trip','/private-journeys/':'Private Nepal journeys','/private-journeys/de/':'Private Nepal journeys DE','/private-journeys/ja/':'Private Nepal journeys JA','/partners/':'Travel trade partnerships','/partners/de/':'Travel trade partnerships DE','/partners/ja/':'Travel trade partnerships JA','/experiences/detail/?experience=live-like-a-nepali':'Live Like a Nepali','/experiences/detail/?experience=women-guided-trek':'Women Guided Trek','/experiences/detail/?experience=marriage-in-nepal':'Marriage in Nepal','/regions/detail/?region=kathmandu-valley':'Kathmandu Valley','/regions/detail/?region=pokhara-annapurna':'Pokhara & Annapurna'});
  window.RiganMarketingConfig=Object.freeze({ready:PROPERTY_PRIVACY_APPROVED,measurementId:MEASUREMENT_ID,sourceMedia,campaigns,landingPages});
  const path=window.location.pathname.replace(/index\.html$/,'');
  const publicPages=Object.freeze({'/':'Home','/experiences/':'Experiences','/experiences/detail/':'Experience guide','/regions/':'Destinations','/regions/detail/':'Destination guide','/about/':'Our story','/work-with-us/':'Work with us','/plan/':'Plan trip','/contact/':'Contact','/booking/':'Booking request','/privacy/':'Privacy','/gallery/':'Guest gallery','/private-journeys/':'Private Nepal journeys','/private-journeys/de/':'Private Nepal journeys DE','/private-journeys/ja/':'Private Nepal journeys JA','/partners/':'Travel trade partnerships','/partners/de/':'Travel trade partnerships DE','/partners/ja/':'Travel trade partnerships JA','/journal/':'Journal','/journal/de/':'Journal DE','/journal/ja/':'Journal JA','/journal/article/':'Journal article','/journal/best-time-to-visit-nepal/':'Nepal seasonal guide','/journal/de/best-time-to-visit-nepal/':'Nepal seasonal guide DE','/journal/ja/best-time-to-visit-nepal/':'Nepal seasonal guide JA','/journal/first-nepal-journey/':'First Nepal journey','/journal/de/first-nepal-journey/':'First Nepal journey DE','/journal/ja/first-nepal-journey/':'First Nepal journey JA','/journal/kathmandu-cultural-journey/':'Kathmandu cultural journey','/journal/de/kathmandu-cultural-journey/':'Kathmandu cultural journey DE','/journal/ja/kathmandu-cultural-journey/':'Kathmandu cultural journey JA'});
  // A strict public path allowlist prevents telemetry on all private or unknown pages.
  if(!Object.hasOwn(publicPages,path)||!['riganrootsroutes.com','www.riganrootsroutes.com'].includes(location.hostname))return;
  const disableKey='ga-disable-'+MEASUREMENT_ID;
  window[disableKey]=true;
  if(!PROPERTY_PRIVACY_APPROVED)return;
  const KEY='rigan-analytics-consent-v2',OLD_KEY='rigan-analytics-consent-v1', attributionKey='rigan-marketing-source-v1';
  let choice='';
  try{choice=localStorage.getItem(KEY)||(localStorage.getItem(OLD_KEY)==='deny'?'deny':'');}catch{}
  let started=false, attribution={source:'direct',medium:'none',campaign:'unassigned'};
  let item=null, viewed=false;
  const safeUrl='https://riganrootsroutes.com'+path;
  const language=()=>['en','de','ja','hi','es'].includes(document.documentElement.lang)?document.documentElement.lang:'en';
  function normalizedSource(source,medium,campaign){
    if(Object.hasOwn(sourceMedia,source)&&sourceMedia[source].includes(medium))return {source,medium,campaign:Object.hasOwn(campaigns,campaign)?campaign:'unassigned'};
    if(source==='referral'&&medium==='referral')return {source,medium,campaign:'unassigned'};
    if(source==='direct'&&medium==='none')return {source,medium,campaign:'unassigned'};
    return null;
  }
  function attributionForPage(){
    const q=new URLSearchParams(location.search);
    const source=String(q.get('utm_source')||'').toLowerCase();
    if(Object.hasOwn(sourceMedia,source)){
      const medium=String(q.get('utm_medium')||'').toLowerCase();
      return normalizedSource(source,sourceMedia[source].includes(medium)?medium:sourceMedia[source][0],q.get('utm_campaign'));
    }
    let host='';
    try{host=new URL(document.referrer).hostname.toLowerCase();}catch{}
    const matches=(domain)=>host===domain||host.endsWith('.'+domain);
    const social=['instagram','facebook','tiktok','linkedin'].find(name=>matches(name+'.com'));
    if(social)return normalizedSource(social,'organic_social','');
    if(['google.com','google.co.jp','google.de','google.co.uk','google.com.np','google.com.au','google.ca'].some(matches))return normalizedSource('google','organic','');
    if(host&&host!==location.hostname)return {source:'referral',medium:'referral',campaign:'unassigned'};
    try{
      const saved=JSON.parse(sessionStorage.getItem(attributionKey)||'null');
      if(saved&&Number.isFinite(saved.at)&&Date.now()-saved.at>=0&&Date.now()-saved.at<30*60*1000){
        const clean=normalizedSource(saved.source,saved.medium,saved.campaign);if(clean)return clean;
      }
    }catch{}
    return {source:'direct',medium:'none',campaign:'unassigned'};
  }
  function start(){
    if(started)return;
    started=true;attribution=attributionForPage();
    try{sessionStorage.setItem(attributionKey,JSON.stringify({...attribution,at:Date.now()}));}catch{}
    window.dataLayer=window.dataLayer||[];
    window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
    window[disableKey]=false;
    window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    // Explicitly override all campaign details, including unused fields, rather than pass arbitrary URL values.
    window.gtag('set',{page_location:safeUrl,page_referrer:'',page_title:publicPages[path],campaign_source:attribution.source,campaign_medium:attribution.medium,campaign_name:attribution.campaign,campaign_id:'',campaign_term:'',campaign_content:''});
    window.gtag('config',MEASUREMENT_ID,{send_page_view:false,allow_google_signals:false,allow_ad_personalization_signals:false,page_location:safeUrl,page_referrer:'',page_title:publicPages[path]});
    track('page_view');emitItem();
    const script=document.createElement('script');script.async=true;script.referrerPolicy='no-referrer';script.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(MEASUREMENT_ID);document.head.appendChild(script);
  }
  const eventTypes=new Set(['page_view','travel_item_view','whatsapp_click','plan_trip_click','booking_cta_click','booking_handoff','enquiry_form_submit','partner_enquiry_submit','company_profile_click','generate_lead','language_change']);
  function track(name){
    if(choice!=='allow'||!started||!eventTypes.has(name))return false;
    if(name==='generate_lead'&&path!=='/booking/')return false;
    const safe={page_location:safeUrl,page_referrer:'',page_title:publicPages[path],page_path:path,traffic_source:attribution.source,traffic_medium:attribution.medium,marketing_campaign:attribution.campaign,site_language:language()};
    if(item){safe.item_type=item.type;safe.item_id=item.id;}
    if(name==='generate_lead')safe.lead_type='booking_request';
    if(name==='enquiry_form_submit')safe.lead_type='form_attempt';
    if(name==='partner_enquiry_submit')safe.lead_type='partner_form_attempt';
    try{window.gtag('event',name,safe);return true;}catch{return false;}
  }
  function emitItem(){if(item&&!viewed&&track('travel_item_view'))viewed=true;}
  function setItem(type,id,view=true){
    // The callers pass resolved public catalogue identifiers, never raw URL query values.
    if(!['experience','destination','journal'].includes(type)||typeof id!=='string'||! /^[a-z0-9][a-z0-9-]{0,119}$/.test(id))return;
    if(item?.type!==type||item?.id!==id){item={type,id};viewed=false;}
    if(view)emitItem();else viewed=true;
  }
  window.riganAnalytics=Object.freeze({track,setItem});
  function setChoice(next){
    choice=next;try{localStorage.setItem(KEY,next);}catch{}
    window[disableKey]=next!=='allow';
    if(next==='allow'){
      if(started){window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});emitItem();}
      else start();
    }else{
      if(started)window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
      try{sessionStorage.removeItem(attributionKey);}catch{}
      for(const cookie of document.cookie.split(';')){
        const key=cookie.split('=')[0].trim();if(!/^_ga(?:_|$)/.test(key))continue;
        document.cookie=key+'=; Max-Age=0; path=/; Secure; SameSite=Lax';
        document.cookie=key+'=; Max-Age=0; path=/; domain=.riganrootsroutes.com; Secure; SameSite=Lax';
      }
    }
    panel.hidden=true;preferences.hidden=false;
  }
  const panel=document.createElement('section');
  const preferences=document.createElement('button');
  function mount() {
    const style=document.createElement('style');
    style.textContent='.rigan-privacy-panel{position:fixed;bottom:16px;left:16px;right:16px;max-width:580px;z-index:99999;margin:auto;background:#fff;color:#23362a;border:1px solid #d7ded6;border-radius:14px;padding:18px;box-shadow:0 6px 28px #0003;font:14px/1.5 system-ui,sans-serif}.rigan-privacy-panel[hidden],.rigan-privacy-control[hidden]{display:none!important}.rigan-privacy-panel p{margin:0 0 12px}.rigan-privacy-panel a{color:#174d2f;text-decoration:underline}.rigan-privacy-panel button,.rigan-privacy-control{font:inherit;cursor:pointer;background:#fff;color:#174d2f;border:1px solid #174d2f;border-radius:8px;padding:8px 12px;margin:4px}.rigan-privacy-panel button:focus-visible,.rigan-privacy-control:focus-visible{outline:3px solid #c2a66c;outline-offset:2px}.rigan-privacy-control{display:inline-block;margin:12px}';
    document.head.appendChild(style);
    panel.className='rigan-privacy-panel';
    panel.setAttribute('aria-label','Analytics preferences');
    const lang=(document.documentElement.lang||'en').slice(0,2);
    const labels={
      en:['We use optional analytics to understand website visits. Booking and enquiry forms work without analytics.','Privacy notice','Reject optional analytics','Allow analytics','Privacy settings'],
      ja:['サイトの利用状況を把握するため、任意のアクセス解析を使用しています。解析を許可しなくても予約・お問い合わせは可能です。','プライバシー通知','任意の解析を拒否','解析を許可','プライバシー設定'],
      de:['Wir verwenden optionale Analysen, um Websitebesuche zu verstehen. Buchungen und Anfragen funktionieren auch ohne Analysen.','Datenschutzhinweise','Optionale Analysen ablehnen','Analysen erlauben','Datenschutzeinstellungen'],
      hi:['वेबसाइट उपयोग समझने के लिए हम वैकल्पिक एनालिटिक्स उपयोग करते हैं। बुकिंग और पूछताछ इसके बिना भी काम करती है।','गोपनीयता सूचना','वैकल्पिक एनालिटिक्स अस्वीकार करें','एनालिटिक्स की अनुमति दें','गोपनीयता सेटिंग्स'],
      es:['Usamos análisis opcionales para comprender las visitas. Las reservas y consultas funcionan sin análisis.','Aviso de privacidad','Rechazar análisis opcionales','Permitir análisis','Configuración de privacidad']
    };
    function localize() {
      const t=labels[(document.documentElement.lang||lang).slice(0,2)]||labels.en;
      description.textContent=t[0];link.textContent=t[1];reject.textContent=t[2];allow.textContent=t[3];preferences.textContent=t[4];
    }
    const description=document.createElement('p');
    const link=document.createElement('a');link.href='/privacy/';
    const reject=document.createElement('button');reject.type='button';
    const allow=document.createElement('button');allow.type='button';
    reject.addEventListener('click',()=>setChoice('deny'));
    allow.addEventListener('click',()=>setChoice('allow'));
    preferences.type='button';preferences.className='rigan-privacy-control';
    preferences.addEventListener('click',()=>{panel.hidden=false;reject.focus();});
    panel.append(description,link,document.createElement('div'));
    panel.lastChild.append(reject,allow);
    document.body.append(panel);
    (document.querySelector('footer') || document.body).append(preferences);
    panel.hidden=choice==='allow'||choice==='deny';
    preferences.hidden=!panel.hidden;
    localize();
    document.addEventListener('rigan:languagechange',localize);
  }
  if(choice==='allow')start();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
  document.addEventListener('click',event=>{
    if(!(event.target instanceof Element))return;
    const target=event.target.closest('a,button');if(!target)return;
    // The URL is read solely for classification; no URL, link text, or input is emitted.
    let href;try{href=new URL(target.getAttribute('href')||'',location.origin);}catch{return;}
    if(target.id==='whatsappBtn'||target.id==='firebaseBookingBtn')return; // Already counted at the validated handoff.
    if(href.hostname==='wa.me'||href.hostname==='api.whatsapp.com'||href.hostname==='www.whatsapp.com')track('whatsapp_click');
    else if(href.origin===location.origin&&href.pathname==='/plan/')track('plan_trip_click');
    else if(href.origin===location.origin&&href.pathname==='/booking/')track('booking_cta_click');
    else if(href.origin===location.origin&&href.pathname==='/partners/rigan-company-profile.pdf')track('company_profile_click');
  });
  document.addEventListener('submit',event=>{
    if(!(event.target instanceof HTMLFormElement))return;
    const partner=['/partners/','/partners/de/','/partners/ja/'].includes(path)&&event.target.id==='partnerEnquiryForm';
    if(!partner&&!['/plan/','/contact/'].includes(path))return;
    let action;try{action=new URL(event.target.getAttribute('action')||'',location.origin);}catch{return;}
    if(action.origin==='https://formspree.io'&&action.pathname==='/f/mbdpwkoz'&&event.target.checkValidity())track(partner?'partner_enquiry_submit':'enquiry_form_submit');
  });
})();

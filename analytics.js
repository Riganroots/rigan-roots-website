(function () {
  'use strict';
  const MEASUREMENT_ID = 'G-0064L0NFLH';
  const KEY = 'rigan-analytics-consent-v1';
  // Private pages must never initialise analytics, even if a visitor previously consented.
  const path = window.location.pathname;
  if (/^\/(admin|staff|quote|trip)(\/|\.html|$)/i.test(path)) return;
  let choice = '';
  try { choice = localStorage.getItem(KEY) || ''; } catch {}
  let started = false;
  const disableKey = 'ga-disable-' + MEASUREMENT_ID;
  window[disableKey] = choice !== 'allow';

  function start() {
    if (started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
    window[disableKey] = false;
    window.gtag('js', new Date());
    window.gtag('config', MEASUREMENT_ID, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: window.location.origin + path,
      page_referrer: ''
    });
    window.gtag('event', 'page_view', {page_location:window.location.origin+path,page_referrer:''});
    const script = document.createElement('script');
    script.async = true;
    script.referrerPolicy = 'no-referrer';
    script.src = 'https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(MEASUREMENT_ID);
    document.head.appendChild(script);
  }
  function track(name, details={}) {
    if (choice !== 'allow' || !started) return;
    window.gtag('event',name,{page_path:path,...details});
  }
  function setChoice(next) {
    choice=next;
    try { localStorage.setItem(KEY,next); } catch {}
    window[disableKey] = next !== 'allow';
    if (next === 'allow') {window[disableKey]=false;start();}
    else {
      // Remove accessible first-party GA cookies. Browser-level controls can remove other cookies.
      for(const cookie of document.cookie.split(';')){
        const key=cookie.split('=')[0].trim();
        if(!/^_ga(?:_|$)/.test(key))continue;
        document.cookie=key+'=; Max-Age=0; path=/; Secure; SameSite=Lax';
        document.cookie=key+'=; Max-Age=0; path=/; domain=.riganrootsroutes.com; Secure; SameSite=Lax';
      }
    }
    panel.hidden=true;
    preferences.hidden=false;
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
  if (choice==='allow')start();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});
  else mount();
  document.addEventListener('click',event=>{
    const origin=event.target;
    if(!(origin instanceof Element))return;
    const target=origin.closest('a,button');if(!target)return;
    const href=String(target.getAttribute('href')||'').toLowerCase();
    // Never send hrefs, link text, form fields or arbitrary URL parameters to analytics.
    if(href.includes('wa.me/')||href.includes('whatsapp.com/'))track('whatsapp_click');
    else if(href.startsWith('/plan/'))track('plan_trip_click');
  });
  document.addEventListener('submit',event=>{
    if(event.target instanceof HTMLFormElement)track('enquiry_submit');
  });
})();

/* Text-only translation documents. English content, routes, photos, prices and
   booking identifiers stay in the original catalogue. No translation is public
   until an administrator publishes it. */
(function () {
  'use strict';
  const languages = ['ja','de'];
  const supportedBundled = ['ja','de','hi','es'];
  const experienceFields = {
    name:160, subtitle:300, overview:2500, duration:120, location:160,
    style:160, season:120, difficulty:120, groupSize:120, accommodation:1500,
    bestFor:'list', highlights:'list', includes:'list', excludes:'list',
    packing:'list', goodToKnow:'list', itinerary:'itinerary'
  };
  const destinationFields = {name:160,description:2500,duration:120,season:120,bestFor:300,story:2500,travelNotes:1800,mapLabel:160,highlights:'list'};
  const heroFields = {heading:120,subtitle:300};
  const homeFields = {title:180,description:800};
  const text = (value, max) => typeof value === 'string' ? value.trim().slice(0,max) : '';
  const idPattern = /^[a-z0-9-]{1,120}$/;
  const own = (obj,key) => Object.prototype.hasOwnProperty.call(obj,key);
  function cleanEntry(input, fields) {
    const result = Object.create(null);
    for (const [key, limit] of Object.entries(fields)) {
      const value = input?.[key];
      if (limit === 'list') {
        const items = Array.isArray(value) ? value.slice(0,30).map(x=>text(x,300)).filter(Boolean) : [];
        if (items.length) result[key] = items;
      } else if (limit === 'itinerary') {
        const items = Array.isArray(value) ? value.slice(0,60).map(step=>({day:text(step?.day,120),text:text(step?.text,2000)})).filter(x=>x.day) : [];
        if (items.length) result[key] = items;
      } else {
        const cleaned = text(value,limit);
        if (cleaned) result[key] = cleaned;
      }
    }
    return result;
  }
  function parse(raw) {
    const out = {hero:Object.create(null),home:Object.create(null),experiences:Object.create(null),destinations:Object.create(null)};
    if (typeof raw !== 'string' || raw.length > 600000) return out;
    const data = JSON.parse(raw);
    out.hero = cleanEntry(data?.hero,heroFields);
    for (const [group,fields] of [['home',homeFields],['experiences',experienceFields],['destinations',destinationFields]]) {
      for (const [id,entry] of Object.entries(data?.[group] || {})) {
        if (!idPattern.test(id) || !entry || ['__proto__','constructor','prototype'].includes(id)) continue;
        const item = cleanEntry(entry,fields);
        if (Object.keys(item).length) out[group][id] = item;
      }
    }
    return out;
  }
  const scriptPromises = new Map(), bundlePromises = new Map(), publicPromises = new Map();
  function script(src) {
    if (scriptPromises.has(src)) return scriptPromises.get(src);
    const promise = new Promise(resolve=>{
      const node = document.createElement('script');
      node.src = src;
      node.async = true;
      node.onload = ()=>resolve(true);
      node.onerror = ()=>resolve(false);
      document.head.append(node);
    });
    scriptPromises.set(src,promise);
    return promise;
  }
  function bundled(lang) {
    if (!supportedBundled.includes(lang)) return Promise.resolve({});
    if (!bundlePromises.has(lang)) bundlePromises.set(lang,(async()=>{
      if (!window.RiganExperienceLocales?.[lang]) await script('/experience-locale-'+lang+'.js');
      await script('/experience-locale-'+lang+'-extra.js');
      return window.RiganExperienceLocales?.[lang] || {};
    })());
    return bundlePromises.get(lang);
  }
  function published(lang) {
    if (!languages.includes(lang)) return Promise.resolve(parse('{}'));
    if (!publicPromises.has(lang)) publicPromises.set(lang,(async()=>{
      try {
        const url = 'https://firestore.googleapis.com/v1/projects/rigan-9d5cc/databases/(default)/documents/siteContent/'+lang+'-published';
        const response = await fetch(url,{signal:AbortSignal.timeout(1800)});
        if (!response.ok) return parse('{}');
        return parse((await response.json()).fields?.payload?.stringValue);
      } catch { return parse('{}'); }
    })());
    return publicPromises.get(lang);
  }
  function language() {
    return window.RiganI18n?.getLanguage() || 'en';
  }
  async function load(lang=language()) {
    const [data,experienceDefaults] = await Promise.all([published(lang),bundled(lang)]);
    return {lang,data,experienceDefaults,defaults:window.RiganTranslationDefaults?.[lang] || {}};
  }
  function mergeFields(base, defaults, changes, englishOverride, fields) {
    const value = {...base};
    for (const key of Object.keys(fields)) {
      if (own(changes || {},key)) value[key]=changes[key];
      else if (own(defaults || {},key) && !(Array.isArray(englishOverride?.[key]) ? englishOverride[key].length : englishOverride?.[key])) value[key]=defaults[key];
    }
    return value;
  }
  function experience(base, english, locale) {
    return mergeFields(base,locale?.experienceDefaults?.[base.id],locale?.data?.experiences?.[base.id],english?.experiences?.[base.id],experienceFields);
  }
  function destination(base, english, locale) {
    const original = window.RiganRegions?.regions?.find(region=>region.slug===base.slug);
    const edited = english?.destinations?.[base.slug];
    const override = edited ? Object.fromEntries(Object.entries(edited).filter(([key,value])=>JSON.stringify(value)!==JSON.stringify(original?.[key]))) : {};
    return mergeFields(base,locale?.defaults?.destinations?.[base.slug],locale?.data?.destinations?.[base.slug],override,destinationFields);
  }
  function home(base, english, locale, key) {
    return mergeFields(base,locale?.defaults?.home?.[key],locale?.data?.home?.[key],english?.home?.blocks?.[key],homeFields);
  }
  function hero(base, english, locale) {
    const override = Object.fromEntries(Object.entries(english?.design||{}).filter(([,v])=>v));
    return mergeFields(base,locale?.defaults?.hero,locale?.data?.hero,override,heroFields);
  }
  window.RiganTranslations={languages,experienceFields,destinationFields,homeFields,heroFields,cleanEntry,parse,load,bundled,language,experience,destination,home,hero};
})();

import { LIVE } from "./published-home.mjs";
export const LANGS={en:"English",ja:"日本語",de:"Deutsch",hi:"हिन्दी",es:"Español"};
export const validLang=value=>typeof value==="string"&&Object.hasOwn(LANGS,value);
export const english={lang:"en",dictionary:{},home:{},hero:{},experiences:{},destinations:{},practical:{},published:{hero:{},home:{},experiences:{},destinations:{}}};
const text=(v,max)=>typeof v==="string"?v.trim().slice(0,max):"";
const idPattern=/^[a-z0-9-]{1,120}$/;
const permitted=id=>idPattern.test(id)&&!["constructor","prototype"].includes(id);
const own=(obj,k)=>obj&&Object.hasOwn(obj,k)?obj[k]:undefined;
function fields(entry,limits){
  const out=Object.create(null);
  for(const [k,max] of Object.entries(limits)){
    const value=entry?.[k];
    if(max==="list"){const list=Array.isArray(value)?value.slice(0,30).map(v=>text(v,300)).filter(Boolean):[];if(list.length)out[k]=list;}
    else if(max==="itinerary"){const steps=Array.isArray(value)?value.slice(0,60).map(s=>({day:text(Array.isArray(s)?s[0]:s?.day,120),text:text(Array.isArray(s)?s[1]:s?.text,2000)})).filter(s=>s.day):[];if(steps.length)out[k]=steps;}
    else {const val=text(value,max);if(val)out[k]=val;}
  }
  return out;
}
export function parseTranslated(raw){
  const out={hero:{},home:Object.create(null),experiences:Object.create(null),destinations:Object.create(null)};
  if(typeof raw!=="string"||raw.length>600000)return out;
  let data;try{data=JSON.parse(raw)}catch{return out}
  out.hero=fields(data?.hero,{heading:120,subtitle:300});
  for(const [group,limits] of Object.entries({home:{title:180,description:800},experiences:{name:160,subtitle:300,overview:2500,location:160,duration:120,style:160,season:120,difficulty:120,groupSize:120,accommodation:1500,bestFor:"list",highlights:"list",includes:"list",excludes:"list",packing:"list",goodToKnow:"list",itinerary:"itinerary"},destinations:{name:160,description:2500,duration:120,season:120,bestFor:300,story:2500,travelNotes:1800,mapLabel:160,highlights:"list"}})){
    for(const [id,entry] of Object.entries(data?.[group]||{}))if(permitted(id))out[group][id]=fields(entry,limits);
  }
  return out;
}
export async function loadLocale(lang,fetcher=fetch){
  if(lang==="en")return english;
  if(!validLang(lang))return null;
  const bundles=async()=>{try{const r=await fetcher("/preview-data/locale-"+lang+".json",{method:"GET",credentials:"same-origin",signal:AbortSignal.timeout(2500)});if(!r.ok)return null;const data=await r.json();return data?.lang===lang?data:null}catch{return null}};
  const overrides=async()=>{
    if(lang!=="ja"&&lang!=="de")return parseTranslated("{}");
    try{const r=await fetcher("https://firestore.googleapis.com/v1/projects/rigan-9d5cc/databases/(default)/documents/siteContent/"+lang+"-published",{method:"GET",credentials:"omit",signal:AbortSignal.timeout(1800)});return r.ok?parseTranslated((await r.json()).fields?.payload?.stringValue):parseTranslated("{}")}catch{return parseTranslated("{}")}
  };
  const [bundle,published]=await Promise.all([bundles(),overrides()]);
  return bundle?{...bundle,published}:null;
}
export function translate(locale,value){
  if(typeof value!=="string"||locale.lang==="en")return value;
  const key=value.trim().replace(/\s+/g," ");
  return own(locale.dictionary,value.trim())||own(locale.dictionary,key)||own(locale.practical,value.trim())||value;
}
export function translatedField(locale,group,id,field,base,englishOverride){
  if(locale.lang==="en")return base;
  const changes=group==="hero"?locale.published.hero:own(locale.published[group],id);
  const defaults=group==="hero"?locale.hero:own(locale[group],id);
  return own(changes,field)||(!englishOverride?(own(defaults,field)||translate(locale,base)):base);
}
export function localizedCard(locale,card,content){
  if(locale.lang==="en")return card;
  const custom=content.packages[card.id],edit=content.experiences[card.id]||{};
  const result={...card};
  for(const field of ["name","subtitle","duration","location","bestFor"]){
    const manual=own(locale.published.experiences,card.id)?.[field];
    const defaults=own(locale.experiences,card.id)?.[field];
    const englishChanged=Boolean(edit[field]||custom?.[field]?.length);
    const value=manual||(!englishChanged?(defaults||translate(locale,card[field])):card[field]);
    result[field]=Array.isArray(value)?value.slice(0,2).join(", "):value;
  }
  return result;
}
export function localizedHref(href,lang){
  if(lang==="en"||typeof href!=="string")return href;
  try{
    const url=new URL(href,LIVE);
    if(url.origin!==LIVE||href.startsWith("#")||!href.startsWith(LIVE+"/"))return href;
    if(/\/(ja|de)\/$/.test(url.pathname))return href;
    url.searchParams.set("lang",lang);return url.href;
  }catch{return href}
}

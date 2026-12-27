import {LIVE,safePhoto,livePhoto,responsiveSources,PUBLISHED_URL} from "./published-home.mjs";
import {translate} from "./preview-locales.mjs";
export const experienceCategories={signature:"Signature experiences",village:"Village stays",trek:"Trekking",food:"Food & gastronomy",culture:"Culture & heritage",wellness:"Wellness",festival:"Festivals",adventure:"Adventure"};
export const regionCategories={classic:"Classic Nepal",basecamp:"Himalayan Base Camps",hidden:"Hidden Trails & Remote Valleys",culture:"Culture, Heritage & Villages",wildlife:"Wildlife, Wetlands & Terai",farwest:"Far-West Nepal"};
export const validId=id=>typeof id==="string"&&/^[a-z0-9-]{1,120}$/.test(id)&&!["constructor","prototype"].includes(id);
const text=(v,n)=>typeof v==="string"?v.trim().slice(0,n):"";
const list=v=>Array.isArray(v)?v.slice(0,30).map(x=>text(x,300)).filter(Boolean):[];
const itinerary=v=>Array.isArray(v)?v.slice(0,60).map(x=>({day:text(x?.day,120),text:text(x?.text,2000)})).filter(x=>x.day):[];
const fields=(e,limits)=>Object.fromEntries(Object.entries(limits).map(([k,n])=>[k,text(e?.[k],n)]).filter(([,v])=>v));
const expFields={subtitle:300,overview:2500,duration:120,location:160,style:160,season:120,difficulty:120,groupSize:120,accommodation:1500};
const lists=["bestFor","highlights","includes","excludes","packing","goodToKnow"];
function cleanExperience(e){return {...fields(e,expFields),photo:safePhoto(e?.photo),alt:text(e?.alt,180),gallery:Array.isArray(e?.gallery)?e.gallery.slice(0,10).map(x=>safePhoto(x)).filter(Boolean).slice(0,2):[],itinerary:itinerary(e?.itinerary)};}
const regionFields={name:160,description:2500,duration:120,season:120,bestFor:300,story:2500,travelNotes:1800,mapLabel:160};
const coordinate=(v,min,max)=>v!==null&&v!==undefined&&String(v).trim()!==""&&Number.isFinite(Number(v))&&Number(v)>=min&&Number(v)<=max?Number(v):null;
export const emptyCatalog={experiences:{},packages:{},destinations:{}};
export function parseCatalog(raw){
  const result={experiences:Object.create(null),packages:Object.create(null),destinations:Object.create(null)};
  if(typeof raw!=="string"||raw.length>600000)return result;
  let data;try{data=JSON.parse(raw)}catch{return result}
  for(const [id,e] of Object.entries(data?.experiences||{}))if(validId(id)&&e)result.experiences[id]=cleanExperience(e);
  for(const [id,e] of Object.entries(data?.packages||{}))if(validId(id)&&id.startsWith("custom-")&&!["custom-nepal-trip","custom-trip","custom-nepal-region"].includes(id)&&e&&!e.hidden&&Object.hasOwn(experienceCategories,e.category)){
    const p={...cleanExperience(e),name:text(e.name,160),category:e.category,...Object.fromEntries(lists.map(k=>[k,list(e[k])]))};
    if(p.name&&p.subtitle&&p.overview&&p.duration&&p.location&&p.photo)result.packages[id]=p;
  }
  for(const [id,e] of Object.entries(data?.destinations||{}))if(validId(id)&&e&&Object.hasOwn(regionCategories,e.category)){
    const d={...fields(e,regionFields),category:e.category,photo:safePhoto(e.photo),hidden:e.hidden===true,highlights:list(e.highlights),related:Array.isArray(e.related)?e.related.filter(validId).slice(0,3):[],latitude:coordinate(e.latitude,26,31),longitude:coordinate(e.longitude,80,89)};
    if(d.latitude===null||d.longitude===null)d.latitude=d.longitude=null;
    if(d.name&&d.description&&d.duration&&d.season&&d.bestFor&&d.photo)result.destinations[id]=d;
  }
  return result;
}
export async function readCatalog(fetcher=fetch,signal=AbortSignal.timeout(1800)){
  try{const r=await fetcher(PUBLISHED_URL,{method:"GET",credentials:"omit",signal});return r.ok?parseCatalog((await r.json()).fields?.payload?.stringValue):emptyCatalog}catch{return emptyCatalog}
}
export function experienceRecord(base,id,content){
  const custom=content.packages[id];if(!base&&!custom)return null;
  if(!base)base={...custom,id,image:custom.photo,imageAlt:custom.alt||custom.name,gallery:[custom.photo,...custom.gallery],style:custom.style||experienceCategories[custom.category]};
  const edit=content.experiences[id]||{};
  const result={...base};
  for(const key of Object.keys(expFields))if(edit[key])result[key]=edit[key];
  if(edit.photo){result.image=edit.photo;result.gallery=[edit.photo,...(base.gallery||[])];}
  if(edit.gallery?.length)result.gallery=[result.image,...edit.gallery];
  if(edit.alt)result.imageAlt=edit.alt;
  if(edit.itinerary?.length)result.itinerary=edit.itinerary;
  result.gallery=[...new Set((result.gallery||[result.image]).filter(Boolean))].slice(0,3);
  return result;
}
export function mergeExperiences(base,content){
  const ids=new Set(base.map(e=>e.id));
  return [...Object.keys(content.packages).filter(id=>!ids.has(id)).map(id=>experienceRecord(null,id,content)),...base.map(e=>experienceRecord(e,e.id,content))];
}
export function mergeRegions(base,content){
  const ids=new Set(base.map(e=>e.slug));
  return [...Object.entries(content.destinations).filter(([slug,e])=>!ids.has(slug)&&slug.startsWith("custom-")&&!e.hidden).map(([slug,e])=>({...e,slug,type:regionCategories[e.category]})),...base.filter(e=>!content.destinations[e.slug]?.hidden).map(e=>{const d=content.destinations[e.slug];return d?{...e,...d,type:regionCategories[d.category]}:e})];
}
export function localizedEntry(entry,locale,content,details={},group="experiences",original){
  if(locale.lang==="en")return entry;
  const id=entry.id||entry.slug;
  const manual=locale.published[group]?.[id]||{},bundled={...locale[group]?.[id],...details};
  const edit=group==="experiences"?content.experiences[id]||content.packages[id]||{}:content.destinations[id]||{};
  const allowed=group==="experiences"?["name",...Object.keys(expFields),...lists,"itinerary"]:Object.keys(regionFields).concat("highlights");
  const result={...entry};
  for(const k of allowed){
    const edited=original?JSON.stringify(edit[k])!==JSON.stringify(original[k])&&Boolean(edit[k]?.length):Boolean(edit[k]?.length);
    if(manual[k]?.length)result[k]=manual[k];
    else if(!edited&&bundled[k]?.length)result[k]=bundled[k];
    else if(!edited&&typeof entry[k]==="string")result[k]=translate(locale,entry[k]);
    else if(!edited&&Array.isArray(entry[k])&&k!=="itinerary")result[k]=entry[k].map(v=>translate(locale,v));
  }
  return result;
}
export function previewHref(href,lang="en"){
  if(typeof href!=="string")return href;
  try{
    const url=new URL(href,LIVE);
    if(url.origin!==LIVE||!["/experiences/","/experiences/detail/","/regions/","/regions/detail/","/journal/","/journal/article/","/contact/","/plan/"].includes(url.pathname)&&!/^\/journal\/(?:de\/|ja\/)?(?:best-time-to-visit-nepal\/|first-nepal-journey\/|kathmandu-cultural-journey\/)?$/.test(url.pathname))return href;
    if(lang!=="en")url.searchParams.set("lang",lang);
    return url.pathname+url.search+url.hash;
  }catch{return href}
}
export const experienceHref=id=>"/experiences/detail/?experience="+encodeURIComponent(id);
export const regionHref=slug=>"/regions/?region="+encodeURIComponent(slug);
export const quoteHref=id=>LIVE+"/plan/?experience="+encodeURIComponent(id)+"#planForm";
export const photoURL=photo=>livePhoto(photo);
export {responsiveSources};
export function matches(entry,q){const needle=q.trim().toLocaleLowerCase();return !needle||[entry.name,entry.subtitle,entry.description,entry.location,entry.style,entry.id,entry.slug,...(Array.isArray(entry.searchTerms)?entry.searchTerms:[entry.searchTerms])].filter(Boolean).join(" ").toLocaleLowerCase().includes(needle);}
export function mapHref(region){const point=region.latitude!=null&&region.longitude!=null?region.latitude+","+region.longitude:(region.mapLabel||region.name)+", Nepal";return "https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(point);}

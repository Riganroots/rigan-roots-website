// Narrow read-only projection of the existing site's published content schema.
export const LIVE = "https://riganrootsroutes.com";
export const PUBLISHED_URL = "https://firestore.googleapis.com/v1/projects/rigan-9d5cc/databases/(default)/documents/siteContent/published";
const BLOCK_FIELDS = {"search":["title","description"],"featured":["title"],"discover":["title","description"],"people":["title","description","photo"],"regions":["title"],"moments":["title","description"],"journey":["title","description","photo"],"philosophy":["title","description","photo"],"planning":["title"],"category-1":["title","description","photo"],"category-2":["title","description","photo"],"category-3":["title","description","photo"],"category-4":["title","description","photo"],"category-5":["title","description","photo"],"category-6":["title","description","photo"],"category-7":["title","description","photo"],"category-8":["title","description","photo"],"region-photo-1":["photo"],"region-photo-2":["photo"],"region-photo-3":["photo"],"region-photo-4":["photo"],"region-photo-5":["photo"],"region-photo-6":["photo"],"region-photo-7":["photo"],"moment-1":["title","photo"],"moment-2":["title","photo"],"moment-3":["title","photo"],"moment-4":["title","photo"],"story":["title","description"],"responsible":["title","description"],"category-9":["title","description","photo"]};
const sections = ["search","featured","discover","people","regions","moments","journey","philosophy","planning","story","responsible"];
const positions = new Set(["center","top","bottom","left","right","left top","right top","left bottom","right bottom"]);
const themes = new Set(["forest","clay","slate"]);
const categories = new Set(["signature","village","trek","food","culture","wellness","festival","adventure"]);
const reserved = new Set(["custom-nepal-trip","custom-trip","custom-nepal-region"]);
const validId = id => typeof id === "string" && /^[a-z0-9-]{1,120}$/.test(id) && !["constructor","prototype"].includes(id);
const text = (v,max) => typeof v === "string" ? v.trim().slice(0,max) : "";
const list = v => Array.isArray(v) ? v.slice(0,30).map(x=>text(x,300)).filter(Boolean) : [];
export const defaultIds = ["marriage-in-nepal","live-like-a-nepali","women-guided-trek"];
export const emptyContent = { design: {}, home: {blocks:{},featured:[],hidden:[],guestStories:[]}, experiences:{}, packages:{} };

export function safePhoto(value, ownedOnly=false) {
  if (typeof value !== "string" || value.length > 1500) return "";
  try {
    const url = new URL(value,LIVE);
    const local = value.startsWith("/") && !value.startsWith("//") && url.origin===LIVE && /^\/(assets\/images|photos)\//.test(url.pathname);
    if (!local && (!/^https:\/\//i.test(value) || url.username || url.password)) return "";
    if (ownedOnly && !local && !(url.origin==="https://ik.imagekit.io" && url.pathname.startsWith("/hl26wgmok/"))) return "";
    return (local ? url.pathname+url.search : url.href).replace(/'/g,"%27");
  } catch { return ""; }
}
export function livePhoto(value) {
  const url=safePhoto(value);
  return url.startsWith("/") ? LIVE+url : url;
}
export function responsiveSources(url) {
  const match=/^https:\/\/ik\.imagekit\.io\/hl26wgmok\/tr:w-(\d+)(?:,(?:q-\d+|f-auto|fo-auto))*\//.exec(url);
  if (!match) return "";
  const cap=Number(match[1]);
  if (!Number.isSafeInteger(cap) || cap<1 || cap>10000) return "";
  return [...new Set([320,480,640,800,960,1280,cap].filter(w=>w<=cap))].sort((a,b)=>a-b).map(w=>url.replace(/\/tr:w-\d+/,"/tr:w-"+w)+" "+w+"w").join(", ");
}
function experience(entry) {
  const out={photo:safePhoto(entry?.photo),alt:text(entry?.alt,180)};
  for(const [key,limit] of Object.entries({subtitle:300,overview:2500,duration:120,location:160,style:160})) {
    const value=text(entry?.[key],limit); if(value)out[key]=value;
  }
  return out;
}
function packageEntry(entry) {
  return {...experience(entry),name:text(entry?.name,160),category:entry?.category,bestFor:list(entry?.bestFor),hidden:entry?.hidden===true};
}
function guestStory(entry) {
  const story={photo:safePhoto(entry?.photo,true),alt:text(entry?.alt,180),approved:entry?.approved===true,featured:entry?.featured===true,gallery:entry?.gallery===true};
  for(const [key,limit] of Object.entries({name:100,destination:120,caption:400,quote:800,jaDestination:120,jaCaption:400,jaQuote:800,deDestination:120,deCaption:400,deQuote:800})) story[key]=text(entry?.[key],limit);
  return story;
}
export function parsePublished(raw) {
  if(typeof raw!=="string" || raw.length>200000)return null;
  let data;try{data=JSON.parse(raw)}catch{return null}
  if(!data || typeof data!=="object" || Array.isArray(data))return null;
  const blocks=Object.create(null);
  for(const [key,fields] of Object.entries(BLOCK_FIELDS)) {
    const entry=data.home?.blocks?.[key];if(!entry)continue;
    const cleaned={};
    for(const field of fields)cleaned[field]=field==="photo"?safePhoto(entry.photo):text(entry[field],field==="title"?180:800);
    if(fields.includes("photo"))cleaned.position=positions.has(entry.position)?entry.position:"";
    if(Object.values(cleaned).some(Boolean))blocks[key]=cleaned;
  }
  const design=data.design||{};
  const experiences=Object.create(null),packages=Object.create(null);
  for(const [id,entry] of Object.entries(data.experiences||{}))if(validId(id)&&entry)experiences[id]=experience(entry);
  for(const [id,entry] of Object.entries(data.packages||{}))if(/^custom-[a-z0-9][a-z0-9-]{0,111}$/.test(id)&&!reserved.has(id)&&categories.has(entry?.category)){
    const p=packageEntry(entry);
    if(!p.hidden&&p.name&&p.subtitle&&p.overview&&p.location&&p.duration&&p.photo)packages[id]=p;
  }
  return {
    design:{heading:text(design.heading,120),subtitle:text(design.subtitle,300),photo:safePhoto(design.photo),position:positions.has(design.position)?design.position:"",theme:themes.has(design.theme)?design.theme:"forest"},
    home:{blocks,featured:defaultIds.map((id,i)=>validId(data.home?.featured?.[i])?data.home.featured[i]:id),
      hidden:Array.isArray(data.home?.hidden)?sections.filter(key=>data.home.hidden.includes(key)):[],
      guestStories:Array.isArray(data.home?.guestStories)?data.home.guestStories.slice(0,12).map(guestStory).filter(s=>s.approved&&(s.featured||s.gallery)&&s.photo&&s.alt):[]},
    experiences,packages
  };
}
export async function readPublished(fetcher=fetch,signal=AbortSignal.timeout(1500)) {
  try {
    const response=await fetcher(PUBLISHED_URL,{method:"GET",credentials:"omit",signal});
    if(!response.ok)return null;
    return parsePublished((await response.json()).fields?.payload?.stringValue);
  } catch {return null;}
}
export const defaultCards=[
  {id:defaultIds[0],name:"Marriage in Nepal",subtitle:"Plan a ceremony in a heritage courtyard or a celebration by the lake.",location:"Kathmandu Valley or Pokhara",duration:"Flexible",bestFor:"Couples and wedding guests",photo:"/assets/images/regions/pokhara.jpg",width:960,height:640},
  {id:defaultIds[1],name:"Live Like a Nepali",subtitle:"Stay with a local family, share home cooked meals and spend time in the village.",location:"Village stays in Nepal",duration:"7 days",bestFor:"Solo travellers, couples and families",photo:"/assets/images/experiences/himalayan-village.jpg",width:1600,height:1066},
  {id:defaultIds[2],name:"Women Guided Trek",subtitle:"Walk with a Nepali woman guide and choose a route that suits your experience.",location:"Annapurna or Langtang",duration:"5–12 days",bestFor:"Solo travellers and small groups",photo:"/assets/images/treks/poon-hill.webp",width:1080,height:608}
];
export const selectedIds = content => defaultIds.map((id,i)=>content.home.featured[i]||id);
export function needsCatalog(content) {
  const ids=selectedIds(content);
  return new Set(ids).size===ids.length&&ids.some(id=>!defaultIds.includes(id)&&!content.packages[id]);
}
export function featuredCards(content,catalog={}) {
  const ids=selectedIds(content);
  function card(id) {
    const original=defaultCards.find(c=>c.id===id);
    const source=original||content.packages[id]||catalog[id];
    if(!source?.name)return null;
    const override=content.experiences[id]||{};
    const photo=override.photo||(!original?safePhoto(source.photo||source.image):"");
    return {id,name:text(source.name,160),subtitle:override.subtitle||text(source.subtitle||source.overview,300)||"Plan a personalized experience in Nepal.",
      location:override.location||text(source.location,160)||"Nepal",duration:override.duration||text(source.duration,120)||"Flexible",
      bestFor:(Array.isArray(source.bestFor)?list(source.bestFor).slice(0,2).join(", "):text(source.bestFor,600))||override.style||text(source.style,160)||"Ask us",
      photo:original?.photo||"/assets/images/hero-boudhanath.webp",publishedPhoto:photo,alt:override.alt||text(source.alt||source.imageAlt,180),
      width:original?.width||1080,height:original?.height||720};
  }
  const chosen=new Set(ids).size===ids.length?ids.map(card):[];
  return chosen.length===3&&chosen.every(Boolean)?chosen:defaultIds.map(card);
}

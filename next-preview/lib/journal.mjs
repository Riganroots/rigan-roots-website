import {LIVE,PUBLISHED_URL,safePhoto} from "./published-home.mjs";
export const journalLangs=["en","de","ja"];
export const guideIds=["best-time-to-visit-nepal","first-nepal-journey","kathmandu-cultural-journey"];
const text=(value,max)=>typeof value==="string"?value.trim().slice(0,max):"";
const valid=id=>typeof id==="string"&&/^custom-[a-z0-9][a-z0-9-]{0,111}$/.test(id)&&!["custom-trip","custom-nepal-trip","custom-nepal-region"].includes(id);
const limits={title:100,intro:400,body:5000,seoTitle:60,description:155,alt:180};
export function parseJournal(raw){
  const result=Object.create(null);
  if(typeof raw!=="string"||raw.length>600000)return result;
  let data;try{data=JSON.parse(raw)}catch{return result}
  for(const [id,entry] of Object.entries(data?.journal||{}).filter(([id,e])=>valid(id)&&e&&typeof e==="object").slice(0,12)){
    const photo=safePhoto(entry.photo,true);
    if(!photo||entry.visible!==true||entry.approved!==true)continue;
    const editions=Object.create(null);let complete=true;
    for(const lang of journalLangs){
      const source=entry.editions?.[lang];if(lang!=="en"&&source?.enabled!==true)continue;
      const edition=Object.fromEntries(Object.entries(limits).map(([k,n])=>[k,text(source?.[k],n)]));
      if(!Object.values(edition).every(Boolean)||!edition.body.split(/\r?\n/).some(l=>l.trim()&&!l.trim().startsWith("## "))){complete=false;break}
      editions[lang]=edition;
    }
    if(complete&&editions.en)result[id]={photo,editions};
  }
  return result;
}
export async function readJournal(fetcher=fetch,signal=AbortSignal.timeout(1800)){
  try{const r=await fetcher(PUBLISHED_URL,{method:"GET",credentials:"omit",signal});return r.ok?parseJournal((await r.json()).fields?.payload?.stringValue):null}catch{return null}
}
export const editionLang=lang=>journalLangs.includes(lang)?lang:"en";
export const journalPath=(lang,id)=>"/journal/"+(editionLang(lang)==="en"?"":lang+"/")+(id?encodeURIComponent(id)+"/":"");
export const articlePath=(id,lang)=>"/journal/article/?article="+encodeURIComponent(id)+"&lang="+editionLang(lang);
export function bodyBlocks(body){
  const blocks=[];let paragraph=[];
  const flush=()=>{if(paragraph.length){blocks.push({kind:"p",text:paragraph.join("\n")});paragraph=[]}};
  for(const line of body.split(/\r?\n/)){if(line.startsWith("## ")){flush();const value=line.slice(3).trim();if(value)blocks.push({kind:"h2",text:value});}else if(!line.trim())flush();else paragraph.push(line);}
  flush();return blocks;
}
export function trustedEditorialHref(href){
  try{const u=new URL(href,LIVE);if(!["https:"].includes(u.protocol)||u.username||u.password)return null;return u.href}catch{return null}
}

// Public fixture only: never fetch siteContent/draft or private admin records.
import {readFile,writeFile} from "node:fs/promises";
import {dirname,resolve,join} from "node:path";
import {fileURLToPath} from "node:url";
const root=resolve(dirname(fileURLToPath(import.meta.url)),"..");
const catalog=JSON.parse(await readFile(join(root,"lib/generated-catalog.json"),"utf8"));
const copy=await Promise.all(catalog.experiences.map(async item=>{
  const detail=JSON.parse(await readFile(join(root,"public/preview-data/experience",item.id+".json"),"utf8"));
  const translations={};
  for(const lang of ["ja","de"]){
    try{const v=JSON.parse(await readFile(join(root,"public/preview-data/experience",item.id+"-"+lang+".json"),"utf8"));translations[lang]={name:v.name||"",subtitle:v.subtitle||"",overview:v.overview||"",duration:v.duration||"",location:v.location||"",season:v.season||"",difficulty:v.difficulty||""}}catch{}
  }
  return {id:item.id,category:item.category,name:detail.name,subtitle:detail.subtitle||"",overview:detail.overview||"",duration:detail.duration||"",location:detail.location||"",season:detail.season||"",difficulty:detail.difficulty||"",photo:detail.image||"",alt:detail.imageAlt||"",gallery:(detail.gallery||[]).filter(p=>p!==detail.image).slice(0,2),itinerary:(detail.itinerary||[]).map((s,i)=>Array.isArray(s)?{day:s[0]||"Day "+(i+1),text:s[1]||""}:{day:s.day||s.title||"Day "+(i+1),text:s.text||s.description||""}),highlights:detail.highlights||[],includes:detail.includes||[],excludes:detail.excludes||[],packing:detail.packing||[],translations};
}));
const regionLocales={};
for(const lang of ["ja","de"])regionLocales[lang]=JSON.parse(await readFile(join(root,"public/preview-data/regions-"+lang+".json"),"utf8"));
const destinations=catalog.regions.map(r=>({id:r.slug,category:r.category,name:r.name,overview:r.description||"",duration:r.duration||"",season:r.season||"",bestFor:r.bestFor||"",story:r.story||"",travelNotes:r.travelNotes||"",highlights:r.highlights||[],photo:r.photo||"",alt:"",gallery:[],translations:Object.fromEntries(["ja","de"].map(lang=>[lang,{name:regionLocales[lang][r.slug]?.name||"",overview:regionLocales[lang][r.slug]?.description||"",season:regionLocales[lang][r.slug]?.season||"",duration:regionLocales[lang][r.slug]?.duration||"",story:regionLocales[lang][r.slug]?.story||"",bestFor:regionLocales[lang][r.slug]?.bestFor||""}]))}));
const siteContent=await readFile(join(root,"../site-content.js"),"utf8");
const homeBlocks=JSON.parse(siteContent.match(/const homeBlocks = Object.freeze\((\{[^\n]+\})\);/)?.[1]||"{}");
const home=Object.entries(homeBlocks).filter(([,e])=>e.title||e.photo).map(([id,e])=>({id,name:e.title||e.label,overview:e.description||"",photo:e.photo||"",alt:"",gallery:[],translations:{ja:{},de:{}}}));
await writeFile(join(root,"lib/generated-admin-preview.json"),JSON.stringify({experiences:copy,destinations,home}));
console.log("Prepared public-only admin rehearsal fixtures.");

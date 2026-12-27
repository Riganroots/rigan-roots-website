import {readFile,writeFile,mkdir} from "node:fs/promises";
import {resolve,dirname,join} from "node:path";
import {fileURLToPath} from "node:url";
import {createContext,runInContext} from "node:vm";
const preview=resolve(dirname(fileURLToPath(import.meta.url)),".."),root=resolve(preview,"..");
const w={},ctx=createContext({window:w});
for(const file of ["experience-data-v2.js","experience-enrichment-v3.js","regions-data.js"])
  runInContext(await readFile(join(root,file),"utf8"),ctx,{timeout:1000});
const entries=Object.entries(w.experienceDataV2).flatMap(([category,g])=>g.items.map(e=>({...e,category})));
const regions=w.RiganRegions.regions;
const valid=id=>typeof id==="string"&&/^[a-z0-9-]{1,120}$/.test(id);
if(entries.some(e=>!valid(e.id))||regions.some(e=>!valid(e.slug)))throw Error("Invalid catalog identifier");
const pick=(e,keys)=>Object.fromEntries(keys.filter(k=>e[k]!=null).map(k=>[k,e[k]]));
const brief=["id","category","name","subtitle","duration","location","style","image","imageAlt","searchTerms"];
async function write(file,data){await mkdir(dirname(file),{recursive:true});await writeFile(file,JSON.stringify(data));}
await write(join(preview,"lib/generated-catalog.json"),{experiences:entries.map(e=>pick(e,brief)),regions,aliases:w.RiganRegions.aliases});
for(const e of entries){
  // Pricing is deliberately quote-only, as on the live site. Do not export old 'From' values.
  const {price,pricing,badge,...detail}=e;
  await write(join(preview,"public/preview-data/experience",e.id+".json"),detail);
}
for(const lang of ["ja","de","hi","es"]){
  const localeWindow={};
  runInContext(await readFile(join(root,"home-locale-"+lang+".js"),"utf8"),createContext({window:localeWindow}),{timeout:1000});
  const translated={...localeWindow.RiganExperienceLocales?.[lang],...localeWindow.RiganCompleteExperienceLocales?.[lang]};
  for(const e of entries)if(translated[e.id])await write(join(preview,"public/preview-data/experience",e.id+"-"+lang+".json"),translated[e.id]);
  const defaults=localeWindow.RiganTranslationDefaults?.[lang]?.destinations||{};
  await write(join(preview,"public/preview-data/regions-"+lang+".json"),defaults);
}
console.log("Prepared",entries.length,"experience records and",regions.length,"destinations.");

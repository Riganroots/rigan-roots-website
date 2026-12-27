// Build per-language, text-only homepage data from canonical locale sources.
import {readFile,writeFile,mkdir} from "node:fs/promises";
import {runInNewContext} from "node:vm";
import {resolve,dirname,join} from "node:path";
import {fileURLToPath} from "node:url";
const preview=resolve(dirname(fileURLToPath(import.meta.url)),".."),root=resolve(preview,"..");
const languages=["ja","de","hi","es"];
const source=await readFile(join(root,"i18n.js"),"utf8");
const cut=source.indexOf("  const normalize =");
if(cut<0)throw Error("Interface source format changed; update locale exporter.");
const context={};
runInNewContext(source.slice(0,cut)+"globalThis.dictionary=translations;})();",context,{timeout:1000});
const extra=await readFile(join(preview,"lib/home-copy.tsv"),"utf8");
const rows=extra.trimEnd().split("\n").map(line=>line.split("\t"));
for(const row of rows)if(row.length!==5||row.some(v=>!v))throw Error("Invalid supplemental translation row: "+row[0]);
const dir=join(preview,"public/preview-data");await mkdir(dir,{recursive:true});
for(let i=0;i<languages.length;i++){
  const lang=languages[i],w={};
  runInNewContext(await readFile(join(root,"home-locale-"+lang+".js"),"utf8"),{window:w},{timeout:1000});
  const dictionary={...(context.dictionary[lang]||{})};
  for(const [key,...values] of rows)if(!dictionary[key.replaceAll("\\n","\n")])dictionary[key.replaceAll("\\n","\n")]=values[i].replaceAll("\\n","\n");
  const defaults=w.RiganTranslationDefaults?.[lang]||{};
  const experiences=Object.fromEntries(Object.entries({...w.RiganExperienceLocales?.[lang],...w.RiganCompleteExperienceLocales?.[lang]}).map(([id,e])=>[id,Object.fromEntries(["name","subtitle","overview","location","duration","style","bestFor"].filter(k=>e[k]!=null).map(k=>[k,e[k]]))]));
  const destinations=Object.fromEntries(Object.entries(defaults.destinations||{}).map(([id,e])=>[id,{name:e.name}]));
  const result={lang,dictionary,home:defaults.home||{},hero:defaults.hero||{},experiences,destinations,practical:w.RiganPracticalLocales?.[lang]||{}};
  await writeFile(join(dir,"locale-"+lang+".json"),JSON.stringify(result));
}
console.log("Prepared four selected-language homepage bundles.");

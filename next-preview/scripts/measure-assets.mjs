// Deterministic static source/build comparison, not a browser or field audit.
// Usage: node scripts/measure-assets.mjs label=/path/to/static/root [...]
import { readFile, stat } from "node:fs/promises";
import { resolve, join } from "node:path";
import { gzipSync } from "node:zlib";
const tags=html=>[...html.matchAll(/<(script|link|img)\b[^>]*>/gi)].map(m=>{
  const attributes=Object.fromEntries([...m[0].matchAll(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g)].map(a=>[a[1].toLowerCase(),a[2]??a[3]??a[4]]));
  return {tag:m[1].toLowerCase(),...attributes};
});
const isLocal=path=>typeof path==="string"&&path.startsWith("/")&&!path.startsWith("//");
const normalize=path=>path.split(/[?#]/)[0];
const unique=values=>[...new Set(values.filter(Boolean))];
async function group(root,urls){
  const paths=unique(urls.filter(isLocal).map(normalize));
  const counts={references:paths.length,raw:0,gzip:0,missing:[]};
  for(const p of paths){
    const file=resolve(root,p.slice(1));
    if(!file.startsWith(resolve(root)+"/"))throw Error("Unexpected path: "+p);
    try{const bytes=await readFile(file);counts.raw+=bytes.length;counts.gzip+=gzipSync(bytes).length;}catch{counts.missing.push(p)}
  }
  return counts;
}
export async function measure(root){
  root=resolve(root);
  const html=await readFile(join(root,"index.html"));
  const elements=tags(html.toString());
  const scriptTags=elements.filter(e=>e.tag==="script");
  const scripts=unique(scriptTags.map(e=>e.src));
  const modernScripts=unique(scriptTags.filter(e=>!Object.hasOwn(e,"nomodule")).map(e=>e.src));
  const styles=unique(elements.filter(e=>e.tag==="link"&&e.rel==="stylesheet").map(e=>e.href));
  const imageTags=elements.filter(e=>e.tag==="img");
  const images=unique(imageTags.map(e=>e.src));
  const local=await group(root,images);
  // Separate conservative 640w scenario: for each local responsive image select
  // first width >=640; otherwise largest. Not a browser selection prediction.
  const candidates=imageTags.map(e=>{
    if(!isLocal(e.src))return e.src;
    const widths=(e.srcset||"").split(",").map(s=>s.trim().split(/\s+/)).filter(([p,w])=>isLocal(p)&&/^\d+w$/.test(w||"")).map(([p,w])=>({p,w:parseInt(w)})).sort((a,b)=>a.w-b.w);
    return (widths.find(v=>v.w>=640)||widths.at(-1))?.p||e.src;
  });
  return {html:{raw:html.length,gzip:gzipSync(html).length},scripts:await group(root,scripts),modernScripts:await group(root,modernScripts),styles:await group(root,styles),images:{defaultLocal:local,scenario640:await group(root,candidates),externalDefaultReferences:images.filter(p=>!isLocal(p)).length,lazyTags:imageTags.filter(t=>t.loading==="lazy").length,totalTags:imageTags.length},externalScripts:scripts.filter(p=>!isLocal(p)).length};
}
if(process.argv[1]&&resolve(process.argv[1])===new URL(import.meta.url).pathname){
  const result={};for(const arg of process.argv.slice(2)){const at=arg.indexOf("=");if(at<1)throw Error("Expected label=path");result[arg.slice(0,at)]=await measure(arg.slice(at+1));}
  console.log(JSON.stringify(result,null,2));
}

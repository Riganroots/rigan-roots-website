// Extract the actual editorial guides from the existing site's trusted HTML.
// Fail if a source changes structure rather than silently dropping an article.
import {readFile,writeFile} from "node:fs/promises";
import {resolve,dirname,join} from "node:path";
import {fileURLToPath} from "node:url";
import {createContext,runInContext} from "node:vm";
const preview=resolve(dirname(fileURLToPath(import.meta.url)),".."),root=resolve(preview,"..");
const slugs=["best-time-to-visit-nepal","first-nepal-journey","kathmandu-cultural-journey"];
const langs=["en","de","ja"];
function decode(s){
  const named={amp:"&",lt:"<",gt:">",quot:'"',apos:"'",nbsp:" ",rsquo:"’",lsquo:"‘",rdquo:"”",ldquo:"“",ndash:"–",mdash:"—",hellip:"…"};
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,(whole,k)=>{if(k[0]==="#"){const n=k[1].toLowerCase()==="x"?parseInt(k.slice(2),16):Number(k.slice(1));return Number.isInteger(n)&&n>0&&n<=0x10ffff?String.fromCodePoint(n):whole;}return named[k]??whole});
}
const plain=s=>decode(s.replace(/<[^>]*>/g,"").replace(/\s+/g," ").trim());
const result={};
for(const slug of slugs){
  result[slug]={editions:{}};
  for(const lang of langs){
    const path=join(root,"journal",...(lang==="en"?[]:[lang]),slug,"index.html");
    const html=await readFile(path,"utf8");
    const intro=html.match(/<section class="journal-intro">([\s\S]*?)<\/section>/)?.[1];
    const body=html.match(/<div class="journal-prose">([\s\S]*?)<\/div>\s*<\/article>/)?.[1];
    const photo=html.match(/<img class="journal-cover" src="([^"]+)"/)?.[1];
    if(!intro||!body||!photo)throw Error("Journal source structure changed: "+path);
    const title=plain(intro.match(/<h1>([\s\S]*?)<\/h1>/)?.[1]||"");
    const description=plain(intro.match(/<p>([\s\S]*?)<\/p>/)?.[1]||"");
    const sections=[...body.matchAll(/<section>\s*<h2>([\s\S]*?)<\/h2>\s*<p>([\s\S]*?)<\/p>\s*<\/section>/g)].map(m=>({heading:plain(m[1]),text:plain(m[2])}));
    const links=[...body.matchAll(/<a href="([^"]+)">([\s\S]*?)<\/a>/g)].map(m=>({href:decode(m[1]),label:plain(m[2])}));
    if(!title||!description||sections.length<3||sections.length!==(body.match(/<section>/g)||[]).length)throw Error("Incomplete editorial article: "+path);
    result[slug].photo=photo;result[slug].editions[lang]={title,intro:description,sections,links};
  }
}
const window={};runInContext(await readFile(join(root,"site-config.js"),"utf8"),createContext({window}),{timeout:1000});
const {brand,email,phoneDisplay,phoneInternational,location}=window.riganSiteConfig||{};
await writeFile(join(preview,"lib/generated-journal.json"),JSON.stringify(result));
await writeFile(join(preview,"lib/generated-contact.json"),JSON.stringify({brand,email,phoneDisplay,phoneInternational,location}));
console.log("Prepared 9 canonical journal editions and public contact details.");

import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {parseJournal,readJournal,bodyBlocks,journalPath,articlePath,trustedEditorialHref,guideIds,journalLangs} from "../lib/journal.mjs";
import {plannerHandoff,contactHandoff} from "../lib/enquiry-preview.mjs";
import {previewHref} from "../lib/catalog.mjs";
const read=async path=>readFile(new URL(path,import.meta.url),"utf8");
test("all 9 canonical editorial guides retain full sections, language and noindex routes",async()=>{
 const guides=JSON.parse(await read("../lib/generated-journal.json"));
 for(const id of guideIds)for(const lang of journalLangs){
   const e=guides[id].editions[lang];assert.ok(e.title&&e.intro&&e.sections.length>=4&&e.links.length>=3);
   const path=journalPath(lang,id);const html=await read("../out"+path+"index.html");assert.ok(html.includes(e.title.replaceAll("&","&amp;")),path);assert.match(html,/noindex, nofollow/);
 }
 for(const path of ["/journal/","/journal/de/","/journal/ja/","/journal/article/","/contact/","/plan/","/regions/detail/"])assert.match(await read("../out"+path+"index.html"),/noindex, nofollow/);
});
test("only complete, approved and visible articles with owned photos and enabled complete editions are rendered",()=>{
 const en={title:"Test guide",intro:"Intro",body:"## Heading\n\nText <script>bad</script>",seoTitle:"Title",description:"Description",alt:"Cover"};
 const good={visible:true,approved:true,photo:"https://ik.imagekit.io/hl26wgmok/a.jpg",editions:{en,de:{enabled:false,...en}}};
 const data=parseJournal(JSON.stringify({journal:{"custom-good":good,"custom-draft":{...good,visible:false},"custom-unapproved":{...good,approved:false},"custom-external":{...good,photo:"https://external.test/a.jpg"},"custom-incomplete":{...good,editions:{en,ja:{enabled:true,title:"Only title"}}}}}));
 assert.deepEqual(Object.keys(data),["custom-good"]);assert.deepEqual(Object.keys(data["custom-good"].editions),["en"]);
 assert.deepEqual(bodyBlocks(en.body),[{kind:"h2",text:"Heading"},{kind:"p",text:"Text <script>bad</script>"}]);
 assert.equal(trustedEditorialHref("javascript:alert(1)"),null);
 assert.equal(trustedEditorialHref("/private-journeys/"),"https://riganrootsroutes.com/private-journeys/");
 assert.ok(articlePath("custom-good","ja").endsWith("article=custom-good&lang=ja"));
});
test("journal reads use credential-free public GET and distinguish unavailable from an empty published journal",async()=>{
 const result=await readJournal(async(url,o)=>{assert.ok(url.endsWith("/siteContent/published"));assert.equal(o.method,"GET");assert.equal(o.credentials,"omit");return {ok:true,json:async()=>({fields:{payload:{stringValue:"{}"}}})}});
 assert.deepEqual(Object.keys(result),[]);assert.equal(await readJournal(async()=>({ok:false})),null);
});
test("planner handoff forwards only verified selection IDs and language, no personal data",()=>{
 const uri=plannerHandoff({experience:"trek",region:"patan",lang:"ja",email:"private@example.com",name:"Private"},["trek"],["patan"]);
 assert.equal(uri,"https://riganrootsroutes.com/plan/?experience=trek&region=patan&lang=ja#planForm");
 assert.equal(plannerHandoff({experience:"https://other.test",region:"unknown",lang:"invalid"},[],[]),"https://riganrootsroutes.com/plan/#planForm");
 assert.equal(contactHandoff("de"),"https://riganrootsroutes.com/contact/?lang=de");
 assert.equal(previewHref("https://riganrootsroutes.com/regions/detail/?region=patan","ja"),"/regions/detail/?region=patan&lang=ja");
 assert.equal(previewHref("https://riganrootsroutes.com/journal/de/first-nepal-journey/","de"),"/journal/de/first-nepal-journey/?lang=de");
});
test("preview contact and plan do not embed live POST endpoint or personal data entry inputs",async()=>{
 for(const path of ["contact","plan"]){const html=await read("../out/"+path+"/index.html");assert.doesNotMatch(html,/formspree\.io|<input[^>]+(?:type="email"|type="tel"|name="name")/);assert.match(html,/https:\/\/riganrootsroutes\.com\/(?:contact|plan)\//);}
});

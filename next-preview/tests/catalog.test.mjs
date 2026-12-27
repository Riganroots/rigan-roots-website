import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {parseCatalog,readCatalog,emptyCatalog,experienceRecord,mergeExperiences,mergeRegions,localizedEntry,previewHref,experienceHref,mapHref,quoteHref} from "../lib/catalog.mjs";
import {english,parseTranslated} from "../lib/preview-locales.mjs";
const read=async path=>JSON.parse(await readFile(new URL(path,import.meta.url),"utf8"));
test("static lists preserve all 47 canonical experiences and 40 destinations with distinct IDs",async()=>{
 const c=await read("../lib/generated-catalog.json");assert.equal(c.experiences.length,47);assert.equal(c.regions.length,40);
 assert.equal(new Set(c.experiences.map(e=>e.id)).size,47);
 for(const e of c.experiences){const d=await read("../public/preview-data/experience/"+e.id+".json");assert.equal(d.id,e.id);assert.ok(d.overview&&d.image);assert.ok(!Object.hasOwn(d,"price"));assert.ok(!Object.hasOwn(d,"pricing"));}
 assert.equal(c.aliases.mustang,"upper-mustang");
 for(const route of ["experiences","experiences/detail","regions"]){const h=await readFile(new URL("../out/"+route+"/index.html",import.meta.url),"utf8");assert.match(h,/noindex, nofollow/);}
});
test("published data accepts only complete public entries and safe media; GET never writes",async()=>{
 const p={name:"Private workshop",subtitle:"Learn",overview:"Details",duration:"1 day",location:"Patan",category:"culture",photo:"https://ik.imagekit.io/hl26wgmok/test.jpg",itinerary:[{day:"Day 1",text:"Workshop"}]};
 const r={name:"Region",description:"Details",duration:"2 days",season:"All year",bestFor:"Culture",category:"classic",photo:p.photo,latitude:27,longitude:85};
 const raw=JSON.stringify({packages:{"custom-test":p,"custom-hidden":{...p,hidden:true},"custom-bad":{...p,photo:"javascript:alert(1)"}},destinations:{"custom-region":r,"custom-invalid":{...r,latitude:0}},experiences:{"existing":{subtitle:"Updated",gallery:[p.photo],itinerary:p.itinerary}}});
 const data=await readCatalog(async(url,opts)=>{assert.ok(url.endsWith("/siteContent/published"));assert.equal(opts.method,"GET");assert.equal(opts.credentials,"omit");return {ok:true,json:async()=>({fields:{payload:{stringValue:raw}}})}});
 assert.deepEqual(Object.keys(data.packages),["custom-test"]);assert.equal(data.destinations["custom-invalid"].latitude,null);
 const custom=experienceRecord(null,"custom-test",data);assert.equal(custom.itinerary[0].text,"Workshop");
 const existing=experienceRecord({id:"existing",name:"Existing",image:p.photo},"existing",data);assert.equal(existing.subtitle,"Updated");assert.equal(existing.itinerary[0].day,"Day 1");
 assert.equal(mergeExperiences([existing],data).length,2);assert.equal(mergeRegions([],data).length,2);
 assert.equal(Object.keys(parseCatalog("invalid").packages).length,0);
});
test("localized detail honors manual text, preserves edited English fallback, does not change booking IDs",()=>{
 const base={id:"trip",name:"Trip",subtitle:"Edited",itinerary:[{day:"Day 1",text:"Original"}]};
 const locale={...english,lang:"de",experiences:{trip:{name:"Reise",subtitle:"Alt"}},published:parseTranslated(JSON.stringify({experiences:{trip:{itinerary:[{day:"Tag 1",text:"Neu"}],photo:"https://bad.invalid"}}}))};
 const e=localizedEntry(base,locale,{...emptyCatalog,experiences:{trip:{subtitle:"Edited"}}});
 assert.equal(e.id,"trip");assert.equal(e.name,"Reise");assert.equal(e.subtitle,"Edited");assert.equal(e.itinerary[0].text,"Neu");assert.equal(e.photo,undefined);
});
test("legacy catalog queries remain on preview, quote selection opens the preview planner and map links keep live destinations",()=>{
 assert.equal(previewHref("https://riganrootsroutes.com/experiences/detail/?experience=trip#itinerary","ja"),"/experiences/detail/?experience=trip&lang=ja#itinerary");
 assert.equal(experienceHref("trip"),"/experiences/detail/?experience=trip");
 assert.equal(previewHref(quoteHref("trip"),"ja"),"/plan/?experience=trip&lang=ja#planForm");
 assert.equal(previewHref("https://external.test/regions/","de"),"https://external.test/regions/");
 assert.match(mapHref({latitude:27,longitude:85}),/27%2C85/);
});

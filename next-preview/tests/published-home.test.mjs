import test from "node:test";
import assert from "node:assert/strict";
import { parsePublished, safePhoto, livePhoto, readPublished, featuredCards, needsCatalog, defaultIds, responsiveSources, PUBLISHED_URL } from "../lib/published-home.mjs";
const photo="https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto/rigan/home/test.jpg";
const validPackage={category:"signature",name:"Artisan workshop",subtitle:"Meet the makers",overview:"Private workshop",duration:"1 day",location:"Patan",photo,bestFor:["Culture","Art"]};
const sample={design:{heading:"New heading",subtitle:"New welcome",photo,theme:"clay",position:"left top"},home:{blocks:{people:{title:"Our hosts",description:"Meet them",photo,position:"top"},regions:{title:"New destinations",photo},evil:{title:"No"}},hidden:["story","bad"],featured:["custom-artisan",defaultIds[1],defaultIds[2]],guestStories:[{approved:true,featured:true,alt:"Visitors",photo,quote:"Guest quote"},{featured:true,photo,alt:"Not approved"},{approved:true,gallery:true,photo:"https://other.example/photo.jpg",alt:"Not owned"},{approved:true,gallery:true,photo,alt:"Gallery only"}]},experiences:{"live-like-a-nepali":{photo,alt:"Hosts",subtitle:"Edited text"}},packages:{"custom-artisan":validPackage,"custom-incomplete":{name:"No"},"custom-hidden":{...validPackage,hidden:true}}};
test("published homepage maps only allowed fields and approved, owned guest photos",()=>{
 const c=parsePublished(JSON.stringify(sample));assert.equal(c.design.heading,"New heading");assert.equal(c.home.blocks.people.position,"top");assert.equal(c.home.blocks.regions.photo,undefined);assert.equal(c.home.blocks.evil,undefined);assert.deepEqual(c.home.hidden,["story"]);assert.equal(c.home.guestStories.length,2);assert.equal(c.home.guestStories.filter(s=>s.featured).length,1);assert.equal(c.home.guestStories[0].quote,"Guest quote");assert.equal(c.packages["custom-artisan"].name,"Artisan workshop");assert.equal(c.packages["custom-incomplete"],undefined);assert.equal(c.packages["custom-hidden"],undefined);assert.equal(c.experiences[defaultIds[1]].subtitle,"Edited text");
});
test("invalid source URLs, unknown keys, draft/incomplete content and malformed payloads are rejected",()=>{
 for(const url of ["javascript:alert(1)","data:image/svg+xml,bad","//evil.example/a.jpg","/admin/private.jpg","https://user:secret@example.com/x","/assets/images/../../admin/x"])assert.equal(safePhoto(url),"",url);
 assert.equal(safePhoto("https://other.example/a.jpg",true),"");assert.equal(livePhoto("/assets/images/example.jpg"),"https://riganrootsroutes.com/assets/images/example.jpg");
 assert.equal(parsePublished("not-json"),null);assert.equal(parsePublished("[]"),null);assert.equal(parsePublished(" ".repeat(200001)),null);
 assert.equal(parsePublished(JSON.stringify({design:{theme:"evil",position:"url(x)",photo:"javascript:x"}})).design.theme,"forest");
});
test("selected custom and built-in featured cards, default fallback, and responsive image source",()=>{
 const c=parsePublished(JSON.stringify(sample));assert.equal(needsCatalog(c),false);
 let cards=featuredCards(c);assert.equal(cards[0].id,"custom-artisan");assert.equal(cards[0].publishedPhoto,photo);assert.equal(cards[1].subtitle,"Edited text");
 c.home.featured=["everest-view-trek",defaultIds[1],defaultIds[2]];assert.equal(needsCatalog(c),true);
 cards=featuredCards(c,{"everest-view-trek":{name:"Everest View Trek",duration:"5 days",location:"Everest",subtitle:"Mountains",image:photo}});assert.equal(cards[0].name,"Everest View Trek");
 assert.deepEqual(featuredCards(c).map(x=>x.id),defaultIds);
 c.home.featured=[defaultIds[0],defaultIds[0],defaultIds[2]];assert.deepEqual(featuredCards(c).map(x=>x.id),defaultIds);
 assert.match(responsiveSources(photo),/320w/);assert.equal(responsiveSources("https://ik.imagekit.io/hl26wgmok/tr:w-1200,h-400/a.jpg"),"");
});
test("public read is credential-free and fails closed without issuing writes",async()=>{
 let called=0;const good=await readPublished(async(url,opts)=>{called++;assert.equal(url,PUBLISHED_URL);assert.equal(opts.method,"GET");assert.equal(opts.credentials,"omit");return {ok:true,json:async()=>({fields:{payload:{stringValue:JSON.stringify(sample)}}})};});
 assert.equal(called,1);assert.equal(good.design.theme,"clay");
 assert.equal(await readPublished(async()=>({ok:false})),null);
 assert.equal(await readPublished(async()=>{throw Error("timeout")}),null);
 assert.equal(await readPublished(async()=>({ok:true,json:async()=>({fields:{payload:{stringValue:"bad"}}})})),null);
});

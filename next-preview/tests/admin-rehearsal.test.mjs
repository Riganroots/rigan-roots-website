import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {newRecord,reviewRecord,validatePhotoInput,matchesPhotoHeader,MAX_INPUT,draftNotes} from "../lib/admin-preview.mjs";
import {handle} from "../../backend/imagekit-worker.mjs";

test("static rehearsal is noindex and cannot sign in, submit, upload or publish",async()=>{
 const html=await readFile(new URL("../out/admin-preview/index.html",import.meta.url),"utf8");
 assert.match(html,/noindex, nofollow, noarchive/);
 assert.match(html,/Development rehearsal/);assert.match(html,/Open live admin/);
 assert.doesNotMatch(html,/<input[^>]+type="password"|formspree\.io|<form\b|identitytoolkit\.googleapis|\/siteContent\/draft/);
 for(const file of ["../components/AdminWorkspace.jsx","../lib/prepare-preview-photo.mjs","../scripts/build-admin-preview.mjs"]){
   const source=await readFile(new URL(file,import.meta.url),"utf8");assert.doesNotMatch(source,/\bfetch\s*\(|\bXMLHttpRequest\b|\bsetDoc\s*\(|\brunTransaction\s*\(|\bsignInWithEmailAndPassword\s*\(/);
 }
 const data=JSON.parse(await readFile(new URL("../lib/generated-admin-preview.json",import.meta.url),"utf8"));
 assert.equal(data.experiences.length,47);assert.equal(data.destinations.length,40);assert.ok(data.home.length>10);
 assert.ok(data.experiences.every(e=>e.name&&e.id&&e.overview));
});
test("rehearsal review requires real content, photo ownership and complete enabled journal editions",()=>{
 const draft=newRecord("experiences","custom-rehearsal");
 assert.ok(reviewRecord("experiences",draft).length>=6);
 const trip={...draft,name:"Private craft visit",subtitle:"Learn",overview:"A day with a host",duration:"1 day",location:"Patan",photo:"https://ik.imagekit.io/hl26wgmok/photo.jpg"};
 assert.deepEqual(reviewRecord("experiences",trip),[]);
 assert.ok(reviewRecord("experiences",{...trip,photo:"https://untrusted.test/photo.jpg"}).some(s=>s.includes("photo")));
 assert.ok(reviewRecord("experiences",{...trip,alt:""},true).some(s=>s.includes("accessibility")));
 const journal={...newRecord("journal","custom-article"),name:"Title",subtitle:"Intro",overview:"## Heading\n\nContent",seoTitle:"Title",description:"Description",alt:"Photo",photo:trip.photo,approved:true};
 assert.deepEqual(reviewRecord("journal",journal),[]);
 assert.ok(reviewRecord("journal",{...journal,approved:false}).some(p=>p.includes("permission")));
 assert.ok(reviewRecord("journal",{...journal,enabled:{ja:true}}).some(p=>p.startsWith("JA:")));
});
test("photo validation accepts limited formats and signature checks; draft notes do not export local blob URLs",()=>{
 assert.equal(validatePhotoInput({type:"image/jpeg",size:500}),"");
 assert.ok(validatePhotoInput({type:"image/svg+xml",size:500}));
 assert.ok(validatePhotoInput({type:"image/png",size:MAX_INPUT+1}));
 assert.equal(matchesPhotoHeader(Uint8Array.of(255,216,255),"image/jpeg"),true);
 assert.equal(matchesPhotoHeader(Uint8Array.of(137,80,78,71,13,10,26,10),"image/png"),true);
 assert.equal(matchesPhotoHeader(Uint8Array.of(255,216,255),"image/webp"),false);
 const notes=draftNotes("experiences",{...newRecord("experiences","custom-demo"),photo:"blob:local-secret",gallery:["blob:another","/assets/images/treks/poon-hill.webp"]},{cover:{optimizedSize:300}});
 assert.equal(notes.record.photo,"");assert.deepEqual(notes.record.gallery,["/assets/images/treks/poon-hill.webp"]);assert.equal(notes.localPhoto.cover.optimizedSize,300);
});
const origin="https://riganrootsroutes.com";
const claims={aud:"rigan-9d5cc",iss:"https://securetoken.google.com/rigan-9d5cc",sub:"mock-user",exp:Math.floor(Date.now()/1000)+60,auth_time:Math.floor(Date.now()/1000)};
const mockToken="mock."+Buffer.from(JSON.stringify(claims)).toString("base64url")+".mock";
const request=(headers={},body=Uint8Array.of(255,216,255,0,0))=>new Request("https://mock.invalid/upload",{method:"POST",headers:{Origin:origin,"Content-Type":"image/jpeg",Authorization:"Bearer "+mockToken,...headers},body});
const json=(d,status=200)=>new Response(JSON.stringify(d),{status});
const fakeEnv={IMAGEKIT_PRIVATE_KEY:"private_mock_only_not_a_real_key"};
test("existing upload Worker rejects foreign origins, absent tokens and inactive or non-admin accounts without contacting ImageKit",async()=>{
 let calls=0;const reject=async()=>{calls++;throw Error("unexpected request")};
 assert.equal((await handle(request({Origin:"https://foreign.invalid"}),{},reject)).status,403);
 assert.equal((await handle(request({Authorization:""}),{},reject)).status,401);assert.equal(calls,0);
 const nonAdmin=async(url)=>{if(url.includes("accounts:lookup"))return json({users:[{localId:"mock-user"}]});if(url.includes("/admins/"))return json({fields:{role:{stringValue:"admin"},active:{booleanValue:false}}});throw Error("provider must not be called")};
 assert.equal((await handle(request(),fakeEnv,nonAdmin)).status,403);
});
test("existing Worker checks authentication and file type/limit before upload; mocked success uses server-held key",async()=>{
 let provider=0;const send=async(url,options)=>{
   if(url.includes("accounts:lookup"))return json({users:[{localId:"mock-user"}]});
   if(url.includes("/admins/"))return json({fields:{role:{stringValue:"admin"},active:{booleanValue:true}}});
   assert.equal(url,"https://upload.imagekit.io/api/v1/files/upload");provider++;
   assert.ok(options.headers.Authorization.startsWith("Basic "));assert.equal(options.body.get("overwriteFile"),"false");assert.equal(options.body.get("folder"),"/rigan/website-media");
   return json({fileType:"image",url:"https://ik.imagekit.io/hl26wgmok/rigan/website-media/mock.jpg"});
 };
 assert.equal((await handle(request({"Content-Length":String(5*1024*1024+1)}),fakeEnv,send)).status,413);
 assert.equal((await handle(request({},Uint8Array.of(1,2,3,4)),fakeEnv,send)).status,415);
 assert.equal(provider,0);const response=await handle(request(),fakeEnv,send);assert.equal(response.status,200);assert.equal(provider,1);assert.deepEqual(await response.json(),{url:"https://ik.imagekit.io/hl26wgmok/rigan/website-media/mock.jpg"});
});
test("repository Firestore rules and existing live editor retain documented content restrictions (source checks, not emulator)",async()=>{
 const rules=await readFile(new URL("../../firestore.rules",import.meta.url),"utf8");
 const block=rules.slice(rules.indexOf("match /siteContent/{contentId}"),rules.indexOf("match /adminSettings/payment"));
 assert.match(block,/allow get: if contentId in \['published', 'ja-published', 'de-published'\]/);
 assert.match(block,/\['draft', 'ja-draft', 'de-draft'\] && isAdmin\(\)/);assert.match(block,/allow create, update: if isAdmin\(\)/);
 for(const file of ["../../admin-content.js","../../admin-translations.js"]){const source=await readFile(new URL(file,import.meta.url),"utf8");assert.match(source,/revision[^\n]*expected|expected[^\n]*revision/);assert.match(source,/runTransaction/)}
});

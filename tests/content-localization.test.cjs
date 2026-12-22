const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
function runtime(){
 const c=vm.createContext({window:{},URL,URLSearchParams,AbortSignal,location:{origin:'https://riganrootsroutes.com'},document:{addEventListener(){}},fetch:async()=>({ok:false})});
 for(const file of ['content-localization.js','translation-defaults.js','regions-data.js','experience-data-v2.js','experience-locale-ja.js','experience-locale-ja-extra.js','experience-locale-de.js','experience-locale-de-extra.js'])vm.runInContext(read(file),c);
 return c.window;
}
const plain=x=>JSON.parse(JSON.stringify(x));
test('translation documents allow only bounded text fields; preserve route, image and pricing',()=>{
 const {RiganTranslations:s}=runtime();
 const data=s.parse(JSON.stringify({experiences:{'test-trip':{name:'旅行',photo:'javascript:bad',price:1,id:'different',itinerary:[{day:'一日目',text:'旅程'}],includes:[' 測試 ',''],overview:'x'.repeat(2600)},constructor:{name:'bad'}},destinations:{'custom-place':{name:'地域',latitude:27,hidden:true}},hero:{heading:'Headline',photo:'bad'}}));
 assert.equal(data.experiences['test-trip'].overview.length,2500);
 assert.equal(data.experiences['test-trip'].price,undefined);
 assert.equal(data.experiences['test-trip'].id,undefined);
 assert.equal(data.destinations['custom-place'].latitude,undefined);
 assert.equal(data.experiences.constructor,undefined);
 assert.deepEqual(plain(data.experiences['test-trip'].includes),['測試']);
 assert.equal(data.hero.photo,undefined);
 const base={id:'test-trip',name:'Trip',photo:'/assets/images/test.jpg',price:'Request Quote'};
 const item=s.experience(base,{}, {data,experienceDefaults:{}});
 assert.equal(item.name,'旅行');
 assert.equal(item.id,base.id);assert.equal(item.photo,base.photo);assert.equal(item.price,base.price);
});
test('published overrides take priority over bundled translations; updated English facts fall back to English until translated',()=>{
 const {RiganTranslations:s,RiganExperienceLocales:bundled}=runtime();
 const id='everest-base-camp-trek',base={id,name:'Everest',subtitle:'New English source',itinerary:[{day:'New route',text:'New itinerary'}],duration:'14 days'};
 const english={experiences:{[id]:{subtitle:'New English source',itinerary:base.itinerary}}};
 const locale={data:s.parse('{}'),experienceDefaults:bundled.ja};
 let item=s.experience(base,english,locale);
 assert.equal(item.name,bundled.ja[id].name);
 assert.equal(item.subtitle,base.subtitle);
 assert.deepEqual(item.itinerary,base.itinerary);
 locale.data=s.parse(JSON.stringify({experiences:{[id]:{subtitle:'新しい説明',itinerary:[{day:'新しい日',text:'新しい旅程'}]}}}));
 item=s.experience(base,english,locale);
 assert.equal(item.subtitle,'新しい説明');
 assert.equal(item.itinerary[0].day,'新しい日');
 assert.equal(s.experience(base,english,{data:s.parse('{}')}).name,base.name);
});
test('all forty region names have Japanese and German defaults; updated facts and stable ids are preserved',()=>{
 const {RiganTranslations:s,RiganRegions:r,RiganTranslationDefaults:d}=runtime();
 for(const region of r.regions)for(const lang of ['ja','de'])assert.ok(d[lang].destinations[region.slug]?.name,region.slug+' '+lang);
 const base=r.regions[0],edited={...base,description:'New English description',photo:'/assets/images/new.jpg'};
 const loc={data:s.parse('{}'),defaults:d.ja};
 const display=s.destination(edited,{destinations:{[base.slug]:edited}},loc);
 assert.equal(display.name,d.ja.destinations[base.slug].name);
 assert.equal(display.description,edited.description);
 assert.equal(display.photo,edited.photo);assert.equal(display.slug,edited.slug);
});
test('blank strings and legacy empty itinerary overrides do not suppress bundled defaults',()=>{
 const {RiganTranslations:s}=runtime();
 const base={id:'journey',name:'Trip',itinerary:[{day:'Day 1',text:'Arrival'}]};
 const loc={data:s.parse('{}'),experienceDefaults:{journey:{name:'旅',itinerary:[{day:'一日目',text:'到着'}]}}};
 assert.equal(s.experience(base,{experiences:{journey:{itinerary:[]}}},loc).itinerary[0].day,'一日目');
 assert.equal(s.hero({heading:'English'}, {design:{heading:''}}, {data:s.parse('{}'),defaults:{hero:{heading:'日本語'}}}).heading,'日本語');
});
test('locale documents use independent revisions and public requests never ask for drafts',()=>{
 const script=read('admin-translations.js'),rules=read('firestore.rules'),publicLoader=read('content-localization.js');
 assert.match(rules,/allow get: if contentId in \['published', 'ja-published', 'de-published'\]/);
 assert.match(rules,/contentId in \['draft', 'ja-draft', 'de-draft'\] && isAdmin\(\)/);
 assert.match(rules,/allow create, update: if isAdmin\(\)[\s\S]*contentId in \['draft', 'published', 'ja-draft', 'ja-published', 'de-draft', 'de-published'\]/);
 assert.match(rules,/\? 200000 : 600000/);
 assert.match(publicLoader,/documents\/siteContent\/'\+lang\+'-published'/);
 assert.doesNotMatch(publicLoader,/-draft'/);
 assert.match(script,/current\.data\(\)\?\.revision\|\|0\)!==expected/);
 assert.match(script,/if\(publish\)tx\.set\(publicRef/);
});
test('new translations are wired into each storefront and do not require edits to booking forms',()=>{
 for(const file of ['index.html','experiences/index.html','experiences/detail/index.html','regions/index.html','regions/detail/index.html']){
  assert.match(read(file),/content-localization\.js\?v=/,file);
  assert.match(read(file),/translation-defaults\.js\?v=/,file);
 }
 const admin=read('admin/index.html');
 assert.match(admin,/id="translationEditor"/);
 assert.match(admin,/admin-translations\.js/);
 assert.match(read('experience-localizer.js'),/version !== application/);
});

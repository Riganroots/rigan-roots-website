const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'), vm=require('node:vm'), path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
function runtime(){
 const c=vm.createContext({window:{},document:{addEventListener(){},getElementById(){}},console});
 for(const f of ['experience-data-v2.js','experience-enrichment-v3.js','regions-data.js','translation-defaults.js','experience-locale-ja.js','experience-locale-ja-extra.js','experience-locale-de.js','experience-locale-de-extra.js','experience-locales-complete.js','experience-practical-locales.js','content-localization.js'])vm.runInContext(read(f),c);
 return c.window;
}
test('all public regions have full Japanese and German descriptive content and matching highlights',()=>{
 const w=runtime();
 assert.equal(w.RiganRegions.regions.length,40);
 for(const base of w.RiganRegions.regions)for(const lang of ['ja','de']){
  const defaults=w.RiganTranslationDefaults[lang],t=defaults.destinations[base.slug];
  for(const k of ['name','description','duration','season','bestFor','highlights'])assert.ok(t[k],base.slug+' '+lang+' '+k);
  assert.equal(t.highlights.length,base.highlights.length);
  const item=w.RiganTranslations.destination(base,{}, {lang,defaults});
  assert.equal(item.description,t.description);
  assert.equal(item.slug,base.slug);assert.equal(item.photo,base.photo);
 }
});
test('complete catalogue includes all public trip descriptions and practical source phrases',()=>{
 const w=runtime();
 const categories=w.experienceDataV2;
 const items=(Array.isArray(categories)?categories:Object.values(categories)).flatMap(c=>c.items||[]);
 assert.equal(items.length,47);
 for(const lang of ['ja','de']){
  const defaults={...w.RiganExperienceLocales[lang],...w.RiganCompleteExperienceLocales[lang]};
  for(const base of items){
   const t=defaults[base.id];
   for(const k of ['name','subtitle','overview','itinerary'])assert.ok(t?.[k],base.id+' '+lang+' '+k);
   assert.equal(t.itinerary.length,base.itinerary.length,base.id+' '+lang+' itinerary');
   const localized=w.RiganTranslations.experience(base,{}, {lang,experienceDefaults:defaults});
   for(const k of ['duration','location','style','season','difficulty','groupSize','bestFor','highlights','includes','excludes','packing','goodToKnow']){
    if(!base[k])continue;
    for(const phrase of Array.isArray(base[k])?base[k]:[base[k]])assert.ok(Object.hasOwn(w.RiganPracticalLocales[lang],phrase),base.id+' '+lang+' '+k+' '+phrase);
    if(Array.isArray(base[k]))assert.equal(localized[k].length,base[k].length);
   }
   for(const phrase of Object.values(base.trekFacts||{}))assert.ok(Object.hasOwn(w.RiganPracticalLocales[lang],phrase),base.id+" "+lang+" trek fact "+phrase);
   assert.equal(localized.id,base.id);
   assert.equal(localized.photo,base.photo);
   assert.equal(localized.price,base.price);
  }
  assert.ok(Object.keys(w.RiganPracticalLocales[lang]).length>=683);
 }
});
test('exact practical translations respect manual changes and unknown source text',()=>{
 const w=runtime(),s=w.RiganTranslations;
 for(const lang of ['ja','de']){
  const base={id:'custom',location:'Nepal',packing:['Water bottle','Untranslated new item']};
  const locale={lang,experienceDefaults:{}};
  const item=s.experience(base,{},locale);
  assert.equal(item.location,w.RiganPracticalLocales[lang].Nepal);
  assert.equal(item.packing[0],w.RiganPracticalLocales[lang]['Water bottle']);
  assert.equal(item.packing[1],'Untranslated new item');
  locale.data={experiences:{custom:{location:'Manual translation'}}};
  assert.equal(s.experience(base,{},locale).location,'Manual translation');
 }
});

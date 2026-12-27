const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const mediaContext={window:{}};
vm.runInNewContext(read('catalog-media.js'),mediaContext);
const media=mediaContext.window.RiganCatalogMedia;
const routes=['experiences/index.html','experiences/detail/index.html','regions/index.html','regions/detail/index.html'];
test('all four public pages load responsive helper and lazy language loader, no eager defaults',()=>{
 for(const route of routes){
  const html=read(route);
  assert.match(html,/catalog-media\.js\?v=1" defer/);
  assert.match(html,/content-localization\.js\?v=lazy-defaults-1" defer/);
  assert.doesNotMatch(html,/<script src="\/translation-defaults\.js/);
  for(const match of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){
   if(!match[1].includes('src=') && !match[1].includes('ld+json'))new vm.Script(match[2]);
  }
 }
});
test('local responsive candidates reference existing Phase 11 files and original',()=>{
 for(const key of ['adventures/biking-nepal','culture/cultural-journey','experiences/himalayan-village','regions/pokhara','regions/shey-phoksundo','treks/annapurna-base-camp','treks/everest-view-trek']){
  const url='/assets/images/'+key+'.jpg';
  const candidates=media.sources(url).split(', ');
  assert.equal(candidates.length,4);
  for(const entry of candidates){
   const [src]=entry.split(' ');
   assert.ok(fs.statSync(path.join(root,src.slice(1))).size>0);
  }
  assert.ok(candidates[3].startsWith(url+' '));
 }
});
test('only recognized ImageKit width transforms are modified and HTML is escaped',()=>{
 const own='https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/p.jpg?x=1&y=2';
 assert.ok(media.sources(own).includes('/tr:w-320,'));
 assert.ok(media.attrs(own).includes('&amp;y=2'));
 for(const url of ['https://ik.imagekit.io/other/tr:w-700/p.jpg','https://ik.imagekit.io/hl26wgmok/tr:w-700,h-500/p.jpg','https://example.com/a.jpg','/assets/images/unknown.jpg','constructor','https://ik.imagekit.io/hl26wgmok/tr:w-700/a jpg'])assert.equal(media.sources(url),'');
});
function image(){
 const attrs=new Map();
 const img={hidden:false,removed:false,removeAttribute:k=>attrs.delete(k),hasAttribute:k=>attrs.has(k),getAttribute:k=>attrs.get(k),remove(){this.removed=true}};
 for(const key of ['src','srcset','sizes'])Object.defineProperty(img,key,{get:()=>attrs.get(key),set:v=>attrs.set(key,v)});
 return img;
}
test('dashboard photo change clears stale candidates; failed variant restores original and then fallback',()=>{
 const img=image(),url='/assets/images/regions/pokhara.jpg';
 media.assign(img,url);assert.ok(img.srcset);assert.equal(img.src,url);
 img.currentSrc='/assets/images/regions/pokhara-home-v1-640.webp';
 media.recover(img);assert.equal(img.src,url);assert.equal(img.srcset,undefined);
 media.recover(img);assert.equal(img.src,'/assets/images/hero-boudhanath.webp');
 media.assign(img,url);media.assign(img,'https://example.com/changed.jpg');assert.equal(img.srcset,undefined);
 media.recover(img,'hide');assert.equal(img.hidden,true);
});
test('failed original in responsive set falls back instead of repeating the failed source',()=>{
 const img=image();media.assign(img,'/assets/images/regions/pokhara.jpg');img.currentSrc=img.src;
 media.recover(img);assert.equal(img.src,'/assets/images/hero-boudhanath.webp');assert.equal(img.srcset,undefined);
});
test('region cards use native lazy decorative photos with separate gradient and title layering',()=>{
 const html=read('regions/index.html');
 assert.match(html,/<img class="region-card-photo" alt="" loading="lazy" decoding="async"/);
 assert.match(html,/\.region-card-top > \.region-card-photo\s*\{[\s\S]*?object-fit: cover;[\s\S]*?z-index: 0;/);
 assert.doesNotMatch(html,/style="background-image: url\('\$\{escapeHTML\(getRegionImage/);
 assert.match(html,/\.region-card-top::after\s*\{[\s\S]*?z-index: 1;/);
 assert.match(html,/\.region-name\s*\{[\s\S]*?z-index: 2;/);
});
function loader(page='experiences',preloaded=false){
 const calls=[];
 const ctx={window:null,console,AbortSignal,fetch:async()=>({ok:false}),document:{body:{dataset:{riganPage:page}},createElement:()=>({}),head:{append(node){
  calls.push(node.src);
  queueMicrotask(()=>{
   if(node.src.startsWith('/translation-defaults.js'))vm.runInContext(read('translation-defaults.js'),ctx);
   // Simulate successful base/extra locale scripts without fetching network data.
   node.onload();
  });
 }}}};
 ctx.window=ctx;
 vm.createContext(ctx);
 if(preloaded)vm.runInContext(read('translation-defaults.js'),ctx);
 vm.runInContext(read('content-localization.js'),ctx);
 return {ctx,calls};
}
test('English loads no locale bundle or translation defaults',async()=>{
 const {ctx,calls}=loader();
 const locale=await ctx.RiganTranslations.load('en');
 assert.equal(locale.lang,'en');assert.equal(calls.length,0);
});
test('Japanese and German load real translation defaults on demand, deduplicated across switches',async()=>{
 const {ctx,calls}=loader();
 for(const lang of ['ja','de','ja']){
  const locale=await ctx.RiganTranslations.load(lang);
  assert.equal(locale.lang,lang);assert.ok(Object.keys(locale.defaults.destinations).length>0);
 }
 assert.equal(calls.filter(x=>x==='/translation-defaults.js?v=1').length,1);
});
test('preloaded defaults on other pages are reused and Spanish/Hindi do not request JA/DE defaults',async()=>{
 const main=loader('about',true);await main.ctx.RiganTranslations.load('de');
 assert.equal(main.calls.filter(x=>x.includes('translation-defaults')).length,0);
 const other=loader();for(const lang of ['es','hi'])await other.ctx.RiganTranslations.load(lang);
 assert.equal(other.calls.filter(x=>x.includes('translation-defaults')).length,0);
});
test('homepage generated-locale failure still loads actual Japanese defaults',async()=>{
 const {ctx,calls}=loader('home');
 const locale=await ctx.RiganTranslations.load('ja');
 assert.ok(calls.includes('/home-locale-ja.js?v=1'));
 assert.ok(calls.includes('/translation-defaults.js?v=1'));
 assert.ok(Object.keys(locale.defaults.destinations).length>0);
});

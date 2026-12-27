const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const html=read('index.html');
const code=read('homepage-content.js');
// Expose private functions only inside this test VM; production creates no new globals.
const context={document:{addEventListener(){}},URL};
vm.runInNewContext(code.replace('  function changeBackground(', '  globalThis.photoTest={responsiveSources,updatePhoto};\n  function changeBackground('),context);
const {responsiveSources,updatePhoto}=context.photoTest;
const tags=html.match(/<img\b[^>]+>/g);
const optimized=tags.filter(tag=>tag.includes('-home-v1-'));
const attr=(tag,name)=>tag.match(new RegExp('(?:^|\\s)'+name+'="([^"]*)"'))?.[1];
test('all nine original local photos use responsive variants, lazy loading and matching sizes',()=>{
  assert.equal(optimized.length,9);
  for(const tag of optimized){
    assert.equal(attr(tag,'srcset'),responsiveSources(attr(tag,'src')));
    assert.equal(attr(tag,'sizes'),attr(tag,'data-photo-sizes'));
    assert.equal(attr(tag,'loading'),'lazy');
    assert.equal(attr(tag,'decoding'),'async');
  }
});
test('candidate files exist and 640w inventory is under 30% of original JPG bytes',()=>{
  const photos=[...new Set(optimized.map(tag=>attr(tag,'src')))];
  assert.equal(photos.length,7);
  let originals=0,small=0;
  for(const photo of photos){
    const original=path.join(root,photo.slice(1));
    originals+=fs.statSync(original).size;
    for(const candidate of responsiveSources(photo).split(', ')){
      const [url,width]=candidate.split(' ');
      const file=path.join(root,url.slice(1));
      const bytes=fs.readFileSync(file);
      if(url.endsWith('.webp')){
        assert.equal(bytes.toString('ascii',0,4),'RIFF');
        assert.equal(bytes.toString('ascii',8,12),'WEBP');
      }
      if(width==='640w')small+=bytes.length;
    }
  }
  assert.ok(small/originals<0.3);
});
test('existing ImageKit width transforms remain responsive; other URLs are untouched',()=>{
  const imagekit='https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/test.jpg';
  assert.ok(responsiveSources(imagekit).includes('/tr:w-320,'));
  assert.ok(responsiveSources(imagekit).endsWith(imagekit+' 700w'));
  for(const url of ['https://example.com/test.jpg','https://ik.imagekit.io/other/tr:w-700/a.jpg','https://ik.imagekit.io/hl26wgmok/tr:w-700,h-500/a.jpg','/assets/images/unknown.jpg','constructor']) assert.equal(responsiveSources(url),'');
});
function fakeImage(attrs){
  let error;
  const image={
    dataset:{photoSizes:'33vw'},getAttribute:k=>attrs[k]??null,
    setAttribute:(k,v)=>attrs[k]=v,removeAttribute:k=>delete attrs[k],
    addEventListener:(event,fn)=>{if(event==='error')error=fn;},
    removeEventListener:(event,fn)=>{if(error===fn)error=undefined;},
    fail(){const fn=error;error=undefined;fn?.();}
  };
  for(const k of ['alt','src','srcset','sizes'])Object.defineProperty(image,k,{get:()=>attrs[k],set:v=>attrs[k]=v});
  return image;
}
test('admin photo override and error fallback keep original responsive markup',()=>{
  const tag=optimized[0];
  const original=Object.fromEntries(['src','srcset','sizes','alt'].map(key=>[key,attr(tag,key)]));
  const img=fakeImage({...original});
  const override='/assets/images/regions/pokhara.jpg';
  updatePhoto(img,override,'New caption');
  assert.equal(img.src,override);
  assert.equal(img.srcset,responsiveSources(override));
  assert.equal(img.alt,'New caption');
  updatePhoto(img,'https://example.com/new.jpg','External photo');
  assert.equal(img.srcset,undefined);
  assert.equal(img.sizes,undefined);
  img.fail();
  for(const key of Object.keys(original))assert.equal(img[key],original[key]);
});
test('unchanged original photo retains responsive sources',()=>{
  const tag=optimized[0],original=attr(tag,'src'),srcset=attr(tag,'srcset');
  const img=fakeImage({src:original,srcset,sizes:'33vw',alt:''});
  updatePhoto(img,original,'Updated caption');
  assert.equal(img.srcset,srcset);assert.equal(img.alt,'Updated caption');
});
test('hero preload and all remote static photo references remain valid',()=>{
  assert.match(html,/<link rel="preload" as="image" href="\/assets\/images\/treks\/poon-hill.webp"/);
  for(const tag of tags.filter(tag=>attr(tag,'src')?.startsWith('https://ik.imagekit.io/'))){
    assert.equal(attr(tag,'srcset'),responsiveSources(attr(tag,'src')));
  }
});

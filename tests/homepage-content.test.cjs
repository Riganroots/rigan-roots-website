const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const code = name => fs.readFileSync(path.join(__dirname,'..',name),'utf8');
function setup() {
  const context = vm.createContext({window:{}, location:{origin:'https://riganrootsroutes.com'}, URL, AbortSignal,
    fetch:async()=>({ok:false}), document:{addEventListener(){}}});
  vm.runInContext(code('site-content.js'),context);
  return context.window.riganContent;
}
const plain = value=>JSON.parse(JSON.stringify(value));
const valid = {name:'Patan craft',category:'signature',subtitle:'Work with an artisan',overview:'A hosted craft workshop',duration:'3 hours',location:'Patan',photo:'/assets/images/culture/cultural-journey.jpg'};
test('legacy payload preserves ordinary homepage and uses original featured IDs',()=>{
  const s=setup(), content=s.readPayload('{}');
  assert.deepEqual(plain(content.home),{blocks:{},featured:['','',''],hidden:[]});
  assert.deepEqual(plain(s.featuredIds(content.home)),plain(s.defaultFeatured));
  assert.doesNotThrow(()=>s.publishable(content));
});
test('whitelisted controls and safe photos only',()=>{
  const s=setup(), data=s.cleanHome({blocks:{people:{title:' Story ',photo:'javascript:alert(1)',description:'x'.repeat(1000)},search:{title:'Search',photo:'https://example.org/photo.jpg'},unknown:{title:'Ignore'},'region-photo-1':{photo:'/assets/images/example.jpg'}},hidden:['search','unknown','search'],featured:['custom-patan','<script>','']});
  assert.equal(data.blocks.people.title,'Story');
  assert.equal(data.blocks.people.photo,'');
  assert.equal(data.blocks.people.description.length,800);
  assert.equal(data.blocks.search.photo,undefined);
  assert.equal(data.blocks.unknown,undefined);
  assert.equal(data.blocks['region-photo-1'].photo,'/assets/images/example.jpg');
  assert.deepEqual(plain(data.hidden),['search']);
  assert.deepEqual(plain(data.featured),['custom-patan','','']);
});
test('duplicate and unknown featured selections rejected',()=>{
  const s=setup(), home=s.cleanHome({featured:['live-like-a-nepali','','']});
  assert.throws(()=>s.validateFeatured(home,{},new Set()),/different experience/);
  assert.throws(()=>s.validateFeatured(s.cleanHome({featured:['nonexistent']}),{},new Set()),/no longer exists/);
});
test('only public complete custom packages may be featured',()=>{
  const s=setup(), data={home:{featured:['custom-patan']},packages:{'custom-patan':valid}};
  const publicContent=s.publishable(s.readPayload(JSON.stringify(data)));
  assert.equal(publicContent.packages['custom-patan'].name,'Patan craft');
  assert.equal(publicContent.home.featured[0],'custom-patan');
  data.packages['custom-patan'].hidden=true;
  const draft=s.readPayload(JSON.stringify(data));
  assert.equal(draft.packages['custom-patan'].hidden,true);
  assert.throws(()=>s.publishable(draft),/unpublished or incomplete/);
  data.packages['custom-patan'].hidden=false;
  data.packages['custom-patan'].photo='';
  assert.throws(()=>s.publishable(s.readPayload(JSON.stringify(data))),/Complete the name/);
});
test('every homepage edit target and visibility section is present exactly once',()=>{
  const s=setup(), html=code('index.html');
  const matches=attr=>Array.from(html.matchAll(new RegExp(attr+'="([^"]+)"','g')),match=>match[1]);
  assert.deepEqual(matches('data-home-block').sort(),Object.keys(s.homeBlocks).sort());
  assert.deepEqual(matches('data-home-section').sort(),Object.keys(s.homeSections).sort());
});

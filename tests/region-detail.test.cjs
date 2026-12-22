const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const read = file => fs.readFileSync(path.join(__dirname,'..',file),'utf8');
function runtime() {
  const c=vm.createContext({window:{},document:{addEventListener(){}},location:{origin:'https://riganrootsroutes.com'},URL,URLSearchParams,AbortSignal,fetch:async()=>({ok:false})});
  for(const file of ['regions-data.js','experience-data-v2.js','site-content.js']) vm.runInContext(read(file),c);
  return {api:c.window.riganContent,regions:c.window.RiganRegions,catalog:c.window.experienceDataV2};
}
test('all 40 existing destinations retain unique detail links, complete content, and valid selected trips',()=>{
  const {api,regions,catalog}=runtime();
  const entries=regions.resolve(null,api);
  assert.equal(entries.length,40);
  assert.equal(new Set(entries.map(x=>x.slug)).size,40);
  const ids=new Set(Object.values(catalog).flatMap(g=>g.items.map(i=>i.id)));
  for(const e of entries) {
    assert.ok(api.destinationComplete(api.cleanDestination(e)),e.slug);
    for(const id of e.related) assert.ok(ids.has(id),id);
    assert.match(regions.mapLink(e),/^https:\/\/www.google.com\/maps\/search\/\?api=1&query=/);
  }
});
test('published built-in edits replace only the intended destination, custom hidden stays private',()=>{
  const {api,regions}=runtime();
  const base=regions.regions[0];
  const content=api.readPayload(JSON.stringify({destinations:{
    [base.slug]:{...base,description:'Edited story',story:'Local hosts',latitude:27.7,longitude:85.3,hidden:true,related:['patan-art-and-courtyards','patan-art-and-courtyards','bad id']},
    'custom-new':{...base,name:'New place',hidden:false},
    'custom-private':{...base,hidden:true},
    'unknown-slug':base
  }}));
  const published=api.publishable(content);
  const entries=regions.resolve(published,api);
  assert.equal(entries.length,41);
  assert.equal(entries.find(x=>x.slug===base.slug).description,'Edited story');
  assert.equal(entries.find(x=>x.slug===base.slug).story,'Local hosts');
  assert.equal(entries.find(x=>x.slug===base.slug).hidden,false);
  assert.deepEqual(Array.from(entries.find(x=>x.slug===base.slug).related),['patan-art-and-courtyards']);
  assert.ok(!entries.find(x=>x.slug==='custom-private'));
  assert.ok(!entries.find(x=>x.slug==='unknown-slug'));
});
test('map bounds validated and missing coordinates get a place search rather than invented point',()=>{
  const {api,regions}=runtime();
  const invalid=api.cleanDestination({name:'Unknown',latitude:40,longitude:85});
  assert.equal(invalid.latitude,null);
  assert.equal(invalid.longitude,null);
  assert.equal(regions.embedMap(invalid),'');
  assert.ok(regions.mapLink(invalid).includes('Unknown%2C%20Nepal'));
  const valid=api.cleanDestination({name:'Kathmandu',latitude:'27.7167',longitude:'85.3667'});
  assert.match(regions.embedMap(valid),/^https:\/\/www.openstreetmap.org\/export\/embed.html\?/);
  assert.ok(regions.embedMap(valid).includes('marker=27.7167%2C85.3667'));
});
test('new page navigation targets and editor fields are present',()=>{
  const html=read('regions/detail/index.html');
  const nav=html.match(/<nav class="destination-nav"[\s\S]*?<\/nav>/)[0];
  for(const [,id] of nav.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes('id="'+id+'"'),id);
  const admin=read('admin/index.html');
  for(const name of ['Story','TravelNotes','MapLabel','Latitude','Longitude','Related1','Related2','Related3']) assert.equal([...admin.matchAll(new RegExp('name="destination'+name+'"','g'))].length,1);
  assert.match(read('regions/index.html'),/location\.replace\('\/regions\/detail\/\?region='/);
  assert.match(read('region-detail.js'),/map\(id => catalog.get\(id\)\).filter\(Boolean\)/);
});

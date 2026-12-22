const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

function runtime() {
  const context = vm.createContext({
    URL, AbortSignal, location: { origin: 'https://riganrootsroutes.com' },
    window: {}, document: { addEventListener() {} }, fetch: async () => ({ ok: false })
  });
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'site-content.js'), 'utf8'), context);
  return { api: context.window.riganContent, window: context.window };
}
const photo = '/assets/images/treks/poon-hill.webp';
const pkg = { name: 'Patan workshop', category: 'signature', subtitle: 'Engrave metal', overview: 'Meet a local artisan', location: 'Patan', duration: '3 hours', photo, itinerary: [{day:'Morning',text:'Meet the artisan'}], includes:['Artisan session'], bestFor:['Art lovers'] };
const destination = {name:'Khalchet',category:'hidden',description:'Coffee village',duration:'2 days',season:'Autumn',bestFor:'Coffee lovers',photo,highlights:['Coffee farms']};
const envelope = value => JSON.stringify({design:{},...value});

test('legacy overrides retain originals and new maps safely default empty', () => {
  const {api,window} = runtime();
  const content = api.readPayload(envelope({experiences:{old:{duration:'2 days'}}}));
  window.experienceDataV2 = {signature:{items:[{id:'old',name:'Original',duration:'1 day',location:'Nepal'}]}};
  api.applyExperiences(content);
  assert.equal(window.experienceDataV2.signature.items[0].duration,'2 days');
  assert.equal(window.experienceDataV2.signature.items[0].location,'Nepal');
  assert.equal(Object.keys(content.packages).length,0);
  assert.equal(Object.keys(content.destinations).length,0);
});

test('new experience uses stable ID, selected category and request-quote pricing', () => {
  const {api,window} = runtime();
  const id = api.availableId(pkg.name,new Set());
  assert.equal(id,'custom-patan-workshop');
  assert.equal(api.availableId(pkg.name,new Set([id])),id+'-2');
  assert.equal(api.availableId('Nepal trip',new Set()),'custom-nepal-trip-2');
  const data = api.readPayload(envelope({packages:{[id]:pkg,'custom-festival':{...pkg,category:'festival',name:'Festival'},'custom-hidden':{...pkg,hidden:true},'custom-incomplete':{name:'Draft',category:'trek'}}}));
  window.experienceDataV2 = {signature:{items:[]}, festival:{items:[]},trek:{items:[]}};
  api.applyExperiences(data);
  api.applyExperiences(data);
  assert.equal(window.experienceDataV2.signature.items.length,1);
  assert.equal(window.experienceDataV2.festival.items.length,1);
  assert.equal(window.experienceDataV2.trek.items.length,0);
  const saved = window.experienceDataV2.signature.items[0];
  assert.equal(saved.id,id);
  assert.equal(saved.price,'Request Quote');
  assert.equal(saved.image,photo);
  assert.equal(saved.itinerary[0].day,'Morning');
  assert.equal(saved.includes[0],'Artisan session');
});

test('private and incomplete entries do not publish; destinations map to valid categories', () => {
  const {api} = runtime();
  const data = api.readPayload(envelope({packages:{'custom-visible':pkg,'custom-hidden':{...pkg,hidden:true},'custom-draft':{category:'trek',name:'Incomplete'}},destinations:{'custom-khalchet':destination,'custom-destination-hidden':{...destination,hidden:true}}}));
  assert.throws(()=>api.publishable(data),/Complete/);
  data.packages['custom-draft'].hidden=true;
  const published=api.publishable(data);
  assert.equal(Object.keys(published.packages).join(','),'custom-visible');
  assert.equal(Object.keys(published.destinations).join(','),'custom-khalchet');
  assert.equal(Object.keys(data.packages).length,3);
  assert.equal(api.publicDestinations(published)[0].slug,'custom-khalchet');
  assert.equal(api.publicDestinations(published)[0].type,'Hidden Trails & Remote Valleys');
});

test('unsafe URLs, unknown categories and invalid IDs do not become public listings', () => {
  const {api,window} = runtime();
  const data=api.readPayload(envelope({packages:{'bad-id':pkg,'custom-unsafe':{...pkg,photo:"javascript:alert(1)"},'custom-bad-category':{...pkg,category:'__proto__'}},destinations:{'custom-bad':{...destination,photo:"http://example.com/p.jpg"}}}));
  window.experienceDataV2={signature:{items:[]}};
  api.applyExperiences(data);
  assert.equal(window.experienceDataV2.signature.items.length,0);
  assert.equal(api.publicDestinations(data).length,0);
  assert.equal(Object.keys(data.packages).join(','),'custom-unsafe');
});


test('gallery and accommodation overrides are validated and applied to built-in and custom packages', () => {
  const {api,window} = runtime();
  const extra = '/assets/images/artisan.jpg';
  const extra2 = 'https://example.org/guest.jpg';
  const gallery = ['javascript:alert(1)',extra,extra,extra2,'https://example.org/third.jpg'];
  const accommodation = 'Family-run lodge, subject to confirmation.';
  const data = api.readPayload(envelope({experiences:{old:{gallery,accommodation}},packages:{'custom-patan-workshop':{...pkg,gallery,accommodation}}}));
  window.experienceDataV2 = {signature:{items:[{id:'old',name:'Original',image:photo,gallery:[photo,'/assets/images/old.jpg']}]}};
  api.applyExperiences(api.publishable({...data,home:data.home}));
  const [custom,original] = window.experienceDataV2.signature.items;
  for (const item of [custom,original]) {
    assert.deepEqual(Array.from(item.gallery),[photo,extra,extra2]);
    assert.equal(item.accommodation,accommodation);
  }
  assert.equal(api.cleanPackage({accommodation:'a'.repeat(2000)}).accommodation.length,1500);
});

test('experience editor has distinct homepage and trip descriptions and controls for gallery and accommodation', () => {
  const admin = fs.readFileSync(path.join(__dirname,'..','admin','index.html'),'utf8');
  const script = fs.readFileSync(path.join(__dirname,'..','admin-content.js'),'utf8');
  for (const name of ['homeSubtitle','subtitle','galleryPhoto1','galleryPhoto2','accommodation']) {
    assert.equal([...admin.matchAll(new RegExp('name="'+name+'"','g'))].length,1);
  }
  assert.match(script,/subtitle: field\('homeSubtitle'\)/);
  assert.match(script,/photo, alt, gallery, itinerary/);
});

test('premium trip navigation anchors exist and printable itinerary expands every day', () => {
  const page = fs.readFileSync(path.join(__dirname,'..','experiences','detail','index.html'),'utf8');
  const css = fs.readFileSync(path.join(__dirname,'..','experience-detail-premium.css'),'utf8');
  const nav = page.match(/<nav class="trip-quick-nav"[\s\S]*?<\/nav>/)[0];
  for (const [,id] of nav.matchAll(/href="#([^"]+)"/g)) assert.ok(page.includes('id="'+id+'"'),id);
  assert.ok(page.indexOf('id="trip-overview"') < page.indexOf('id="trip-gallery"'));
  assert.match(page,/window\.print\(\)/);
  assert.match(css,/@media print[\s\S]*\.day-body \{ display: block !important; \}/);
  assert.match(css,/@media print[\s\S]*\.booking-card[\s\S]*display: none !important/);
  assert.match(css,/@media \(max-width: 900px\)[\s\S]*\.booking-card \{ order: 0; \}/);
});

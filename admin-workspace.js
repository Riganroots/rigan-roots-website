// UI-only workspace navigation. Existing Firebase auth and save handlers remain in their modules.
const dashboard = document.getElementById('dashboardView');
const nav = dashboard.querySelector('.workspace-nav');
const routes = Object.freeze({
  home: {panel:'website',group:'Website',title:'Homepage',description:'Edit the welcome message, hero photograph and featured journeys.'},
  experiences: {panel:'website',group:'Website',title:'Experiences & festivals',description:'Create or update travel packages, signature journeys, festivals and their photographs.'},
  destinations: {panel:'website',group:'Website',title:'Destinations',description:'Manage the places travellers can explore, their photographs and stories.'},
  guests: {panel:'website',group:'Website',title:'Guest Stories & Gallery',description:'Add real guest photos, testimonials and captions; arrange and publish them to the homepage or gallery.'},
  journal: {panel:'website',group:'Website',title:'Travel Journal',description:'Create articles, upload cover photos, manage language editions and search metadata.'},
  translations: {panel:'translations',group:'Website',title:'Translations',description:'Manage Japanese and German translations alongside the English content.'},
  bookings: {panel:'bookings',group:'Business',title:'Bookings & quotations',description:'Review enquiries, prepare quotations and manage confirmed trips.'},
  reports: {panel:'reports',group:'Business',title:'Analytics',description:'Review the business report using the booking history currently loaded.'},
  marketing: {panel:'marketing',group:'Business',title:'Marketing & reach',description:'Build campaign links and open website traffic, search and conversion reports.'},
  payments: {panel:'payments',group:'Business',title:'Payment settings',description:'Set default deposit amounts and payment instructions for quotations.'},
  staff: {panel:'staff',group:'Business',title:'Staff accounts',description:'Manage team access and assigned tasks.'},
  suppliers: {panel:'suppliers',group:'Business',title:'Supplier directory',description:'Manage guides, accommodation, transport and local partners.'},
  partners: {panel:'partners',group:'Business',title:'Travel partners',description:'Manage international trade contacts, commercial terms and upcoming follow-ups.'}
});
const byId = id => document.getElementById(id);
const panelNodes = Array.from(dashboard.querySelectorAll('[data-workspace-panel]'));
const editorPanes = Array.from(dashboard.querySelectorAll('[data-editor-pane]'));
const isRoute = key => Object.hasOwn(routes,key);
const currentHash = () => {
  const key=location.hash.slice(1);
  return isRoute(key) ? key : 'home';
};
let selected=currentHash();
function showWorkspace(key,{focus=false,historyMode=false,action=null}={}) {
  if (!isRoute(key) || !dashboard.classList.contains('show')) return;
  const route=routes[key];
  selected=key;
  for (const panel of panelNodes) {
    const active=panel.dataset.workspacePanel===route.panel;
    panel.hidden=!active;
    if (panel.tagName==='DETAILS' && panel.open!==active) panel.open=active;
  }
  for (const pane of editorPanes) pane.hidden=pane.dataset.editorPane!==key;
  for (const button of nav.querySelectorAll('[data-workspace-route]')) {
    if (button.dataset.workspaceRoute===key) button.setAttribute('aria-current','page');
    else button.removeAttribute('aria-current');
  }
  byId('workspaceTitle').textContent=route.title;
  byId('workspaceGroup').textContent=route.group;
  byId('workspaceDescription').textContent=route.description;
  byId('workspaceShortcuts').hidden=route.group!=='Website';
  if (historyMode && location.hash!=='#'+key) history.pushState(null,'','#'+key);
  if (focus) { byId('workspaceTitle').focus({preventScroll:true}); window.scrollTo(0,0); }
  const target=action==='newPackage'&&key==='experiences' ? ['newPackagePanel','newPackageName']
    : action==='newDestination'&&key==='destinations' ? ['newDestinationPanel','newDestinationName'] : null;
  if (target) {
    byId(target[0]).open=true;
    const field=byId('contentEditor').elements.namedItem(target[1]);
    if (!field.matches(':disabled')) field.focus();
  }
}
dashboard.addEventListener('click',event=>{
  const button=event.target.closest('[data-workspace-route]');
  if (button && dashboard.contains(button)) showWorkspace(button.dataset.workspaceRoute,{focus:true,historyMode:true,action:button.dataset.workspaceAction});
});
window.addEventListener('popstate',()=>showWorkspace(currentHash()));
window.addEventListener('hashchange',()=>{if(currentHash()!==selected)showWorkspace(currentHash());});
// Admin auth already controls the .show class. Do not open business sections before it succeeds.
let showing=false;
function authVisibility() {
  const visible=dashboard.classList.contains('show');
  if (visible && !showing) showWorkspace(currentHash());
  showing=visible;
}
new MutationObserver(authVisibility).observe(dashboard,{attributes:true,attributeFilter:['class']});
// Initial visibility is applied after the interface has been wired.

function normal(text) { return String(text).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim(); }
export function matchingOptions(options,query) {
  const terms=normal(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  return Array.from(options).filter(option=>option.value && !option.disabled && terms.every(term=>normal(option.textContent).includes(term)));
}
function bindSearch(inputId,resultId,selectId) {
  const input=byId(inputId), results=byId(resultId), select=byId(selectId);
  function clear() {input.value='';results.replaceChildren();}
  function render() {
    results.replaceChildren();
    if (!input.value.trim()) return;
    if (select.matches(':disabled')) {results.textContent='Website content is loading. Try again in a moment.';return;}
    const matches=matchingOptions(select.options,input.value);
    const list=document.createElement('div');
    list.className='workspace-search-list';
    if (!matches.length) {results.textContent='No matching entries. Try another name.';return;}
    for (const option of matches.slice(0,8)) {
      const button=document.createElement('button');
      button.type='button';button.textContent=option.textContent;
      button.addEventListener('click',()=>{
        if (select.matches(':disabled')) return;
        select.value=option.value;
        select.dispatchEvent(new Event('change',{bubbles:true}));
        clear();select.focus();
      });
      list.append(button);
    }
    results.append(list);
    if (matches.length>8) { const more=document.createElement('small');more.textContent='Showing 8 matches. Refine your search.';results.append(more); }
  }
  input.addEventListener('input',render);
  input.addEventListener('keydown',event=>{
    if(event.key==='Enter') {event.preventDefault();results.querySelector('button')?.focus();}
    if(event.key==='Escape') clear();
  });
  select.addEventListener('change',clear);
  new MutationObserver(()=>{if(input.value.trim())render();}).observe(select,{childList:true,subtree:true});
}
bindSearch('experienceQuickSearch','experienceQuickResults','contentExperience');
bindSearch('destinationQuickSearch','destinationQuickResults','contentDestination');

const editor=byId('contentEditor');
const state=byId('workspaceEditState');
function dirty(){state.textContent='Unsaved website edits';state.dataset.dirty='true';}
editor.addEventListener('input',event=>{
  if (event.target.name && event.target.type !== 'file') dirty();
});
editor.addEventListener('change',event=>{
  if (event.target.hasAttribute('data-photo-library') || event.target.hasAttribute('data-home-visibility')) dirty();
});
editor.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if (button?.matches('[data-photo-clear],#resetHomeFeatures,#resetHomeBlock,#copyOriginalItinerary,#resetDestination,#guestAdd,#guestRemove,#guestEarlier,#guestLater,#journalAdd,#journalRemove')) dirty();
});
const notice=editor.querySelector('.notice[role="status"]');
new MutationObserver(()=>{
  const text=notice.textContent;
  if (/Photo uploaded to ImageKit|New (package|destination) added/i.test(text)) dirty();
  if (notice.classList.contains('success') && /draft saved|published/i.test(text)) {
    state.textContent=/published/i.test(text)?'Website published':'Draft saved';
    delete state.dataset.dirty;
  }
}).observe(notice,{childList:true,characterData:true,subtree:true,attributes:true,attributeFilter:['class']});
// An invalid field can live in another website pane. Reveal the first one before the browser focuses it.
let revealing=false;
editor.addEventListener('invalid',event=>{
  if (revealing) return;
  revealing=true;
  const input=event.target;
  const pane=input.closest('[data-editor-pane]');
  if(pane) showWorkspace(pane.dataset.editorPane,{historyMode:true});
  for(let node=input.parentElement;node&&node!==editor;node=node.parentElement) if(node.tagName==='DETAILS')node.open=true;
  requestAnimationFrame(()=>{input.focus();input.scrollIntoView({block:'center'});revealing=false;});
},true);

const picker=byId('workspaceMediaDialog');
if (typeof picker.showModal==='function') {
  const search=byId('workspaceMediaSearch'), grid=byId('workspaceMediaGrid');
  const previous=byId('workspaceMediaPrev'), next=byId('workspaceMediaNext');
  let activeSelect=null, opener=null, page=0;
  const pageSize=18;
  function drawMedia() {
    const items=activeSelect ? Array.from(activeSelect.options).filter(o=>o.value && !o.disabled) : [];
    const matches=search.value.trim() ? matchingOptions(items,search.value) : items;
    const pages=Math.max(1,Math.ceil(matches.length/pageSize));
    page=Math.min(page,pages-1);
    grid.replaceChildren();
    byId('workspaceMediaCount').textContent=matches.length+' matching photos';
    byId('workspaceMediaPage').textContent=(page+1)+' / '+pages;
    previous.disabled=page===0;next.disabled=page+1>=pages;
    for(const option of matches.slice(page*pageSize,(page+1)*pageSize)) {
      const url=window.riganContent?.imageUrl(option.value);
      if(!url) continue;
      const button=document.createElement('button');
      button.type='button';button.className='workspace-media-item';
      const image=document.createElement('img');
      image.alt='';image.loading='lazy';image.decoding='async';image.src=url;
      image.addEventListener('error',()=>{image.hidden=true;button.classList.add('image-unavailable');});
      const label=document.createElement('span');label.textContent=option.textContent;
      button.append(image,label);
      button.addEventListener('click',()=>{
        if(!activeSelect || activeSelect.matches(':disabled')) return;
        activeSelect.value=option.value;
        activeSelect.dispatchEvent(new Event('change',{bubbles:true}));
        picker.close();
      });
      grid.append(button);
    }
  }
  for(const control of editor.querySelectorAll('[data-photo-target]')) {
    const select=control.querySelector('[data-photo-library]');
    const label=select.closest('label');
    if(!label) continue;
    const button=document.createElement('button');
    button.type='button';button.className='btn btn-outline workspace-browse-photo';
    button.textContent='Browse photo library';
    button.addEventListener('click',()=>{
      if(select.matches(':disabled')) return;
      activeSelect=select;opener=button;page=0;search.value='';
      drawMedia();picker.showModal();search.focus();
    });
    label.before(button);label.hidden=true;
  }
  search.addEventListener('input',()=>{page=0;drawMedia();});
  previous.addEventListener('click',()=>{page=Math.max(0,page-1);drawMedia();});
  next.addEventListener('click',()=>{page++;drawMedia();});
  byId('workspaceMediaClose').addEventListener('click',()=>picker.close());
  picker.addEventListener('close',()=>{activeSelect=null;grid.replaceChildren();opener?.focus();opener=null;});
  // Close if auth is revoked/logout happens while the media dialog is open.
  new MutationObserver(()=>{if(!dashboard.classList.contains('show')&&picker.open)picker.close();}).observe(dashboard,{attributes:true,attributeFilter:['class']});
}

dashboard.classList.add('workspace-enhanced');
authVisibility();

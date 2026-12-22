import {auth,db} from './firebase-config.js';
import {onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {doc,getDoc,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const form=document.querySelector('#translationEditor'), schema=window.RiganTranslations, contentSchema=window.riganContent;
const $=name=>form.elements.namedItem(name);
const fields=form.querySelector('#translationFields'), status=form.querySelector('[role="status"]');
let session=0, ready=false, english=null, activeLang='', activeGroup='', activeKey='', data=null, revision=0, defaults=null;
let experiences=new Map(), destinations=new Map();
const labels={hero:'Homepage hero',home:'Homepage section',experiences:'Experience',destinations:'Destination'};
const fieldLabels={name:'Name',heading:'Headline',title:'Heading',subtitle:'Short description',overview:'Full overview',description:'Description',duration:'Duration',location:'Location',style:'Travel style',season:'Best season',difficulty:'Difficulty',groupSize:'Group size',accommodation:'Accommodation',bestFor:'Best for',highlights:'Highlights',includes:'Included',excludes:'Excluded',packing:'Packing',goodToKnow:'Good to know',itinerary:'Itinerary',story:'Local story',travelNotes:'Travel notes',mapLabel:'Map reference'};
function notice(message,error=false){status.textContent=message;status.className='notice show '+(error?'error':'');}
function busy(value){form.querySelector('fieldset').disabled=value;}
function groupFields(group,key){
  if(group==='hero')return schema.heroFields;
  if(group==='experiences')return schema.experienceFields;
  if(group==='destinations')return schema.destinationFields;
  const cfg=contentSchema.homeBlocks[key]||{};
  return Object.fromEntries(Object.entries(schema.homeFields).filter(([k])=>Object.hasOwn(cfg,k)));
}
function sourceFor(group,key){
  if(group==='experiences')return experiences.get(key)||{};
  if(group==='destinations')return destinations.get(key)||{};
  if(group==='hero')return {heading:'Nepal, beyond\nthe expected.',subtitle:'From the quiet of the Himalayas to the warmth of a Nepali home, discover a country through the people who know it best.',...Object.fromEntries(Object.entries(english?.design||{}).filter(([,v])=>v))};
  return {...contentSchema.homeBlocks[key],...Object.fromEntries(Object.entries(english?.home?.blocks?.[key]||{}).filter(([,v])=>v))};
}
function format(value,type){
  if(type==='itinerary')return Array.isArray(value)?value.map(step=>Array.isArray(step)?step.join('\n'):typeof step==='string'?step:[step.day||step.title,step.text||step.description||step.details].filter(Boolean).join('\n')).join('\n\n'):'';
  if(type==='list')return Array.isArray(value)?value.join('\n'):value||'';
  return value||'';
}
function readValue(value,type){
  if(type==='list'){
    const items=value.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
    if(items.length>30||items.some(x=>x.length>300))throw Error('Each list supports up to 30 lines of 300 characters.');
    return items;
  }
  if(type==='itinerary'){
    const items=value.trim()?value.trim().split(/\r?\n\s*\r?\n/).map(block=>{const [day,...lines]=block.split(/\r?\n/);return {day:day.trim(),text:lines.join('\n').trim()};}):[];
    if(items.length>60||items.some(x=>x.day.length>120||x.text.length>2000))throw Error('Use up to 60 itinerary stages; each heading up to 120 characters and description up to 2,000.');
    return items;
  }
  return value;
}
function defaultsFor(group,key){
  if(group==='hero')return window.RiganTranslationDefaults?.[activeLang]?.hero||{};
  if(group==='experiences')return {...schema.practical(sourceFor(group,key),activeLang),...defaults?.[key]};
  return window.RiganTranslationDefaults?.[activeLang]?.[group]?.[key]||{};
}
function saveCurrent(){
  if(!data||!activeGroup||!activeKey)return;
  const definitions=groupFields(activeGroup,activeKey);
  const raw={};
  for(const [key,type] of Object.entries(definitions))raw[key]=readValue(fields.querySelector('[data-translation-field="'+key+'"]').value,type);
  const entry=schema.cleanEntry(raw,definitions);
  if(activeGroup==='hero')data.hero=entry;
  else if(Object.keys(entry).length)data[activeGroup][activeKey]=entry;
  else delete data[activeGroup][activeKey];
}
function render(){
  fields.replaceChildren();
  if(!activeKey)return;
  const source=sourceFor(activeGroup,activeKey);
  const current=activeGroup==='hero'?data.hero:data[activeGroup][activeKey]||{};
  const fallback=defaultsFor(activeGroup,activeKey);
  for(const [key,type] of Object.entries(groupFields(activeGroup,activeKey))){
    const row=document.createElement('div');row.className='admin-editor-grid translation-row';
    const left=document.createElement('label'),right=document.createElement('label');
    left.textContent=fieldLabels[key]+' — English source';right.textContent=fieldLabels[key]+' — '+(activeLang==='ja'?'Japanese':'German');
    const original=document.createElement('textarea');original.rows=type==='itinerary'?7:4;original.readOnly=true;original.value=format(source[key],type);original.setAttribute('aria-label',left.textContent);
    const input=document.createElement('textarea');input.rows=original.rows;input.dataset.translationField=key;input.value=format(current[key],type);
    if(typeof type==='number') input.maxLength=type;
    input.placeholder=format(fallback[key],type)||'Leave blank to use existing translation or English';
    if(type==='list')right.append(' (one item per line)');
    if(type==='itinerary')right.append(' (heading, description, blank line between stages)');
    left.append(original);right.append(input);row.append(left,right);
    if(format(fallback[key],type)){
      const copy=document.createElement('button');copy.type='button';copy.className='btn btn-outline btn-small';copy.textContent='Copy bundled translation';copy.addEventListener('click',()=>{input.value=format(fallback[key],type);});
      right.append(copy);
    }
    fields.append(row);
  }
  form.querySelector('#translationEntryStatus').textContent=Object.keys(current).length?'Saved translation fields: '+Object.keys(current).length:'No saved overrides; existing translation or English will be shown.';
}
function choices(group){
  const select=$('translationEntry');select.replaceChildren();
  if(group==='hero')select.append(new Option('Homepage hero','hero'));
  else if(group==='home'){for(const [id,cfg] of Object.entries(contentSchema.homeBlocks))if(Object.keys(groupFields(group,id)).length)select.append(new Option(cfg.label,id));}
  else if(group==='experiences')for(const [id,item] of experiences)select.append(new Option(item.name,id));
  else if(group==='destinations')for(const [id,item] of destinations)select.append(new Option(item.name,id));
  activeGroup=group;activeKey=select.value;
  render();
}
async function loadLanguage(lang,version){
  busy(true);
  try{
    const draftRef=doc(db,'siteContent',lang+'-draft'),publicRef=doc(db,'siteContent',lang+'-published');
    const [draft,pub,bundle]=await Promise.all([getDoc(draftRef),getDoc(publicRef),schema.bundled(lang)]);
    if(version!==session)return;
    activeLang=lang; defaults=bundle; data=schema.parse((draft.data()||pub.data())?.payload||'{}');revision=draft.data()?.revision||0;
    choices($('translationGroup').value);
    notice(draft.exists()&&draft.data().revision!==pub.data()?.revision?'Unpublished translation draft available.':'Ready. Blank fields use bundled translations or English.');
    ready=true;busy(false);
  }catch(error){if(version===session){ready=false;notice('Translation storage unavailable. Deploy the updated Firestore rules, then reload. '+error.message,true);}}
}
$('translationLanguage').addEventListener('change',async()=>{
  if(!ready)return;
  // Language changes would discard unsaved overrides; prompt before changing.
  if(!confirm('Switch language? Save or publish current edits first if you want to keep them.')){$('translationLanguage').value=activeLang;return;}
  await loadLanguage($('translationLanguage').value,session);
});
$('translationGroup').addEventListener('change',()=>{try{saveCurrent();choices($('translationGroup').value);}catch(e){$('translationGroup').value=activeGroup;notice(e.message,true);}});
$('translationEntry').addEventListener('change',()=>{try{saveCurrent();activeKey=$('translationEntry').value;render();}catch(e){$('translationEntry').value=activeKey;notice(e.message,true);}});
form.addEventListener('submit',async event=>{
  event.preventDefault();if(!ready)return;
  const version=session,publish=event.submitter?.value==='publish',lang=activeLang;
  try{
    saveCurrent();const payload=JSON.stringify(data);
    if(new TextEncoder().encode(payload).length>600000)throw Error('Translation document exceeds 600 KB. Shorten some long overrides.');
    // Only publish content for currently published English catalogue entries.
    const live=schema.parse(payload);
    for(const id of Object.keys(live.experiences))if(!experiences.has(id))delete live.experiences[id];
    for(const id of Object.keys(live.destinations))if(!destinations.has(id))delete live.destinations[id];
    const draftRef=doc(db,'siteContent',lang+'-draft'),publicRef=doc(db,'siteContent',lang+'-published');
    busy(true);const expected=revision;
    await runTransaction(db,async tx=>{
      const current=await tx.get(draftRef);
      if((current.data()?.revision||0)!==expected)throw Error('Another session saved translations. Reload before editing.');
      const record={revision:expected+1,payload,updatedAt:serverTimestamp()};
      tx.set(draftRef,record);if(publish)tx.set(publicRef,{...record,payload:JSON.stringify(live)});
    });
    if(version!==session)return;
    revision=expected+1;render();notice(publish?'Translations published. Visitors will see updates on their next page load.':'Translation draft saved.');
  }catch(e){if(version===session)notice(e.message,true);}
  finally{if(version===session)busy(false);}
});
onAuthStateChanged(auth,async user=>{
  const version=++session;ready=false;busy(true);fields.replaceChildren();data=null;activeLang='';
  if(!user)return;
  try{
    const access=(await getDoc(doc(db,'admins',user.uid))).data();
    if(version!==session||access?.role!=='admin'||access.active!==true)return;
    english=contentSchema.readPayload((await getDoc(doc(db,'siteContent','published'))).data()?.payload||'{}');
    if(version!==session)return;
    // Read a separate shallow document model; never mutate the English editor's catalogue.
    experiences=new Map(Object.values(window.experienceDataV2||{}).flatMap(g=>g.items.map(item=>[item.id,{...item,...Object.fromEntries(Object.entries(english.experiences[item.id]||{}).filter(([,v])=>Array.isArray(v)?v.length:Boolean(v)))}])));
    for(const [id,item] of Object.entries(english.packages))if(!item.hidden)experiences.set(id,{...item,id});
    destinations=new Map(window.RiganRegions.resolve(english,contentSchema).map(item=>[item.slug,item]));
    await loadLanguage($('translationLanguage').value,version);
  }catch(error){if(version===session)notice('Unable to load translation editor: '+error.message,true);}
});


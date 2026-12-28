import { auth, db } from './firebase-config.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { collection,doc,getDocsFromServer,limit,orderBy,query,startAfter,runTransaction,serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { normalizePartner,partnerDue,filterPartners } from './partner-directory.js?v=1';

const byId=id=>document.getElementById(id);
const dashboard=byId('dashboardView'),panel=byId('partnerDirectory'),form=byId('partnerForm'),fields=byId('partnerFields'),list=byId('partnerList'),notice=byId('partnerNotice');
const search=byId('partnerSearch'),stage=byId('partnerFilter'),due=byId('partnerDueOnly'),archived=byId('partnerArchived');
const reload=byId('partnerReload'),more=byId('partnerMore'),fresh=byId('partnerNew'),save=byId('partnerSave');
const PAGE=100;
let records=[],cursor=null,hasMore=false,ready=false,busy=false,epoch=0,uid='',editing='',revision=0,dirty=false;
function notify(message,type='info'){notice.textContent=message;notice.className='notice show '+type;}
function clearNotice(){notice.textContent='';notice.className='notice';}
function permitted(){return uid&&auth.currentUser?.uid===uid&&dashboard.classList.contains('show');}
function current(session,user){return session===epoch&&uid===user&&permitted();}
function setBusy(value){
  busy=value;
  fields.disabled=value||!ready||!permitted();
  reload.disabled=value||!permitted();
  more.disabled=value||!ready||!permitted();
  more.hidden=!hasMore;
}
function resetEditor(item){
  form.reset();editing=item?.id||'';revision=item?.revision||0;dirty=false;
  if(item)for(const el of form.elements)if(el.name&&Object.hasOwn(item,el.name))el.value=item[el.name]??'';
  byId('partnerLegend').textContent=item?'Edit '+item.company:'Add travel partner';
  save.textContent=item?'Save changes':'Save partner';
}
function resetSession(){
  epoch++;records=[];cursor=null;hasMore=false;ready=false;resetEditor();list.replaceChildren();search.value='';stage.value='All';due.checked=false;archived.checked=false;clearNotice();byId('partnerCount').textContent='No records loaded.';byId('partnerDueCount').textContent='—';byId('partnerActiveCount').textContent='—';setBusy(false);
}
function node(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=String(text);return el;}
function render(){
  list.replaceChildren();if(!ready||!permitted())return;
  const filtered=filterPartners(records,{search:search.value,stage:stage.value,dueOnly:due.checked,includeArchived:archived.checked});
  byId('partnerCount').textContent=filtered.length+' shown · '+records.length+' loaded'+(hasMore?' · more available':'');
  byId('partnerDueCount').textContent=records.filter(p=>partnerDue(p)).length;
  byId('partnerActiveCount').textContent=records.filter(p=>p.stage==='Active partner').length;
  if(!filtered.length){list.append(node('p','small','No matching partners. Add a contact or change the filters.'));return;}
  for(const item of filtered){
    const card=node('article','partner-card');
    const top=node('div','partner-card-head');
    top.append(node('strong','',item.company),node('span','partner-stage',item.stage));
    card.append(top,node('p','partner-market',item.market),node('p','small',[item.contactName,item.email||item.phone].filter(Boolean).join(' · ')||'Contact not specified'));
    if(item.interest)card.append(node('p','partner-interest',item.interest));
    const next=node('p',partnerDue(item)?'partner-due':'small',item.nextFollowup?'Follow-up: '+item.nextFollowup:'No follow-up date');
    card.append(next);
    if(item.rateNotes)card.append(node('p','small','Private rate notes saved'+(item.currency?' · '+item.currency:'')));
    if(item.bookingRefs)card.append(node('p','small','Booking refs: '+item.bookingRefs));
    const edit=node('button','btn btn-outline','Edit partner');edit.type='button';
    edit.addEventListener('click',()=>{if(busy||!permitted()||(dirty&&!window.confirm('Discard unsaved partner edits?')))return;resetEditor(item);clearNotice();form.scrollIntoView({block:'start'});form.elements.company.focus();});
    card.append(edit);list.append(card);
  }
}
async function load(append=false,skipPrompt=false){
  if(busy||!permitted())return;
  if(!append&&!skipPrompt&&dirty&&!window.confirm('Discard unsaved partner edits and reload?'))return;
  const session=epoch,user=uid;
  setBusy(true);notify(append?'Loading more partners…':'Loading partner directory…');
  try{
    const constraints=[orderBy('updatedAt','desc')];
    if(append&&cursor)constraints.push(startAfter(cursor));
    constraints.push(limit(PAGE));
    const snap=await getDocsFromServer(query(collection(db,'tradePartners'),...constraints));
    if(!current(session,user))return;
    const page=snap.docs.map(d=>({ ...normalizePartner(d.data()),id:d.id,revision:d.data().revision }));
    const found=new Map((append?records:[]).map(p=>[p.id,p]));
    for(const p of page)found.set(p.id,p);
    records=[...found.values()];
    cursor=snap.docs.at(-1)||null;hasMore=snap.docs.length===PAGE;ready=true;
    if(!append)resetEditor();
    render();clearNotice();
  }catch(error){
    if(current(session,user)){
      if(error.code==='permission-denied'){resetSession();notify('Partner directory is not accessible. Confirm the tradePartners Firestore rules are published and your admin account is active.','error');}
      else notify('Could not load the partner directory. Check the connection or contact your administrator.','error');
    }
  }finally{if(current(session,user))setBusy(false);}
}
form.addEventListener('input',()=>{dirty=true;});
form.addEventListener('change',()=>{dirty=true;});
form.addEventListener('submit',async event=>{
  event.preventDefault();if(busy||!ready||!permitted())return;
  let data;
  try{data=normalizePartner(Object.fromEntries(new FormData(form)));}catch(error){notify(error.message,'error');return;}
  if(!editing&&records.some(p=>p.company.toLowerCase()===data.company.toLowerCase()&&p.market.toLowerCase()===data.market.toLowerCase())&&!window.confirm('A matching company and market already exist in loaded records. Save another contact anyway?'))return;
  const id=editing,expected=revision,user=uid,session=epoch;
  const ref=id?doc(db,'tradePartners',id):doc(collection(db,'tradePartners'));
  setBusy(true);notify('Saving private partner record…');
  try{
    await runTransaction(db,async tx=>{
      const snap=await tx.get(ref);
      if(id){
        if(!snap.exists()||snap.data().revision!==expected)throw new Error('partner-conflict');
        tx.update(ref,{...data,revision:expected+1,updatedAt:serverTimestamp()});
      }else{
        if(snap.exists())throw new Error('partner-conflict');
        tx.set(ref,{...data,schemaVersion:1,revision:1,createdAt:serverTimestamp(),updatedAt:serverTimestamp()});
      }
    });
    if(!current(session,user))return;
    const item={...data,id:ref.id,revision:id?expected+1:1};
    records=[item,...records.filter(p=>p.id!==item.id)];resetEditor();render();
    notify('Partner saved. No message was sent.','success');
    // The timestamp ordering has changed; request a fresh first page before paging.
    cursor=null;hasMore=false;more.hidden=true;
    byId('partnerCount').textContent+=' · reload to page through older records';
  }catch(error){if(current(session,user))notify(error.message==='partner-conflict'?'This record changed elsewhere. Copy your unsaved notes, then reload before editing.':error.code==='permission-denied'?'Not saved. Check Firestore rules and active admin access.':'Could not save the partner. Check your connection and try again.','error');}
  finally{if(current(session,user))setBusy(false);}
});
fresh.addEventListener('click',()=>{if(!busy&&permitted()&&(!dirty||window.confirm('Discard unsaved partner edits?'))){resetEditor();clearNotice();form.elements.company.focus();}});
reload.addEventListener('click',()=>load());
more.addEventListener('click',()=>load(true));
[search,stage,due,archived].forEach(el=>el.addEventListener(el===search?'input':'change',render));
function maybeLoad(){
  if(!dashboard.classList.contains('show')){if(ready||busy||records.length||editing)resetSession();return;}
  if(!panel.hidden&&permitted()&&!ready&&!busy)load(false,true);
}
onAuthStateChanged(auth,user=>{
  const next=user?.uid||'';
  if(uid!==next){uid=next;resetSession();}
  maybeLoad();
});
new MutationObserver(maybeLoad).observe(dashboard,{attributes:true,attributeFilter:['class']});
new MutationObserver(maybeLoad).observe(panel,{attributes:true,attributeFilter:['hidden']});
setBusy(false);

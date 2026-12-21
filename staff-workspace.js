import { auth,db } from './firebase-config.js';
import {onAuthStateChanged,signInWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {collection,doc,getDocFromServer,getDocsFromServer,query,where,limit,startAfter,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import {ROLES,ROLE_LABELS,allowedTransitions,canUpdateTask} from './staff-access.js?v=staff-20261221';
const el=id=>document.getElementById(id);
let profile=null,tasks=[],cursor=null,more=false,loading=false,session=0;
const PAGE=50;
const escape=value=>String(value??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
function notice(id,message,type=''){const n=el(id);n.textContent=message;n.className='notice '+type;}
function deny(message){profile=null;tasks=[];cursor=null;more=false;el('staffTasks').replaceChildren();el('staffWorkspace').hidden=true;el('staffLogin').hidden=true;el('staffAccessError').hidden=false;el('staffAccessMessage').textContent=message;}
function render(){
  const filter=el('staffStatusFilter').value,shown=tasks.filter(t=>filter==='All'||t.status===filter);
  el('staffTaskCount').textContent=shown.length+' of '+tasks.length+' loaded tasks'+(more?' · more may be available':'');
  el('staffLoadMore').hidden=!more;el('staffLoadMore').disabled=loading;
  el('staffTasks').innerHTML=shown.map(t=>{
    const states=allowedTransitions(t.status),options=states.map(s=>'<option>'+escape(s)+'</option>').join('');
    return '<article class="task-card" data-task-id="'+escape(t.id)+'"><div class="task-head"><h2>'+escape(t.title)+'</h2><span class="task-status">'+escape(t.status)+'</span></div><p class="task-meta">'+escape([t.category,t.bookingRef,t.experienceName,t.departure,t.travellers?t.travellers+' traveller(s)':''].filter(Boolean).join(' · '))+'</p><div class="task-copy">'+escape(t.instructions||'Instructions withdrawn.')+'</div><p class="task-copy">'+escape(t.staffNote?'Last staff update: '+t.staffNote:'No staff update recorded.')+'</p>'+(states.length?'<div class="task-update"><label>Update status<select data-task-status>'+options+'</select></label><label>Progress note<textarea data-task-note maxlength="2000" rows="3"></textarea></label><button type="button" class="button" data-save-task>Save progress</button></div>':'')+'</article>';
  }).join('')||'<section class="card"><p>No matching tasks. Your administrator assigns tasks from the Rigan dashboard.</p></section>';
}
async function refreshProfile(uid){
  const snap=await getDocFromServer(doc(db,'staffProfiles',uid));
  if(!snap.exists()||!snap.data().active||!ROLES.includes(snap.data().role))return null;
  return snap.data();
}
async function loadTasks(append=false){
  const user=auth.currentUser,version=session;if(!user||loading||!profile)return;
  loading=true;el('staffRefresh').disabled=true;el('staffLoadMore').disabled=true;notice('staffWorkspaceNotice','Loading assigned tasks…');
  try{
    const latest=await refreshProfile(user.uid);
    if(version!==session||auth.currentUser?.uid!==user.uid)return;
    if(!latest){deny('Your staff profile is inactive or unavailable. Contact your administrator.');return;}
    if(latest.role!==profile.role){tasks=[];cursor=null;append=false;}
    profile=latest;el('staffWorkspaceName').textContent=profile.name;el('staffWorkspaceRole').textContent=ROLE_LABELS[profile.role]+' workspace';
    const constraints=[where('role','==',profile.role),limit(PAGE)];
    if(append&&cursor)constraints.splice(1,0,startAfter(cursor));
    const snap=await getDocsFromServer(query(collection(db,'staffProfiles',user.uid,'tasks'),...constraints));
    if(version!==session||auth.currentUser?.uid!==user.uid)return;
    const current=snap.docs.map(d=>({id:d.id,...d.data()}));
    tasks=append?[...tasks,...current.filter(t=>!tasks.some(old=>old.id===t.id))]:current;
    cursor=snap.docs.at(-1)||cursor;more=snap.docs.length===PAGE;
    tasks.sort((a,b)=>(b.createdAt?.toMillis?.()||0)-(a.createdAt?.toMillis?.()||0));
    notice('staffWorkspaceNotice','');render();
  }catch(error){if(version===session){if(error.code==='permission-denied'){deny('Access to these staff tasks was denied. Contact your administrator.');}else notice('staffWorkspaceNotice','Could not load tasks. Refresh and try again.','error');}}
  finally{if(version===session){loading=false;el('staffRefresh').disabled=false;el('staffLoadMore').disabled=false;}}
}
async function saveTask(card,button){
  const user=auth.currentUser,version=session,task=tasks.find(t=>t.id===card.dataset.taskId);if(!user||!profile||!task)return;
  const requested=card.querySelector('[data-task-status]').value,note=card.querySelector('[data-task-note]').value;
  try{canUpdateTask(profile,task,requested,note);}catch(error){notice('staffWorkspaceNotice',error.message,'error');return;}
  button.disabled=true;
  try{
    const ref=doc(db,'staffProfiles',user.uid,'tasks',task.id);
    await runTransaction(db,async tx=>{
      const ps=await tx.get(doc(db,'staffProfiles',user.uid));const ts=await tx.get(ref);
      if(!ps.exists()||!ts.exists()||ts.data().status!==task.status)throw new Error('Task changed. Refresh before saving.');
      const update=canUpdateTask(ps.data(),ts.data(),requested,note);
      tx.update(ref,{...update,updatedAt:serverTimestamp(),staffUpdatedAt:serverTimestamp()});
    });
    if(version===session){await loadTasks(false);if(profile)notice('staffWorkspaceNotice','Progress saved.','success');}
  }catch(error){if(version===session)notice('staffWorkspaceNotice',error.message||'Could not save progress.','error');}
  finally{button.disabled=false;}
}
el('staffLoginForm').addEventListener('submit',async event=>{event.preventDefault();notice('staffLoginNotice','');try{await signInWithEmailAndPassword(auth,el('staffEmail').value.trim(),el('staffPassword').value);}catch{notice('staffLoginNotice','Sign-in failed. Check your account credentials.','error');}});
el('staffLogout').addEventListener('click',()=>signOut(auth));
el('staffRefresh').addEventListener('click',()=>loadTasks(false));
el('staffLoadMore').addEventListener('click',()=>loadTasks(true));
el('staffStatusFilter').addEventListener('change',render);
el('staffTasks').addEventListener('click',event=>{const b=event.target.closest('[data-save-task]');if(b)saveTask(b.closest('[data-task-id]'),b);});
onAuthStateChanged(auth,async user=>{
  const version=++session;profile=null;tasks=[];cursor=null;more=false;loading=false;el('staffTasks').replaceChildren();el('staffWorkspace').hidden=true;el('staffAccessError').hidden=true;el('staffLogout').hidden=!user;el('staffLogin').hidden=Boolean(user);el('staffPassword').value='';
  if(!user)return;
  try{const p=await refreshProfile(user.uid);if(version!==session)return;if(!p){deny('No active staff profile is registered for this account. Contact your administrator.');return;}profile=p;el('staffWorkspace').hidden=false;await loadTasks(false);}
  catch{if(version===session)deny('Staff profile could not be verified. Contact your administrator.');}
});

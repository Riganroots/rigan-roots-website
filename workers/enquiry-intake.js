// Deploy as a dedicated Cloudflare Worker. Never put secrets in source.
const ORIGINS=new Set(['https://riganrootsroutes.com','https://www.riganrootsroutes.com']);
const MAX_BYTES=16000;
const SOURCES={contact:'Website contact',plan:'Website trip planner'};
const LANGS=['en','ja','de','hi','es'];
const text=(body,key,max)=>{const v=body[key]??'';if(typeof v!=='string'||v.length>max)throw Error('invalid');return v.trim();};
function nepalDate(){
  const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kathmandu',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date()).map(v=>[v.type,v.value]));
  return p.year+p.month+p.day;
}
export function buildRecord(body){
  const kind=text(body,'kind',20),id=text(body,'requestId',36);
  if(!Object.hasOwn(SOURCES,kind)||!/^([a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/.test(id)||body.consent!==true)throw Error('invalid');
  const fullName=text(body,'fullName',120),email=text(body,'email',160),phone=text(body,'phone',40);
  if(fullName.length<2||(!email&&!phone)||kind==='contact'&&!email)throw Error('invalid');
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw Error('invalid');
  if(phone&&(!/^[+\d\s().-]{5,40}$/.test(phone)||phone.replace(/\D/g,'').length<5))throw Error('invalid');
  const preferredContact=text(body,'preferredContact',20)||'Email';
  if(!['Email','WhatsApp'].includes(preferredContact)||(preferredContact==='Email'&&!email)||(preferredContact==='WhatsApp'&&!phone)||kind==='contact'&&preferredContact!=='Email')throw Error('invalid');
  const travelDate=text(body,'travelDate',10);
  if(travelDate){const d=new Date(travelDate+'T00:00:00Z');if(!/^20\d{2}-\d{2}-\d{2}$/.test(travelDate)||Number.isNaN(d.getTime())||d.toISOString().slice(0,10)!==travelDate)throw Error('invalid');}
  const travellers=body.travellers??0;
  if(!Number.isInteger(travellers)||travellers<0||travellers>100)throw Error('invalid');
  const language=text(body,'language',2)||'en';
  if(!LANGS.includes(language))throw Error('invalid');
  const specialRequests=text(body,'specialRequests',3000);
  if(kind==='contact'&&!specialRequests)throw Error('invalid');
  return {id:'web-'+id,record:{schemaVersion:1,leadSource:SOURCES[kind],leadRevision:1,contactHandle:'',bookingRef:'RIG-'+nepalDate()+'-'+id.replaceAll('-','').slice(0,6).toUpperCase(),status:'New',experienceId:'manual-custom',experienceName:text(body,'experienceName',160)||'Nepal custom journey',displayedPrice:'Request Quote',duration:'',location:'Nepal',fullName,phone,email,nationality:text(body,'nationality',80),travelDate,travellers,preferredContact,tripType:'Custom Trip',specialRequests,language,sourceUrl:'',pageUrl:'',consent:true}};
}

const PARTNER_INTERESTS={'private-fit':'Tailor-made FIT journeys','small-group':'Small group tours','special-interest':'Special interest travel','ground-arrangements':'Ground arrangements','general':'General partnership discussion'};
export function buildPartnerRecord(body){
  const id=text(body,'requestId',36);
  if(body.kind!=='partner'||body.consent!==true||!/^([a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12})$/.test(id))throw Error('invalid');
  const company=text(body,'company',120),market=text(body,'market',100),contactName=text(body,'contactName',100),email=text(body,'email',160),website=text(body,'website',250),interest=text(body,'interest',40),notes=text(body,'message',1800);
  if(!company||!market||!contactName||!notes||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||!Object.hasOwn(PARTNER_INTERESTS,interest))throw Error('invalid');
  if(website){const url=new URL(website);if(url.protocol!=='https:'||url.username||url.password)throw Error('invalid');}
  const today=nepalDate(),nextFollowup=today.slice(0,4)+'-'+today.slice(4,6)+'-'+today.slice(6,8);
  return {id:'web-'+id,collection:'tradePartners',record:{schemaVersion:1,revision:1,company,market,contactName,email,phone:'',website,source:'Website enquiry',stage:'Prospect',nextFollowup,currency:'',interest:PARTNER_INTERESTS[interest],rateNotes:'',bookingRefs:'',notes}};
}

function response(origin,status,data){return new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','Vary':'Origin',...(ORIGINS.has(origin)?{'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS','Access-Control-Allow-Headers':'Content-Type'}:{})}});}
async function readBody(request){
  const reader=request.body?.getReader();if(!reader)throw Error('invalid');
  let size=0;const chunks=[];
  try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BYTES)throw Error('invalid');chunks.push(value);}}finally{await reader.cancel().catch(()=>{});}
  const buffer=new Uint8Array(size);let offset=0;for(const chunk of chunks){buffer.set(chunk,offset);offset+=chunk.length;}
  const data=JSON.parse(new TextDecoder().decode(buffer));if(!data||Array.isArray(data)||typeof data!=='object')throw Error('invalid');return data;
}
let tokenCache=null;
async function writerToken(env){
  const key=env.FIREBASE_WRITER_UID;
  if(tokenCache?.key===key&&tokenCache.expires>Date.now()+60000)return tokenCache.token;
  const res=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+encodeURIComponent(env.FIREBASE_API_KEY),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:env.FIREBASE_WRITER_EMAIL,password:env.FIREBASE_WRITER_PASSWORD,returnSecureToken:true})});
  if(!res.ok)throw Error('backend');
  const auth=await res.json();
  if(auth.localId!==key||typeof auth.idToken!=='string')throw Error('backend');
  tokenCache={key,token:auth.idToken,expires:Date.now()+Math.min(Number(auth.expiresIn)||0,3600)*1000};return auth.idToken;
}
export default {async fetch(request,env){
  const origin=request.headers.get('Origin')||'';
  if(!ORIGINS.has(origin))return response(origin,403,{ok:false});
  if(new URL(request.url).pathname!=='/enquiry')return response(origin,404,{ok:false});
  if(request.method==='OPTIONS')return response(origin,200,{ok:true});
  if(request.method!=='POST')return response(origin,405,{ok:false});
  if(!request.headers.get('Content-Type')?.startsWith('application/json'))return response(origin,415,{ok:false});
  if(!['TURNSTILE_SECRET','FIREBASE_API_KEY','FIREBASE_PROJECT_ID','FIREBASE_WRITER_EMAIL','FIREBASE_WRITER_PASSWORD','FIREBASE_WRITER_UID'].every(k=>typeof env[k]==='string'&&env[k]))return response(origin,503,{ok:false});
  let body,entry,token;
  try{body=await readBody(request);entry=body.kind==='partner'?buildPartnerRecord(body):buildRecord(body);token=text(body,'turnstileToken',2048);if(!token)throw Error('invalid');}catch{return response(origin,400,{ok:false,code:'invalid'});}
  try{
    const check=await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({secret:env.TURNSTILE_SECRET,response:token})});
    if(!check.ok)throw Error('backend');
    const verified=await check.json();
    if(!verified.success||verified.hostname!==new URL(origin).hostname||verified.action!=='rigan-enquiry')return response(origin,403,{ok:false,code:'challenge'});
    const idToken=await writerToken(env);
    const fields=Object.fromEntries(Object.entries(entry.record).map(([k,v])=>[k,typeof v==='number'?{integerValue:String(v)}:typeof v==='boolean'?{booleanValue:v}:{stringValue:v}]));
    const parent='projects/'+env.FIREBASE_PROJECT_ID+'/databases/(default)/documents';
    const write={update:{name:parent+'/'+(entry.collection||'bookings')+'/'+entry.id,fields},currentDocument:{exists:false},updateTransforms:['createdAt','updatedAt'].map(fieldPath=>({fieldPath,setToServerValue:'REQUEST_TIME'}))};
    const result=await fetch('https://firestore.googleapis.com/v1/'+parent.replace('/documents','/documents:commit'),{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+idToken},body:JSON.stringify({writes:[write]})});
    if(!result.ok){if(result.status===401)tokenCache=null;return response(origin,503,{ok:false,code:'storage'});}
    return response(origin,201,{ok:true,reference:entry.record.bookingRef||entry.id});
  }catch{return response(origin,503,{ok:false,code:'unavailable'});}
}};

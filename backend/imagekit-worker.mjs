// Deploy as Cloudflare Worker rigan-image-upload. No secret or service-account key in source.
const PROJECT = 'rigan-9d5cc';
const API_KEY = 'AIzaSyAdbCxryvRBGYp9m8lCFNr80lGIaIoBrq8'; // public Firebase web API key
const ORIGINS = new Set(['https://riganrootsroutes.com','https://www.riganrootsroutes.com']);
const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = {'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};
const FOLDER = '/rigan/website-media';
const EXPECTED_PREFIX = '/hl26wgmok' + FOLDER + '/';
function reply(origin,status,body) {
  const headers = {'Content-Type':'application/json','Cache-Control':'no-store','Vary':'Origin','X-Content-Type-Options':'nosniff'};
  if (ORIGINS.has(origin)) headers['Access-Control-Allow-Origin'] = origin;
  return new Response(JSON.stringify(body),{status,headers});
}
const fail = (origin,status,code) => reply(origin,status,{code});
function jwtClaims(token) {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    const value = parts[1].replace(/-/g,'+').replace(/_/g,'/');
    return JSON.parse(atob(value.padEnd(Math.ceil(value.length/4)*4,'=')));
  } catch { return null; }
}
async function authorise(token,send) {
  const claims = jwtClaims(token);
  const now = Math.floor(Date.now()/1000);
  // Claims alone are untrusted: both Google requests below validate the token.
  if (!claims || claims.aud !== PROJECT || claims.iss !== 'https://securetoken.google.com/'+PROJECT ||
      typeof claims.sub !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(claims.sub) ||
      !Number.isFinite(claims.exp) || claims.exp<=now || !Number.isFinite(claims.auth_time)) return 401;
  const lookup = await send('https://identitytoolkit.googleapis.com/v1/accounts:lookup?key='+API_KEY,{
    method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({idToken:token}),redirect:'error'
  });
  if (!lookup.ok) return lookup.status===400 || lookup.status===401 ? 401 : 503;
  const user = (await lookup.json()).users?.[0];
  if (!user || user.localId!==claims.sub || user.disabled===true ||
      (user.validSince && claims.auth_time<Number(user.validSince))) return 401;
  const access = await send('https://firestore.googleapis.com/v1/projects/'+PROJECT+'/databases/(default)/documents/admins/'+encodeURIComponent(user.localId),{
    headers:{Authorization:'Bearer '+token},redirect:'error'
  });
  if (access.status===403 || access.status===404) return 403;
  if (access.status===401) return 401;
  if (!access.ok) return 503;
  const fields=(await access.json()).fields;
  return fields?.role?.stringValue==='admin' && fields?.active?.booleanValue===true ? 200 : 403;
}
function genuineHeader(type,b) {
  if (type==='image/jpeg') return b.length>3 && b[0]===255 && b[1]===216 && b[2]===255;
  if (type==='image/png') return b.length>8 && [137,80,78,71,13,10,26,10].every((n,i)=>b[i]===n);
  if (type==='image/webp') return b.length>12 && [82,73,70,70].every((n,i)=>b[i]===n) && [87,69,66,80].every((n,i)=>b[i+8]===n);
  return false;
}
async function boundedBody(request) {
  const declared = request.headers.get('Content-Length');
  if (declared && (!/^\d+$/.test(declared) || Number(declared)>MAX_BYTES)) return null;
  if (!request.body) return new Uint8Array();
  const reader=request.body.getReader();
  const parts=[]; let count=0;
  try {
    while(true) {
      const {done,value}=await reader.read();
      if(done) break;
      count+=value.byteLength;
      if(count>MAX_BYTES) { await reader.cancel(); return null; }
      parts.push(value);
    }
    const bytes=new Uint8Array(count);
    let offset=0;
    for(const part of parts){bytes.set(part,offset);offset+=part.byteLength;}
    return bytes;
  } finally {reader.releaseLock();}
}
export async function handle(request,env,send=fetch) {
  const origin=request.headers.get('Origin')||'';
  if (!ORIGINS.has(origin)) return fail(origin,403,'forbidden');
  if (new URL(request.url).pathname !== '/upload') return fail(origin,404,'bad-response');
  if (request.method==='OPTIONS') return new Response(null,{status:204,headers:{
    'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST, OPTIONS',
    'Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Max-Age':'600','Vary':'Origin'
  }});
  if (request.method!=='POST') return fail(origin,405,'bad-response');
  const match=/^Bearer ([A-Za-z0-9._-]{20,8192})$/.exec(request.headers.get('Authorization')||'');
  if (!match) return fail(origin,401,'unauthenticated');
  const type=request.headers.get('Content-Type');
  if (!Object.hasOwn(TYPES,type)) return fail(origin,415,'invalid-image');
  try {
    const allowed=await authorise(match[1],send);
    if (allowed!==200) return fail(origin,allowed,allowed===401?'unauthenticated':allowed===403?'forbidden':'gateway-config');
    if (typeof env.IMAGEKIT_PRIVATE_KEY!=='string' || !env.IMAGEKIT_PRIVATE_KEY.startsWith('private_')) return fail(origin,503,'gateway-config');
    const bytes=await boundedBody(request);
    if (!bytes) return fail(origin,413,'too-large');
    if (!genuineHeader(type,bytes)) return fail(origin,415,'invalid-image');
    const form=new FormData();
    const fileName=crypto.randomUUID()+'.'+TYPES[type];
    form.set('file',new Blob([bytes],{type}),fileName);
    form.set('fileName',fileName);
    form.set('folder',FOLDER);
    form.set('useUniqueFileName','true');
    form.set('overwriteFile','false');
    form.set('isPrivateFile','false');
    // Provider-side file inspection, in addition to our local byte validation.
    form.set('checks','"file.mime" IN ["image/jpeg","image/png","image/webp"] AND "file.size" <= 5242880');
    const uploaded=await send('https://upload.imagekit.io/api/v1/files/upload',{
      method:'POST',headers:{Authorization:'Basic '+btoa(env.IMAGEKIT_PRIVATE_KEY+':')},body:form,redirect:'error'
    });
    if (!uploaded.ok) return fail(origin,502,[401,403].includes(uploaded.status)?'provider-auth':[413,429].includes(uploaded.status)?'provider-limit':'provider-error');
    const result=await uploaded.json();
    const url=new URL(result.url);
    if (result.fileType!=='image' || url.origin!=='https://ik.imagekit.io' || !url.pathname.startsWith(EXPECTED_PREFIX) || url.username || url.password) return fail(origin,502,'bad-response');
    return reply(origin,200,{url:url.href});
  } catch {
    // Do not expose provider responses, Firebase tokens or secrets to logs or client.
    return fail(origin,502,'provider-error');
  }
}
export default {fetch(request,env) { return handle(request,env); }};

const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const utilities=import('data:text/javascript;base64,'+Buffer.from(read('privacy-utils.js')).toString('base64'));
test('URL minimization removes credentials, query strings, fragments and unsupported protocols',async()=>{
 const {minimalPageUrl,safeAdminSource}=await utilities;
 assert.equal(minimalPageUrl('https://riganrootsroutes.com/booking/?token=secret#priv'),'https://riganrootsroutes.com/booking/');
 assert.equal(minimalPageUrl('https://other.example/private?token=secret',true),'https://other.example');
 for(const value of ['javascript:alert(1)','data:text/html,test','https://user:pass@riganrootsroutes.com/','//other.example','garbage'])assert.equal(minimalPageUrl(value),'');
 assert.equal(safeAdminSource('https://riganrootsroutes.com/experiences/?id=private'),'https://riganrootsroutes.com/experiences/');
 for(const bad of ['https://riganrootsroutes.com.example.org/','https://elsewhere.example/','http://riganrootsroutes.com/','https://riganrootsroutes.com:444/'])assert.equal(safeAdminSource(bad),'');
});
function analyticsRuntime(choice,pathname='/'){
 const listeners={},elements=[];
 class Node{
  constructor(tag){this.tagName=tag;this.children=[];this.handlers={};this.hidden=false;}
  append(...nodes){this.children.push(...nodes);}
  appendChild(node){this.append(node);}
  get lastChild(){return this.children.at(-1);}
  addEventListener(name,fn){this.handlers[name]=fn;}
  setAttribute(){}
  focus(){}
 }
 const document={readyState:'complete',documentElement:{lang:'en'},head:new Node('head'),body:new Node('body'),cookie:'',createElement(t){const n=new Node(t);elements.push(n);return n;},addEventListener(n,fn){listeners[n]=fn;},querySelector(){return null;}};
 const window={location:{pathname,origin:'https://riganrootsroutes.com',search:'?private=token'}};
 const values={};const localStorage={getItem:()=>choice,setItem:(k,v)=>values[k]=v};
 vm.runInNewContext(read('analytics.js'),{window,document,localStorage,Element:Node,HTMLFormElement:Node});
 return {window,document,values,elements,buttons:elements.filter(n=>n.tagName==='button'),scripts:()=>document.head.children.filter(n=>n.tagName==='script')};
}
test('no analytics script, cookie or gtag on initial visit or after rejection',()=>{
 const c=analyticsRuntime(null);assert.equal(c.scripts().length,0);assert.equal(c.window.gtag,undefined);
 c.buttons.find(b=>b.textContent==='Reject optional analytics').handlers.click();
 assert.equal(c.scripts().length,0);assert.equal(c.values['rigan-analytics-consent-v1'],'deny');
 assert.equal(analyticsRuntime('deny').scripts().length,0);
});
test('consent starts analytics, sanitized page location, and withdrawal disables tracking',()=>{
 const c=analyticsRuntime(null);
 c.buttons.find(b=>b.textContent==='Allow analytics').handlers.click();
 assert.equal(c.scripts().length,1);
 assert.equal(c.window['ga-disable-G-0064L0NFLH'],false);
 assert.ok(!JSON.stringify(c.window.dataLayer).includes('private=token'));
 c.buttons.find(b=>b.textContent==='Reject optional analytics').handlers.click();
 assert.equal(c.window['ga-disable-G-0064L0NFLH'],true);
});
test('private screens do not load analytics even with previous consent',()=>{
 for(const p of ['/admin/','/staff/','/quote/','/trip/'])assert.equal(analyticsRuntime('allow',p).scripts().length,0);
});
test('security rules require current nonexpired quote and atomic matching acceptance; private page no-referrer precedes resources',()=>{
 const rules=read('firestore.rules');
 assert.match(rules,/function validQuoteAcceptance\(bookingId\)[\s\S]*getAfter\(quotePath\)/);
 assert.match(rules,/function validPublicQuoteAcceptance\(quoteToken\)[\s\S]*getAfter\(bookingPath\)/);
 const quote=rules.slice(rules.indexOf('match /publicQuotes/'),rules.indexOf('match /siteContent/'));
 assert.match(quote,/validUntilAt >= request.time/);assert.match(quote,/publicQuoteToken == quoteToken/);assert.match(quote,/allow list: if isAdmin\(\)/);
 assert.doesNotMatch(quote,/allow get: if true/);
 assert.match(read('quote.js'),/batch\.update\(publicQuoteRef[\s\S]*batch\.update\(bookingRef[\s\S]*batch\.commit\(\)/);
 for(const f of ['quote/index.html','admin/index.html','staff/index.html'])assert.match(read(f),/<head>\s*<meta name="referrer" content="no-referrer">/);
});

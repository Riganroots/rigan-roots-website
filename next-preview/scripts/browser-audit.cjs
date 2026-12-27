// Optional, owner-run lab test. Requires Playwright and an installed Chromium.
// No external provider calls are made; compares repository snapshots served locally.
const { chromium }=require("playwright");
const assert=require("node:assert/strict");
const runs=Number(process.env.AUDIT_RUNS||3);
const roots=process.argv.slice(2);
if(!roots.length)throw Error("Usage: node scripts/browser-audit.cjs html=http://localhost:8000/ next=http://localhost:8001/");
async function measure(browser,label,url){
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:"en-US",serviceWorkers:"block"});
  const origin=new URL(url).origin;
  await context.route("**/*",route=>new URL(route.request().url()).origin===origin&&route.request().method()==="GET"?route.continue():route.abort());
  const page=await context.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.addInitScript(()=>{
    window.lab={lcp:null,cls:0};
    try{new PerformanceObserver(list=>{const last=list.getEntries().at(-1);if(last)window.lab.lcp=last.startTime;}).observe({type:"largest-contentful-paint",buffered:true})}catch{}
    try{new PerformanceObserver(list=>{for(const e of list.getEntries())if(!e.hadRecentInput)window.lab.cls+=e.value;}).observe({type:"layout-shift",buffered:true})}catch{}
  });
  const cdp=await context.newCDPSession(page);
  await cdp.send("Network.enable");await cdp.send("Network.setCacheDisabled",{cacheDisabled:true});
  await cdp.send("Network.emulateNetworkConditions",{offline:false,latency:150,downloadThroughput:400000/8,uploadThroughput:150000/8});
  await cdp.send("Emulation.setCPUThrottlingRate",{rate:4});
  await page.goto(url,{waitUntil:"load",timeout:90000});
  await page.waitForTimeout(2500);
  const metrics=await page.evaluate(()=>({fcp:performance.getEntriesByName("first-contentful-paint")[0]?.startTime??null,lcp:window.lab.lcp,layoutShiftSum:window.lab.cls,load:performance.getEntriesByType("navigation")[0]?.loadEventEnd??null,resourceEncodedBytes:performance.getEntriesByType("resource").reduce((sum,e)=>sum+(e.encodedBodySize||0),0),viewport:innerWidth,documentWidth:document.documentElement.scrollWidth,title:document.title}));
  await context.close();return {label,...metrics,pageErrors:errors};
}
async function smoke(browser,url){
  const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true,locale:"en-US",serviceWorkers:"block"});
  const origin=new URL(url).origin;
  await context.route("**/*",route=>new URL(route.request().url()).origin===origin&&route.request().method()==="GET"?route.continue():route.abort());
  const page=await context.newPage();
  await page.goto(url,{waitUntil:"load"});const menu=page.locator("#menuBtn");await menu.click();await page.waitForFunction(()=>document.querySelector("#menuBtn")?.getAttribute("aria-expanded")==="true");await page.keyboard.press("Escape");await page.waitForFunction(()=>document.querySelector("#menuBtn")?.getAttribute("aria-expanded")==="false");
  await page.locator(".language-switcher__button").click();await page.locator(".language-switcher__option[lang=ja]").click();await page.waitForFunction(()=>document.documentElement.lang==="ja");assert.ok((await page.locator("h1").innerText()).length>0);
  await page.goto(new URL("/experiences/detail/?experience=marriage-in-nepal",url).href);await page.locator(".catalog-detail h1").waitFor({timeout:15000});
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),true,"mobile trip detail overflow");
  await page.goto(new URL("/plan/?experience=marriage-in-nepal",url).href);await page.waitForFunction(()=>document.querySelector("#preview-experience")?.value==="marriage-in-nepal");
  assert.match(await page.locator('a[href*="riganrootsroutes.com/plan/"]').first().getAttribute("href"),/experience=marriage-in-nepal/);
  await page.goto(new URL("/admin-preview/",url).href);await page.getByRole("button",{name:"Save local draft"}).click();await page.waitForFunction(()=>document.querySelector(".admin-preview-status")?.textContent.includes("Draft saved in this tab only"));
  await context.close();return "Mobile preview smoke checks passed (third parties blocked).";
}
(async()=>{const browser=await chromium.launch(process.env.CHROMIUM_PATH?{headless:true,executablePath:process.env.CHROMIUM_PATH}:{headless:true});try{
  for(const arg of roots){const i=arg.indexOf("="),label=arg.slice(0,i),url=arg.slice(i+1);if(i<1||!/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(url))throw Error("Use a local static snapshot URL.");
    for(let n=0;n<runs;n++)console.log(JSON.stringify(await measure(browser,label,url)));
    if(label==="next")console.log(await smoke(browser,url));
  }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});

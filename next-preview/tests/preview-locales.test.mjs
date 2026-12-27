import test from "node:test";
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {english,loadLocale,translate,parseTranslated,localizedCard,translatedField,localizedHref} from "../lib/preview-locales.mjs";
import {defaultCards,emptyContent,LIVE} from "../lib/published-home.mjs";

const bundle=async lang=>JSON.parse(await readFile(new URL("../public/preview-data/locale-"+lang+".json",import.meta.url),"utf8"));
test("all four generated language bundles translate default cards and core homepage content",async()=>{
  for(const lang of ["ja","de","hi","es"]){
    const locale={...await bundle(lang),published:english.published};
    for(const key of ["Request quotation","Where","Duration","Best for","Skip to main content","Search","Travel inspiration","Choose a place and an interest to discover journeys that suit you. We can help shape any of them around your travel plans."])
      assert.notEqual(translate(locale,key),key,lang+" "+key);
    for(const card of defaultCards){const result=localizedCard(locale,card,emptyContent);assert.notEqual(result.name,card.name);assert.notEqual(result.subtitle,card.subtitle);assert.notEqual(result.location,card.location);assert.ok(result.duration&&result.bestFor);}
  }
});
test("selected language fetches only its bundle and public translation when applicable",async()=>{
  for(const lang of ["en","ja","de","hi","es"]){
    const calls=[];
    const result=await loadLocale(lang,async(url,options)=>{calls.push([url,options]);return {ok:true,json:async()=>url.startsWith("/")?await bundle(lang):{fields:{payload:{stringValue:JSON.stringify({hero:{heading:"manual"}})}}}}});
    assert.equal(result.lang,lang);assert.equal(calls.length,lang==="en"?0:["ja","de"].includes(lang)?2:1);
    for(const [url,options] of calls){assert.equal(options.method,"GET");if(url.startsWith("https:")){assert.equal(options.credentials,"omit");assert.ok(url.endsWith(lang+"-published"));}}
    if(["ja","de"].includes(lang))assert.equal(result.published.hero.heading,"manual");
  }
  assert.equal(await loadLocale("de",async()=>{throw Error("offline")}),null);
});
test("published edits take precedence, unlocalized custom content stays in English",()=>{
  const locale={...english,lang:"de",hero:{heading:"Standard"},published:parseTranslated(JSON.stringify({hero:{heading:"Manuell",photo:"https://bad.invalid"},experiences:{"constructor":{name:"bad"},"custom-test":{name:"Eigener Name"}}}))};
  assert.equal(translatedField(locale,"hero",null,"heading","changed","changed"),"Manuell");
  assert.equal(translatedField(locale,"hero",null,"subtitle","changed","changed"),"changed");
  assert.equal(locale.published.hero.photo,undefined);assert.equal(locale.published.experiences.constructor,undefined);
  const custom={id:"custom-test",name:"Custom",subtitle:"A new description",location:"New place",duration:"7 days",bestFor:"Families"};
  const result=localizedCard(locale,custom,{...emptyContent,packages:{"custom-test":custom}});
  assert.equal(result.name,"Eigener Name");assert.equal(result.subtitle,custom.subtitle);
});
test("localized links keep query and hash, never alter external or expressly localized routes",()=>{
  assert.equal(localizedHref(LIVE+"/plan/?experience=trek#planForm","ja"),LIVE+"/plan/?experience=trek&lang=ja#planForm");
  assert.equal(localizedHref("https://wa.me/123","ja"),"https://wa.me/123");
  assert.equal(localizedHref(LIVE+"/private-journeys/de/","ja"),LIVE+"/private-journeys/de/");
  assert.equal(localizedHref("#main-content","ja"),"#main-content");
});

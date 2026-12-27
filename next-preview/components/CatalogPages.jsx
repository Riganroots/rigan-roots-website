"use client";
import {useEffect,useMemo,useState} from "react";
import {T,LocaleLink,useLocale} from "./Locale";
import {translate} from "../lib/preview-locales.mjs";
import {LIVE} from "../lib/published-home.mjs";
import {emptyCatalog,readCatalog,mergeExperiences,mergeRegions,experienceRecord,localizedEntry,experienceCategories,regionCategories,experienceHref,regionHref,quoteHref,photoURL,responsiveSources,matches,mapHref,validId} from "../lib/catalog.mjs";

function useContent(){
  const [content,setContent]=useState(emptyCatalog),[ready,setReady]=useState(false);
  useEffect(()=>{const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),1800);let active=true;readCatalog(fetch,controller.signal).then(data=>{if(active){setContent(data);setReady(true);}}).finally(()=>clearTimeout(timer));return()=>{active=false;controller.abort();clearTimeout(timer);}},[]);
  return [content,ready];
}
function useParams(){
  const [params,setParams]=useState(null);
  useEffect(()=>{const read=()=>setParams(new URLSearchParams(location.search));read();window.addEventListener("popstate",read);return()=>window.removeEventListener("popstate",read);},[]);
  return params;
}
function useJSON(path){
  const [state,setState]=useState({path:null,data:null,done:false});
  useEffect(()=>{
    if(!path)return;
    let active=true;const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),3000);
    fetch(path,{method:"GET",credentials:"same-origin",signal:controller.signal}).then(r=>r.ok?r.json():null).catch(()=>null).then(data=>{if(active)setState({path,data,done:true});}).finally(()=>clearTimeout(timer));
    return()=>{active=false;controller.abort();clearTimeout(timer);};
  },[path]);
  return state.path===path?state:{data:null,done:!path};
}
function Photo({photo,alt="",hero=false}){
  const src=photoURL(photo);
  const [failed,setFailed]=useState("");
  if(!src||failed===src)return <div className="catalog-photo-placeholder" aria-hidden="true"/>;
  return <img className={hero?"catalog-hero-photo":"catalog-card-photo"} src={src} srcSet={responsiveSources(src)||undefined} sizes={hero?"(max-width: 760px) 100vw, 1100px":"(max-width: 760px) 100vw, (max-width: 1100px) 50vw, 33vw"} width={hero?1200:800} height={hero?675:520} loading={hero?"eager":"lazy"} decoding="async" alt={alt} onError={()=>setFailed(src)}/>;
}
function Intro({title,description}){return <header className="catalog-intro"><h1><T>{title}</T></h1><p><T>{description}</T></p></header>}
function Facts({rows}){return <dl className="catalog-facts">{rows.filter(([,v])=>v).map(([k,v])=><div key={k}><dt><T>{k}</T></dt><dd>{Array.isArray(v)?v.join(", "):v}</dd></div>)}</dl>}
function ListSection({title,items}){return Array.isArray(items)&&items.length>0?<section className="catalog-section"><h2><T>{title}</T></h2><ul>{items.map((v,i)=><li key={i}>{v}</li>)}</ul></section>:null;}
function Filters({categories,category,setCategory,query,setQuery}){
  const locale=useLocale();
  return <form className="catalog-filters" onSubmit={e=>e.preventDefault()}>
    <label><T>Search</T><input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder={translate(locale,"Search journeys or destinations")}/></label>
    <label><T>Category</T><select value={category} onChange={e=>setCategory(e.target.value)}><option value=""><T>All categories</T></option>{Object.entries(categories).map(([key,label])=><option key={key} value={key}>{translate(locale,label)}</option>)}</select></label>
  </form>;
}
function ExperienceCard({entry}){return <article className="catalog-card"><LocaleLink href={experienceHref(entry.id)}><Photo photo={entry.image} alt={entry.imageAlt||""}/></LocaleLink><div className="catalog-card-copy"><h2><LocaleLink href={experienceHref(entry.id)}>{entry.name}</LocaleLink></h2><p>{entry.subtitle}</p><Facts rows={[["Where",entry.location],["Duration",entry.duration]]}/><div className="catalog-actions"><LocaleLink className="catalog-button" href={quoteHref(entry.id)}><T>Request quotation</T></LocaleLink><LocaleLink className="catalog-link" href={experienceHref(entry.id)}><T>Explore journey ↗</T></LocaleLink></div></div></article>}
export function Experiences({base}){
  const [content]=useContent(),locale=useLocale(),params=useParams();
  const [query,setQuery]=useState(""),[category,setCategory]=useState("");
  useEffect(()=>{if(params){const cat=params.get("category");setCategory(Object.hasOwn(experienceCategories,cat)?cat:"");setQuery(params.get("search")||params.get("region")||"");}},[params]);
  const entries=useMemo(()=>mergeExperiences(base,content).map(e=>({e,localized:localizedEntry(e,locale,content)})),[base,content,locale]);
  const results=entries.filter(({e,localized})=>(!category||e.category===category)&&(matches(e,query)||matches(localized,query)));
  return <><Intro title="Explore Nepal experiences" description="Find a journey that suits your interests, from the Himalayas to everyday life in Nepal."/><Filters categories={experienceCategories} category={category} setCategory={setCategory} query={query} setQuery={setQuery}/><div className="catalog-grid" id="experience-results">{results.map(({localized})=><ExperienceCard key={localized.id} entry={localized}/>)}</div>{!results.length&&<p role="status" className="catalog-status"><T>No matching journeys. Try another search.</T></p>}</>;
}
function normalizeSteps(steps){return Array.isArray(steps)?steps.map((s,i)=>Array.isArray(s)?{day:s[0]||"Day "+(i+1),text:s[1]||""}:{day:s.day||s.title||"Day "+(i+1),text:s.text||s.description||s.details||""}):[];}
export function ExperienceDetail(){
  const params=useParams(),[content,ready]=useContent(),locale=useLocale();
  const id=params?.get("experience")||params?.get("id")||"";
  const base=useJSON(validId(id)&&!id.startsWith("custom-")?"/preview-data/experience/"+id+".json":null);
  const translated=useJSON(validId(id)&&!id.startsWith("custom-")&&locale.lang!=="en"?"/preview-data/experience/"+id+"-"+locale.lang+".json":null);
  const record=validId(id)?experienceRecord(base.data,id,content):null;
  if(!params||(!record&&(!base.done||!ready)))return <p className="catalog-status" role="status"><T>Loading journey…</T></p>;
  if(!record)return <div className="catalog-intro"><h1><T>Journey not found</T></h1><LocaleLink href="/experiences/"><T>Explore Nepal experiences</T></LocaleLink>{validId(id)&&<p><a href={LIVE+"/experiences/detail/?experience="+encodeURIComponent(id)}><T>View on the live website</T></a></p>}</div>;
  const e=localizedEntry(record,locale,content,translated.data||{});
  const steps=normalizeSteps(e.itinerary);
  return <article className="catalog-detail"><LocaleLink className="catalog-back" href="/experiences/"><T>Back to experiences</T></LocaleLink>
    <header><h1>{e.name}</h1><p className="catalog-lead">{e.subtitle}</p><Photo hero photo={e.image} alt={e.imageAlt||""}/></header>
    <Facts rows={[["Where",e.location],["Duration",e.duration],["Difficulty",e.difficulty],["Best season",e.season],["Group size",e.groupSize],["Travel style",e.style]]}/>
    <div className="catalog-actions"><LocaleLink className="catalog-button" href={quoteHref(id)}><T>Request quotation</T></LocaleLink><button className="catalog-link" onClick={()=>{const closed=[...document.querySelectorAll(".catalog-detail details:not([open])")];closed.forEach(el=>el.open=true);try{window.print()}finally{closed.forEach(el=>el.open=false)}}}><T>Print itinerary</T></button></div>
    <section className="catalog-section"><h2><T>Overview</T></h2><p>{e.overview}</p></section>
    <ListSection title="Highlights" items={e.highlights}/><ListSection title="Best for" items={e.bestFor}/>
    {steps.length>0&&<section className="catalog-section"><h2><T>Day-by-day itinerary</T></h2>{steps.map((step,i)=><details key={i} open={i===0}><summary>{step.day}</summary><p>{step.text}</p></details>)}</section>}
    {e.accommodation&&<section className="catalog-section"><h2><T>Accommodation</T></h2><p>{e.accommodation}</p></section>}
    {e.trekFacts&&<section className="catalog-section"><h2><T>Trek information</T></h2><Facts rows={Object.entries({maxAltitude:"Maximum altitude",walking:"Walking time",accommodation:"Accommodation",meals:"Meals",transport:"Transport",permits:"Permits",startEnd:"Route",routeNote:"Route notes"}).map(([k,label])=>[label,translate(locale,e.trekFacts[k])])}/></section>}
    <ListSection title="What's included" items={e.includes}/><ListSection title="What's excluded" items={e.excludes}/><ListSection title="Packing recommendations" items={e.packing}/><ListSection title="Good to know" items={e.goodToKnow}/><ListSection title="Confirm with us" items={e.quoteChecks}/>
    {e.gallery?.length>1&&<section className="catalog-section"><h2><T>Photo gallery</T></h2><div className="catalog-gallery">{e.gallery.map(photo=><Photo key={photo} photo={photo} alt=""/>)}</div></section>}
    <LocaleLink className="catalog-button" href={quoteHref(id)}><T>Request quotation</T></LocaleLink>
  </article>;
}
function RegionCard({entry}){return <article className="catalog-card"><LocaleLink href={regionHref(entry.slug)}><Photo photo={entry.photo}/></LocaleLink><div className="catalog-card-copy"><h2><LocaleLink href={regionHref(entry.slug)}>{entry.name}</LocaleLink></h2><p>{entry.description}</p><Facts rows={[["Duration",entry.duration],["Best season",entry.season]]}/><LocaleLink className="catalog-link" href={regionHref(entry.slug)}><T>Explore destination ↗</T></LocaleLink></div></article>}
export function Regions({base,aliases,experienceIndex}){
  const locale=useLocale(),[content,ready]=useContent(),params=useParams();
  const translations=useJSON(locale.lang!=="en"?"/preview-data/regions-"+locale.lang+".json":null);
  const [query,setQuery]=useState(""),[category,setCategory]=useState("");
  const raw=params?.get("region")||"",slug=Object.hasOwn(aliases,raw)?aliases[raw]:raw;
  const entries=mergeRegions(base,content).map(e=>({e,localized:localizedEntry(e,locale,content,translations.data?.[e.slug]||{},"destinations",base.find(r=>r.slug===e.slug))}));
  if(raw){
    const region=entries.find(({e})=>e.slug===slug)?.localized;
    if(!region)return <div className="catalog-intro"><h1><T>{ready?"Destination not found":"Loading destination…"}</T></h1><LocaleLink href="/regions/"><T>All destinations</T></LocaleLink></div>;
    const related=mergeExperiences(experienceIndex,content).filter(e=>region.related?.includes(e.id)).map(e=>localizedEntry(e,locale,content));
    return <article className="catalog-detail"><LocaleLink className="catalog-back" href="/regions/"><T>All destinations</T></LocaleLink><h1>{region.name}</h1><p className="catalog-lead">{region.description}</p><Photo hero photo={region.photo}/><Facts rows={[["Duration",region.duration],["Best season",region.season],["Best for",region.bestFor]]}/>{region.story&&<section className="catalog-section"><h2><T>Discover the region</T></h2><p>{region.story}</p></section>}<ListSection title="Highlights" items={region.highlights}/>{region.travelNotes&&<section className="catalog-section"><h2><T>Travel notes</T></h2><p>{region.travelNotes}</p></section>}<a className="catalog-link" href={mapHref(region)} target="_blank" rel="noopener noreferrer"><T>View map ↗</T></a>{related.length>0&&<section className="catalog-section"><h2><T>Related experiences</T></h2><div className="catalog-grid">{related.map(e=><ExperienceCard key={e.id} entry={e}/>)}</div></section>}<LocaleLink className="catalog-button" href={LIVE+"/plan/?region="+encodeURIComponent(region.slug)+"#planForm"}><T>Plan your private journey</T></LocaleLink></article>;
  }
  const results=entries.filter(({e,localized})=>(!category||e.category===category)&&(matches(e,query)||matches(localized,query)));
  return <><Intro title="Explore Nepal destinations" description="Discover sacred cities, Himalayan valleys, remote landscapes and the wildlife of Nepal."/><Filters categories={regionCategories} category={category} setCategory={setCategory} query={query} setQuery={setQuery}/><div className="catalog-grid">{results.map(({localized})=><RegionCard key={localized.slug} entry={localized}/>)}</div>{!results.length&&<p className="catalog-status"><T>No matching destinations. Try another search.</T></p>}</>;
}

"use client";
import "../app/journey-preview.css";
import {useEffect,useState} from "react";
import {T,LocaleLink,useLocale} from "./Locale";
import {readJournal,editionLang,journalPath,articlePath,bodyBlocks,trustedEditorialHref,journalLangs} from "../lib/journal.mjs";
import {photoURL,responsiveSources} from "../lib/catalog.mjs";
const labels={en:"English",de:"Deutsch",ja:"日本語"};
function useJournal(){
  const [state,setState]=useState({data:null,done:false}),[revision,setRevision]=useState(0);
  useEffect(()=>{let active=true;const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),1800);readJournal(fetch,controller.signal).then(data=>{if(active)setState({data,done:true})}).finally(()=>clearTimeout(timer));return()=>{active=false;clearTimeout(timer);controller.abort()}},[revision]);
  return {...state,retry:()=>{setState({data:null,done:false});setRevision(v=>v+1)}};
}
function Cover({photo,alt="",hero=false}){
  const src=photoURL(photo),[failed,setFailed]=useState("");
  if(!src||failed===src)return <div className="catalog-photo-placeholder" aria-hidden="true"/>;
  return <img className={hero?"catalog-hero-photo":"catalog-card-photo"} src={src} srcSet={responsiveSources(src)||undefined} sizes={hero?"(max-width:760px) 100vw, 1000px":"(max-width:760px) 100vw, 33vw"} width={1000} height={hero?563:750} loading={hero?"eager":"lazy"} decoding="async" alt={alt} onError={()=>setFailed(src)}/>;
}
function Editions({available,lang,href}){
  return <nav className="journal-preview-editions" aria-label="Article languages">{journalLangs.filter(l=>available.includes(l)).map(l=><a key={l} href={href(l)} hrefLang={l} lang={l} aria-current={l===lang?"page":undefined}>{labels[l]}</a>)}</nav>
}
function FallbackLanguage({lang,requested}){return lang!==requested?<p className="journal-preview-note"><T>This article is shown in English because your selected language is not available.</T></p>:null}
function JournalCTA(){return <section className="journey-cta"><div><h2><T>Shape your own Nepal journey</T></h2><p><T>Tell us about your interests and travel dates.</T></p></div><LocaleLink className="catalog-button" href="/plan/#planForm"><T>Plan your trip</T></LocaleLink></section>}
function Card({entry,edition,href,lang}){return <article className="catalog-card" lang={lang}><a href={href} aria-label={edition.title}><Cover photo={entry.photo} alt={edition.alt||""}/></a><div className="catalog-card-copy"><h2><a href={href}>{edition.title}</a></h2><p>{edition.intro}</p><a className="catalog-link" href={href}><T>Read the guide</T> →</a></div></article>}
export function JournalHub({guides}){
  const locale=useLocale(),lang=editionLang(locale.lang),{data}=useJournal();
  const custom=Object.entries(data||{}).reverse().filter(([,e])=>e.editions[lang]);
  return <><header className="catalog-intro"><Editions available={journalLangs} lang={lang} href={l=>journalPath(l)+"?lang="+l}/><h1><T>Travel journal</T></h1><p><T>Thoughtful advice for planning a private journey through Nepal, from mountain landscapes to living heritage.</T></p><FallbackLanguage lang={lang} requested={locale.lang}/></header>
    <div className="catalog-grid">{custom.map(([id,e])=><Card key={id} entry={e} edition={e.editions[lang]} lang={lang} href={articlePath(id,lang)}/>)}{Object.entries(guides).map(([id,e])=><Card key={id} entry={e} edition={e.editions[lang]} lang={lang} href={journalPath(lang,id)+"?lang="+lang}/>)}</div><JournalCTA/></>;
}
export function BuiltInGuide({id,entry}){
  const locale=useLocale(),lang=editionLang(locale.lang),e=entry.editions[lang];
  return <article className="catalog-detail"><Editions available={Object.keys(entry.editions)} lang={lang} href={l=>journalPath(l,id)+"?lang="+l}/><a className="catalog-back" href={journalPath(lang)+"?lang="+lang}><T>All travel guides</T></a><FallbackLanguage lang={lang} requested={locale.lang}/><div lang={lang}><h1>{e.title}</h1><p className="catalog-lead">{e.intro}</p><Cover hero photo={entry.photo}/>{e.sections.map((s,i)=><section className="catalog-section" key={i}><h2>{s.heading}</h2><p>{s.text}</p></section>)}<ul className="journal-preview-links">{e.links.map((link,i)=>{const href=trustedEditorialHref(link.href);return href?<li key={i}><LocaleLink href={href}>{link.label}</LocaleLink></li>:null})}</ul></div><JournalCTA/></article>
}
export function PublishedGuide(){
  const locale=useLocale(),[id,setId]=useState(null),{data,done,retry}=useJournal();
  useEffect(()=>{const read=()=>setId(new URLSearchParams(location.search).get("article")||"");read();window.addEventListener("popstate",read);return()=>window.removeEventListener("popstate",read)},[]);
  const entry=id&&data&&Object.hasOwn(data,id)?data[id]:null;
  if(!done||id===null)return <p className="catalog-status" role="status"><T>Loading article…</T></p>;
  if(!entry)return <div className="catalog-intro"><h1><T>Travel journal</T></h1><p role="status"><T>{data===null?"The article is temporarily unavailable.":"This article is not published or could not be found."}</T></p>{data===null&&<button className="catalog-button" type="button" onClick={retry}><T>Try again</T></button>} <LocaleLink href="/journal/"><T>All travel guides</T></LocaleLink></div>;
  const lang=entry.editions[locale.lang]?locale.lang:"en",e=entry.editions[lang];
  return <article className="catalog-detail"><Editions available={Object.keys(entry.editions)} lang={lang} href={l=>articlePath(id,l)}/><a className="catalog-back" href={journalPath(lang)+"?lang="+lang}><T>All travel guides</T></a><FallbackLanguage lang={lang} requested={locale.lang}/><div lang={lang}><h1>{e.title}</h1><p className="catalog-lead">{e.intro}</p><Cover hero photo={entry.photo} alt={e.alt}/><div className="catalog-section journal-preview-body">{bodyBlocks(e.body).map(({kind:Tag,text},i)=><Tag key={i}>{text}</Tag>)}</div></div><JournalCTA/></article>
}

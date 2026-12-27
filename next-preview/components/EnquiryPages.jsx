"use client";
import "../app/journey-preview.css";
import {useEffect,useMemo,useState} from "react";
import {T,LocaleLink,useLocale} from "./Locale";
import {translate} from "../lib/preview-locales.mjs";
import {emptyCatalog,readCatalog,mergeExperiences,mergeRegions,localizedEntry,validId,experienceHref,regionHref} from "../lib/catalog.mjs";
import {plannerHandoff,contactHandoff} from "../lib/enquiry-preview.mjs";

function Channels({config}){
  return <div className="contact-preview-channels">
    <div><h2><T>Email</T></h2><a href={"mailto:"+config.email}>{config.email}</a></div>
    <div><h2><T>Phone / WhatsApp</T></h2><a href={"tel:+"+config.phoneInternational}>{config.phoneDisplay}</a><a href={"https://wa.me/"+config.phoneInternational} target="_blank" rel="noopener noreferrer"><T>Chat on WhatsApp</T> ↗</a></div>
    <div><h2><T>Location</T></h2><p><T>{config.location}</T></p></div>
  </div>;
}
function NextSteps(){return <section className="journey-next"><h2><T>What happens next?</T></h2><ol><li><T>Share your journey preferences with us.</T></li><li><T>We review the route, dates, logistics and inclusions.</T></li><li><T>Receive a tailored itinerary and quotation before deciding whether to book.</T></li></ol></section>}
export function Contact({config}){
  const locale=useLocale();
  return <><header className="catalog-intro"><h1><T>Contact Rigan</T></h1><p><T>Tell us how you would like to experience Nepal. We can help you shape a private journey.</T></p></header><div className="contact-preview-grid"><Channels config={config}/><section className="journey-panel"><h2><T>Send an enquiry</T></h2><p><T>Use the live enquiry form to send your contact details and travel request. This development preview does not collect personal information.</T></p><a className="catalog-button" href={contactHandoff(locale.lang)}><T>Open live enquiry form</T> ↗</a><p><LocaleLink className="catalog-link" href="/plan/#planForm"><T>Plan your private journey</T></LocaleLink></p><p className="journey-privacy"><LocaleLink href="https://riganrootsroutes.com/privacy/"><T>Privacy notice</T></LocaleLink>. <T>Please do not include passport, payment card or sensitive medical details.</T></p></section></div><NextSteps/></>
}
export function Plan({base,config}){
  const locale=useLocale(),[content,setContent]=useState(emptyCatalog),[experience,setExperience]=useState("custom-trip"),[region,setRegion]=useState("");
  useEffect(()=>{const q=new URLSearchParams(location.search),exp=q.get("experience"),reg=q.get("region");if(validId(exp))setExperience(exp);if(validId(reg))setRegion(Object.hasOwn(base.aliases,reg)?base.aliases[reg]:reg);
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),1800);let active=true;readCatalog(fetch,controller.signal).then(data=>{if(active)setContent(data)}).finally(()=>clearTimeout(timer));return()=>{active=false;clearTimeout(timer);controller.abort()}},[base]);
  const experiences=useMemo(()=>mergeExperiences(base.experiences,content).map(e=>localizedEntry(e,locale,content)),[base,content,locale]);
  const regions=useMemo(()=>mergeRegions(base.regions,content).map(e=>localizedEntry(e,locale,content,{},"destinations",base.regions.find(r=>r.slug===e.slug))),[base,content,locale]);
  const selected=experiences.find(e=>e.id===experience),selectedRegion=regions.find(e=>e.slug===region);
  const validExp=selected?experience:"custom-trip",validRegion=selectedRegion?region:"";
  const handoff=plannerHandoff({experience:validExp,region:validRegion,lang:locale.lang},experiences.map(e=>e.id),regions.map(e=>e.slug));
  return <><header className="catalog-intro"><h1><T>Plan your private journey</T></h1><p><T>Choose the experiences and places that interest you. We will help you create a journey around your dates and preferred travel style.</T></p></header>
    <div className="journey-plan-grid" id="planForm"><section className="journey-panel"><h2><T>Start with the essentials</T></h2><div className="journey-field"><label htmlFor="preview-experience"><T>Preferred experience</T></label><select id="preview-experience" value={validExp} onChange={e=>setExperience(e.target.value)}><option value="custom-trip">{translate(locale,"Custom Trip / I Will Decide Later")}</option>{experiences.map(e=><option key={e.id} value={e.id}>{e.name}</option>)}</select></div><div className="journey-field"><label htmlFor="preview-region"><T>Preferred region</T></label><select id="preview-region" value={validRegion} onChange={e=>setRegion(e.target.value)}><option value="">{translate(locale,"Not decided")}</option>{regions.map(e=><option key={e.slug} value={e.slug}>{e.name}</option>)}</select></div><p className="journey-privacy"><T>Only these selections and your language are passed to the live planner. Enter your dates, group size and contact details there.</T></p><a className="catalog-button" href={handoff}><T>Continue to live enquiry</T> ↗</a><p className="journey-privacy"><LocaleLink href="https://riganrootsroutes.com/privacy/"><T>Privacy notice</T></LocaleLink> · <T>No payment is requested at this stage.</T></p></section>
    <aside className="journey-panel journey-summary"><h2><T>Your journey</T></h2>{selected?<><h3>{selected.name}</h3><p>{selected.subtitle}</p><dl className="catalog-facts"><div><dt><T>Duration</T></dt><dd>{selected.duration}</dd></div><div><dt><T>Where</T></dt><dd>{selected.location}</dd></div></dl><LocaleLink className="catalog-link" href={experienceHref(selected.id)}><T>Explore journey ↗</T></LocaleLink></>:<p><T>A custom journey shaped around your interests.</T></p>}{selectedRegion&&<div><h3>{selectedRegion.name}</h3><LocaleLink className="catalog-link" href={regionHref(selectedRegion.slug)}><T>Explore destination ↗</T></LocaleLink></div>}<p><strong><T>Request quotation</T></strong></p><p><T>Your final quotation depends on your dates, group size, accommodation and inclusions.</T></p></aside></div><NextSteps/><Channels config={config}/></>
}

"use client";
import { createContext, Fragment, useContext, useEffect, useState } from "react";
import { emptyContent, readPublished, livePhoto, responsiveSources, needsCatalog, featuredCards, LIVE } from "../lib/published-home.mjs";

import localVariants from "../lib/generated-responsive-images.json";
import { T, LocaleLink, useLocale, localProps } from "./Locale";
import { translate, translatedField, localizedCard } from "../lib/preview-locales.mjs";

const PublishedContext=createContext(emptyContent);
export const usePublished=()=>useContext(PublishedContext);
export function PublishedHome({children}) {
  const [content,setContent]=useState(emptyContent);
  useEffect(()=>{
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),1500);
    readPublished(fetch,controller.signal).then(result=>{
      if(!controller.signal.aborted&&result)setContent(result);
    }).finally(()=>clearTimeout(timer));
    return ()=>{clearTimeout(timer);controller.abort();};
  },[]);
  useEffect(()=>{
    if(content.design.theme)document.body.dataset.riganTheme=content.design.theme;
    return ()=>{delete document.body.dataset.riganTheme;};
  },[content.design.theme]);
  return <PublishedContext.Provider value={content}>{children}</PublishedContext.Provider>;
}
export function PublishedSection({children,...props}) {
  const content=usePublished();
  const locale=useLocale();
  return <section {...localProps(locale,props)} hidden={content.home.hidden.includes(props["data-home-section"])}>{children}</section>;
}
function lines(value) {
  return value.includes("\n")?value.split("\n").map((part,i)=><Fragment key={i}>{i>0&&<br/>}{part}</Fragment>):value;
}
export function PublishedText({as:Tag,block,field,children,...props}) {
  const entry=usePublished().home.blocks[block];
  const locale=useLocale();
  const value=locale.published.home[block]?.[field]||entry?.[field]||locale.home[block]?.[field];
  return <Tag {...localProps(locale,props)}>{value?lines(value):children}</Tag>;
}
export function Hero({children}) {
  const {design}=usePublished();
  const locale=useLocale();
  const [ready,setReady]=useState("");
  const url=livePhoto(design.photo);
  useEffect(()=>{
    if(!url)return;
    let active=true;const image=new Image();
    image.onload=()=>{if(active)setReady(url);};
    image.src=url;
    return ()=>{active=false;image.onload=null;};
  },[url]);
  const heading=translatedField(locale,"hero",null,"heading",design.heading||"Nepal, beyond\nthe expected.",design.heading);
  const [first,...rest]=heading.split("\n");
  const style={...(design.position?{backgroundPosition:design.position}:{}),...(url&&ready===url?{"--home-hero-photo":"url("+JSON.stringify(url)+")"}:{})};
  return <section className="hero" aria-label={translate(locale,"Private journeys through Nepal")} style={style}>
    <div className="hero-content">
      <div className="hero-eyebrow caption-1"><T>Private journeys in Nepal</T></div>
      <h1 className="heading-1">{first}{rest.length>0&&<><br/><span>{rest.join(" ")}</span></>}</h1>
      <p className="body-3">{translatedField(locale,"hero",null,"subtitle",design.subtitle||"From the quiet of the Himalayas to the warmth of a Nepali home, discover a country through the people who know it best.",design.subtitle)}</p>
      {children}
    </div>
  </section>;
}
export function PublishedImage({block,override,alt="",fallbackAlt="",src,srcSet,sizes,style,loading="lazy",decoding="async",...props}) {
  const entry=usePublished().home.blocks[block];
  const candidate=livePhoto(override||entry?.photo);
  const [failed,setFailed]=useState("");
  const useOverride=candidate&&failed!==candidate;
  const [failedOptimization,setFailedOptimization]=useState("");
  const optimized=!useOverride&&src&&Object.hasOwn(localVariants,src)&&failedOptimization!==src?localVariants[src]:null;
  const variants=useOverride?responsiveSources(candidate):optimized?.srcSet||srcSet||responsiveSources(src||"");
  if(!useOverride&&!src)return null;
  return <img {...props} src={useOverride?candidate:optimized?.src||src} alt={candidate&&!useOverride?fallbackAlt:alt}
    loading={loading} decoding={decoding}
    srcSet={variants||undefined} sizes={variants?(sizes||props["data-photo-sizes"]||"100vw"):undefined}
    style={{...style,...(entry?.position?{objectPosition:entry.position}:{})}}
    onError={()=>{if(useOverride)setFailed(candidate);else if(optimized)setFailedOptimization(src);}}/>;
}
export function FeaturedGrid() {
  const content=usePublished();
  const locale=useLocale();
  const [catalog,setCatalog]=useState({});
  const needs=needsCatalog(content)&&!content.home.hidden.includes("featured");
  useEffect(()=>{
    if(!needs)return;
    const controller=new AbortController();
    const timer=setTimeout(()=>controller.abort(),1500);
    fetch("/preview-data/experience-summary.json",{credentials:"same-origin",signal:controller.signal})
      .then(r=>r.ok?r.json():null).then(result=>{if(result&&!controller.signal.aborted)setCatalog(result);})
      .catch(()=>{}).finally(()=>clearTimeout(timer));
    return ()=>{clearTimeout(timer);controller.abort();};
  },[needs]);
  return <div className="home-featured-grid">
    {featuredCards(content,catalog).map(card=>localizedCard(locale,card,content)).map((card,i)=>{
      const detail=LIVE+"/experiences/detail/?experience="+encodeURIComponent(card.id);
      const heading="signature-"+card.id;
      return <article key={card.id} className="home-featured-card" aria-labelledby={heading}>
        <LocaleLink className="home-featured-image" href={detail} aria-label={translate(locale,"View details for {name}").replace("{name}",card.name)}>
          <PublishedImage src={card.photo} override={card.publishedPhoto} alt={card.alt} width={card.width} height={card.height} fetchPriority="low" data-photo-sizes="(max-width: 700px) 95vw, (max-width: 900px) 48vw, 33vw"/>
        </LocaleLink>
        <div className="home-featured-copy">
          <h3 id={heading}><LocaleLink href={detail}>{card.name}</LocaleLink></h3>
          <p>{card.subtitle}</p>
          <dl className="home-featured-facts">
            {[["Where",card.location],["Duration",card.duration],["Best for",card.bestFor]].map(([label,value])=><div key={label}><dt>{translate(locale,label)}</dt><dd>{value}</dd></div>)}
          </dl>
          <div className="home-featured-actions">
            <LocaleLink className="home-featured-enquiry" href={LIVE+"/plan/?experience="+encodeURIComponent(card.id)+"#planForm"} aria-label={translate(locale,"Request a quotation for {name}").replace("{name}",card.name)}><T>Request quotation</T></LocaleLink>
            <LocaleLink className="home-featured-detail" href={detail} aria-label={translate(locale,"See details for {name}").replace("{name}",card.name)}><T>Explore journey ↗</T></LocaleLink>
          </div>
        </div>
      </article>;
    })}
  </div>;
}
export function GuestStories() {
  const locale=useLocale();
  const stories=usePublished().home.guestStories;
  if(!stories.length)return null;
  const featured=stories.filter(s=>s.featured).map(s=>({...s,...Object.fromEntries(["destination","caption","quote"].map(key=>[key,s[locale.lang+key[0].toUpperCase()+key.slice(1)]||s[key]]))}));
  return <section className="home-guests" id="guest-stories" aria-labelledby="guestStoriesTitle">
    <div className="home-guests-inner">
      <div className="guest-stories-heading"><h2 id="guestStoriesTitle"><T>Guest stories</T></h2><LocaleLink href={LIVE+"/gallery/"}><T>Explore the guest gallery</T></LocaleLink></div>
      <div className="home-guests-grid" hidden={!featured.length}>
        {featured.map((story,index)=><figure key={story.photo+index} className="home-guest-card">
          <div className="home-guest-frame"><PublishedImage override={story.photo} alt={story.alt}/></div>
          {(story.destination||story.caption||story.quote||story.name)&&<figcaption>
            {story.destination&&<p className="guest-destination">{story.destination}</p>}
            {story.caption&&<p className="guest-caption">{story.caption}</p>}
            {story.quote&&<blockquote className="guest-quote">{story.quote}</blockquote>}
            {story.name&&<p className="guest-name">{story.name}</p>}
          </figcaption>}
        </figure>)}
      </div>
    </div>
  </section>;
}

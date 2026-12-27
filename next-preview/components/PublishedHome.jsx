"use client";
import { createContext, Fragment, useContext, useEffect, useState } from "react";
import { emptyContent, readPublished, livePhoto, responsiveSources, needsCatalog, featuredCards, LIVE } from "../lib/published-home.mjs";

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
  return <section {...props} hidden={content.home.hidden.includes(props["data-home-section"])}>{children}</section>;
}
function lines(value) {
  return value.includes("\n")?value.split("\n").map((part,i)=><Fragment key={i}>{i>0&&<br/>}{part}</Fragment>):value;
}
export function PublishedText({as:Tag,block,field,children,...props}) {
  const entry=usePublished().home.blocks[block];
  return <Tag {...props}>{entry?.[field]?lines(entry[field]):children}</Tag>;
}
export function Hero({children}) {
  const {design}=usePublished();
  const [ready,setReady]=useState("");
  const url=livePhoto(design.photo);
  useEffect(()=>{
    if(!url)return;
    let active=true;const image=new Image();
    image.onload=()=>{if(active)setReady(url);};
    image.src=url;
    return ()=>{active=false;image.onload=null;};
  },[url]);
  const heading=design.heading||"Nepal, beyond\nthe expected.";
  const [first,...rest]=heading.split("\n");
  const style={...(design.position?{backgroundPosition:design.position}:{}),...(url&&ready===url?{"--home-hero-photo":"url("+JSON.stringify(url)+")"}:{})};
  return <section className="hero" aria-label="Private journeys through Nepal" style={style}>
    <div className="hero-content">
      <div className="hero-eyebrow caption-1">Private journeys in Nepal</div>
      <h1 className="heading-1">{first}{rest.length>0&&<><br/><span>{rest.join(" ")}</span></>}</h1>
      <p className="body-3">{design.subtitle||"From the quiet of the Himalayas to the warmth of a Nepali home, discover a country through the people who know it best."}</p>
      {children}
    </div>
  </section>;
}
export function PublishedImage({block,override,alt="",fallbackAlt="",src,srcSet,sizes,style,loading="lazy",decoding="async",...props}) {
  const entry=usePublished().home.blocks[block];
  const candidate=livePhoto(override||entry?.photo);
  const [failed,setFailed]=useState("");
  const useOverride=candidate&&failed!==candidate;
  const variants=useOverride?responsiveSources(candidate):srcSet;
  if(!useOverride&&!src)return null;
  return <img {...props} src={useOverride?candidate:src} alt={candidate&&!useOverride?fallbackAlt:alt}
    loading={loading} decoding={decoding}
    srcSet={variants||undefined} sizes={variants?(sizes||props["data-photo-sizes"]||"100vw"):undefined}
    style={{...style,...(entry?.position?{objectPosition:entry.position}:{})}}
    onError={()=>{if(useOverride)setFailed(candidate);}}/>;
}
export function FeaturedGrid() {
  const content=usePublished();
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
    {featuredCards(content,catalog).map((card,i)=>{
      const detail=LIVE+"/experiences/detail/?experience="+encodeURIComponent(card.id);
      const heading="signature-"+card.id;
      return <article key={card.id} className="home-featured-card" aria-labelledby={heading}>
        <a className="home-featured-image" href={detail} aria-label={"View details for "+card.name}>
          <PublishedImage src={card.photo} override={card.publishedPhoto} alt={card.alt} width={card.width} height={card.height} fetchPriority="low" data-photo-sizes="(max-width: 700px) 95vw, (max-width: 900px) 48vw, 33vw"/>
        </a>
        <div className="home-featured-copy">
          <h3 id={heading}><a href={detail}>{card.name}</a></h3>
          <p>{card.subtitle}</p>
          <dl className="home-featured-facts">
            {[["Where",card.location],["Duration",card.duration],["Best for",card.bestFor]].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
          <div className="home-featured-actions">
            <a className="home-featured-enquiry" href={LIVE+"/plan/?experience="+encodeURIComponent(card.id)+"#planForm"} aria-label={"Request a quotation for "+card.name}>Request quotation</a>
            <a className="home-featured-detail" href={detail} aria-label={"See details for "+card.name}>Explore journey ↗</a>
          </div>
        </div>
      </article>;
    })}
  </div>;
}
export function GuestStories() {
  const stories=usePublished().home.guestStories;
  if(!stories.length)return null;
  const featured=stories.filter(s=>s.featured);
  return <section className="home-guests" id="guest-stories" aria-labelledby="guestStoriesTitle">
    <div className="home-guests-inner">
      <div className="guest-stories-heading"><h2 id="guestStoriesTitle">Guest stories</h2><a href={LIVE+"/gallery/"}>Explore the guest gallery</a></div>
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

"use client";
import {createContext,useContext,useEffect,useRef,useState} from "react";
import {english,LANGS,validLang,loadLocale,translate,localizedHref} from "../lib/preview-locales.mjs";
import {previewHref} from "../lib/catalog.mjs";
const LocaleContext=createContext({locale:english,requested:"en",loading:false,failed:false,choose:()=>{}});
export const useLocale=()=>useContext(LocaleContext).locale;
export function LocaleProvider({children,initialLang}){
  const [locale,setLocale]=useState(initialLang&&validLang(initialLang)?{...english,lang:initialLang}:english),[requested,setRequested]=useState(initialLang||"en"),[loading,setLoading]=useState(false),[failed,setFailed]=useState(false);
  const request=useRef(0),cache=useRef(new Map([["en",Promise.resolve(english)]]));
  async function choose(lang){
    if(!validLang(lang))return;
    const revision=++request.current;setRequested(lang);setLoading(true);setFailed(false);
    if(!cache.current.has(lang))cache.current.set(lang,loadLocale(lang));
    const value=await cache.current.get(lang);
    if(!value)cache.current.delete(lang);
    if(revision!==request.current)return;
    setLoading(false);
    if(!value){setFailed(true);return;}
    setLocale(value);
    try{localStorage.setItem("rigan-language",lang)}catch{}
    const url=new URL(location.href);if(lang==="en"&&(!initialLang||initialLang==="en"))url.searchParams.delete("lang");else url.searchParams.set("lang",lang);
    history.replaceState(null,"",url.pathname+url.search+url.hash);
  }
  useEffect(()=>{
    const urlLang=new URLSearchParams(location.search).get("lang");
    let saved;try{saved=localStorage.getItem("rigan-language")}catch{}
    const browser=(navigator.language||"en").slice(0,2).toLowerCase();
    choose(validLang(urlLang)?urlLang:validLang(initialLang)?initialLang:validLang(saved)?saved:validLang(browser)?browser:"en");
    return ()=>{request.current++;};
  },[]);
  useEffect(()=>{document.documentElement.lang=locale.lang;},[locale.lang]);
  return <LocaleContext.Provider value={{locale,requested,loading,failed,choose}}>{children}</LocaleContext.Provider>
}
export function T({children}){const locale=useLocale();return translate(locale,children);}
export function localProps(locale,props){
  const result={...props};
  for(const key of ["aria-label","title","placeholder"])if(typeof result[key]==="string")result[key]=translate(locale,result[key]);
  return result;
}
export function LocaleTag({as:Tag,children,...props}){return <Tag {...localProps(useLocale(),props)}>{children}</Tag>}
export function LocaleLink({href,children,...props}){
  const locale=useLocale();return <a {...localProps(locale,props)} href={previewHref(localizedHref(href,locale.lang),locale.lang)}>{children}</a>
}
export function LocaleForm({children,...props}){
  const locale=useLocale();return <form {...localProps(locale,props)} action={previewHref(props.action,locale.lang==="en"?"en":locale.lang)}>
    {locale.lang!=="en"&&<input type="hidden" name="lang" value={locale.lang}/>}
    {children}
  </form>
}
export function LanguageSwitcher(){
  const {locale,requested,loading,failed,choose}=useContext(LocaleContext);
  const [open,setOpen]=useState(false);const root=useRef(null),button=useRef(null);
  useEffect(()=>{
    const click=event=>{if(!root.current?.contains(event.target))setOpen(false)};
    const key=event=>{if(event.key==="Escape"&&open){setOpen(false);button.current?.focus();}};
    document.addEventListener("click",click);document.addEventListener("keydown",key);
    return()=>{document.removeEventListener("click",click);document.removeEventListener("keydown",key)};
  },[open]);
  const label=translate(locale,"Language");
  return <div className="language-switcher" ref={root}>
    <button type="button" ref={button} className="language-switcher__button" aria-busy={loading} aria-label={label+": "+LANGS[locale.lang]} aria-expanded={open} aria-controls="preview-languages" onClick={()=>setOpen(!open)}>
      <span aria-hidden="true">🌐</span><span className="language-switcher__code">{loading?requested.toUpperCase()+"…":locale.lang.toUpperCase()}</span><span aria-hidden="true">▾</span>
    </button>
    <div className="language-switcher__menu" id="preview-languages" hidden={!open}>
      {Object.entries(LANGS).map(([lang,name])=><button type="button" key={lang} lang={lang} className={"language-switcher__option"+(locale.lang===lang?" is-active":"")} aria-pressed={locale.lang===lang} onClick={()=>{choose(lang);setOpen(false);button.current?.focus();}}><span>{name}</span><small>{lang.toUpperCase()}</small></button>)}
    </div>
    {failed&&!open&&<div className="language-switcher__menu" role="status"><span>Translation unavailable. Please retry.</span><button type="button" onClick={()=>choose(requested)}>Retry</button></div>}
  </div>
}

export function DestinationName({id,children}){const locale=useLocale();return locale.published.destinations[id]?.name||locale.destinations[id]?.name||translate(locale,children);}

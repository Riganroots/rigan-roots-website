import {LIVE} from "./published-home.mjs";
import {validId} from "./catalog.mjs";
import {validLang} from "./preview-locales.mjs";
// Only existing catalog identifiers and the language cross the preview/live boundary.
// No name, email, phone, dates, budget or free text is collected in the preview.
export function plannerHandoff({experience,region,lang},experienceIds,regionIds){
  const url=new URL("/plan/",LIVE);
  if(validId(experience)&&(experience==="custom-trip"||experienceIds.includes(experience)))url.searchParams.set("experience",experience);
  if(validId(region)&&regionIds.includes(region))url.searchParams.set("region",region);
  if(validLang(lang)&&lang!=="en")url.searchParams.set("lang",lang);
  url.hash="planForm";return url.href;
}
export function contactHandoff(lang){
  const url=new URL("/contact/",LIVE);if(validLang(lang)&&lang!=="en")url.searchParams.set("lang",lang);return url.href;
}

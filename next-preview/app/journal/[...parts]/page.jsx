import CatalogShell from "../../../components/CatalogShell";
import {JournalHub,BuiltInGuide} from "../../../components/JournalPages";
import guides from "../../../lib/generated-journal.json";
import {notFound} from "next/navigation";
export const dynamicParams=false;
export function generateStaticParams(){return [...["de","ja"].map(lang=>({parts:[lang]})),...Object.keys(guides).flatMap(id=>[{parts:[id]},{parts:["de",id]},{parts:["ja",id]}])];}
function resolveParts(parts){const local=["de","ja"].includes(parts[0]);return {lang:local?parts[0]:"en",id:local?parts[1]:parts[0],valid:parts.length===(local&&parts[1]?2:1)}}
export async function generateMetadata({params}){const {parts}=await params,{lang,id}=resolveParts(parts);return {title:(guides[id]?.editions[lang]?.title||"Travel journal")+" | Rigan Roots & Routes — Preview",robots:{index:false,follow:false}}}
export default async function Page({params}){const {parts}=await params,{lang,id,valid}=resolveParts(parts);if(!valid||(id&&!Object.hasOwn(guides,id)))notFound();return <CatalogShell initialLang={lang}>{id?<BuiltInGuide id={id} entry={guides[id]}/>:<JournalHub guides={guides}/>}</CatalogShell>}

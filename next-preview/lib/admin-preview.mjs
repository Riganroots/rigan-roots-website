import {safePhoto,livePhoto} from "./published-home.mjs";
export const TYPES={experiences:"Experiences & packages",destinations:"Destinations",journal:"Travel journal",home:"Homepage"};
export const SCREEN_FIELDS={
  experiences:{name:160,subtitle:300,overview:2500,location:160,duration:120,season:120,difficulty:120},
  destinations:{name:160,overview:2500,duration:120,season:120,bestFor:300,story:2500,travelNotes:1800},
  journal:{name:100,subtitle:400,overview:5000,seoTitle:60,description:155},
  home:{name:180,overview:800}
};
export const LABELS={name:"Title / name",subtitle:"Short introduction",overview:"Full description",location:"Location",duration:"Duration",season:"Best season",difficulty:"Difficulty",bestFor:"Best for",story:"Local story",travelNotes:"Travel notes",seoTitle:"SEO title",description:"Meta description"};
export const MAX_INPUT=50*1024*1024,MAX_UPLOAD=5*1024*1024;
export const PHOTO_TYPES=new Set(["image/jpeg","image/png","image/webp"]);
export function validatePhotoInput(file){
  if(!file||!PHOTO_TYPES.has(file.type))return "Choose a JPEG, PNG or WebP photograph.";
  if(!Number.isFinite(file.size)||file.size<=0||file.size>MAX_INPUT)return "Photo must be between 1 byte and 50 MB.";
  return "";
}
export function matchesPhotoHeader(bytes,type){
  if(type==="image/jpeg")return bytes[0]===255&&bytes[1]===216&&bytes[2]===255;
  if(type==="image/png")return [137,80,78,71,13,10,26,10].every((n,i)=>bytes[i]===n);
  if(type==="image/webp")return String.fromCharCode(...bytes.slice(0,4))==="RIFF"&&String.fromCharCode(...bytes.slice(8,12))==="WEBP";
  return false;
}
export function newRecord(type,id){
  return {id,category:type==="experiences"?"signature":type==="destinations"?"classic":"",name:"",subtitle:"",overview:"",location:"",duration:"",season:"",difficulty:"",bestFor:"",story:"",travelNotes:"",seoTitle:"",description:"",photo:"",alt:"",gallery:[],itinerary:[],highlights:[],includes:[],excludes:[],packing:[],translations:{ja:{},de:{}},enabled:{ja:false,de:false},approved:false};
}
export function cleanText(value,limit){return typeof value==="string"?value.slice(0,limit):"";}
export function reviewRecord(type,draft,hasLocalCover=false){
  const problems=[];
  const required=type==="experiences"?["name","subtitle","overview","location","duration"]:type==="destinations"?["name","overview","duration","season","bestFor"]:type==="journal"?["name","subtitle","overview","seoTitle","description"]:["name","overview"];
  for(const field of required)if(!draft[field]?.trim())problems.push((LABELS[field]||field)+" is required.");
  for(const [key,limit] of Object.entries(SCREEN_FIELDS[type]||{}))if(typeof draft[key]==="string"&&draft[key].length>limit)problems.push((LABELS[key]||key)+" exceeds "+limit+" characters.");
  if(type!=="home"&&!hasLocalCover&&!safePhoto(draft.photo,true))problems.push("Choose a website photo or prepare a local cover photo.");
  if((type==="journal"||hasLocalCover)&&!draft.alt?.trim())problems.push("Add a description of the cover photo for accessibility.");
  if(type==="journal"&&draft.approved!==true)problems.push("Confirm that you have permission to use the article cover photo.");
  if(type==="journal"&&draft.overview?.trim()&&!draft.overview.split(/\r?\n/).some(line=>line.trim()&&!line.trim().startsWith("## ")))problems.push("Include at least one article paragraph.");
  if(type==="journal")for(const lang of ["ja","de"])if(draft.enabled?.[lang])for(const f of ["name","subtitle","overview","seoTitle","description","alt"])if(!draft.translations?.[lang]?.[f]?.trim())problems.push(lang.toUpperCase()+": "+(LABELS[f]||f)+" is required for this enabled edition.");
  return problems;
}
export function draftNotes(type,draft,photoInfo){
  // A human-readable scratch note, not the production Firebase payload.
  return {format:"rigan-admin-rehearsal-notes-v1",section:type,record:{...draft,photo:safePhoto(draft.photo,true)||"",gallery:(draft.gallery||[]).map(p=>safePhoto(p,true)).filter(Boolean)},localPhoto:photoInfo||null,warning:"Local rehearsal only. Photo files are not included. Review and re-enter changes in the authenticated live editor."};
}
export function publicImage(photo){return livePhoto(safePhoto(photo,true));}

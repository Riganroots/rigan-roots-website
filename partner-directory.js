/* Private travel trade directory; data shape mirrored by Firestore rules. */
import { nepalToday, validDate } from './crm-followup.js?v=1';
export const STAGES=['Prospect','Contacted','In discussion','Active partner','On hold','Archived'];
export const SOURCES=['Website enquiry','Email','LinkedIn','Referral','Travel fair','Other'];
export const CURRENCIES=['','USD','EUR','JPY','GBP','NPR','INR','Other'];
const limits={company:120,market:100,contactName:100,email:160,phone:40,website:250,interest:300,notes:1800,rateNotes:1800,bookingRefs:300};
const value=(input,key)=>typeof input[key]==='string'?input[key].trim():'';
export function normalizePartner(input){
  const result={};
  for(const [key,max] of Object.entries(limits)){
    const text=value(input,key);
    if(text.length>max)throw new Error('Keep '+key+' within '+max+' characters.');
    result[key]=text;
  }
  if(!result.company||!result.market)throw new Error('Enter the company and country / market.');
  if(result.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(result.email))throw new Error('Enter a valid business email address or leave it blank.');
  if(result.website){
    let url;
    try{url=new URL(result.website);}catch{throw new Error('Enter a complete HTTPS website address.');}
    if(url.protocol!=='https:'||url.username||url.password)throw new Error('Use an HTTPS website without login credentials.');
  }
  result.source=value(input,'source');result.stage=value(input,'stage');result.currency=value(input,'currency');
  if(!SOURCES.includes(result.source)||!STAGES.includes(result.stage)||!CURRENCIES.includes(result.currency))throw new Error('Choose valid source, status and currency values.');
  result.nextFollowup=value(input,'nextFollowup');
  if(result.nextFollowup&&!validDate(result.nextFollowup))throw new Error('Choose a valid follow-up date.');
  return result;
}
export function partnerDue(item,today=nepalToday()){
  return !['Archived','On hold'].includes(item.stage)&&Boolean(item.nextFollowup)&&item.nextFollowup<=today;
}
export function filterPartners(records,{search='',stage='All',dueOnly=false,includeArchived=false}={},today=nepalToday()){
  const query=search.trim().toLowerCase();
  return records.filter(p=>(includeArchived||p.stage!=='Archived'||stage==='Archived')&&(stage==='All'||p.stage===stage)&&(!dueOnly||partnerDue(p,today))&&(!query||[p.company,p.market,p.contactName,p.email,p.phone,p.interest,p.bookingRefs].join(' ').toLowerCase().includes(query)))
    .sort((a,b)=>Number(partnerDue(b,today))-Number(partnerDue(a,today))||(a.nextFollowup||'9999').localeCompare(b.nextFollowup||'9999')||String(a.company).localeCompare(String(b.company)));
}

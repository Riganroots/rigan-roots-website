export const MANUAL_SOURCES=['WhatsApp','Instagram','Facebook','Email','Phone','Referral','Travel partner','Walk-in','Other'];
export const WEB_SOURCES=['Website contact','Website trip planner'];
export const INTAKE_SOURCES=[...MANUAL_SOURCES,...WEB_SOURCES];
export function leadSource(item){
  return INTAKE_SOURCES.includes(item?.leadSource)?item.leadSource:item?.schemaVersion===1?'Website booking form':'Unknown';
}
export const isManualLead=item=>INTAKE_SOURCES.includes(item?.leadSource);
export const canEditLead=item=>isManualLead(item)&&['New','Contacted'].includes(item.status)&&!item.publicQuoteToken&&!item.paymentLedger;
export function prepareLead(raw){
  const str=key=>String(raw[key]??'').trim();
  const data={leadSource:str('leadSource'),fullName:str('fullName'),phone:str('phone'),email:str('email'),contactHandle:str('contactHandle'),experienceName:str('experienceName')||'Nepal custom journey',travelDate:str('travelDate'),travellers:str('travellers')?Number(str('travellers')):0,nationality:str('nationality'),specialRequests:str('specialRequests')};
  const err=message=>({error:message});
  if(!INTAKE_SOURCES.includes(data.leadSource))return err('Choose the enquiry source.');
  if(data.fullName.length<2||data.fullName.length>120)return err('Enter a guest name (2–120 characters).');
  if(data.phone&&(!/^[+\d\s().-]{5,40}$/.test(data.phone)||data.phone.replace(/\D/g,'').length<5))return err('Enter a valid phone number or leave it blank.');
  if(data.email&&(data.email.length>160||!/^\S+@[^\s@]+\.[^\s@]+$/.test(data.email)))return err('Enter a valid email address or leave it blank.');
  if(data.contactHandle.length>120)return err('Keep the contact handle within 120 characters.');
  if(!data.phone&&!data.email&&!data.contactHandle)return err('Enter a phone, email or social contact handle.');
  if(data.travelDate){const d=new Date(data.travelDate+'T00:00:00Z');if(!/^20\d{2}-\d{2}-\d{2}$/.test(data.travelDate)||Number.isNaN(d.getTime())||d.toISOString().slice(0,10)!==data.travelDate)return err('Choose a valid travel date.');}
  if(!Number.isInteger(data.travellers)||data.travellers<0||data.travellers>100)return err('Enter 1–100 travellers or leave the field blank.');
  if(data.experienceName.length>160||data.nationality.length>80||data.specialRequests.length>3000)return err('One of the text fields is too long.');
  return {data:{...data,preferredContact:data.leadSource==='Phone'&&data.phone?'Phone Call':data.leadSource==='Email'&&data.email?'Email':data.phone?'WhatsApp':data.email?'Email':'Social message'}};
}
export function sourceReport(records){
  const map=new Map();
  for(const item of records){const source=leadSource(item),row=map.get(source)||{source,total:0,confirmed:0};row.total++;if(['Confirmed','Paid','Completed'].includes(item.status))row.confirmed++;map.set(source,row);}
  return [...map.values()].sort((a,b)=>b.total-a.total||a.source.localeCompare(b.source));
}

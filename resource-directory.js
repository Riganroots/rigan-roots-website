// Internal staff/supplier directory. No user permissions or customer-facing fields.
export const RESOURCE_TYPES=['Guide / host','Driver / transport','Hotel / accommodation','Activity provider','Other supplier'];
export const RESOURCE_STATES=['Available','Unavailable','Archived'];
export const ASSIGNMENT_TYPES={guide:'Guide / host',driver:'Driver / transport',hotel:'Hotel / accommodation'};
export const RESOURCE_ID=/^[a-f0-9]{32}$/;
export const MAX_RESOURCES=200;
const text=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';
export function normalizeResource(input){
  const name=text(input.name,120);
  if(!name)throw new Error('Enter a staff or supplier name.');
  if(!RESOURCE_TYPES.includes(input.type)||!RESOURCE_STATES.includes(input.availability))throw new Error('Select a valid resource type and availability.');
  const email=text(input.email,160);
  if(email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('Enter a valid email or leave it blank.');
  return {name,type:input.type,availability:input.availability,phone:text(input.phone,60),email,area:text(input.area,160),notes:text(input.notes,1000)};
}
export function parseDirectory(payload){
  if(typeof payload!=='string'||payload.length>200000)throw new Error('Resource directory has invalid data. Do not overwrite it.');
  const data=JSON.parse(payload);
  if(!data||Array.isArray(data)||typeof data!=='object'||Object.keys(data).length>MAX_RESOURCES)throw new Error('Resource directory is invalid.');
  const result=Object.create(null);
  for(const [id,entry] of Object.entries(data)){
    if(!RESOURCE_ID.test(id)||!entry||typeof entry!=='object')throw new Error('Invalid resource record.');
    result[id]=normalizeResource(entry);
  }
  return result;
}
export function setResource(records,id,entry){
  if(!RESOURCE_ID.test(id))throw new Error('Invalid resource ID.');
  if(!records[id]&&Object.keys(records).length>=MAX_RESOURCES)throw new Error('The directory supports up to 200 resources.');
  const normalized=normalizeResource(entry);
  if(records[id]&&records[id].type!==normalized.type)throw new Error('Resource types cannot be changed after creation. Archive this resource and create another.');
  const updated={...records,[id]:normalized};
  const payload=JSON.stringify(updated);
  if(payload.length>200000)throw new Error('Resource directory exceeds its storage limit.');
  return {records:updated,payload};
}
export function normalizeAssignments(raw){
  return Object.fromEntries(Object.keys(ASSIGNMENT_TYPES).map(role=>[role,RESOURCE_ID.test(raw?.[role]||'')?raw[role]:'']));
}
function day(value){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(value||''))return '';
  const d=new Date(value+'T00:00:00Z');
  return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value?value:'';
}
export function overlappingAssignments(bookings,bookingId,plan,role,id){
  if(!RESOURCE_ID.test(id||'')||!['guide','driver'].includes(role))return [];
  const start=day(plan.departure),end=day(plan.endDate)||start;
  if(!start||end<start)return [];
  return bookings.filter(b=>{
    if(b.id===bookingId||['Cancelled','Completed'].includes(b.status))return false;
    const p=b.tripOperations;
    if(!p||p.status==='Completed'||p.resourceAssignments?.[role]!==id)return false;
    const otherStart=day(p.departure),otherEnd=day(p.endDate)||otherStart;
    return otherStart&&otherEnd>=otherStart&&start<=otherEnd&&otherStart<=end;
  }).map(b=>({reference:String(b.bookingRef||'Booking'),departure:b.tripOperations.departure,endDate:b.tripOperations.endDate||b.tripOperations.departure}));
}

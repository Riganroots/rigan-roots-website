// Staff profiles and deliberately minimal task projections.
export const ROLES=['sales','operations','guide'];
export const ROLE_LABELS={sales:'Sales',operations:'Operations',guide:'Guide'};
export const CATEGORIES={sales:['Enquiry follow-up','Prepare proposal','Customer follow-up'],operations:['Supplier arrangements','Trip preparation','Coordinate logistics'],guide:['Review assignment','Confirm availability','Pre-departure check','Trip update']};
export const STATES=['Assigned','In progress','Blocked','Completed','Withdrawn'];
const clean=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';
export function validUid(value){return typeof value==='string'&&value.length>=1&&value.length<=128&&!/[\/\s]/.test(value)&&value!=='.'&&value!=='..';}
export function normalizeProfile(input){
  const name=clean(input.name,120);
  if(!name||!ROLES.includes(input.role)||typeof input.active!=='boolean')throw new Error('Enter a name, valid staff role and account status.');
  return {schemaVersion:1,name,role:input.role,active:input.active};
}
export function taskSnapshot(booking,profile,category,title,instructions){
  if(!profile?.active||!ROLES.includes(profile.role)||!CATEGORIES[profile.role].includes(category))throw new Error('Select an active staff account and a task type for its role.');
  const name=clean(title,120);
  if(!name)throw new Error('Enter a clear task title.');
  if(!clean(instructions,2500))throw new Error('Enter staff-facing task instructions.');
  return {schemaVersion:1,role:profile.role,bookingRef:clean(booking.bookingRef,40),experienceName:clean(booking.experienceName,160)||'Nepal trip',
    departure:clean(booking.tripOperations?.departure||booking.travelDate,10),travellers:Number.isInteger(booking.travellers)&&booking.travellers>=1&&booking.travellers<=100?booking.travellers:null,
    category,title:name,instructions:clean(instructions,2500),status:'Assigned',staffNote:''};
}
export function allowedTransitions(state){
  if(state==='Assigned')return ['In progress','Blocked','Completed'];
  if(state==='In progress')return ['Blocked','Completed'];
  if(state==='Blocked')return ['In progress','Completed'];
  return [];
}
export function canUpdateTask(profile,task,status,note){
  if(!profile?.active||profile.role!==task.role||!allowedTransitions(task.status).includes(status))throw new Error('This task cannot be updated from its current status.');
  return {status,staffNote:clean(note,2000)};
}

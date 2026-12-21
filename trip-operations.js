// Internal per-booking operations plan. No public or customer-visible fields.
import { CURRENCIES, minor, paymentSummary, formatMinor } from './booking-payments.js?v=payments-20261221';
import {normalizeAssignments} from './resource-directory.js?v=resources-20261221';
export const OPS_STATES=['Not planned','Planning','Ready','In progress','Completed'];
export const COST_TYPES=['Guide','Driver / transport','Accommodation','Permits','Meals','Activity','Other'];
export const CHECKLIST=[
  ['guide','Guide / host confirmed'],['transport','Transport confirmed'],['accommodation','Accommodation confirmed'],['permits','Permits and permissions checked'],['guest','Guest requirements reviewed'],['emergency','Emergency contacts and plan reviewed'],['briefing','Final guest briefing completed']
];
const txt=(value,max)=>String(value??'').trim().slice(0,max);
export function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date=new Date(value+'T00:00:00Z');
  return Number.isFinite(date.getTime())&&date.toISOString().slice(0,10)===value;
}
export function emptyPlan(booking={}) {
  return {revision:0,status:'Not planned',departure:validDate(booking.travelDate||'')?booking.travelDate:'',endDate:'',guide:'',driver:'',hotel:'',notes:'',checks:[],expenses:[],resourceAssignments:normalizeAssignments(null)};
}
export function getPlan(booking) {
  return {...emptyPlan(booking),...(booking.tripOperations||{})};
}
export function normalizePlan(input) {
  if(!OPS_STATES.includes(input.status))throw new Error('Choose a valid operations status.');
  const departure=txt(input.departure,10),endDate=txt(input.endDate,10);
  if((departure&&!validDate(departure))||(endDate&&!validDate(endDate))||(endDate&&!departure)||(departure&&endDate&&endDate<departure))throw new Error('Enter valid trip dates, with the end date on or after departure.');
  if(['Ready','In progress','Completed'].includes(input.status)&&!departure)throw new Error('Enter a departure date before marking a trip ready or in progress.');
  if(!Array.isArray(input.expenses)||input.expenses.length>50)throw new Error('Use a maximum of 50 expense lines per booking.');
  const expenses=input.expenses.map((e,index)=>{
    if(!COST_TYPES.includes(e.category)||!CURRENCIES.includes(e.currency)||!txt(e.supplier,120))throw new Error('Expense '+(index+1)+': select a category and currency and enter a supplier or description.');
    const planned=e.planned===null||e.planned===''?null:minor(e.planned,e.currency);
    const actual=e.actual===null||e.actual===''?null:minor(e.actual,e.currency);
    if((e.planned!==null&&e.planned!==''&&planned===null)||(e.actual!==null&&e.actual!==''&&actual===null)||(planned===null&&actual===null))throw new Error('Expense '+(index+1)+': enter a valid planned or actual amount in the selected currency.');
    return {category:e.category,currency:e.currency,supplier:txt(e.supplier,120),plannedMinor:planned,actualMinor:actual};
  });
  return {resourceAssignments:normalizeAssignments(input.resourceAssignments),status:input.status,departure,endDate,guide:txt(input.guide,160),driver:txt(input.driver,160),hotel:txt(input.hotel,300),notes:txt(input.notes,3000),checks:CHECKLIST.map(([key])=>key).filter(key=>input.checks?.includes(key)),expenses};
}
export function costSummary(booking,plan=getPlan(booking)) {
  const quote=paymentSummary(booking);
  const rows=Array.isArray(plan.expenses)?plan.expenses:[];
  const totals={};
  for(const row of rows) {
    if(!CURRENCIES.includes(row.currency))continue;
    const group=totals[row.currency]??={planned:0,actual:0,plannedCount:0,actualCount:0,count:0};
    group.count++;
    if(Number.isSafeInteger(row.plannedMinor)&&row.plannedMinor>=0){group.planned+=row.plannedMinor;group.plannedCount++;}
    if(Number.isSafeInteger(row.actualMinor)&&row.actualMinor>=0){group.actual+=row.actualMinor;group.actualCount++;}
  }
  const comparable=rows.length>0&&quote.total!==null&&quote.total>0&&rows.every(e=>e.currency===quote.currency);
  const group=totals[quote.currency];
  const plannedMargin=comparable&&group?.plannedCount===rows.length?quote.total-group.planned:null;
  const actualMargin=comparable&&group?.actualCount===rows.length?quote.total-group.actual:null;
  return {totals,currency:quote.currency,quoteTotal:quote.total,plannedMargin,actualMargin,completeActual:rows.length>0&&rows.every(e=>Number.isSafeInteger(e.actualMinor)&&e.actualMinor>=0)};
}
export function costExport(booking) {
  const s=costSummary(booking);
  return Object.entries(s.totals).map(([currency,total])=>currency+' planned '+total.planned/100+' ('+total.plannedCount+'/'+total.count+'), actual '+total.actual/100+' ('+total.actualCount+'/'+total.count+')').join(' | ');
}
export { CURRENCIES, formatMinor };

// Explicit allowlisted snapshot for an unlisted customer trip link.
import { CURRENCIES, minor, paymentSummary } from './booking-payments.js?v=payments-20261221';
import { validDate } from './trip-operations.js?v=operations-20261221';
export const PORTAL_TOKEN=/^[a-f0-9]{64}$/;
export const PORTAL_STATUSES=['Quoted','Confirmed','Paid','Completed','Cancelled'];
const clean=(value,limit)=>typeof value==='string'?value.trim().slice(0,limit):'';
const date=value=>validDate(value||'')?value:'';
export function newPortalToken(cryptoProvider=globalThis.crypto){
  return Array.from(cryptoProvider.getRandomValues(new Uint8Array(32)),n=>n.toString(16).padStart(2,'0')).join('');
}
export function expiryDate(expiresOn){
  if(!validDate(expiresOn||''))throw new Error('Choose a valid expiry date.');
  return new Date(expiresOn+'T23:59:59+05:45');
}
export function defaultExpiry(booking,now=new Date()){
  const departure=date(booking.tripOperations?.departure)||date(booking.travelDate);
  const end=date(booking.tripOperations?.endDate)||departure;
  const afterTrip=end?expiryDate(end).getTime()+30*86400000:0;
  const defaultMs=Math.max(now.getTime()+90*86400000,afterTrip);
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kathmandu',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date(defaultMs)).map(p=>[p.type,p.value]));
  return parts.year+'-'+parts.month+'-'+parts.day;
}
export function portalLink(token,origin){
  if(!PORTAL_TOKEN.test(token||''))return '';
  return origin+'/trip/#'+token;
}
export function buildPortalSnapshot(booking,instructions){
  if(!PORTAL_STATUSES.includes(booking.status))throw new Error('Publish a quotation or confirm the booking before sharing a trip portal.');
  const published=booking.publicQuoteToken&&booking.quoteDraft&&Number.isInteger(booking.quoteVersion)&&booking.quoteVersion>=1?booking.quoteDraft:null;
  const currency=published&&CURRENCIES.includes(published.currency)?published.currency:'';
  const total=currency?minor(published.totalAmount,currency):null;
  const deposit=currency?minor(published.depositAmount,currency):null;
  const p=paymentSummary(booking);
  const reconciled=total!==null&&p.status!=='Review ledger'&&p.entries.length>0&&p.currency===currency&&p.total===total;
  const departure=date(booking.tripOperations?.departure)||date(booking.travelDate);
  const end=date(booking.tripOperations?.endDate);
  return {
    schemaVersion:1,bookingRef:clean(booking.bookingRef,40),experienceName:clean(booking.experienceName,160)||'Nepal journey',
    bookingStatus:booking.status,departure,endDate:end&&departure&&end>=departure?end:'',
    travellers:Number.isInteger(booking.travellers)&&booking.travellers>=1&&booking.travellers<=100?booking.travellers:null,
    duration:clean(booking.duration,120),location:clean(booking.location,160),
    quoteNumber:clean(published?.quoteNumber,80),quoteVersion:published?booking.quoteVersion:null,quoteValidUntil:date(published?.validUntil),
    currency,totalMinor:total,depositMinor:deposit!==null&&total!==null&&deposit<=total?deposit:null,
    netMinor:reconciled?p.net:null,outstandingMinor:reconciled?p.balance:null,creditMinor:reconciled?p.credit:null,
    itinerary:clean(published?.itinerary,12000),inclusions:clean(published?.inclusions,6000),exclusions:clean(published?.exclusions,6000),
    instructions:clean(instructions,3000)
  };
}

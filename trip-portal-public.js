import { db } from './firebase-config.js';
import { doc, getDocFromServer } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { PORTAL_TOKEN } from './trip-portal.js?v=portal-20261221';
import { formatMinor } from './booking-payments.js?v=payments-20261221';
const el=id=>document.getElementById(id);
const token=location.hash.slice(1);
function unavailable(){
  el('tripLoading').hidden=true;el('tripDocument').hidden=true;el('tripError').hidden=false;
}
function fact(container,label,value){
  if(value===null||value===undefined||value==='')return;
  const box=document.createElement('div'),key=document.createElement('span'),text=document.createElement('strong');
  box.className='fact';key.textContent=label;text.textContent=String(value);box.append(key,text);container.append(box);
}
function showSection(section,target,value){
  if(typeof value!=='string'||!value.trim())return false;
  el(target).textContent=value;el(section).hidden=false;return true;
}
function render(data){
  el('tripName').textContent=data.experienceName||'Your Nepal journey';
  el('tripStatus').textContent=data.bookingStatus||'';
  el('tripRef').textContent=data.bookingRef||'';
  const published=data.publishedAt?.toDate?.();
  el('tripUpdated').textContent=published?'Last published: '+published.toLocaleString(undefined,{timeZone:'Asia/Kathmandu'})+' (Nepal time)':'Published trip details';
  for(const [label,value] of [['Departure',data.departure],['End date',data.endDate],['Travellers',data.travellers],['Duration',data.duration],['Location',data.location]])fact(el('tripFacts'),label,value);
  if(data.quoteNumber||data.totalMinor!==null){
    el('tripQuote').hidden=false;
    el('tripQuoteReference').textContent=[data.quoteNumber,data.quoteVersion?'Version '+data.quoteVersion:'',data.quoteValidUntil?'Valid until '+data.quoteValidUntil:''].filter(Boolean).join(' · ');
    for(const [label,value] of [['Quoted total',data.totalMinor],['Requested deposit',data.depositMinor],['Net received',data.netMinor],['Recorded outstanding',data.outstandingMinor],['Recorded overpayment',data.creditMinor]])if(Number.isSafeInteger(value))fact(el('tripPaymentFacts'),label,formatMinor(value,data.currency));
    el('tripPaymentNote').textContent=data.netMinor===null?'No reconciled payment amounts have been published. Contact our team to confirm your payment status.':'Amounts reflect the last published payment reconciliation.';
  }
  showSection('tripItinerarySection','tripItinerary',data.itinerary);
  const hasIncludes=showSection('tripIncludedCard','tripIncluded',data.inclusions);
  const hasExcludes=showSection('tripExcludedCard','tripExcluded',data.exclusions);
  el('tripIncludeSection').hidden=!(hasIncludes||hasExcludes);
  showSection('tripInstructionsSection','tripInstructions',data.instructions);
  el('tripLoading').hidden=true;el('tripDocument').hidden=false;
}
async function load(){
  if(!PORTAL_TOKEN.test(token)){unavailable();return;}
  try{
    const snapshot=await getDocFromServer(doc(db,'tripPortals',token));
    if(!snapshot.exists()){unavailable();return;}
    const data=snapshot.data();
    if(data.schemaVersion!==1||!data.expiresAt?.toMillis||data.expiresAt.toMillis()<=Date.now()){unavailable();return;}
    render(data);
  }catch{unavailable();}
}
window.addEventListener('hashchange',()=>location.reload());
load();

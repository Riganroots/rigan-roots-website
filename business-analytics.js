// Admin-only aggregations over already authorized booking records.
import { paymentSummary, CURRENCIES } from './booking-payments.js?v=payments-20261221';
import { costSummary, getPlan, validDate } from './trip-operations.js?v=operations-20261221';
const CONFIRMED=new Set(['Confirmed','Paid','Completed']);
const BOOKING_STATUSES=['New','Contacted','Quoted','Confirmed','Paid','Completed','Cancelled'];
const localMonth=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kathmandu',year:'numeric',month:'2-digit'});
export function bookingMonth(value) {
  if(value===null||value===undefined||value==='')return '';
  const d=typeof value?.toDate==='function'?value.toDate():new Date(value);
  if(!Number.isFinite(d.getTime()))return '';
  const parts=Object.fromEntries(localMonth.formatToParts(d).map(part=>[part.type,part.value]));
  return parts.year+'-'+parts.month;
}
const monthOk=value=>!value||/^\d{4}-(0[1-9]|1[0-2])$/.test(value);
const count=(map,key)=>map.set(key,(map.get(key)||0)+1);
const rankings=map=>[...map.entries()].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0]));
const validMoney=(v)=>Number.isSafeInteger(v)&&v>=0;
function totalsFor(map,currency) {
  if(!CURRENCIES.includes(currency))return null;
  if(!map.has(currency))map.set(currency,{quoteTotal:0,quotedCount:0,confirmedQuote:0,confirmedQuoteCount:0,received:0,refunded:0,net:0,ledgerCount:0,outstanding:0,credit:0,trackedConfirmed:0,plannedCost:0,actualCost:0,plannedCount:0,actualCount:0,costCount:0,plannedMargin:0,plannedMarginCount:0,actualMargin:0,actualMarginCount:0});
  return map.get(currency);
}
export function buildAnalytics(bookings,{from='',to=''}={}) {
  if(!monthOk(from)||!monthOk(to)||(from&&to&&from>to))throw new Error('Choose a valid month range.');
  const inRange=month=>Boolean(month)&&(!from||month>=from)&&(!to||month<=to);
  const monthly=new Map(),status=new Map(BOOKING_STATUSES.map(s=>[s,0])),packages=new Map(),nationalities=new Map(),finance=new Map(),cash=new Map();
  let total=0,confirmed=0,travellers=0,confirmedTravellers=0,confirmedWithoutLedger=0,missingDate=0,unknownCashDates=0,unavailableLedger=0;
  for(const b of bookings){
    // Cashflow is filtered by actual receipt/refund date, not booking creation date.
    const p=paymentSummary(b);
    for(const e of (p.status==='Review ledger'?[]:p.entries)){
      const month=validDate(e.date||'')?e.date.slice(0,7):'';
      if(!month){unknownCashDates++;continue;}
      if(!inRange(month)||!validMoney(e.amountMinor))continue;
      const key=month+' '+p.currency, group=cash.get(key)||{month,currency:p.currency,received:0,refunded:0};
      if(e.kind==='receipt')group.received+=e.amountMinor;
      else if(e.kind==='refund')group.refunded+=e.amountMinor;
      cash.set(key,group);
    }
    const month=bookingMonth(b.createdAt);
    if(!month)missingDate++;
    if((from||to)&&!inRange(month))continue;
    total++;
    if(month){const m=monthly.get(month)||{month,total:0,confirmed:0};m.total++;if(CONFIRMED.has(b.status))m.confirmed++;monthly.set(month,m);}
    const currentStatus=BOOKING_STATUSES.includes(b.status)?b.status:'Other';
    count(status,currentStatus);
    const people=Number.isInteger(b.travellers)&&b.travellers>0?b.travellers:0;
    travellers+=people;
    const isConfirmed=CONFIRMED.has(b.status);
    if(isConfirmed){confirmed++;confirmedTravellers+=people;if(!p.entries.length||p.status==='Review ledger')confirmedWithoutLedger++;}
    if(p.status==='Review ledger')unavailableLedger++;
    count(packages,String(b.experienceName||b.experienceId||'Unspecified').trim()||'Unspecified');
    count(nationalities,String(b.nationality||'Unspecified').trim()||'Unspecified');
    const f=totalsFor(finance,p.currency);
    if(f){
      if(validMoney(p.total)&&p.total>0&&b.status!=='Cancelled'){f.quoteTotal+=p.total;f.quotedCount++;if(isConfirmed){f.confirmedQuote+=p.total;f.confirmedQuoteCount++;}}
      if(p.entries.length&&p.status!=='Review ledger'){
        f.received+=p.received;f.refunded+=p.refunded;f.net+=p.net;f.ledgerCount++;
        if(isConfirmed&&validMoney(p.balance)){f.outstanding+=p.balance;f.credit+=p.credit;f.trackedConfirmed++;}
      }
    }
    const costs=costSummary(b,getPlan(b));
    for(const [currency,v] of Object.entries(costs.totals)){
      const g=totalsFor(finance,currency);
      if(!g)continue;
      g.plannedCost+=v.planned;g.actualCost+=v.actual;g.plannedCount+=v.plannedCount;g.actualCount+=v.actualCount;g.costCount+=v.count;
    }
    if(f&&isConfirmed){
      if(Number.isSafeInteger(costs.plannedMargin)){f.plannedMargin+=costs.plannedMargin;f.plannedMarginCount++;}
      if(Number.isSafeInteger(costs.actualMargin)){f.actualMargin+=costs.actualMargin;f.actualMarginCount++;}
    }
  }
  return {total,confirmed,travellers,confirmedTravellers,confirmedWithoutLedger,missingDate,unknownCashDates,unavailableLedger,rate:total?confirmed/total*100:null,
    monthly:[...monthly.values()].sort((a,b)=>a.month.localeCompare(b.month)),status:[...status.entries()],packages:rankings(packages),nationalities:rankings(nationalities),
    finance:[...finance.entries()].filter(([,v])=>v.quotedCount||v.ledgerCount||v.costCount).sort((a,b)=>a[0].localeCompare(b[0])),
    cash:[...cash.values()].sort((a,b)=>a.month.localeCompare(b.month)||a.currency.localeCompare(b.currency)).map(v=>({...v,net:v.received-v.refunded}))};
}

// Private manual payment reconciliation; amounts are integer hundredths of the booking currency.
export const CURRENCIES = ['USD','NPR','EUR','GBP','JPY','INR'];
export const METHODS = ['Bank transfer','Cash','Card','Other'];
export function minor(value, currency) {
  if (value === null || value === undefined || !/^\d+(?:\.\d{1,2})?$/.test(String(value).trim())) return null;
  const result = Math.round(Number(value)*100);
  return Number.isSafeInteger(result) && result >= 0 && result <= 100000000000 && (currency !== 'JPY' || result % 100 === 0) ? result : null;
}
export function paymentSummary(booking) {
  const ledger = booking.paymentLedger;
  const currency = ledger?.currency || booking.quotedCurrency || 'USD';
  const total = ledger ? ledger.totalMinor : minor(booking.quotedAmount,currency);
  const deposit = ledger ? ledger.depositMinor : minor(booking.quoteDraft?.depositAmount,currency);
  const entries = ledger?.entries || [];
  if (!CURRENCIES.includes(currency) || (ledger && (!Array.isArray(entries) || !Number.isSafeInteger(total) || total <= 0 || total > 100000000000 || entries.some(e=>!['receipt','refund'].includes(e.kind) || !Number.isSafeInteger(e.amountMinor) || e.amountMinor <= 0 || e.amountMinor > 100000000000)))) return {status:'Review ledger',currency,entries:[],total:null,deposit:null,received:0,refunded:0,net:0,balance:null,credit:0};
  const received = entries.filter(e=>e.kind==='receipt').reduce((sum,e)=>sum+e.amountMinor,0);
  const refunded = entries.filter(e=>e.kind==='refund').reduce((sum,e)=>sum+e.amountMinor,0);
  const net = received-refunded;
  const balance = total !== null ? Math.max(0,total-net) : null;
  const credit = total !== null ? Math.max(0,net-total) : 0;
  const status = net < 0 ? 'Review ledger' : total === null || total === 0 ? 'No quote' : !entries.length ? 'Not recorded' : net === 0 ? 'Refunded' : credit ? 'Overpaid' : balance === 0 ? 'Fully received' : 'Partially received';
  return {currency,total,deposit,received,refunded,net,balance,credit,status,entries};
}
export function appendPayment(booking,entry) {
  const s=paymentSummary(booking);
  if (s.status==='Review ledger'|| !s.total) throw new Error('Save a valid positive quote total before recording payments.');
  if (booking.quoteDraft && !booking.paymentLedger && (minor(booking.quoteDraft.totalAmount,s.currency)!==s.total || booking.quoteDraft.currency!==s.currency)) throw new Error('Saved amount differs from the published quote. Reconcile the quotation first.');
  if (s.entries.length>=100) throw new Error('Ledger limit reached. Contact your administrator.');
  if (s.entries.some(e=>e.id===entry.id)) return booking.paymentLedger;
  if (!['receipt','refund'].includes(entry.kind)|| !METHODS.includes(entry.method)||!entry.reference?.trim()|| entry.reference.length>120 || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date)||!Number.isSafeInteger(entry.amountMinor)||entry.amountMinor<=0||entry.amountMinor>100000000000||(s.currency==='JPY'&&entry.amountMinor%100!==0)|| entry.currency!==s.currency) throw new Error('Enter a valid positive amount, method, date and payment reference.');
  if(entry.kind==='refund' && entry.amountMinor>s.net) throw new Error('Refund cannot exceed the net amount received.');
  if(entry.kind==='receipt' && booking.status==='Cancelled') throw new Error('Cancelled bookings can only record refunds.');
  return {currency:s.currency,totalMinor:s.total,depositMinor:s.deposit,entries:[...s.entries,entry]};
}
export function formatMinor(value,currency) {
  if (value === null || value === undefined) return '—';
  return currency+' '+(value/100).toLocaleString(undefined,{minimumFractionDigits:currency==='JPY'?0:2,maximumFractionDigits:currency==='JPY'?0:2});
}

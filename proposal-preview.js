/* A private, printable draft snapshot; no Firebase writes or token creation. */
const CURRENCIES=new Set(['USD','NPR','EUR','GBP','JPY','INR']);
const clean=(value,max=12000)=>String(value??'').trim().slice(0,max);
export function safeProposalPhoto(value,origin){
  if(!value)return '';
  try {
    const url=new URL(value,origin);
    if(url.protocol!=='https:'||url.username||url.password||url.search||url.hash)return '';
    if(url.origin===origin&&url.pathname.startsWith('/assets/images/'))return url.href;
    if(url.origin==='https://ik.imagekit.io'&&url.pathname.startsWith('/hl26wgmok/'))return url.href;
  } catch {}
  return '';
}
function amount(value){
  if(value==null||String(value).trim()==='')return null;
  const number=Number(value);
  return Number.isFinite(number)&&number>=0?number:null;
}
export function buildDraftProposal(booking,fields,photo,origin){
  const total=amount(fields.total),rawDeposit=amount(fields.deposit);
  const deposit=total!==null&&total>0&&rawDeposit!==null&&rawDeposit<=total?rawDeposit:null;
  return {
    reference:clean(booking.bookingRef,40),
    customer:clean(booking.fullName,120),
    experience:clean(booking.experienceName,160)||'Nepal journey',
    travelDate:clean(booking.travelDate,20),
    travellers:Number.isInteger(booking.travellers)&&booking.travellers>0?booking.travellers:null,
    duration:clean(booking.duration,120),
    location:clean(booking.location,160)||'Nepal',
    tripType:clean(booking.tripType,60),
    currency:CURRENCIES.has(fields.currency)?fields.currency:'USD',
    total:total!==null&&total>0?total:null,
    deposit,
    balance:total!==null&&total>0&&deposit!==null?total-deposit:null,
    validity:clean(fields.validity,10),
    itinerary:clean(fields.itinerary),
    included:clean(fields.included),
    excluded:clean(fields.excluded),
    payment:clean(fields.payment),
    cancellation:clean(fields.cancellation),
    photo:safeProposalPhoto(photo,origin)
  };
}
function money(value,currency){
  return value===null?'To be confirmed':currency+' '+value.toLocaleString('en-US',{maximumFractionDigits:2});
}
export function openDraftProposal(data,origin){
  const popup=window.open('','_blank');
  if(!popup)return null;
  try{
    popup.opener=null;
    const doc=popup.document;
    doc.documentElement.lang='en';
    doc.head.replaceChildren();
    doc.title='Rigan — draft travel proposal';
    const add=(tag,cls,value,parent)=>{
      const el=doc.createElement(tag);
      if(cls)el.className=cls;
      if(value!==undefined)el.textContent=String(value);
      if(parent)parent.append(el);
      return el;
    };
    const referrer=add('meta','',undefined,doc.head);referrer.name='referrer';referrer.content='no-referrer';
    const viewport=add('meta','',undefined,doc.head);viewport.name='viewport';viewport.content='width=device-width, initial-scale=1';
    const robots=add('meta','',undefined,doc.head);robots.name='robots';robots.content='noindex,nofollow,noarchive';
    const style=add('link','',undefined,doc.head);style.rel='stylesheet';style.href=origin+'/quote.css?v=proposal-print-1';
    doc.body.replaceChildren();
    const bar=add('header','quote-topbar no-print',undefined,doc.body);
    add('strong','','Private draft preview',bar);
    const actions=add('div','top-actions',undefined,bar);
    const print=add('button','button button-outline','Print / Save PDF',actions);print.type='button';print.disabled=true;
    const close=add('button','button button-outline','Close',actions);close.type='button';close.addEventListener('click',()=>popup.close());
    const shell=add('main','quote-shell',undefined,doc.body);
    const article=add('article','quote-document proposal-draft',undefined,shell);
    const brand=add('div','document-brand',undefined,article);
    const logo=add('img','',undefined,brand);logo.alt='';logo.src=origin+'/rigan-logo.svg';logo.referrerPolicy='no-referrer';
    const brandCopy=add('div','',undefined,brand);add('strong','','Rigan Roots & Routes',brandCopy);add('span','','Kathmandu, Nepal · riganrootsroutes.com',brandCopy);
    add('p','proposal-draft-warning','DRAFT — not published or confirmed. For review only.',article);
    const header=add('header','document-header',undefined,article);
    const title=add('div','',undefined,header);
    add('p','eyebrow','Private travel proposal',title);add('h1','',data.experience,title);add('p','intro','Prepared for '+(data.customer||'our guest'),title);
    const meta=add('div','quote-meta-card',undefined,header);
    const cell=(parent,label,value,cls='')=>{const el=add('div',cls,undefined,parent);add('span','',label,el);add('strong','',value??'To be confirmed',el);return el;};
    cell(meta,'Booking reference',data.reference||'—');cell(meta,'Status','Draft');cell(meta,'Valid until',data.validity||'To be confirmed');
    let image;
    if(data.photo){
      image=add('img','proposal-cover',undefined,article);
      image.alt='Illustrative photograph of the proposed experience';
      image.referrerPolicy='no-referrer';
      image.addEventListener('error',()=>{image.hidden=true;});
      image.src=data.photo;
    }
    const facts=add('section','customer-grid',undefined,article);
    cell(facts,'Travel date',data.travelDate||'To be confirmed');cell(facts,'Travellers',data.travellers);cell(facts,'Duration',data.duration||'Flexible');
    cell(facts,'Destination',data.location);cell(facts,'Trip type',data.tripType||'To be confirmed');cell(facts,'Prepared for',data.customer||'Our guest');
    const prices=add('section','price-panel',undefined,article);
    cell(prices,'Total quotation',money(data.total,data.currency),'price-main');cell(prices,'Deposit',money(data.deposit,data.currency));cell(prices,'Balance after deposit',money(data.balance,data.currency));cell(prices,'Valid until',data.validity||'To be confirmed');
    const itinerary=add('section','quote-section',undefined,article);
    add('h2','','Proposed itinerary & accommodation',itinerary);
    add('div','multiline itinerary',data.itinerary||'To be confirmed',itinerary);
    const pair=(titleA,valueA,titleB,valueB)=>{
      const row=add('section','two-column-section',undefined,article);
      for(const [label,value] of [[titleA,valueA],[titleB,valueB]]){
        const section=add('div','quote-section compact',undefined,row);
        add('h2','',label,section);add('div','multiline',value||'To be confirmed',section);
      }
    };
    pair('Included',data.included,'Not included',data.excluded);
    pair('Payment terms',data.payment,'Cancellation & amendments',data.cancellation);
    add('p','important-note','This draft is not a published quotation, booking confirmation or payment request. Review and publish the final quotation separately.',article);
    const footer=add('footer','document-footer',undefined,article);
    add('strong','','Rigan Roots & Routes',footer);add('span','','riganrootsroutes.com · WhatsApp +977 9843322695',footer);
    print.addEventListener('click',()=>popup.print());
    // Wait for styling and image loads (or failure) before enabling print.
    const ready=el=>new Promise(resolve=>{
      if(!el||el.complete||el.sheet){resolve();return;}
      el.addEventListener('load',resolve,{once:true});el.addEventListener('error',resolve,{once:true});
    });
    Promise.race([Promise.all([ready(style),ready(logo),ready(image)]),new Promise(resolve=>setTimeout(resolve,6000))])
      .then(()=>{if(!popup.closed)print.disabled=false;});
    return popup;
  }catch(error){popup.close();throw error;}
}

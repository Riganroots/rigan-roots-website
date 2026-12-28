import { safeAdminSource } from './privacy-utils.js';
import { auth, db } from './firebase-config.js';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  updateDoc,
  runTransaction
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

import { paymentSummary, minor, formatMinor, appendPayment } from './booking-payments.js?v=payments-20261221';

import { OPS_STATES, COST_TYPES, CHECKLIST, CURRENCIES, getPlan, normalizePlan, costSummary, costExport } from './trip-operations.js?v=resources-20261221';

import { buildAnalytics } from './business-analytics.js?v=analytics-20261221';

import { PORTAL_TOKEN, buildPortalSnapshot, newPortalToken, defaultExpiry, expiryDate, portalLink } from './trip-portal.js?v=portal-20261221';

import { RESOURCE_ID, ASSIGNMENT_TYPES, normalizeResource, parseDirectory, setResource, normalizeAssignments, overlappingAssignments } from './resource-directory.js?v=resources-20261221';

import { validUid, ROLES, ROLE_LABELS, CATEGORIES, normalizeProfile, taskSnapshot } from './staff-access.js?v=staff-20261221';

import { nepalToday, normalizeFollowup, validateFollowup, followupState, followupMatches } from './crm-followup.js?v=1';

import { leadSource, isManualLead, canEditLead, prepareLead, sourceReport, MANUAL_SOURCES, WEB_SOURCES } from './lead-intake.js?v=2';
const leadEl=id=>document.getElementById(id);
const leadForm=leadEl('leadForm'),leadPanel=leadEl('leadPanel'),leadFilter=leadEl('leadFilter');
const leadKeys=['leadSource','fullName','phone','email','contactHandle','experienceName','nationality','travelDate','travellers','specialRequests'];
let leadEditId='',leadEditRevision=0,leadBusy=false;
function resetLeadForm(){
  leadForm.reset();leadEditId='';leadEditRevision=0;
  for(const option of leadForm.elements.leadSource.options)option.disabled=WEB_SOURCES.includes(option.value);
  leadEl('leadTitle').textContent='Add an enquiry';leadEl('leadSave').textContent='Save enquiry';
  clearNotice(leadEl('leadNotice'));
}
function editManualLead(){
  const item=selectedBooking();
  if(!canEditLead(item)||leadBusy)return;
  closeBookingDetails();if(!detailModal.hidden)return;
  resetLeadForm();leadEditId=item.id;leadEditRevision=item.leadRevision||0;
  if(WEB_SOURCES.includes(item.leadSource)){for(const option of leadForm.elements.leadSource.options)option.disabled=option.value!==item.leadSource;}
  for(const key of leadKeys)leadForm.elements[key].value=key==='travellers'&&!item[key]?'':item[key]||'';
  leadEl('leadTitle').textContent='Edit enquiry · '+item.bookingRef;leadEl('leadSave').textContent='Save changes';
  leadPanel.open=true;leadPanel.scrollIntoView({block:'start'});leadForm.elements.fullName.focus();
}
async function saveLead(event){
  event.preventDefault();const uid=auth.currentUser?.uid;
  if(!uid||leadBusy||isLoadingBookings)return;
  const {data,error}=prepareLead(Object.fromEntries(new FormData(leadForm)));
  if(error){setNotice(leadEl('leadNotice'),error,'error');return;}
  const editing=leadEditId,revision=leadEditRevision;
  if(!editing&&!MANUAL_SOURCES.includes(data.leadSource)){setNotice(leadEl('leadNotice'),'Choose a manual enquiry source.','error');return;}
  if(!editing&&!leadEl('leadPermission').checked){setNotice(leadEl('leadNotice'),'Confirm this is a genuine enquiry you are permitted to handle.','error');return;}
  if(!editing&&bookings.some(b=>b.status!=='Cancelled'&&((data.email&&String(b.email||'').toLowerCase()===data.email.toLowerCase())||(data.phone&&safePhone(b.phone)===safePhone(data.phone))||(data.contactHandle&&b.leadSource===data.leadSource&&String(b.contactHandle||'').toLowerCase()===data.contactHandle.toLowerCase())))&&!window.confirm('A matching contact is already in the loaded bookings. Create a separate enquiry?'))return;
  const ref=editing?doc(db,'bookings',editing):doc(collection(db,'bookings'));
  const suffix=Array.from(crypto.getRandomValues(new Uint8Array(3)),n=>n.toString(16).padStart(2,'0')).join('').toUpperCase();
  const bookingRef='RIG-'+nepalToday().replaceAll('-','')+'-'+suffix;
  leadBusy=true;const fields=Array.from(leadForm.elements);fields.forEach(el=>el.disabled=true);
  try{
    const saved=await runTransaction(db,async tx=>{
      const snap=await tx.get(ref);
      if(editing){
        if(!snap.exists()||!canEditLead(snap.data())||(snap.data().leadRevision||0)!==revision)throw new Error('lead-conflict');
        const patch={...data,leadSource:WEB_SOURCES.includes(snap.data().leadSource)?snap.data().leadSource:data.leadSource,leadRevision:revision+1,updatedAt:serverTimestamp()};
        tx.update(ref,patch);return {...snap.data(),...patch};
      }
      if(snap.exists())throw new Error('lead-conflict');
      const record={...data,schemaVersion:1,leadRevision:1,bookingRef,status:'New',experienceId:'manual-custom',displayedPrice:'Request Quote',duration:'',location:'Nepal',tripType:'Custom Trip',language:'en',sourceUrl:'',pageUrl:'',consent:false,createdAt:serverTimestamp(),updatedAt:serverTimestamp()};
      tx.set(ref,record);return {...record,createdAt:new Date().toISOString()};
    });
    if(auth.currentUser?.uid!==uid)return;
    const item={...saved,id:ref.id};
    if(bookings.some(b=>b.id===ref.id))bookings=bookings.map(b=>b.id===ref.id?item:b);else bookings=[item,...bookings];
    resetLeadForm();renderStats();renderBookings();
    setNotice(leadEl('leadNotice'),(editing?'Updated ':'Saved ')+item.bookingRef+'. Find it in bookings, then schedule the next follow-up.','success');
  }catch(error){
    if(auth.currentUser?.uid===uid)setNotice(leadEl('leadNotice'),error.message==='lead-conflict'?'Enquiry changed elsewhere or is no longer editable. Refresh and open it again.':error.code==='permission-denied'?'Not saved. Confirm updated Firestore rules are deployed and your admin is active.':'Could not save. Check your connection and refresh bookings before trying again.','error');
  }finally{leadBusy=false;fields.forEach(el=>el.disabled=false);}
}
function renderLeadSourceSummary(){
  const rows=sourceReport(bookings);
  leadEl('leadSources').textContent=rows.length?rows.map(r=>r.source+': '+r.confirmed+'/'+r.total+' confirmed').join(' · '):'No loaded enquiries yet.';
}
const crmEl=id=>document.getElementById(id);
const crmFilter=crmEl('crmFilter');
let crmRevision=0, crmDirty=false, crmBusy=false;
const crmFieldIds=['crmNextDate','crmPriority','crmLastDate','crmMethod','crmNote'];
function loadCrmFields(item){
  const f=normalizeFollowup(item?.crmFollowup);
  crmRevision=f.revision;
  crmEl('crmNextDate').value=f.nextDate;
  crmEl('crmPriority').value=f.priority;
  crmEl('crmLastDate').value=f.lastContactDate;
  crmEl('crmLastDate').max=nepalToday();
  crmEl('crmMethod').value=f.lastContactMethod;
  crmEl('crmNote').value=f.note;
  crmDirty=false;
  clearNotice(crmEl('crmNotice'));
}
function setCrmBusy(busy){
  crmBusy=busy;
  [...crmFieldIds,'crmSave'].forEach(id=>{crmEl(id).disabled=busy;});
}
function renderCrmSummary(){
  const today=nepalToday();
  const due=bookings.filter(item=>followupMatches(item,'Due',today)).length;
  const unscheduled=bookings.filter(item=>followupMatches(item,'Unscheduled',today)).length;
  crmEl('crmSummary').textContent=due+' due or overdue · '+unscheduled+' without a date · '+bookings.length+' loaded bookings (Nepal time)';
}
async function saveCrmFollowup(){
  const item=selectedBooking(),uid=auth.currentUser?.uid;
  if(!item||!uid||crmBusy)return;
  const input={nextDate:crmEl('crmNextDate').value,priority:crmEl('crmPriority').value,lastContactDate:crmEl('crmLastDate').value,lastContactMethod:crmEl('crmMethod').value,note:crmEl('crmNote').value.trim()};
  const error=validateFollowup(input);
  if(error){setNotice(crmEl('crmNotice'),error,'error');return;}
  const expected=crmRevision, saved={...input,revision:expected+1};
  const ref=doc(db,'bookings',item.id);
  setCrmBusy(true);
  try{
    await runTransaction(db,async tx=>{
      const snapshot=await tx.get(ref);
      if(!snapshot.exists()||normalizeFollowup(snapshot.data().crmFollowup).revision!==expected)throw new Error('crm-conflict');
      tx.update(ref,{crmFollowup:saved,updatedAt:serverTimestamp()});
    });
    if(auth.currentUser?.uid!==uid)return;
    bookings=bookings.map(b=>b.id===item.id?{...b,crmFollowup:saved}:b);
    renderBookings();
    if(selectedBookingId===item.id){
      loadCrmFields({crmFollowup:saved});
      setNotice(crmEl('crmNotice'),'Follow-up saved.','success');
    }
  }catch(error){
    if(auth.currentUser?.uid===uid&&selectedBookingId===item.id){
      setNotice(crmEl('crmNotice'),error.message==='crm-conflict'?'This follow-up changed elsewhere. Copy any unsaved note, close the booking, refresh and try again.':'Could not save follow-up. Please try again.','error');
    }
  }finally{setCrmBusy(false);}
}
const staffPanel=document.getElementById('staffManagement');
const staffFields=document.getElementById('staffProfileFields');
const staffTaskPanel=document.getElementById('staffTaskPanel');
const staffTaskFields=document.getElementById('staffTaskFields');
const staffNotice=document.getElementById('staffNotice');
const staffAssignNotice=document.getElementById('staffAssignNotice');
const staffEl=id=>document.getElementById(id);
let staffProfiles=new Map(),staffReady=false,staffBusy=false,staffEditUid='',staffProfileDirty=false,staffTaskDirty=false,staffTaskBusy=false,staffSession=0;
const resourcePanel=document.getElementById('resourceDirectory');
const resourceFields=document.getElementById('resourceFields');
const resourceNotice=document.getElementById('resourceNotice');
const resourceRef=doc(db,'adminSettings','resources');
let resourceRecords=Object.create(null),resourceRevision=0,resourceReady=false,resourceBusy=false,resourceEditedId='',resourceDirty=false,resourceSession=0;
const resourceEl=id=>document.getElementById(id);
const assignmentControls={guide:['opsGuideResource','opsGuide'],driver:['opsDriverResource','opsDriver'],hotel:['opsHotelResource','opsHotel']};
const portalPanel=document.getElementById('customerPortal');
const portalFields=document.getElementById('portalFields');
const portalNotice=document.getElementById('portalNotice');
const portalExpiry=document.getElementById('portalExpiry');
const portalInstructions=document.getElementById('portalInstructions');
let portalBusy=false,portalDirty=false,portalRevision=0;
const analyticsPanel=document.getElementById('businessAnalytics');
const analyticsFrom=document.getElementById('analyticsFrom');
const analyticsTo=document.getElementById('analyticsTo');
const analyticsNotice=document.getElementById('analyticsNotice');
const analyticsLoadHistory=document.getElementById('analyticsLoadHistory');
const analyticsExport=document.getElementById('analyticsExport');
let analyticsLoading=false;
let analyticsReady=false;
let analyticsLoadedAt='';
const opsFilter=document.getElementById('operationsFilter');
const opsPanel=document.getElementById('tripOperations');
const opsFields=document.getElementById('operationsFields');
const opsNotice=document.getElementById('opsNotice');
const opsList=document.getElementById('opsExpenseList');
const opEl=id=>document.getElementById(id);
let opsRevision=0,opsDirty=false,opsBusy=false;
const paymentFilter = document.getElementById('paymentFilter');
const paymentFields = document.getElementById('paymentFields');
const paymentNotice = document.getElementById('paymentNotice');
const paymentAmount = document.getElementById('paymentAmount');
let paymentBusy = false;
const loginView = document.getElementById('loginView');
const dashboardView = document.getElementById('dashboardView');
const loginForm = document.getElementById('loginForm');
const loginNotice = document.getElementById('loginNotice');
const dashboardNotice = document.getElementById('dashboardNotice');
const logoutBtn = document.getElementById('logoutBtn');
const adminEmail = document.getElementById('adminEmail');
const rowsEl = document.getElementById('bookingRows');
const emptyState = document.getElementById('emptyState');
const searchInput = document.getElementById('searchInput');
const statusFilter = document.getElementById('statusFilter');
const detailModal = document.getElementById('detailModal');
const closeDetailBtn = document.getElementById('closeDetailBtn');
const detailGrid = document.getElementById('detailGrid');
const detailActions = document.getElementById('detailActions');
const detailTitle = document.getElementById('detailTitle');
const detailNotice = document.getElementById('detailNotice');
const quotedAmount = document.getElementById('quotedAmount');
const quotedCurrency = document.getElementById('quotedCurrency');
const internalNotes = document.getElementById('internalNotes');
const customerMessage = document.getElementById('customerMessage');
const copyCustomerMessage = document.getElementById('copyCustomerMessage');
const openWhatsAppDraft = document.getElementById('openWhatsAppDraft');
const openEmailDraft = document.getElementById('openEmailDraft');
const regenerateMessageBtn = document.getElementById('regenerateMessageBtn');
const detailStatus = document.getElementById('detailStatus');
const saveStatusBtn = document.getElementById('saveStatusBtn');
const nextActionHint = document.getElementById('nextActionHint');
const statusHistoryList = document.getElementById('statusHistoryList');
const statusHistoryCurrent = document.getElementById('statusHistoryCurrent');
const resultCount = document.getElementById('resultCount');
const loadMoreBtn = document.getElementById('loadMoreBtn');
const paginationNote = document.getElementById('paginationNote');
const statFilters = document.querySelectorAll('.stat-filter');

const STATUSES = ['New', 'Contacted', 'Quoted', 'Confirmed', 'Paid', 'Completed', 'Cancelled'];
const PAGE_SIZE = 100;
let bookings = [];
let selectedBookingId = null;
let lastBookingDoc = null;
let hasMoreBookings = false;
let isLoadingBookings = false;
let previouslyFocusedElement = null;

function setNotice(el, text, type = 'info') {
  el.textContent = text;
  el.className = `notice show ${type}`;
}

function clearNotice(el) {
  el.textContent = '';
  el.className = 'notice';
}

function formatDate(timestamp) {
  if (!timestamp) return '—';
  const date = typeof timestamp.toDate === 'function' ? timestamp.toDate() : new Date(timestamp);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString();
}

function timestampMs(timestamp) {
  if (!timestamp) return 0;
  const date = typeof timestamp.toDate === 'function' ? timestamp.toDate() : new Date(timestamp);
  const value = date.getTime();
  return Number.isNaN(value) ? 0 : value;
}

function renderStatusHistory(item) {
  if (!item || !statusHistoryList || !statusHistoryCurrent) return;

  const currentStatus = item.status || 'New';
  statusHistoryCurrent.textContent = `Current: ${currentStatus}`;

  const entries = [];
  if (item.createdAt) {
    entries.push({
      from: '',
      to: 'New',
      changedAt: item.createdAt,
      changedBy: 'Booking form',
      reason: 'Booking request created',
      kind: 'created'
    });
  }

  const storedHistory = Array.isArray(item.statusHistory)
    ? item.statusHistory.filter(entry => entry && typeof entry === 'object')
    : [];

  storedHistory.forEach(entry => {
    entries.push({
      from: String(entry.from || ''),
      to: String(entry.to || ''),
      changedAt: entry.changedAt || null,
      changedBy: String(entry.changedBy || 'Admin'),
      reason: String(entry.reason || ''),
      kind: 'change'
    });
  });

  entries.sort((a, b) => timestampMs(a.changedAt) - timestampMs(b.changedAt));

  const lastRecordedStatus = [...entries]
    .reverse()
    .find(entry => entry.to)?.to || '';

  if (currentStatus && currentStatus !== lastRecordedStatus) {
    entries.push({
      from: lastRecordedStatus,
      to: currentStatus,
      changedAt: item.updatedAt || null,
      changedBy: 'Current booking state',
      reason: 'Latest status recorded outside the admin status control',
      kind: 'current'
    });
  }

  if (!entries.length) {
    statusHistoryList.innerHTML =
      '<p class="status-history-empty">No status history is available for this booking yet.</p>';
    return;
  }

  statusHistoryList.innerHTML = entries.map((entry, index) => {
    const status = entry.to || 'Status update';
    const transition = entry.from && entry.from !== entry.to
      ? `${entry.from} → ${entry.to}`
      : status;
    const reason = entry.reason
      ? `<span class="status-history-reason">${escapeHtml(entry.reason)}</span>`
      : '';
    const actor = entry.changedBy
      ? `<span>${escapeHtml(entry.changedBy)}</span>`
      : '';
    const latestClass = index === entries.length - 1 ? ' is-latest' : '';

    return `
      <div class="status-history-item${latestClass}">
        <span class="status-history-dot" aria-hidden="true"></span>
        <div class="status-history-body">
          <div class="status-history-row">
            <strong>${escapeHtml(transition)}</strong>
            <time>${escapeHtml(formatDate(entry.changedAt))}</time>
          </div>
          <div class="status-history-meta">
            ${actor}
            ${reason}
          </div>
        </div>
      </div>`;
  }).join('');
}

function safePhone(phone) {
  return String(phone || '').replace(/[^\d+]/g, '');
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  document.execCommand('copy');
  area.remove();
}

function currentFilteredBookings() {
  const search = searchInput.value.trim().toLowerCase();
  const status = statusFilter.value;
  const today=nepalToday();
  return bookings.filter(item => {
    const haystack = [
      item.bookingRef,
      item.fullName,
      item.phone,
      item.email,
      item.experienceName,
      item.nationality,
      item.tripType,
      item.contactHandle,
      leadSource(item)
    ].join(' ').toLowerCase();
    return (!search || haystack.includes(search)) && (status === 'All' || item.status === status) && (paymentFilter.value === 'All' || paymentFilter.value === paymentSummary(item).status) && (opsFilter.value === 'All' || opsFilter.value === getPlan(item).status) && followupMatches(item,crmFilter.value,today) && (leadFilter.value==='All'||leadSource(item)===leadFilter.value);
  });
}

function renderStats() {
  document.getElementById('statTotal').textContent = bookings.length;
  document.getElementById('statNew').textContent = bookings.filter(b => b.status === 'New').length;
  document.getElementById('statQuoted').textContent = bookings.filter(b => b.status === 'Quoted').length;
  document.getElementById('statConfirmed').textContent = bookings.filter(b => b.status === 'Confirmed').length;
  document.getElementById('statPaid').textContent = bookings.filter(b => b.status === 'Paid').length;
  updateStatFilterState();
}

function updateStatFilterState() {
  statFilters.forEach(button => {
    const active = button.dataset.status === statusFilter.value;
    button.classList.toggle('is-active', active);
    button.setAttribute('aria-pressed', String(active));
  });
}

function bookingWhatsApp(item, message) {
  const whatsappText = encodeURIComponent(
    message || `Hello ${item.fullName || ''}, this is Rigan Roots & Routes regarding booking ${item.bookingRef || ''} for ${item.experienceName || 'your Nepal trip'}.`
  );
  return `https://wa.me/${safePhone(item.phone)}?text=${whatsappText}`;
}

function selectedBooking() {
  return bookings.find(item => item.id === selectedBookingId) || null;
}

const STATUS_NEXT_ACTION = {
  New: 'Contact the traveller and confirm the request details.',
  Contacted: 'Prepare the itinerary and quotation.',
  Quoted: 'Follow up for the customer decision or requested changes.',
  Confirmed: 'Confirm payment instructions and final service arrangements.',
  Paid: 'Prepare operations, supplier confirmations, and pre-departure details.',
  Completed: 'Trip closed. Record feedback or future-trip notes if useful.',
  Cancelled: 'Booking closed. Keep any cancellation notes for the team.'
};

function nextActionFor(item) {
  return STATUS_NEXT_ACTION[item?.status] || 'Review this booking and choose the next step.';
}

function customerFirstName(item) {
  return String(item?.fullName || '').trim().split(/\s+/)[0] || 'there';
}

function quoteText(item) {
  const amount = Number(item?.quotedAmount);
  if (!Number.isFinite(amount) || amount < 0 || item?.quotedAmount === null || item?.quotedAmount === undefined || item?.quotedAmount === '') return '';
  const currency = item.quotedCurrency || 'USD';
  return `${currency} ${amount.toLocaleString(undefined, { maximumFractionDigits: 2 })}`;
}

function buildCustomerFollowup(item) {
  const name = customerFirstName(item);
  const reference = item.bookingRef || 'your booking request';
  const experience = item.experienceName || 'your Nepal trip';
  const travelDate = item.travelDate || 'your preferred date';
  const quote = quoteText(item);
  const intro = `Hello ${name}, this is Rigan Roots & Routes regarding ${reference} for ${experience}.`;
  let body = '';

  switch (item.status) {
    case 'Contacted':
      body = `We are following up on your request for travel around ${travelDate}. If you have any updated preferences for hotels, budget, activities or group size, please send them to us so we can refine the plan.`;
      break;
    case 'Quoted':
      body = quote
        ? `We have prepared a quotation of ${quote} for your current request. Please review the proposed services and let us know if you would like any changes before confirmation.`
        : 'We have prepared your quotation. Please review the itinerary, inclusions and payment terms we send you and let us know if you would like any changes before confirmation.';
      break;
    case 'Confirmed':
      body = `Your booking has been marked confirmed by our team for the current plan. We will share any remaining payment, document and pre-departure instructions separately. Please do not make assumptions about services that are not listed in the final confirmation.`;
      break;
    case 'Paid':
      body = 'We have recorded your booking as paid. We will continue with the confirmed arrangements and share final pre-departure details, contacts and timing as they become available.';
      break;
    case 'Completed':
      body = 'Thank you for travelling with Rigan Roots & Routes. We hope your Nepal journey was meaningful. We would be happy to help with a future trip or receive your feedback.';
      break;
    case 'Cancelled':
      body = 'This booking is currently marked cancelled in our system. If you did not expect this or would like to discuss another date or route, please contact us and we will help.';
      break;
    case 'New':
    default:
      body = `We have received your booking request for travel around ${travelDate}. Our team is reviewing availability, route, group requirements and pricing. We will contact you with the next steps and a detailed quotation.`;
      break;
  }

  return `${intro}\n\n${body}\n\nBooking reference: ${reference}\n\nThank you,\nRigan Roots & Routes`;
}

function regenerateCustomerMessage() {
  const item = selectedBooking();
  if (!item) return;
  customerMessage.value = buildCustomerFollowup(item);
}

async function updateBookingStatus(id, newStatus, control = null) {
  const booking = bookings.find(item => item.id === id);
  if (!booking || !STATUSES.includes(newStatus)) return false;

  const previousStatus = booking.status || 'New';
  if (previousStatus === newStatus) {
    if (selectedBookingId === id) {
      nextActionHint.textContent = nextActionFor(booking);
    }
    return true;
  }

  if(isManualLead(booking)&&['Quoted','Confirmed','Paid','Completed'].includes(newStatus)&&(!booking.travelDate||!booking.travellers)){
    if(control)control.value=previousStatus;
    setNotice(selectedBookingId===id?detailNotice:dashboardNotice,'Confirm travel date and group size in Edit enquiry before advancing.','error');return false;
  }
  if (control) control.disabled = true;
  const historyEntry = {
    from: previousStatus,
    to: newStatus,
    changedAt: new Date().toISOString(),
    changedBy: auth.currentUser?.email || auth.currentUser?.uid || 'admin'
  };

  try {
    await updateDoc(doc(db, 'bookings', id), {
      status: newStatus,
      updatedAt: serverTimestamp(),
      statusHistory: arrayUnion(historyEntry)
    });

    booking.status = newStatus;
    booking.updatedAt = historyEntry.changedAt;
    booking.statusHistory = [
      ...(Array.isArray(booking.statusHistory) ? booking.statusHistory : []),
      historyEntry
    ];
    renderStats();
    renderBookings();
    clearNotice(dashboardNotice);

    if (selectedBookingId === id) {
      detailStatus.value = newStatus;
      nextActionHint.textContent = nextActionFor(booking);
      renderStatusHistory(booking);
      renderPortalPreview(booking);
      regenerateCustomerMessage();
      setNotice(detailNotice, `Status updated to ${newStatus}.`, 'success');
    }

    document.dispatchEvent(new CustomEvent('rigan:booking-status-changed', {
      detail: { id, status: newStatus }
    }));
    return true;
  } catch (error) {
    console.error(error);
    if (selectedBookingId === id) detailStatus.value = previousStatus;
    setNotice(
      selectedBookingId === id ? detailNotice : dashboardNotice,
      'Could not update booking status. Check Firestore rules and admin access.',
      'error'
    );
    return false;
  } finally {
    if (control) control.disabled = false;
  }
}

function analyticsEmpty(message='No matching records.') {
  return '<p class="analytics-caption">'+escapeHtml(message)+'</p>';
}
function analyticsBars(rows){
  if(!rows.length||!rows.some(row=>row[1]>0))return analyticsEmpty();
  const max=Math.max(...rows.map(row=>row[1]),1);
  return rows.map(([label,count])=>'<div class="analytics-bar-row"><div class="analytics-bar-label"><span>'+escapeHtml(label)+'</span><strong>'+count+'</strong></div><div class="analytics-bar-track" aria-hidden="true"><div class="analytics-bar-total" style="width:'+(100*count/max)+'%"></div></div></div>').join('');
}
function analyticsFinancialRows(currency,f){
  const money=value=>formatMinor(value,currency);
  return [
    ['Saved quotes (non-cancelled)',f.quotedCount?money(f.quoteTotal)+' · '+f.quotedCount+' bookings':'—'],
    ['Confirmed / paid / completed quotes',f.confirmedQuoteCount?money(f.confirmedQuote)+' · '+f.confirmedQuoteCount:'—'],
    ['Recorded receipts',f.ledgerCount?money(f.received):'—'],
    ['Recorded refunds',f.ledgerCount?money(f.refunded):'—'],
    ['Net recorded receipts',f.ledgerCount?money(f.net):'—'],
    ['Tracked outstanding · confirmed',f.trackedConfirmed?money(f.outstanding)+' · '+f.trackedConfirmed+' bookings':'—'],
    ['Tracked overpayments · confirmed',f.trackedConfirmed?money(f.credit):'—'],
    ['Planned supplier costs',f.plannedCount?money(f.plannedCost)+' · '+f.plannedCount+'/'+f.costCount+' lines':'—'],
    ['Actual supplier costs',f.actualCount?money(f.actualCost)+' · '+f.actualCount+'/'+f.costCount+' lines':'—'],
    ['Estimated margin · planned costs',f.plannedMarginCount?money(f.plannedMargin)+' · '+f.plannedMarginCount+' bookings':'—'],
    ['Quote less actual costs',f.actualMarginCount?money(f.actualMargin)+' · '+f.actualMarginCount+' bookings':'—']
  ];
}
function renderAnalytics(){
  if(!analyticsPanel.open)return;
  const coverage=document.getElementById('analyticsCoverage');
  analyticsLoadHistory.hidden=analyticsReady&&!hasMoreBookings;
  analyticsLoadHistory.disabled=analyticsLoading||!analyticsReady||isLoadingBookings;
  analyticsExport.disabled=!analyticsReady;
  if(!analyticsReady){
    coverage.textContent='Load bookings before using the report.';
    document.getElementById('analyticsResults').hidden=true;
    return;
  }
  coverage.textContent=bookings.length+' booking records loaded. '+(hasMoreBookings?'More history may be available; results are partial.':'No older records remain in this query.')+' Last fetched: '+analyticsLoadedAt+'. Independent of table filters.';
  let report;
  try{report=buildAnalytics(bookings,{from:analyticsFrom.value,to:analyticsTo.value});}
  catch(error){setNotice(analyticsNotice,error.message,'error');document.getElementById('analyticsResults').hidden=true;analyticsExport.disabled=true;return;}
  document.getElementById('analyticsResults').hidden=false;
  if(!analyticsLoading)clearNotice(analyticsNotice);
  const kpis=[
    ['Enquiries',report.total,'In selected booking cohort'],
    ['Current confirmed share',report.rate===null?'—':report.rate.toFixed(1)+'%',report.confirmed+' confirmed, paid or completed'],
    ['Travellers',report.travellers,report.confirmedTravellers+' on confirmed / paid / completed bookings'],
    ['Confirmed without receipts',report.confirmedWithoutLedger,'No valid payment ledger; balance not assumed']
  ];
  document.getElementById('analyticsKpis').innerHTML=kpis.map(([label,value,note])=>'<div><span>'+escapeHtml(label)+'</span><strong>'+escapeHtml(value)+'</strong><small>'+escapeHtml(note)+'</small></div>').join('');
  const max=Math.max(1,...report.monthly.map(row=>row.total));
  document.getElementById('analyticsMonthly').innerHTML=(report.monthly.length?report.monthly.map(row=>'<div class="analytics-bar-row"><div class="analytics-bar-label"><span>'+escapeHtml(row.month)+'</span><strong>'+row.confirmed+' confirmed / '+row.total+' enquiries</strong></div><div class="analytics-bar-track" aria-hidden="true"><div class="analytics-bar-total" style="width:'+(row.total/max*100)+'%"><div class="analytics-bar-confirmed" style="width:'+(row.confirmed/row.total*100)+'%"></div></div></div></div>').join(''):analyticsEmpty())+(report.missingDate?'<p class="analytics-caption">'+report.missingDate+' loaded records have no valid creation date and cannot appear in monthly trends.</p>':'');
  document.getElementById('analyticsStatuses').innerHTML=analyticsBars(report.status);
  document.getElementById('analyticsPackages').innerHTML=analyticsBars(report.packages.slice(0,10))+(report.packages.length>10?'<p class="analytics-caption">Top 10 shown; full ranking in CSV.</p>':'');
  document.getElementById('analyticsNationalities').innerHTML=analyticsBars(report.nationalities.slice(0,10))+(report.nationalities.length>10?'<p class="analytics-caption">Top 10 shown; full ranking in CSV.</p>':'');
  document.getElementById('analyticsFinance').innerHTML=report.finance.length?report.finance.map(([currency,f])=>'<div class="analytics-currency-card"><h4>'+escapeHtml(currency)+'</h4><dl>'+analyticsFinancialRows(currency,f).map(([label,value])=>'<div><dt>'+escapeHtml(label)+'</dt><dd>'+escapeHtml(value)+'</dd></div>').join('')+'</dl></div>').join(''):analyticsEmpty('No saved quotes, payments or supplier costs in this booking cohort.');
  if(report.unavailableLedger)document.getElementById('analyticsFinance').insertAdjacentHTML('beforeend','<p class="analytics-caption">'+report.unavailableLedger+' ledger records need review and are excluded from receipt totals.</p>');
  document.getElementById('analyticsCash').innerHTML=(report.cash.length?'<table><thead><tr><th>Month</th><th>Currency</th><th>Received</th><th>Refunded</th><th>Net</th></tr></thead><tbody>'+report.cash.map(row=>'<tr><td>'+escapeHtml(row.month)+'</td><td>'+escapeHtml(row.currency)+'</td>'+[row.received,row.refunded,row.net].map(v=>'<td>'+escapeHtml(formatMinor(v,row.currency))+'</td>').join('')+'</tr>').join('')+'</tbody></table>':analyticsEmpty('No dated payment records in the selected period.'))+(report.unknownCashDates?'<p class="analytics-caption">'+report.unknownCashDates+' payment entries lack a valid date and are excluded from the monthly cash report.</p>':'');
}
async function loadAnalyticsHistory(){
  if(analyticsLoading||isLoadingBookings||!analyticsReady||!hasMoreBookings)return;
  const uid=auth.currentUser?.uid;
  if(!uid)return;
  analyticsLoading=true;
  analyticsLoadHistory.disabled=true;
  const buttonText=analyticsLoadHistory.textContent;
  analyticsLoadHistory.textContent='Loading…';
  let failed=false;
  try{
    for(let i=0;i<5&&hasMoreBookings&&auth.currentUser?.uid===uid;i++){
      const before=bookings.length;
      await loadBookings(true);
      if(auth.currentUser?.uid!==uid)return;
      if(bookings.length===before&&hasMoreBookings){failed=true;break;}
      setNotice(analyticsNotice,bookings.length+' booking records loaded.','info');
    }
  }finally{
    analyticsLoading=false;
    analyticsLoadHistory.textContent=buttonText;
    if(auth.currentUser?.uid===uid){renderAnalytics();if(failed)setNotice(analyticsNotice,'Some older pages could not be loaded. Try again; this report is partial.','error');}
  }
}
function exportAnalytics(){
  if(!analyticsReady)return;
  let r;
  try{r=buildAnalytics(bookings,{from:analyticsFrom.value,to:analyticsTo.value});}
  catch(error){setNotice(analyticsNotice,error.message,'error');return;}
  const rows=[['Rigan Roots & Routes — aggregate business analytics'],['Loaded records',bookings.length],['Coverage',hasMoreBookings?'Partial — more history may be available':'No older records remain in query'],['Booking month start',analyticsFrom.value||'All'],['Booking month end',analyticsTo.value||'All'],['Booking timezone','Asia/Kathmandu'],['Current confirmed share percent',r.rate===null?'':Number(r.rate.toFixed(2))],['Enquiries',r.total],['Confirmed / paid / completed',r.confirmed],['Travellers',r.travellers],['Confirmed travellers',r.confirmedTravellers],['Confirmed without valid receipts',r.confirmedWithoutLedger],['Loaded missing creation dates',r.missingDate],['Loaded payment entries with missing dates',r.unknownCashDates],['Cohort ledgers requiring review',r.unavailableLedger],[],['Booking month','Enquiries','Currently confirmed'],...r.monthly.map(m=>[m.month,m.total,m.confirmed]),[],['Current status','Booking count'],...r.status,[],['Experience','Booking count'],...r.packages,[],['Nationality','Booking count'],...r.nationalities,[],['Cohort financial currency','Saved quote total','Confirmed quote total','Received','Refunded','Net receipts','Tracked confirmed outstanding','Tracked confirmed overpayment','Planned costs','Actual costs','Planned margin','Quote less actual costs','Saved quotes count','Confirmed quotes count','Ledger bookings','Tracked confirmed bookings','Expense lines','Planned lines','Actual lines','Planned margin bookings','Actual margin bookings'],...r.finance.map(([currency,f])=>[currency,f.quotedCount?f.quoteTotal/100:'',f.confirmedQuoteCount?f.confirmedQuote/100:'',f.ledgerCount?f.received/100:'',f.ledgerCount?f.refunded/100:'',f.ledgerCount?f.net/100:'',f.trackedConfirmed?f.outstanding/100:'',f.trackedConfirmed?f.credit/100:'',f.plannedCount?f.plannedCost/100:'',f.actualCount?f.actualCost/100:'',f.plannedMarginCount?f.plannedMargin/100:'',f.actualMarginCount?f.actualMargin/100:'',f.quotedCount,f.confirmedQuoteCount,f.ledgerCount,f.trackedConfirmed,f.costCount,f.plannedCount,f.actualCount,f.plannedMarginCount,f.actualMarginCount]),[],['Payment month','Currency','Received','Refunded','Net'],...r.cash.map(m=>[m.month,m.currency,m.received/100,m.refunded/100,m.net/100])];
  // Protect spreadsheet users from user-supplied formula strings while keeping numeric values numeric.
  const cell=value=>typeof value==='number'?String(value):'"'+(/^[\s]*[=+\-@]/.test(String(value??''))?"'":'')+String(value??'').replaceAll('"','""')+'"';
  const blob=new Blob(['\ufeff'+rows.map(row=>row.map(cell).join(',')).join('\n')],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob),link=document.createElement('a');
  link.href=url;link.download='rigan-business-analytics-'+new Date().toISOString().slice(0,10)+'.csv';
  document.body.append(link);link.click();link.remove();URL.revokeObjectURL(url);
}
function resetAnalytics(){
  analyticsReady=false;
  analyticsLoadedAt='';
  analyticsPanel.open=false;
  analyticsFrom.value='';analyticsTo.value='';
  clearNotice(analyticsNotice);
  for(const id of ['analyticsKpis','analyticsMonthly','analyticsStatuses','analyticsPackages','analyticsNationalities','analyticsFinance','analyticsCash'])document.getElementById(id).replaceChildren();
}


/* Read-only sales pipeline, using the same loaded data, filters and detail modal. */
let bookingView = 'pipeline';
const pipelineEl = document.getElementById('bookingPipeline');
const tableWrap = document.getElementById('bookingTableWrap');
const pipelineBtn = document.getElementById('pipelineViewBtn');
const tableBtn = document.getElementById('tableViewBtn');
const priorityRank = {Overdue:0,'Due today':1,Unscheduled:2,Upcoming:3,Closed:4};
function pipelineOrder(a,b,today) {
  const rankA=priorityRank[followupState(a,today)]??5, rankB=priorityRank[followupState(b,today)]??5;
  const fa=normalizeFollowup(a.crmFollowup),fb=normalizeFollowup(b.crmFollowup);
  return rankA-rankB
    || Number(fb.priority==='High')-Number(fa.priority==='High')
    || (rankA===4 ? 0 : (fa.nextDate||'9999').localeCompare(fb.nextDate||'9999'))
    || timestampMs(b.createdAt)-timestampMs(a.createdAt);
}
function pipelineNode(tag,className,text) {
  const el=document.createElement(tag);
  if(className)el.className=className;
  if(text!==undefined)el.textContent=String(text);
  return el;
}
function renderPipelineAttention() {
  const today=nepalToday();
  const counts={
    New:bookings.filter(b=>b.status==='New').length,
    Due:bookings.filter(b=>followupMatches(b,'Due',today)).length,
    Quoted:bookings.filter(b=>b.status==='Quoted').length,
    Unscheduled:bookings.filter(b=>followupMatches(b,'Unscheduled',today)).length
  };
  for(const [key,value] of Object.entries(counts)) {
    document.getElementById('pipeline'+key).textContent=value;
  }
  const noOtherFilters=!searchInput.value.trim()&&paymentFilter.value==='All'&&opsFilter.value==='All'&&leadFilter.value==='All';
  document.querySelectorAll('[data-pipeline-quick]').forEach(btn=>{
    const key=btn.dataset.pipelineQuick;
    const active=noOtherFilters&&(key==='Due'||key==='Unscheduled'
      ? crmFilter.value===key&&statusFilter.value==='All'
      : statusFilter.value===key&&crmFilter.value==='All');
    btn.setAttribute('aria-pressed',String(active));
  });
}
function renderPipeline(filtered) {
  pipelineEl.replaceChildren();
  const today=nepalToday();
  const stages=[...STATUSES,'Other'];
  const fragment=document.createDocumentFragment();
  for(const stage of stages){
    const items=filtered.filter(b=>stage==='Other'?!STATUSES.includes(b.status):b.status===stage).sort((a,b)=>pipelineOrder(a,b,today));
    if(!items.length)continue;
    const lane=pipelineNode('section','pipeline-lane');
    lane.setAttribute('aria-label',stage+' bookings');
    const heading=pipelineNode('div','pipeline-lane-head');
    heading.append(pipelineNode('h3','',stage),pipelineNode('span','pipeline-count',items.length));
    lane.append(heading);
    const cards=pipelineNode('div','pipeline-cards');
    for(const item of items){
      const card=pipelineNode('button','pipeline-booking');
      card.type='button';
      card.dataset.pipelineBooking=item.id;
      const follow=normalizeFollowup(item.crmFollowup);
      const state=followupState(item,today);
      const label=pipelineNode('span','pipeline-ref',item.bookingRef||'Booking');
      const badges=pipelineNode('span','pipeline-badges');
      const stateTag=pipelineNode('span','pipeline-badge',state);
      if(state==='Overdue'||state==='Due today')stateTag.classList.add('pipeline-urgent');
      badges.append(stateTag);
      if(follow.priority==='High'&&state!=='Closed')badges.append(pipelineNode('span','pipeline-badge pipeline-high','High priority'));
      const travel=[item.travelDate, item.travellers?item.travellers+' traveller(s)':'Group size TBD'].filter(Boolean).join(' · ');
      card.append(label,pipelineNode('strong','pipeline-guest',item.fullName||'Unnamed traveller'),
        pipelineNode('span','pipeline-trip',item.experienceName||'Custom Nepal journey'),
        pipelineNode('span','pipeline-meta',leadSource(item)+' · '+travel),
        badges);
      if(follow.nextDate&&state!=='Closed')card.append(pipelineNode('span','pipeline-meta','Follow-up: '+follow.nextDate));
      card.append(pipelineNode('span','pipeline-next',nextActionFor(item)));
      cards.append(card);
    }
    lane.append(cards);
    fragment.append(lane);
  }
  pipelineEl.append(fragment);
}
function setBookingView(view) {
  bookingView=view==='table'?'table':'pipeline';
  renderBookings();
}
function resetBookingFilters() {
  searchInput.value='';
  statusFilter.value='All';
  paymentFilter.value='All';
  opsFilter.value='All';
  crmFilter.value='All';
  leadFilter.value='All';
}
pipelineBtn.addEventListener('click',()=>setBookingView('pipeline'));
tableBtn.addEventListener('click',()=>setBookingView('table'));
pipelineEl.addEventListener('click',event=>{
  const button=event.target.closest('[data-pipeline-booking]');
  if(button&&pipelineEl.contains(button)&&dashboardView.classList.contains('show'))openBookingDetails(button.dataset.pipelineBooking);
});
document.querySelectorAll('[data-pipeline-quick]').forEach(btn=>btn.addEventListener('click',()=>{
  resetBookingFilters();
  const key=btn.dataset.pipelineQuick;
  if(key==='Due'||key==='Unscheduled')crmFilter.value=key;
  else statusFilter.value=key;
  setBookingView('pipeline');
}));
document.getElementById('pipelineAdd').addEventListener('click',()=>{
  leadPanel.open=true;
  leadPanel.scrollIntoView({block:'start'});
  leadForm.elements.fullName.focus();
});

function renderBookings() {
  renderCrmSummary();
  renderLeadSourceSummary();
  renderAnalytics();
  if(resourcePanel.open)renderResourceList();
  if(selectedBooking())renderAssignmentHint();
  const filtered = currentFilteredBookings();
  renderPipelineAttention();
  const showPipeline=bookingView==='pipeline';
  pipelineEl.hidden=!showPipeline;
  tableWrap.hidden=showPipeline;
  pipelineBtn.setAttribute('aria-pressed',String(showPipeline));
  tableBtn.setAttribute('aria-pressed',String(!showPipeline));
  if(showPipeline)renderPipeline(filtered);else pipelineEl.replaceChildren();

  rowsEl.innerHTML = (showPipeline?[]:filtered).map(item => {
    const options = STATUSES.map(s => `<option value="${s}" ${item.status === s ? 'selected' : ''}>${s}</option>`).join('');
    const pay = paymentSummary(item);
    const ops = getPlan(item);
    const wa = bookingWhatsApp(item);
    const email = String(item.email || '').trim();
    return `
      <tr data-id="${escapeHtml(item.id)}">
        <td><div class="booking-ref">${escapeHtml(item.bookingRef || '—')}</div><div class="small">${escapeHtml(leadSource(item))} · ${escapeHtml(item.language || 'en')}</div></td>
        <td><strong>${escapeHtml(item.fullName || '—')}</strong><div class="small">${escapeHtml(item.nationality || '')}</div><div class="small">${escapeHtml(email)}</div></td>
        <td><strong>${escapeHtml(item.experienceName || '—')}</strong><div class="small">${escapeHtml(item.displayedPrice || 'Request Quote')}</div></td>
        <td><strong>${escapeHtml(item.travelDate || '—')}</strong><div class="small">${item.travellers?escapeHtml(item.travellers)+' traveller(s)':'Group size TBD'} • ${escapeHtml(item.tripType || '')}</div></td>
        <td>
          <div>${escapeHtml(item.phone || '—')}</div>
          ${item.phone ? `<a class="whatsapp-link" href="${wa}" target="_blank" rel="noopener noreferrer">WhatsApp</a>` : ''}
          ${email ? `<a class="email-link" href="mailto:${encodeURIComponent(email)}">Email</a>` : ''}
        </td>
        <td><select class="status-select" data-booking-id="${escapeHtml(item.id)}">${options}</select></td>
        <td><strong>${escapeHtml(pay.status)}</strong><div class="small">${pay.entries.length ? escapeHtml(formatMinor(pay.balance,pay.currency) + " due") : "No receipts recorded"}</div></td>
        <td><strong>${escapeHtml(ops.status)}</strong><div class="small">${escapeHtml((item.tripOperations?.departure ? "Departure: " : "Requested: ") + (ops.departure || "—"))}</div></td>
        <td><span class="next-action">${escapeHtml(nextActionFor(item))}</span><div class="crm-row-state">${escapeHtml(followupState(item))}${normalizeFollowup(item.crmFollowup).nextDate && followupState(item)!=="Closed" ? " · "+escapeHtml(normalizeFollowup(item.crmFollowup).nextDate) : ""}${normalizeFollowup(item.crmFollowup).priority==="High" && followupState(item)!=="Closed" ? " · High priority" : ""}</div></td>
        <td>${escapeHtml(formatDate(item.createdAt))}</td>
        <td><button class="btn btn-outline btn-small view-booking" type="button" data-booking-id="${escapeHtml(item.id)}">View details</button></td>
      </tr>`;
  }).join('');

  emptyState.classList.toggle('show', filtered.length === 0);
  const loadedLabel = bookings.length === 1 ? 'booking' : 'bookings';
  resultCount.textContent = `Showing ${filtered.length} of ${bookings.length} loaded ${loadedLabel}`;
  paginationNote.textContent = hasMoreBookings
    ? 'Newest bookings loaded first. Load older bookings to search or export more history.'
    : bookings.length
      ? 'All currently available bookings are loaded.'
      : 'No bookings loaded.';
  loadMoreBtn.hidden = !hasMoreBookings;
  updateStatFilterState();

  document.querySelectorAll('.status-select').forEach(select => {
    select.addEventListener('change', async () => {
      const id = select.dataset.bookingId;
      const previousStatus = bookings.find(item => item.id === id)?.status || 'New';
      const success = await updateBookingStatus(id, select.value, select);
      if (!success) select.value = previousStatus;
    });
  });

  document.querySelectorAll('.view-booking').forEach(button => {
    button.addEventListener('click', () => openBookingDetails(button.dataset.bookingId));
  });
}

function detailItem(label, value, full = false) {
  return `<div class="detail-item ${full ? 'full' : ''}"><span>${escapeHtml(label)}</span><strong>${escapeHtml(value || '—')}</strong></div>`;
}

function modalFocusableElements() {
  const selector = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]:not([tabindex="-1"])'
  ].join(',');

  return [...detailModal.querySelectorAll(selector)].filter(element => {
    return !element.hidden && element.offsetParent !== null;
  });
}

function keepFocusInsideDetailModal(event) {
  if (event.key !== 'Tab' || detailModal.hidden) return;

  const focusable = modalFocusableElements();
  if (!focusable.length) {
    event.preventDefault();
    closeDetailBtn.focus();
    return;
  }

  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement;

  if (event.shiftKey && (active === first || !detailModal.contains(active))) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}

function openBookingDetails(id) {
  const item = bookings.find(booking => booking.id === id);
  if (!item) return;
  previouslyFocusedElement = document.activeElement;
  selectedBookingId = id;
  loadCrmFields(item);
  clearNotice(detailNotice);
  detailTitle.textContent = item.bookingRef || 'Booking';
  detailGrid.innerHTML = [
    detailItem('Traveller', item.fullName),
    detailItem('Enquiry source', leadSource(item)),
    detailItem('Social / other contact', item.contactHandle),
    detailItem('Nationality', item.nationality),
    detailItem('Phone / WhatsApp', item.phone),
    detailItem('Email', item.email),
    detailItem('Experience', item.experienceName),
    detailItem('Travel date', item.travelDate),
    detailItem('Travellers', item.travellers || 'To be confirmed'),
    detailItem('Trip type', item.tripType),
    detailItem('Preferred contact', item.preferredContact),
    detailItem('Displayed price', item.displayedPrice || 'Request Quote'),
    detailItem('Created', formatDate(item.createdAt)),
    detailItem('Special requests', item.specialRequests || 'None', true)
  ].join('');

  const links = [];
  if (item.phone) links.push(`<a class="whatsapp-link" href="${bookingWhatsApp(item)}" target="_blank" rel="noopener noreferrer">Open WhatsApp</a>`);
  if (item.email) links.push(`<a class="email-link" href="mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(`Rigan booking ${item.bookingRef || ''}`)}">Send email</a>`);
  const safeSource = safeAdminSource(item.sourceUrl);
  if (safeSource) links.push(`<a class="btn btn-outline btn-small" href="${escapeHtml(safeSource)}" target="_blank" rel="noopener noreferrer">Source page</a>`);
  detailActions.innerHTML = links.join('');
  leadEl('leadEdit').hidden=!canEditLead(item);

  detailStatus.value = item.status || 'New';
  nextActionHint.textContent = nextActionFor(item);
  renderStatusHistory(item);
  quotedAmount.value = item.quotedAmount ?? '';
  quotedCurrency.value = item.quotedCurrency || 'USD';
  internalNotes.value = item.internalNotes || '';
  customerMessage.value = buildCustomerFollowup(item);
  openWhatsAppDraft.disabled = !item.phone;
  openEmailDraft.disabled = !item.email;
  resetPaymentFields();
  renderPayments(item);
  opsPanel.open=false;
  loadOperationsFields(item);
  portalPanel.open=false;
  loadPortalFields(item);
  staffTaskPanel.open=false;
  resetStaffTaskFields();
  detailModal.hidden = false;
  detailModal.scrollTop = 0;
  document.body.style.overflow = 'hidden';
  window.requestAnimationFrame(() => {
    closeDetailBtn.focus({ preventScroll: true });
  });
}

function closeBookingDetails() {
  if (detailModal.hidden) return;
  if(auth.currentUser&&crmBusy)return;
  if (auth.currentUser && (crmDirty||(opsDirty&&!opsBusy)||(portalDirty&&!portalBusy)||(staffTaskDirty&&!staffTaskBusy)) && !window.confirm('Discard unsaved follow-up, trip plan, portal or staff task changes?')) return;
  loadCrmFields(null);
  staffTaskDirty=false;staffTaskPanel.open=false;staffEl('staffTaskInstructions').value='';staffEl('staffTaskTitle').value='';clearNotice(staffAssignNotice);
  portalDirty=false;portalPanel.open=false;portalInstructions.value='';portalExpiry.value='';
  document.getElementById('portalPreview').replaceChildren();document.getElementById('portalLinkText').textContent='';clearNotice(portalNotice);
  opsDirty=false;
  opsPanel.open=false;
  opsList.replaceChildren();
  clearNotice(opsNotice);

  detailModal.hidden = true;
  selectedBookingId = null;
  clearNotice(paymentNotice);
  document.getElementById('paymentHistory').replaceChildren();
  document.getElementById('paymentSummary').replaceChildren();
  customerMessage.value = '';
  document.body.style.overflow = '';
  clearNotice(detailNotice);

  let focusTarget = previouslyFocusedElement;
  // A status/follow-up save re-renders the board; restore focus to the new card.
  if(focusTarget&&!focusTarget.isConnected&&focusTarget.dataset.pipelineBooking){
    const id=focusTarget.dataset.pipelineBooking;
    focusTarget=[...pipelineEl.querySelectorAll('[data-pipeline-booking]')].find(button=>button.dataset.pipelineBooking===id)||pipelineBtn;
  }
  previouslyFocusedElement = null;
  if (
    focusTarget &&
    focusTarget.isConnected &&
    focusTarget.offsetParent !== null &&
    typeof focusTarget.focus === 'function'
  ) {
    focusTarget.focus({ preventScroll: true });
  }
}

function portalCurrentToken(item){
  const token=item?.tripPortal?.token;
  return PORTAL_TOKEN.test(token||'')?token:'';
}
function renderPortalPreview(item=selectedBooking()){
  if(!item)return;
  const token=portalCurrentToken(item),meta=item.tripPortal;
  const link=portalLink(token,location.origin);
  const panel=document.getElementById('portalPreview');
  const label=document.getElementById('portalSummaryLabel');
  label.textContent=token?'Last published '+formatDate(meta.publishedAt)+' · manual update':'Not published';
  document.getElementById('portalLinkText').textContent=link;
  for(const id of ['portalOpen','portalCopy','portalRevoke'])document.getElementById(id).disabled=!token||portalBusy;
  document.getElementById('portalPublish').textContent=token?'Update published portal':'Publish trip portal';
  try{
    const s=buildPortalSnapshot(item,portalInstructions.value);
    const money=v=>s.currency?formatMinor(v,s.currency):'—';
    const rows=[['Booking reference',s.bookingRef],['Experience',s.experienceName],['Status',s.bookingStatus],['Departure',s.departure],['End date',s.endDate],['Travellers',s.travellers],['Duration',s.duration],['Location',s.location],['Quotation',s.quoteNumber],['Quote version',s.quoteVersion],['Quote valid until',s.quoteValidUntil],['Quoted amount',money(s.totalMinor)],['Requested deposit',money(s.depositMinor)],['Net recorded payment',money(s.netMinor)],['Outstanding recorded balance',money(s.outstandingMinor)],['Recorded overpayment',money(s.creditMinor)],['Itinerary',s.itinerary],['Includes',s.inclusions],['Excludes',s.exclusions],['Instructions',s.instructions]];
    panel.innerHTML='<strong>Preview of the next publication</strong><dl>'+rows.map(([k,v])=>'<div><dt>'+escapeHtml(k)+'</dt><dd>'+escapeHtml(v??'—')+'</dd></div>').join('')+'</dl>';
    document.getElementById('portalPublish').disabled=portalBusy;
  }catch(error){
    panel.textContent=error.message;
    document.getElementById('portalPublish').disabled=true;
  }
}
function loadPortalFields(item){
  portalDirty=false;
  portalRevision=Number.isInteger(item.tripPortal?.revision)?item.tripPortal.revision:0;
  portalExpiry.value=item.tripPortal?.expiresOn||defaultExpiry(item);
  portalInstructions.value=item.tripPortal?.instructions||'';
  portalFields.disabled=portalBusy;
  clearNotice(portalNotice);
  renderPortalPreview(item);
}
async function publishPortal(){
  const item=selectedBooking(),user=auth.currentUser;
  if(!item||!user||portalBusy)return;
  const id=item.id,expiresOn=portalExpiry.value,instructions=portalInstructions.value.trim(),revision=portalRevision;
  let expected,expiresAt;
  try{
    expected=buildPortalSnapshot(item,instructions);
    expiresAt=expiryDate(expiresOn);
    if(expiresAt.getTime()<=Date.now())throw new Error('Choose a future expiry date.');
  }catch(error){setNotice(portalNotice,error.message,'error');return;}
  if(!window.confirm('Publish this preview to an unlisted link? Anyone with the link can view the snapshot until expiration or revocation.'))return;
  portalBusy=true;portalFields.disabled=true;clearNotice(portalNotice);
  try{
    const bookingRef=doc(db,'bookings',id);
    const freshToken=newPortalToken();
    const saved=await runTransaction(db,async tx=>{
      const snap=await tx.get(bookingRef);
      if(!snap.exists())throw new Error('Booking no longer exists.');
      const live=snap.data(),current=live.tripPortal;
      if((current?.revision||0)!==revision)throw new Error('The portal changed in another session. Refresh the booking and review again.');
      const snapshot=buildPortalSnapshot(live,instructions);
      if(JSON.stringify(snapshot)!==JSON.stringify(expected))throw new Error('Booking details changed. Refresh and review the new preview before publishing.');
      const token=portalCurrentToken(live)||freshToken;
      const record={...snapshot,expiresAt,publishedAt:serverTimestamp()};
      const metadata={token,expiresOn,instructions:snapshot.instructions,revision:revision+1,publishedAt:new Date().toISOString()};
      tx.set(doc(db,'tripPortals',token),record);
      tx.update(bookingRef,{tripPortal:metadata,updatedAt:serverTimestamp()});
      return metadata;
    });
    const target=bookings.find(b=>b.id===id);
    if(target)target.tripPortal=saved;
    if(selectedBookingId===id&&auth.currentUser?.uid===user.uid){
      loadPortalFields(target||{...item,tripPortal:saved});
      setNotice(portalNotice,'Portal published. Copy the link and share it privately with the guest.','success');
    }
  }catch(error){
    if(selectedBookingId===id)setNotice(portalNotice,error.code==='permission-denied'?'Permission denied. Confirm the trip portal Firestore rules have been published before using this feature.':error.message||'Could not publish portal.','error');
  }finally{
    portalBusy=false;portalFields.disabled=false;
    if(selectedBooking())renderPortalPreview();
  }
}
async function revokePortal(){
  const item=selectedBooking(),user=auth.currentUser,token=portalCurrentToken(item);
  if(!item||!user||!token||portalBusy)return;
  if(!window.confirm('Revoke this customer trip link? The old link will stop working on its next online read. Previously viewed copies cannot be retracted.'))return;
  const id=item.id,revision=portalRevision;
  portalBusy=true;portalFields.disabled=true;clearNotice(portalNotice);
  try{
    const ref=doc(db,'bookings',id);
    const metadata=await runTransaction(db,async tx=>{
      const snap=await tx.get(ref);
      if(!snap.exists())throw new Error('Booking no longer exists.');
      const live=snap.data();
      if(portalCurrentToken(live)!==token||live.tripPortal?.revision!==revision)throw new Error('The portal changed in another session. Refresh before revoking.');
      const revoked={token:'',expiresOn:'',instructions:live.tripPortal.instructions||'',revision:revision+1,publishedAt:''};
      tx.delete(doc(db,'tripPortals',token));
      tx.update(ref,{tripPortal:revoked,updatedAt:serverTimestamp()});
      return revoked;
    });
    const target=bookings.find(b=>b.id===id);
    if(target)target.tripPortal=metadata;
    if(selectedBookingId===id&&auth.currentUser?.uid===user.uid){
      loadPortalFields(target||{...item,tripPortal:metadata});
      setNotice(portalNotice,'Link revoked. Publish again to generate a new link.','success');
    }
  }catch(error){if(selectedBookingId===id)setNotice(portalNotice,error.message||'Could not revoke link.','error');}
  finally{portalBusy=false;portalFields.disabled=false;if(selectedBooking())renderPortalPreview();}
}
async function copyPortal(){
  const link=portalLink(portalCurrentToken(selectedBooking()),location.origin);
  if(!link)return;
  try{await copyText(link);setNotice(portalNotice,'Private trip link copied.','success');}
  catch{setNotice(portalNotice,'Could not copy link. Select and copy the displayed text.','error');}
}

function addExpenseRow(entry={},markDirty=true) {
  if(opsList.children.length>=50){setNotice(opsNotice,'Up to 50 expense lines per booking.','error');return;}
  const row=document.createElement('div');
  row.className='ops-expense-row';
  const selectOptions=(values,current)=>values.map(value=>'<option'+(value===current?' selected':'')+'>'+escapeHtml(value)+'</option>').join('');
  const defaultCurrency=CURRENCIES.includes(selectedBooking()?.quotedCurrency)?selectedBooking().quotedCurrency:'NPR';
  row.innerHTML='<div class="ops-expense-grid"><label>Category<select data-expense="category">'+selectOptions(COST_TYPES,entry.category)+'</select></label>'+
    '<label>Currency<select data-expense="currency">'+selectOptions(CURRENCIES,entry.currency||defaultCurrency)+'</select></label>'+
    '<label class="ops-wide">Supplier / description<input data-expense="supplier" maxlength="120"></label>'+
    '<label>Planned cost<input data-expense="planned" type="number" min="0" step="0.01" inputmode="decimal"></label>'+
    '<label>Actual cost<input data-expense="actual" type="number" min="0" step="0.01" inputmode="decimal"></label></div>'+
    '<button type="button" class="btn btn-outline btn-small" data-remove-expense>Remove expense</button>';
  const field=key=>row.querySelector('[data-expense="'+key+'"]');
  field('supplier').value=entry.supplier||'';
  field('planned').value=entry.plannedMinor===null||entry.plannedMinor===undefined?'':String(entry.plannedMinor/100);
  field('actual').value=entry.actualMinor===null||entry.actualMinor===undefined?'':String(entry.actualMinor/100);
  opsList.append(row);
  if(markDirty){markOperationsDirty();field('supplier').focus();}
}
function staffProfileEditor(uid=''){
  staffEditUid=uid;staffProfileDirty=false;
  const p=staffProfiles.get(uid);
  staffEl('staffUid').value=uid;staffEl('staffUid').disabled=Boolean(uid);
  staffEl('staffName').value=p?.name||'';
  staffEl('staffRole').value=p?.role||'sales';
  staffEl('staffActive').checked=p?.active??true;
  staffEl('staffProfileLegend').textContent=uid?'Edit staff profile':'Register staff account';
  staffEl('staffTaskReview').hidden=!uid;
  staffEl('staffTaskList').replaceChildren();
  if(uid)loadAssignedTasks(uid);
}
function renderStaffProfiles(){
  const list=staffEl('staffProfileList');
  if(!staffReady){list.textContent='Load staff accounts first.';return;}
  list.innerHTML=[...staffProfiles.entries()].sort((a,b)=>String(a[1].name).localeCompare(String(b[1].name))).map(([uid,p])=>'<div class="staff-card"><strong>'+escapeHtml(p.name)+'</strong><small>'+escapeHtml((ROLE_LABELS[p.role]||p.role)+' · '+(p.active?'Active':'Inactive'))+'</small><button type="button" class="btn btn-outline btn-small" data-staff-edit="'+escapeHtml(uid)+'">Manage profile and tasks</button></div>').join('')||'<p>No staff profiles registered. Create a Firebase Auth account, then register its UID.</p>';
  if(staffProfiles.size>=100)list.insertAdjacentHTML('beforeend','<p>Showing up to 100 staff accounts.</p>');
}
function refreshStaffAssignees(){
  if(!selectedBooking())return;
  const select=staffEl('staffAssignee'),previous=select.value;
  select.replaceChildren(new Option('Choose an active staff account',''));
  for(const [uid,p] of staffProfiles){if(p.active&&ROLES.includes(p.role))select.append(new Option(p.name+' · '+ROLE_LABELS[p.role],uid));}
  select.value=[...select.options].some(o=>o.value===previous)?previous:'';
  refreshStaffCategories();
  staffTaskFields.disabled=!staffReady||staffTaskBusy;
}
function refreshStaffCategories(){
  const p=staffProfiles.get(staffEl('staffAssignee').value),select=staffEl('staffTaskCategory'),previous=select.value;
  select.replaceChildren(new Option('Choose task type',''));
  if(p)for(const type of CATEGORIES[p.role]||[])select.append(new Option(type,type));
  if([...select.options].some(o=>o.value===previous))select.value=previous;
  renderStaffTaskPreview();
}
function renderStaffTaskPreview(){
  const booking=selectedBooking(),p=staffProfiles.get(staffEl('staffAssignee').value);
  if(!booking)return;
  staffEl('staffTaskPreview').textContent='Shared booking context: '+[booking.bookingRef,booking.experienceName,booking.tripOperations?.departure||booking.travelDate,booking.travellers?booking.travellers+' traveller(s)':''].filter(Boolean).join(' · ')+(p?'\nAssigned to: '+p.name+' ('+ROLE_LABELS[p.role]+')':'');
  staffEl('staffAssign').disabled=staffTaskBusy||!staffReady||!p?.active;
}
async function loadStaff(force=false){
  if(staffBusy||(!force&&staffReady))return;
  if(force&&staffProfileDirty&&!window.confirm('Discard unsaved staff profile edits?'))return;
  const uid=auth.currentUser?.uid,session=staffSession;if(!uid)return;
  staffBusy=true;staffFields.disabled=true;staffEl('staffReload').disabled=true;
  try{
    const snapshot=await getDocs(query(collection(db,'staffProfiles'),limit(100)));
    if(auth.currentUser?.uid!==uid||session!==staffSession)return;
    staffProfiles=new Map(snapshot.docs.map(d=>[d.id,d.data()]));staffReady=true;
    staffProfileEditor(staffProfiles.has(staffEditUid)?staffEditUid:'');
    renderStaffProfiles();refreshStaffAssignees();
    setNotice(staffNotice,staffProfiles.size+' staff profiles loaded.','success');
  }catch(error){
    if(session===staffSession)setNotice(staffNotice,error.code==='permission-denied'?'Staff access rules are not active. Deploy the scoped Firestore rules first.':error.message||'Could not load staff profiles.','error');
  }finally{if(session===staffSession){staffBusy=false;staffFields.disabled=!staffReady;staffEl('staffReload').disabled=false;}}
}
async function saveStaffProfile(){
  const admin=auth.currentUser,session=staffSession;if(!admin||!staffReady||staffBusy)return;
  const uid=staffEl('staffUid').value.trim(),existing=staffProfiles.get(uid);
  if(!validUid(uid)||uid===admin.uid){setNotice(staffNotice,'Enter a valid Firebase UID belonging to a separate staff account.','error');return;}
  let profile;try{profile=normalizeProfile({name:staffEl('staffName').value,role:staffEl('staffRole').value,active:staffEl('staffActive').checked});}catch(error){setNotice(staffNotice,error.message,'error');return;}
  if(!window.confirm('Save '+ROLE_LABELS[profile.role]+' access for '+profile.name+'? '+(profile.active?'They can view their explicitly assigned tasks.':'Their staff task access will be disabled.')))return;
  staffBusy=true;staffFields.disabled=true;
  try{
    const ref=doc(db,'staffProfiles',uid),revision=existing?.revision||0;
    const next=await runTransaction(db,async tx=>{
      const snapshot=await tx.get(ref);
      if((snapshot.exists()?snapshot.data().revision:0)!==revision)throw new Error('Staff profile changed. Reload before saving.');
      const value={...profile,revision:revision+1,updatedAt:serverTimestamp()};
      tx.set(ref,value);return {...profile,revision:revision+1};
    });
    if(session!==staffSession||auth.currentUser?.uid!==admin.uid)return;
    staffProfiles.set(uid,next);staffProfileEditor(uid);renderStaffProfiles();refreshStaffAssignees();
    setNotice(staffNotice,'Staff profile saved. Firebase Authentication credentials are managed separately.','success');
  }catch(error){if(session===staffSession)setNotice(staffNotice,error.message||'Could not save staff profile.','error');}
  finally{if(session===staffSession){staffBusy=false;staffFields.disabled=false;}}
}
async function loadAssignedTasks(uid=staffEditUid){
  if(!uid||!staffProfiles.has(uid))return;
  const session=staffSession;
  staffEl('staffTaskList').textContent='Loading assigned tasks…';
  try{
    const snapshot=await getDocs(query(collection(db,'staffProfiles',uid,'tasks'),limit(100)));
    if(session!==staffSession||staffEditUid!==uid)return;
    const rows=snapshot.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>timestampMs(b.createdAt)-timestampMs(a.createdAt));
    staffEl('staffTaskList').innerHTML=rows.map(task=>'<div class="staff-task-row"><strong>'+escapeHtml(task.title)+'</strong><small>'+escapeHtml([ROLE_LABELS[task.role]||task.role,task.status,task.bookingRef,task.experienceName].filter(Boolean).join(' · '))+'</small><div>'+escapeHtml(task.instructions||'Instructions withdrawn.')+'</div><small>Staff update: '+escapeHtml(task.staffNote||'—')+'</small>'+(task.status==='Withdrawn'?'':'<button type="button" class="btn btn-outline btn-small" data-withdraw-task="'+escapeHtml(task.id)+'">Withdraw task</button>')+'</div>').join('')||'<p>No tasks assigned.</p>';
    if(rows.length===100)staffEl('staffTaskList').insertAdjacentHTML('beforeend','<p>Showing up to 100 tasks.</p>');
  }catch(error){if(session===staffSession&&staffEditUid===uid)staffEl('staffTaskList').textContent='Could not load assigned tasks. Check staff rules.';}
}
async function withdrawStaffTask(taskId){
  const uid=staffEditUid,session=staffSession;
  if(!uid||!taskId||!window.confirm('Withdraw this task and remove its shared instructions?'))return;
  try{
    const ref=doc(db,'staffProfiles',uid,'tasks',taskId);
    await updateDoc(ref,{status:'Withdrawn',instructions:'',updatedAt:serverTimestamp()});
    if(session===staffSession&&staffEditUid===uid){await loadAssignedTasks(uid);setNotice(staffNotice,'Task withdrawn. Previously viewed information cannot be retracted.','success');}
  }catch(error){if(session===staffSession)setNotice(staffNotice,error.message||'Could not withdraw task.','error');}
}
function resetStaffTaskFields(){
  staffTaskDirty=false;
  for(const id of ['staffAssignee','staffTaskTitle','staffTaskInstructions'])staffEl(id).value='';
  refreshStaffAssignees();clearNotice(staffAssignNotice);
}
async function assignStaffTask(){
  const booking=selectedBooking(),admin=auth.currentUser,session=staffSession;
  if(!booking||!admin||staffTaskBusy)return;
  const id=booking.id,uid=staffEl('staffAssignee').value,profile=staffProfiles.get(uid),category=staffEl('staffTaskCategory').value,title=staffEl('staffTaskTitle').value,instructions=staffEl('staffTaskInstructions').value;
  let expected;try{expected=taskSnapshot(booking,profile,category,title,instructions);}catch(error){setNotice(staffAssignNotice,error.message,'error');return;}
  if(!window.confirm('Assign this task to '+profile.name+'? They will see the previewed booking context and task instructions.'))return;
  staffTaskBusy=true;staffTaskFields.disabled=true;
  try{
    const ref=doc(db,'staffProfiles',uid,'tasks',crypto.randomUUID());
    await runTransaction(db,async tx=>{
      const ps=await tx.get(doc(db,'staffProfiles',uid));
      const bs=await tx.get(doc(db,'bookings',id));
      if(!ps.exists()||!bs.exists())throw new Error('Staff profile or booking no longer exists.');
      const current=taskSnapshot(bs.data(),ps.data(),category,title,instructions);
      if(JSON.stringify(current)!==JSON.stringify(expected))throw new Error('Booking or staff role changed. Reload and review the new task context.');
      tx.set(ref,{...current,createdAt:serverTimestamp(),updatedAt:serverTimestamp(),staffUpdatedAt:null});
    });
    if(session===staffSession&&selectedBookingId===id){resetStaffTaskFields();setNotice(staffAssignNotice,'Task assigned. It will appear in the staff workspace. No external message was sent.','success');}
    if(session===staffSession&&staffEditUid===uid)loadAssignedTasks(uid);
  }catch(error){if(session===staffSession&&selectedBookingId===id)setNotice(staffAssignNotice,error.message||'Could not assign staff task.','error');}
  finally{if(session===staffSession){staffTaskBusy=false;staffTaskFields.disabled=!staffReady;renderStaffTaskPreview();}}
}
function resetStaff(){
  staffSession++;staffProfiles=new Map();staffReady=false;staffBusy=false;staffTaskBusy=false;staffProfileDirty=false;staffTaskDirty=false;
  staffPanel.open=false;staffTaskPanel.open=false;staffProfileEditor();staffFields.disabled=true;staffTaskFields.disabled=true;staffEl('staffProfileList').replaceChildren();clearNotice(staffNotice);clearNotice(staffAssignNotice);
}

function resourceInput(){
  return {name:resourceEl('resourceName').value,type:resourceEl('resourceType').value,availability:resourceEl('resourceAvailability').value,area:resourceEl('resourceArea').value,phone:resourceEl('resourcePhone').value,email:resourceEl('resourceEmail').value,notes:resourceEl('resourceNotes').value};
}
function resourceEditor(id=''){
  resourceEditedId=id;resourceDirty=false;
  const entry=resourceRecords[id]||{name:'',type:'Guide / host',availability:'Available',area:'',phone:'',email:'',notes:''};
  for(const [key,field] of Object.entries({name:'resourceName',type:'resourceType',availability:'resourceAvailability',area:'resourceArea',phone:'resourcePhone',email:'resourceEmail',notes:'resourceNotes'}))resourceEl(field).value=entry[key]||'';
  resourceEl('resourceType').disabled=Boolean(id);
  resourceEl('resourceLegend').textContent=id?'Edit resource':'Add resource';
}
function resourceAssignedCount(id){
  return bookings.filter(b=>!['Cancelled','Completed'].includes(b.status)&&b.tripOperations?.status!=='Completed'&&Object.values(b.tripOperations?.resourceAssignments||{}).includes(id)).length;
}
function renderResourceList(){
  const list=resourceEl('resourceList');
  if(!resourceReady){list.textContent='Load the directory to view staff and suppliers.';return;}
  const search=resourceEl('resourceSearch').value.trim().toLowerCase(),type=resourceEl('resourceFilter').value,archived=resourceEl('resourceShowArchived').checked;
  const matches=Object.entries(resourceRecords).filter(([,r])=>(archived||r.availability!=='Archived')&&(type==='All'||r.type===type)&&[r.name,r.area,r.phone,r.email,r.type].join(' ').toLowerCase().includes(search)).sort((a,b)=>a[1].name.localeCompare(b[1].name));
  list.innerHTML=matches.map(([id,r])=>'<article class="resource-card"><strong>'+escapeHtml(r.name)+'</strong><small>'+escapeHtml(r.type+' · '+r.availability)+'</small><small>'+escapeHtml(r.area||'Area not specified')+'</small><small>'+escapeHtml([r.phone,r.email].filter(Boolean).join(' · '))+'</small><small>'+resourceAssignedCount(id)+' active assignments in loaded bookings</small><button type="button" class="btn btn-outline btn-small" data-edit-resource="'+id+'">Edit</button></article>').join('')||'<p>No matching resources. Add a guide, driver, hotel or supplier below.</p>';
}
function currentAssignments(){
  return normalizeAssignments(Object.fromEntries(Object.entries(assignmentControls).map(([role,[select]])=>[role,resourceEl(select).value])));
}
function refreshAssignmentOptions(assignments=currentAssignments()){
  if(!selectedBooking())return;
  for(const [role,[selectId]] of Object.entries(assignmentControls)){
    const select=resourceEl(selectId),current=assignments?.[role]||'';
    select.replaceChildren(new Option('Manual assignment',''));
    for(const [id,r] of Object.entries(resourceRecords).sort((a,b)=>a[1].name.localeCompare(b[1].name))){
      if(r.type!==ASSIGNMENT_TYPES[role]||(r.availability==='Archived'&&id!==current))continue;
      select.append(new Option(r.name+(r.availability==='Available'?'':' ('+r.availability+')'),id));
    }
    if(RESOURCE_ID.test(current)&&![...select.options].some(o=>o.value===current))select.append(new Option('Saved linked resource (directory unavailable or archived)',current));
    select.value=RESOURCE_ID.test(current)?current:'';
  }
  renderAssignmentHint();
}
function renderAssignmentHint(){
  const item=selectedBooking();if(!item)return;
  const assignments=currentAssignments(),plan={departure:opEl('opsDeparture').value,endDate:opEl('opsEndDate').value},notes=[];
  if(!resourceReady)notes.push('Directory not loaded; saved references are preserved and manual assignment is available.');
  if(!plan.endDate&&Object.values(assignments).some(Boolean))notes.push('No end date: overlaps are checked for departure day only.');
  for(const [role,id] of Object.entries(assignments)){
    if(!id)continue;
    const resource=resourceRecords[id];
    if(resource&&resource.availability!=='Available')notes.push(resource.name+' is marked '+resource.availability+'.');
    if(resourceReady&&!resource)notes.push('A saved '+role+' resource could not be found.');
    const matches=overlappingAssignments(bookings,item.id,plan,role,id);
    if(matches.length)notes.push((resource?.name||role)+' overlaps '+matches.map(m=>m.reference+' ('+m.departure+' to '+m.endDate+')').join(', ')+'.');
  }
  notes.push('Advisory only: guide/driver overlap checks use '+bookings.length+' loaded bookings; hotel capacity and outside assignments are not checked.');
  resourceEl('resourceAssignmentHint').textContent=notes.join(' ');
}
async function loadResources(force=false){
  if(resourceBusy||(!force&&resourceReady))return;
  if(force&&resourceDirty&&!window.confirm('Discard unsaved resource edits and reload?'))return;
  const uid=auth.currentUser?.uid,session=resourceSession;if(!uid)return;
  resourceBusy=true;resourceFields.disabled=true;resourceEl('resourceReload').disabled=true;clearNotice(resourceNotice);
  try{
    const snapshot=await getDoc(resourceRef);
    if(auth.currentUser?.uid!==uid||resourceSession!==session)return;
    const data=snapshot.exists()?snapshot.data():null;
    const records=data?parseDirectory(data.payload):Object.create(null);
    if(data&&(!Number.isInteger(data.revision)||data.revision<1))throw new Error('Directory revision is invalid.');
    resourceRecords=records;resourceRevision=data?.revision||0;resourceReady=true;
    resourceEditor(resourceRecords[resourceEditedId]?resourceEditedId:'');
    renderResourceList();refreshAssignmentOptions();
    setNotice(resourceNotice,Object.keys(records).length+' staff and supplier records loaded.','success');
  }catch(error){
    if(auth.currentUser?.uid!==uid||resourceSession!==session)return;
    setNotice(resourceNotice,error.code==='permission-denied'?'Directory access denied. Publish the private resources Firestore rule before using it.':error.message||'Could not load directory.','error');
    refreshAssignmentOptions();
  }finally{
    if(resourceSession===session){resourceBusy=false;resourceFields.disabled=!resourceReady;resourceEl('resourceReload').disabled=false;}
  }
}
async function saveResource(){
  const uid=auth.currentUser?.uid,session=resourceSession;
  if(!uid||!resourceReady||resourceBusy)return;
  const id=resourceEditedId||crypto.randomUUID().replaceAll('-',''),revision=resourceRevision;
  let value;try{value=normalizeResource(resourceInput());setResource(resourceRecords,id,value);}catch(error){setNotice(resourceNotice,error.message,'error');return;}
  resourceBusy=true;resourceFields.disabled=true;resourceEl('resourceReload').disabled=true;
  try{
    const result=await runTransaction(db,async tx=>{
      const snap=await tx.get(resourceRef);
      const data=snap.exists()?snap.data():null;
      if((data?.revision||0)!==revision)throw new Error('Another session changed the directory. Reload before saving.');
      const next=setResource(data?parseDirectory(data.payload):Object.create(null),id,value);
      tx.set(resourceRef,{revision:revision+1,payload:next.payload,updatedAt:serverTimestamp()});
      return next.records;
    });
    if(auth.currentUser?.uid!==uid||resourceSession!==session)return;
    resourceRecords=result;resourceRevision=revision+1;resourceEditor(id);renderResourceList();refreshAssignmentOptions();
    setNotice(resourceNotice,'Resource saved privately. No staff account was created.','success');
  }catch(error){if(resourceSession===session)setNotice(resourceNotice,error.message||'Could not save resource.','error');}
  finally{if(resourceSession===session){resourceBusy=false;resourceFields.disabled=false;resourceEl('resourceReload').disabled=false;}}
}
function resetResources(){
  resourceSession++;resourceRecords=Object.create(null);resourceRevision=0;resourceReady=false;resourceDirty=false;resourceBusy=false;
  resourcePanel.open=false;resourceEditor();resourceFields.disabled=true;resourceEl('resourceReload').disabled=false;resourceEl('resourceList').replaceChildren();clearNotice(resourceNotice);
}

function readOperationsFields(){
  return {resourceAssignments:currentAssignments(),status:opEl('opsStatus').value,departure:opEl('opsDeparture').value,endDate:opEl('opsEndDate').value,
    guide:opEl('opsGuide').value,driver:opEl('opsDriver').value,hotel:opEl('opsHotel').value,notes:opEl('opsNotes').value,
    checks:[...opEl('opsChecklist').querySelectorAll('input:checked')].map(input=>input.value),
    expenses:[...opsList.children].map(row=>Object.fromEntries([...row.querySelectorAll('[data-expense]')].map(field=>[field.dataset.expense,field.value])))};
}
function renderOperationsCosts(item=selectedBooking()){
  if(!item)return;
  const container=opEl('opsCostSummary');
  try{
    const plan=normalizePlan(readOperationsFields()),summary=costSummary(item,plan);
    const lines=Object.entries(summary.totals).map(([currency,t])=>'<div><strong>'+escapeHtml(currency)+'</strong> · Planned '+escapeHtml(formatMinor(t.planned,currency))+' ('+t.plannedCount+'/'+t.count+' entered) · Actual '+escapeHtml(formatMinor(t.actual,currency))+' ('+t.actualCount+'/'+t.count+' entered)</div>');
    if(summary.plannedMargin!==null)lines.push('<div><strong>Estimated margin on planned costs:</strong> '+escapeHtml(formatMinor(summary.plannedMargin,summary.currency))+'</div>');
    if(summary.actualMargin!==null)lines.push('<div><strong>Quote less recorded actual costs:</strong> '+escapeHtml(formatMinor(summary.actualMargin,summary.currency))+'</div>');
    container.innerHTML=lines.join('')||'<p>No supplier costs entered.</p>';
  }catch{container.textContent='Complete valid expense details to calculate totals.';}
}
function markOperationsDirty(){
  if(!selectedBooking()||opsBusy)return;
  opsDirty=true;
  opEl('operationsSummaryLabel').textContent='Unsaved changes';
  renderOperationsCosts();
  renderAssignmentHint();
}
function loadOperationsFields(item){
  const plan=getPlan(item);
  opsRevision=Number.isInteger(plan.revision)?plan.revision:0;
  opsDirty=false;
  opsFields.disabled=opsBusy;
  for(const [key,id] of Object.entries({status:'opsStatus',departure:'opsDeparture',endDate:'opsEndDate',guide:'opsGuide',driver:'opsDriver',hotel:'opsHotel',notes:'opsNotes'}))opEl(id).value=plan[key]||'';
  refreshAssignmentOptions(normalizeAssignments(plan.resourceAssignments));
  opEl('opsTravellers').textContent=String(item.travellers||'—');
  opEl('opsChecklist').replaceChildren();
  for(const [key,label] of CHECKLIST){
    const wrap=document.createElement('label'),input=document.createElement('input');
    input.type='checkbox';input.value=key;input.checked=plan.checks?.includes(key)||false;
    wrap.append(input,document.createTextNode(label));opEl('opsChecklist').append(wrap);
  }
  opsList.replaceChildren();
  for(const expense of (Array.isArray(plan.expenses)?plan.expenses:[]))addExpenseRow(expense,false);
  opEl('operationsSummaryLabel').textContent=plan.status+' · '+(plan.checks?.length||0)+'/'+CHECKLIST.length+' checks';
  renderOperationsCosts(item);
}
async function saveOperations(){
  const item=selectedBooking(),user=auth.currentUser;
  if(!item||!user||opsBusy)return;
  let data;
  try{data=normalizePlan(readOperationsFields());}catch(error){setNotice(opsNotice,error.message,'error');return;}
  const id=item.id,revision=opsRevision;
  opsBusy=true;opsFields.disabled=true;clearNotice(opsNotice);
  try{
    const ref=doc(db,'bookings',id);
    const saved=await runTransaction(db,async tx=>{
      const snapshot=await tx.get(ref);
      if(!snapshot.exists())throw new Error('Booking no longer exists.');
      const live=snapshot.data(),current=getPlan(live);
      if(current.revision!==revision)throw new Error('Another session changed this plan. Reload the saved plan before editing again.');
      const next={...data,revision:revision+1,updatedAt:new Date().toISOString(),updatedBy:user.email||user.uid};
      tx.update(ref,{tripOperations:next,updatedAt:serverTimestamp()});
      return next;
    });
    const target=bookings.find(b=>b.id===id);
    if(target){target.tripOperations=saved;renderBookings();}
    if(selectedBookingId===id && auth.currentUser?.uid===user.uid){
      loadOperationsFields(target||{...item,tripOperations:saved});
      renderPortalPreview(target||{...item,tripOperations:saved});
      setNotice(opsNotice,'Trip operations saved. Nothing was sent to the customer.','success');
    }
  }catch(error){if(selectedBookingId===id)setNotice(opsNotice,error.message||'Could not save the trip plan.','error');}
  finally{opsBusy=false;opsFields.disabled=false;}
}
async function reloadOperations(){
  const item=selectedBooking(),user=auth.currentUser;
  if(!item||!user||opsBusy)return;
  if(opsDirty&&!window.confirm('Discard unsaved trip plan changes and reload?'))return;
  opsBusy=true;opsFields.disabled=true;
  try{
    const snapshot=await getDoc(doc(db,'bookings',item.id));
    if(!snapshot.exists())throw new Error('Booking no longer exists.');
    if(selectedBookingId!==item.id||auth.currentUser?.uid!==user.uid)return;
    const latest={id:item.id,...snapshot.data()};
    const target=bookings.find(b=>b.id===item.id);
    if(target)target.tripOperations=latest.tripOperations;
    loadOperationsFields(target||latest);renderBookings();renderPortalPreview(target||latest);
    setNotice(opsNotice,'Saved plan reloaded.','success');
  }catch(error){if(selectedBookingId===item.id)setNotice(opsNotice,error.message||'Could not reload the plan.','error');}
  finally{opsBusy=false;opsFields.disabled=false;}
}

function resetPaymentFields() {
  document.getElementById('paymentKind').value = 'receipt';
  paymentAmount.value = '';
  const now = new Date();
  document.getElementById('paymentDate').value = new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  document.getElementById('paymentMethod').value = 'Bank transfer';
  document.getElementById('paymentReference').value = '';
  clearNotice(paymentNotice);
}

function renderPayments(item) {
  const s=paymentSummary(item);
  const values=[['Recorded status',s.status],['Trip total',formatMinor(s.total,s.currency)],['Requested deposit',formatMinor(s.deposit,s.currency)],['Net received',formatMinor(s.net,s.currency)],['Outstanding',formatMinor(s.balance,s.currency)]];
  if(s.credit) values.push(['Overpayment',formatMinor(s.credit,s.currency)]);
  document.getElementById('paymentSummary').innerHTML=values.map(([label,value])=>'<div><span>'+escapeHtml(label)+'</span><strong>'+escapeHtml(value)+'</strong></div>').join('');
  document.getElementById('paymentHistory').innerHTML=s.entries.length ? [...s.entries].reverse().map(e=>'<div class="payment-entry"><strong>'+escapeHtml((e.kind==='refund'?'Refund: ':'Received: ')+formatMinor(e.amountMinor,s.currency))+'</strong><small>'+escapeHtml(e.date+' · '+e.method+' · '+e.reference)+'</small><small>'+escapeHtml('Recorded by '+(e.recordedBy||'Admin')+' · '+formatDate(e.recordedAt))+'</small></div>').join('') : '<p>No verified receipts or refunds have been recorded for this booking.</p>';
  document.getElementById('paymentCurrency').textContent='('+s.currency+')';
  paymentAmount.step=s.currency==='JPY'?'1':'0.01';
  paymentFields.disabled=paymentBusy||!s.total||s.status==='Review ledger';
  document.getElementById('paymentHelp').textContent=s.entries.length?'Ledger entries are permanent. Record an actual refund separately; the quote total and currency are locked once a payment is recorded.':'Save the quoted total first. Existing booking statuses are not proof of payment.';
}

async function recordPayment() {
  const item=selectedBooking();
  if(!item||paymentBusy)return;
  const id=item.id,s=paymentSummary(item),user=auth.currentUser;
  if(!user)return;
  const entry={id:crypto.randomUUID(),kind:document.getElementById('paymentKind').value,amountMinor:minor(paymentAmount.value,s.currency),currency:s.currency,date:document.getElementById('paymentDate').value,method:document.getElementById('paymentMethod').value,reference:document.getElementById('paymentReference').value.trim(),recordedAt:new Date().toISOString(),recordedBy:user.email||user.uid};
  try {appendPayment(item,entry);} catch(error){setNotice(paymentNotice,error.message,'error');return;}
  paymentBusy=true; paymentFields.disabled=true; clearNotice(paymentNotice);
  try {
    const ref=doc(db,'bookings',id);
    const ledger=await runTransaction(db,async tx=>{
      const snapshot=await tx.get(ref);
      if(!snapshot.exists())throw new Error('Booking no longer exists.');
      const live=snapshot.data(), current=paymentSummary(live);
      if(current.total!==s.total||current.currency!==s.currency)throw new Error('Quote changed. Refresh and review the current total first.');
      const result=appendPayment(live,entry);
      tx.update(ref,{paymentLedger:result,updatedAt:serverTimestamp()});
      return result;
    });
    const target=bookings.find(b=>b.id===id);
    if(target){target.paymentLedger=ledger;renderBookings();if(selectedBookingId===id)renderPortalPreview(target);}
    if(selectedBookingId===id && auth.currentUser?.uid===user.uid){resetPaymentFields();setNotice(paymentNotice,'Transaction recorded. No money was transferred.','success');}
  } catch(error) {
    if(selectedBookingId===id) setNotice(paymentNotice,error.message||'Could not record the transaction. Refresh before retrying.','error');
  } finally {
    paymentBusy=false;
    if(selectedBooking())renderPayments(selectedBooking());
  }
}

async function saveBookingOperations() {
  if (!selectedBookingId) return;
  const item = bookings.find(booking => booking.id === selectedBookingId);
  if (!item) return;
  const id=selectedBookingId;
  const button = document.getElementById('saveOpsBtn');
  button.disabled = true;
  clearNotice(detailNotice);

  const amountText = quotedAmount.value.trim();
  const amount = amountText === '' ? null : Number(amountText);
  if (amount !== null && (!Number.isFinite(amount) || amount < 0)) {
    setNotice(detailNotice, 'Enter a valid quoted amount.', 'error');
    button.disabled = false;
    return;
  }

  try {
    const currency=quotedCurrency.value, notes=internalNotes.value.trim().slice(0,5000);
    const ref=doc(db,'bookings',id);
    const ledger=await runTransaction(db,async tx=>{
      const snapshot=await tx.get(ref);
      if(!snapshot.exists())throw new Error('Booking no longer exists.');
      const live=snapshot.data();
      if(live.paymentLedger && (minor(amount,currency)!==live.paymentLedger.totalMinor||currency!==live.paymentLedger.currency))throw new Error('The total and currency cannot change after payments have been recorded.');
      tx.update(ref,{quotedAmount:amount,quotedCurrency:currency,internalNotes:notes,updatedAt:serverTimestamp()});
      return live.paymentLedger || null;
    });
    item.quotedAmount = amount;
    item.quotedCurrency = currency;
    item.internalNotes = notes;
    if(ledger)item.paymentLedger=ledger;
    renderBookings();
    if(selectedBookingId!==id)return;
    renderPayments(item);
    renderOperationsCosts(item);
    renderPortalPreview(item);
    regenerateCustomerMessage();
    setNotice(detailNotice, 'Quote and internal notes saved.', 'success');
  } catch (error) {
    console.error(error);
    if(selectedBookingId===id)setNotice(detailNotice, error.message || 'Could not save booking operations data.', 'error');
  } finally {
    button.disabled = false;
  }
}

async function copyFollowupMessage() {
  const message = customerMessage.value.trim();
  if (!message) return;
  try {
    await copyText(message);
    setNotice(detailNotice, 'Customer message copied.', 'success');
  } catch (error) {
    console.error(error);
    setNotice(detailNotice, 'Could not copy the message.', 'error');
  }
}

function openFollowupWhatsApp() {
  const item = selectedBooking();
  const message = customerMessage.value.trim();
  if (!item?.phone || !message) return;
  window.open(bookingWhatsApp(item, message), '_blank', 'noopener,noreferrer');
}

function openFollowupEmail() {
  const item = selectedBooking();
  const message = customerMessage.value.trim();
  if (!item?.email || !message) return;
  const subject = `Rigan booking ${item.bookingRef || ''} — ${item.experienceName || 'Nepal trip'}`;
  window.location.href = `mailto:${encodeURIComponent(item.email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
}

function csvCell(value) {
  let text = String(value ?? '').replaceAll('"', '""');
  if (/^[\s\uFEFF]*[=+\-@]|^[\t\r\n]/.test(text)) text = `'${text}`;
  return `"${text}"`;
}

function exportCsv() {
  const filtered = currentFilteredBookings();
  if (!filtered.length) {
    setNotice(dashboardNotice, 'There are no bookings in the current filter to export.', 'info');
    return;
  }
  const headers = [
    'Booking Ref','Enquiry source','Status','Traveller','Nationality','Phone','Email','Experience','Travel Date','Travellers','Trip Type','Preferred Contact','Quoted Amount','Currency','Payment Record Status','Net Received','Outstanding','Overpayment','Ledger Currency','Operations Status','Departure','End Date','Guide / Host','Driver / Transport','Accommodation','Checklist Completed','Supplier Costs by Currency','Planned Margin','Quote Less Actual Costs','Margin Currency','Special Requests','Internal Notes','Created'
  ];
  const lines = [headers.map(csvCell).join(',')];
  filtered.forEach(item => {
    const p=paymentSummary(item),o=getPlan(item),cost=costSummary(item,o);
    lines.push([
      item.bookingRef,leadSource(item),item.status,item.fullName,item.nationality,item.phone,item.email,item.experienceName,item.travelDate,item.travellers,item.tripType,item.preferredContact,item.quotedAmount ?? '',item.quotedCurrency || '',p.status,p.entries.length?p.net/100:'',p.entries.length&&p.balance!==null?p.balance/100:'',p.entries.length?p.credit/100:'',p.entries.length?p.currency:'',o.status,item.tripOperations?.departure||'',o.endDate,o.guide,o.driver,o.hotel,(o.checks?.length||0)+'/'+CHECKLIST.length,costExport(item),cost.plannedMargin===null?'':cost.plannedMargin/100,cost.actualMargin===null?'':cost.actualMargin/100,(cost.plannedMargin!==null||cost.actualMargin!==null)?cost.currency:'',item.specialRequests || '',item.internalNotes || '',formatDate(item.createdAt)
    ].map(csvCell).join(','));
  });
  const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `rigan-bookings-${new Date().toISOString().slice(0,10)}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

async function loadBookings(append = false) {
  if (isLoadingBookings || leadBusy) return;
  isLoadingBookings = true;
  const requestUid=auth.currentUser?.uid;
  const previousCursor=lastBookingDoc,previousHasMore=hasMoreBookings;

  const buttonText = loadMoreBtn.textContent;
  if (append) {
    loadMoreBtn.disabled = true;
    loadMoreBtn.textContent = 'Loading…';
    setNotice(dashboardNotice, 'Loading older bookings…');
  } else {
    setNotice(dashboardNotice, 'Loading bookings…');
    lastBookingDoc = null;
    hasMoreBookings = false;
  }

  try {
    const constraints = [
      orderBy('createdAt', 'desc'),
      limit(PAGE_SIZE)
    ];

    if (append && lastBookingDoc) {
      constraints.splice(1, 0, startAfter(lastBookingDoc));
    }

    const snapshot = await getDocs(query(collection(db, 'bookings'), ...constraints));
    if(!requestUid||auth.currentUser?.uid!==requestUid)return;
    const page = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));

    if (append) {
      const existingIds = new Set(bookings.map(item => item.id));
      bookings = bookings.concat(page.filter(item => !existingIds.has(item.id)));
    } else {
      bookings = page;
    }

    lastBookingDoc = snapshot.docs.length
      ? snapshot.docs[snapshot.docs.length - 1]
      : lastBookingDoc;
    hasMoreBookings = snapshot.docs.length === PAGE_SIZE;
    analyticsReady=true;
    analyticsLoadedAt=new Date().toLocaleString();

    renderStats();
    renderBookings();

    if (selectedBookingId) {
      const refreshedSelected = selectedBooking();
      if (refreshedSelected) {
        detailStatus.value = refreshedSelected.status || 'New';
        nextActionHint.textContent = nextActionFor(refreshedSelected);
        renderStatusHistory(refreshedSelected);
        renderPayments(refreshedSelected);
        if(!crmDirty&&!crmBusy)loadCrmFields(refreshedSelected);
        if(!opsDirty&&!opsBusy)loadOperationsFields(refreshedSelected);
        else renderOperationsCosts(refreshedSelected);
        if(!portalDirty&&!portalBusy)loadPortalFields(refreshedSelected);else renderPortalPreview(refreshedSelected);
        customerMessage.value = buildCustomerFollowup(refreshedSelected);
      }
    }

    clearNotice(dashboardNotice);
  } catch (error) {
    if(auth.currentUser?.uid!==requestUid)return;
    lastBookingDoc=previousCursor;
    hasMoreBookings=previousHasMore;
    console.error(error);
    setNotice(
      dashboardNotice,
      append
        ? 'Could not load older bookings. Please try again.'
        : 'Could not load bookings. Confirm this user has an admins/{UID} document and that the Firestore rules are published.',
      'error'
    );
  } finally {
    isLoadingBookings = false;
    loadMoreBtn.disabled = false;
    loadMoreBtn.textContent = buttonText;
    renderAnalytics();
  }
}

loginForm.addEventListener('submit', async event => {
  event.preventDefault();
  clearNotice(loginNotice);
  try {
    await signInWithEmailAndPassword(
      auth,
      document.getElementById('adminLoginEmail').value.trim(),
      document.getElementById('adminLoginPassword').value
    );
  } catch (error) {
    console.error(error);
    setNotice(loginNotice, 'Sign-in failed. Check the email/password and make sure Email/Password authentication is enabled in Firebase.', 'error');
  }
});

leadForm.addEventListener('submit',saveLead);
leadEl('leadReset').addEventListener('click',resetLeadForm);
leadEl('leadEdit').addEventListener('click',editManualLead);
leadFilter.addEventListener('change',renderBookings);
crmFilter.addEventListener('change',renderBookings);
crmFieldIds.forEach(id=>crmEl(id).addEventListener('input',()=>{crmDirty=true;}));
crmEl('crmSave').addEventListener('click',saveCrmFollowup);
logoutBtn.addEventListener('click', () => signOut(auth));
document.getElementById('refreshBtn').addEventListener('click', () => loadBookings(false));
loadMoreBtn.addEventListener('click', () => loadBookings(true));
document.getElementById('exportBtn').addEventListener('click', exportCsv);
closeDetailBtn.addEventListener('click', closeBookingDetails);
document.getElementById('saveOpsBtn').addEventListener('click', saveBookingOperations);
regenerateMessageBtn.addEventListener('click', regenerateCustomerMessage);
copyCustomerMessage.addEventListener('click', copyFollowupMessage);
openWhatsAppDraft.addEventListener('click', openFollowupWhatsApp);
openEmailDraft.addEventListener('click', openFollowupEmail);
detailModal.addEventListener('click', event => {
  if (event.target === detailModal) closeBookingDetails();
});
document.addEventListener('keydown', event => {
  if (detailModal.hidden) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    closeBookingDetails();
    return;
  }
  keepFocusInsideDetailModal(event);
});
staffPanel.addEventListener('toggle',()=>{if(staffPanel.open)loadStaff();});
staffTaskPanel.addEventListener('toggle',()=>{if(staffTaskPanel.open&&selectedBooking())loadStaff();});
staffEl('staffReload').addEventListener('click',()=>loadStaff(true));
staffEl('staffSave').addEventListener('click',saveStaffProfile);
staffEl('staffNew').addEventListener('click',()=>{if(!staffProfileDirty||window.confirm('Discard unsaved staff profile edits?'))staffProfileEditor();});
staffFields.addEventListener('input',()=>{staffProfileDirty=true;});
staffFields.addEventListener('change',()=>{staffProfileDirty=true;});
staffEl('staffProfileList').addEventListener('click',e=>{const b=e.target.closest('[data-staff-edit]');if(b&&!staffBusy&&(!staffProfileDirty||window.confirm('Discard unsaved staff profile edits?')))staffProfileEditor(b.dataset.staffEdit);});
staffEl('staffTaskReload').addEventListener('click',()=>loadAssignedTasks());
staffEl('staffTaskList').addEventListener('click',e=>{const b=e.target.closest('[data-withdraw-task]');if(b)withdrawStaffTask(b.dataset.withdrawTask);});
staffEl('staffAssignee').addEventListener('change',()=>{staffTaskDirty=true;refreshStaffCategories();});
staffTaskFields.addEventListener('input',()=>{staffTaskDirty=true;renderStaffTaskPreview();});
staffTaskFields.addEventListener('change',()=>{staffTaskDirty=true;renderStaffTaskPreview();});
staffEl('staffAssign').addEventListener('click',assignStaffTask);
resourcePanel.addEventListener('toggle',()=>{if(resourcePanel.open)loadResources();});
opsPanel.addEventListener('toggle',()=>{if(opsPanel.open&&selectedBooking())loadResources();});
resourceEl('resourceReload').addEventListener('click',()=>loadResources(true));
resourceEl('resourceSave').addEventListener('click',saveResource);
resourceEl('resourceNew').addEventListener('click',()=>{if(!resourceDirty||window.confirm('Discard unsaved resource changes?'))resourceEditor();});
resourceFields.addEventListener('input',()=>{resourceDirty=true;});
resourceFields.addEventListener('change',()=>{resourceDirty=true;});
resourceEl('resourceSearch').addEventListener('input',renderResourceList);
resourceEl('resourceFilter').addEventListener('change',renderResourceList);
resourceEl('resourceShowArchived').addEventListener('change',renderResourceList);
resourceEl('resourceList').addEventListener('click',event=>{const button=event.target.closest('[data-edit-resource]');if(button&&!resourceBusy&&(!resourceDirty||window.confirm('Discard unsaved resource changes?'))){resourceEditor(button.dataset.editResource);resourceEl('resourceName').focus();}});
for(const [role,[selectId,nameId]] of Object.entries(assignmentControls)){
  const select=resourceEl(selectId),name=resourceEl(nameId);
  select.addEventListener('change',()=>{
    const entry=resourceRecords[select.value];if(entry){name.value=entry.name;}
    markOperationsDirty();
  });
  name.addEventListener('input',()=>{const entry=resourceRecords[select.value];if(select.value&&(!entry||name.value!==entry.name))select.value='';markOperationsDirty();});
}
portalInstructions.addEventListener('input',()=>{portalDirty=true;renderPortalPreview();});
portalExpiry.addEventListener('change',()=>{portalDirty=true;});
document.getElementById('portalPublish').addEventListener('click',publishPortal);
document.getElementById('portalRevoke').addEventListener('click',revokePortal);
document.getElementById('portalCopy').addEventListener('click',copyPortal);
document.getElementById('portalOpen').addEventListener('click',()=>{const link=portalLink(portalCurrentToken(selectedBooking()),location.origin);if(link)window.open(link,'_blank','noopener,noreferrer');});
analyticsPanel.addEventListener('toggle',renderAnalytics);
analyticsFrom.addEventListener('change',renderAnalytics);
analyticsTo.addEventListener('change',renderAnalytics);
document.getElementById('analyticsReset').addEventListener('click',()=>{analyticsFrom.value='';analyticsTo.value='';renderAnalytics();});
analyticsLoadHistory.addEventListener('click',loadAnalyticsHistory);
analyticsExport.addEventListener('click',exportAnalytics);
searchInput.addEventListener('input', renderBookings);
statusFilter.addEventListener('change', renderBookings);
paymentFilter.addEventListener('change',renderBookings);
opsFilter.addEventListener('change',renderBookings);
opsFields.addEventListener('input',markOperationsDirty);
opsFields.addEventListener('change',markOperationsDirty);
opEl('opsAddExpense').addEventListener('click',()=>addExpenseRow());
opsList.addEventListener('click',event=>{const button=event.target.closest('[data-remove-expense]');if(button){button.closest('.ops-expense-row').remove();markOperationsDirty();}});
opEl('opsSave').addEventListener('click',saveOperations);
opEl('opsReload').addEventListener('click',reloadOperations);
document.getElementById('recordPayment').addEventListener('click',recordPayment);
statFilters.forEach(button => {
  button.addEventListener('click', () => {
    statusFilter.value = button.dataset.status || 'All';
    renderBookings();
  });
});
saveStatusBtn.addEventListener('click', async () => {
  if (!selectedBookingId) return;
  await updateBookingStatus(selectedBookingId, detailStatus.value, saveStatusBtn);
});
document.getElementById('clearFilters').addEventListener('click', () => {
  resetBookingFilters();
  renderBookings();
});

onAuthStateChanged(auth, async user => {
  if (!user) {
    loginView.style.display = '';
    dashboardView.classList.remove('show');
    logoutBtn.hidden = true;
    adminEmail.textContent = '';
    bookings = [];
    pipelineEl.replaceChildren();
    rowsEl.replaceChildren();
    resetBookingFilters();
    renderPipelineAttention();
    renderStats();
    crmFilter.value='All';
    leadFilter.value='All';resetLeadForm();leadPanel.open=false;renderLeadSourceSummary();
    renderCrmSummary();
    resetAnalytics();
    resetResources();
    resetStaff();
    closeBookingDetails();
    return;
  }

  adminEmail.textContent = user.email || user.uid;
  logoutBtn.hidden = false;

  try {
    const adminDoc = await getDoc(doc(db, 'admins', user.uid));
    const adminData = adminDoc.exists() ? adminDoc.data() : null;
    if (!adminData || adminData.role !== 'admin' || adminData.active !== true) {
      loginView.style.display = '';
      dashboardView.classList.remove('show');
      bookings=[];
      pipelineEl.replaceChildren();
      rowsEl.replaceChildren();
      renderPipelineAttention();
      setNotice(loginNotice, `Signed in, but this account does not have active admin access. Confirm admins/${user.uid} has role = admin and active = true.`, 'error');
      return;
    }

    loginView.style.display = 'none';
    dashboardView.classList.add('show');
    clearNotice(loginNotice);
    await loadBookings(false);
  } catch (error) {
    console.error(error);
    loginView.style.display = '';
    dashboardView.classList.remove('show');
    setNotice(loginNotice, `Unable to verify admin access. User UID: ${user.uid}`, 'error');
  }
});


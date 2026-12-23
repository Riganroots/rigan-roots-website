const METHODS = ['WhatsApp', 'Email', 'Phone', 'In person', 'Other'];
export function nepalToday(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Kathmandu',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
  const part = type => parts.find(p => p.type === type).value;
  return [part('year'),part('month'),part('day')].join('-');
}
export function validDate(value) {
  if(typeof value !== 'string' || !/^20\d{2}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value+'T00:00:00Z');
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0,10) === value;
}
export function normalizeFollowup(raw) {
  const f = raw && typeof raw === 'object' ? raw : {};
  return {
    revision: Number.isSafeInteger(f.revision) && f.revision >= 0 ? f.revision : 0,
    nextDate: validDate(f.nextDate) ? f.nextDate : '',
    priority: f.priority === 'High' ? 'High' : 'Normal',
    lastContactDate: validDate(f.lastContactDate) ? f.lastContactDate : '',
    lastContactMethod: METHODS.includes(f.lastContactMethod) ? f.lastContactMethod : '',
    note: typeof f.note === 'string' ? f.note.slice(0,500) : ''
  };
}
export function validateFollowup(input, today = nepalToday()) {
  if(input.nextDate && !validDate(input.nextDate)) return 'Choose a valid follow-up date.';
  if(!['Normal','High'].includes(input.priority)) return 'Choose a valid priority.';
  if(input.lastContactDate && (!validDate(input.lastContactDate) || input.lastContactDate > today)) return 'Last contact must be a valid date on or before today.';
  if(input.lastContactMethod && !METHODS.includes(input.lastContactMethod)) return 'Choose a valid contact method.';
  if(Boolean(input.lastContactDate) !== Boolean(input.lastContactMethod)) return 'Enter both the last contact date and contact method, or leave both blank.';
  if(typeof input.note !== 'string' || input.note.length > 500) return 'Keep the private note within 500 characters.';
  return '';
}
export function followupState(item, today = nepalToday()) {
  if(['Completed','Cancelled'].includes(item.status)) return 'Closed';
  const {nextDate} = normalizeFollowup(item.crmFollowup);
  if(!nextDate) return 'Unscheduled';
  return nextDate < today ? 'Overdue' : nextDate === today ? 'Due today' : 'Upcoming';
}
export function followupMatches(item, filter, today = nepalToday()) {
  if(filter === 'All') return true;
  const state = followupState(item,today);
  return filter === 'Due' ? ['Overdue','Due today'].includes(state) : state === filter;
}

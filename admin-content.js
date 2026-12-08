import { auth, db } from './firebase-config.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { doc, getDoc, runTransaction, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

const editor = document.querySelector('#contentEditor');
const payments = document.querySelector('#paymentEditor');
const experience = document.querySelector('#contentExperience');
const preview = document.querySelector('#contentPhotoPreview');
const field = name => editor.elements.namedItem(name);
const paymentField = name => payments.elements.namedItem(name);
const draftRef = doc(db, 'siteContent', 'draft');
const publicRef = doc(db, 'siteContent', 'published');
const paymentRef = doc(db, 'adminSettings', 'payment');
const catalog = new Map();

let content;
let revision = 0;
let activeExperience;
let session = 0;
let paymentRevision = 0;

function notice(form, message, type = 'info') {
  const status = form.querySelector('[role="status"]');
  status.textContent = message;
  status.className = `notice show ${type}`;
}

function busy(form, value) {
  form.querySelector('fieldset').disabled = value;
}

function setupCatalog() {
  for (const group of Object.values(window.experienceDataV2 || {})) {
    const options = document.createElement('optgroup');
    options.label = group.title || group.name || 'Experiences';
    for (const item of group.items || []) {
      catalog.set(item.id, item);
      options.append(new Option(item.name, item.id));
    }
    experience.append(options);
  }
}

function updatePreview() {
  const typed = field('photo').value.trim();
  const url = window.riganContent.imageUrl(typed || catalog.get(activeExperience)?.image);
  preview.hidden = !url;
  preview.removeAttribute('src');
  preview.alt = field('alt').value.trim() || catalog.get(activeExperience)?.name || '';
  if (url) preview.src = url;
  return Boolean(url);
}

function selectExperience(id) {
  activeExperience = id;
  const entry = content.experiences[id];
  const original = catalog.get(id);
  field('photo').value = entry?.photo || '';
  field('photo').placeholder = original?.image || 'https://…';
  field('alt').value = entry?.alt || '';
  field('alt').placeholder = original?.imageAlt || original?.name || '';
  field('itinerary').value = (entry?.itinerary.length ? entry.itinerary : []).map(
    step => [step.day, step.text].filter(Boolean).join('\n')
  ).join('\n\n');
  updatePreview();
}

function photoInput(name) {
  const input = field(name);
  const value = input.value.trim();
  const url = window.riganContent.imageUrl(value);
  if (value && !url) throw new Error('Use an HTTPS photo URL or a path under /assets/images/ or /photos/.');
  return url;
}

function saveExperienceFields() {
  const block = field('itinerary').value.trim();
  const itinerary = block ? block.split(/\r?\n\s*\r?\n/).map(step => {
    const [day, ...description] = step.trim().split(/\r?\n/);
    const text = description.join('\n').trim();
    if (day.length > 120 || text.length > 2000) {
      throw new Error('Keep each itinerary heading within 120 characters and each description within 2,000.');
    }
    return { day: day.trim(), text };
  }) : [];
  if (itinerary.length > 60) throw new Error('Use up to 60 itinerary stages.');
  const photo = photoInput('photo');
  const alt = field('alt').value.trim();
  if (photo || alt || itinerary.length) content.experiences[activeExperience] = { photo, alt, itinerary };
  else delete content.experiences[activeExperience];
}

async function loadEditor(version) {
  try {
    const [draft, published] = await Promise.all([getDoc(draftRef), getDoc(publicRef)]);
    if (version !== session) return;
    const source = draft.data() || published.data();
    revision = draft.data()?.revision || 0;
    content = window.riganContent.readPayload(source?.payload || '{}');
    field('heading').value = content.design.heading;
    field('subtitle').value = content.design.subtitle;
    field('homePhoto').value = content.design.photo;
    field('theme').value = content.design.theme;
    selectExperience(experience.value);
    const pending = Boolean(draft.exists() && draft.data().revision !== published.data()?.revision);
    notice(editor, pending ? 'An unpublished draft is available.' : 'Ready to edit. The live site uses the last published version.');
    busy(editor, false);
  } catch (error) {
    if (version === session) notice(editor, 'Website editor unavailable. Check the Firebase access rules and reload.', 'error');
  }
}

async function loadPayments(version) {
  try {
    const settings = (await getDoc(paymentRef)).data();
    if (version !== session) return;
    paymentRevision = settings?.revision || 0;
    paymentField('depositPercent').value = settings?.depositPercent ?? '';
    paymentField('paymentTerms').value = settings?.paymentTerms || '';
    notice(payments, 'Defaults apply when staff use them on a quote.');
    busy(payments, false);
  } catch (error) {
    if (version === session) notice(payments, 'Payment settings unavailable. Check the Firebase access rules and reload.', 'error');
  }
}

async function saveEditor(event) {
  event.preventDefault();
  const publish = event.submitter?.value === 'publish';
  const version = session;
  try {
    saveExperienceFields();
    content.design = {
      heading: field('heading').value.trim(),
      subtitle: field('subtitle').value.trim(),
      photo: photoInput('homePhoto'),
      theme: field('theme').value
    };
    const payload = JSON.stringify(content);
    if (new TextEncoder().encode(payload).length > 200000) {
      throw new Error('Website edits exceed the storage limit. Shorten or remove some itinerary overrides.');
    }
    busy(editor, true);
    const expected = revision;
    await runTransaction(db, async transaction => {
      const current = await transaction.get(draftRef);
      if ((current.data()?.revision || 0) !== expected) {
        throw new Error('Another session saved changes. Reload to review them before editing again.');
      }
      const data = { revision: expected + 1, payload, updatedAt: serverTimestamp() };
      transaction.set(draftRef, data);
      if (publish) transaction.set(publicRef, data);
    });
    if (version !== session) return;
    revision = expected + 1;
    notice(editor, publish ? 'Published. Visitors will see these edits on their next page load.' : 'Draft saved. Publish when the edits are ready.', 'success');
  } catch (error) {
    if (version === session) notice(editor, error.message, 'error');
  } finally {
    if (version === session) busy(editor, false);
  }
}

async function savePayments(event) {
  event.preventDefault();
  const version = session;
  const expected = paymentRevision;
  const raw = paymentField('depositPercent').value;
  const depositPercent = raw === '' ? null : Number(raw);
  const paymentTerms = paymentField('paymentTerms').value.trim();
  busy(payments, true);
  try {
    await runTransaction(db, async transaction => {
      const current = await transaction.get(paymentRef);
      if ((current.data()?.revision || 0) !== expected) {
        throw new Error('Another session updated the payment defaults. Reload to review them.');
      }
      transaction.set(paymentRef, { depositPercent, paymentTerms, revision: expected + 1, updatedAt: serverTimestamp() });
    });
    if (version !== session) return;
    paymentRevision = expected + 1;
    notice(payments, 'Quote payment defaults saved.', 'success');
  } catch (error) {
    if (version === session) notice(payments, error.message, 'error');
  } finally {
    if (version === session) busy(payments, false);
  }
}

setupCatalog();
experience.addEventListener('change', () => {
  try {
    saveExperienceFields();
    selectExperience(experience.value);
  } catch (error) {
    experience.value = activeExperience;
    notice(editor, error.message, 'error');
  }
});
editor.querySelector('#copyOriginalItinerary').addEventListener('click', () => {
  if (field('itinerary').value.trim() && !confirm('Replace the itinerary in this editor with the original website copy?')) return;
  const original = catalog.get(activeExperience)?.itinerary || [];
  field('itinerary').value = original.map(step => {
    if (typeof step === 'string') return step;
    if (Array.isArray(step)) return step.filter(Boolean).join('\n');
    return [step.day || step.title, step.text || step.description || step.details].filter(Boolean).join('\n');
  }).join('\n\n');
});
editor.querySelector('#previewExperiencePhoto').addEventListener('click', () => {
  try {
    photoInput('photo');
    if (updatePreview()) notice(editor, 'Showing the experience photo preview.');
  } catch (error) {
    notice(editor, error.message, 'error');
  }
});
preview.addEventListener('error', () => { preview.hidden = true; });
editor.addEventListener('submit', saveEditor);
payments.addEventListener('submit', savePayments);

onAuthStateChanged(auth, async user => {
  const version = ++session;
  busy(editor, true);
  busy(payments, true);
  editor.reset();
  payments.reset();
  preview.hidden = true;
  if (!user) return;
  try {
    const access = (await getDoc(doc(db, 'admins', user.uid))).data();
    if (version !== session || access?.role !== 'admin' || access.active !== true) return;
    await Promise.all([loadEditor(version), loadPayments(version)]);
  } catch {
    if (version === session) notice(editor, 'Could not verify admin access. Reload to try again.', 'error');
  }
});

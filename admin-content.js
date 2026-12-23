import { auth, db } from './firebase-config.js';
import { onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import { doc, getDoc, runTransaction, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';

import { bundledPhotos } from './admin-media-library.js';
import { preparePhoto, uploadPhotoToImageKit, uploadErrorMessage, uploadConfigured } from './admin-photo-upload.js?v=imagekit-live-20261222';

const editor = document.querySelector('#contentEditor');
const payments = document.querySelector('#paymentEditor');
const experience = document.querySelector('#contentExperience');
const destination = document.querySelector('#contentDestination');
const schema = window.riganContent;
const preview = document.querySelector('#contentPhotoPreview');
const field = name => editor.elements.namedItem(name);
const paymentField = name => payments.elements.namedItem(name);
const draftRef = doc(db, 'siteContent', 'draft');
const publicRef = doc(db, 'siteContent', 'published');
const paymentRef = doc(db, 'adminSettings', 'payment');
const catalog = new Map();
const regionCatalog = new Map(window.RiganRegions.regions.map(region => [region.slug, region]));
const destinationTextFields = ["name","category","description","duration","season","bestFor","story","travelNotes","mapLabel"];

let content;
let revision = 0;
let activeExperience;
let activeDestination = '';
let activeHomeBlock = '';
const homeBlockSelect = document.querySelector('#homeBlock');
const homeFeatureFields = [0,1,2].map(index => field('homeFeature' + index));
let session = 0;
let paymentRevision = 0;
const detailFields = window.riganContent.experienceFields;
const library = new Map();
const baseGroups = new Map();

function notice(form, message, type = 'info') {
  const status = form.querySelector('.notice[role="status"]');
  status.textContent = message;
  status.className = `notice show ${type}`;
}

function busy(form, value) {
  form.querySelector('fieldset').disabled = value;
}

function addPhoto(raw, label) {
  const url = window.riganContent.imageUrl(raw);
  if (url && !library.has(url)) library.set(url, label);
}
function refreshPhotoLibrary() {
  for (const select of editor.querySelectorAll('[data-photo-library]')) {
    select.replaceChildren(new Option('Browse existing photos…', ''));
    for (const [url, label] of library) select.append(new Option(label, url));
  }
}
function setupCatalog() {
  for (const [key, config] of Object.entries(schema.homeBlocks)) {
    homeBlockSelect.append(new Option(config.label,key));
    if (config.photo) addPhoto(config.photo,'Homepage — ' + config.label);
  }
  for (const region of regionCatalog.values()) addPhoto(region.photo, region.name + ' — region cover');
  for (const url of bundledPhotos) {
    const name = url.split('/').slice(-2).join(' / ').replace(/[-_]/g, ' ');
    addPhoto(url, name);
  }
  for (const [key, group] of Object.entries(window.experienceDataV2 || {})) {
    const options = document.createElement('optgroup');
    options.label = group.title || group.name || 'Experiences';
    baseGroups.set(key, { label: options.label, ids: [] });
    for (const item of group.items || []) {
      catalog.set(item.id, structuredClone(item));
      baseGroups.get(key).ids.push(item.id);
      addPhoto(item.image, item.name + ' — cover');
      (item.gallery || []).forEach((url, index) => addPhoto(url, item.name + ' — gallery ' + (index + 1)));
      options.append(new Option(item.name, item.id));
    }
    experience.append(options);
  }
  refreshPhotoLibrary();
}

function refreshExperienceOptions(selected = activeExperience) {
  experience.replaceChildren();
  for (const [key, group] of baseGroups) {
    const options = document.createElement('optgroup');
    options.label = group.label;
    for (const id of group.ids) options.append(new Option(catalog.get(id).name, id));
    for (const [id, entry] of Object.entries(content.packages)) {
      if (entry.category === key) options.append(new Option((entry.name || id) + (entry.hidden ? ' (unpublished)' : ' (added)'), id));
    }
    experience.append(options);
  }
  if ([...experience.options].some(option => option.value === selected)) experience.value = selected;
  refreshHomeFeatures();
}
function refreshHomeFeatures(values = homeFeatureFields.map(select => select.value)) {
  for (const [index, select] of homeFeatureFields.entries()) {
    select.replaceChildren(new Option('Original: ' + (catalog.get(schema.defaultFeatured[index])?.name || schema.defaultFeatured[index]), ''));
    for (const [key, group] of baseGroups) {
      const options = document.createElement('optgroup');
      options.label = group.label;
      for (const id of group.ids) options.append(new Option(catalog.get(id).name, id));
      for (const [id, entry] of Object.entries(content?.packages || {})) {
        if (entry.category === key) options.append(new Option((entry.name || id) + (entry.hidden ? ' (unpublished)' : ' (added)'), id));
      }
      select.append(options);
    }
    if (values[index] && !Array.from(select.options).some(option => option.value === values[index])) {
      select.append(new Option('Unavailable selection — choose another', values[index]));
    }
    select.value = values[index] || '';
  }
}
function selectHomeBlock(key) {
  activeHomeBlock = key;
  const config = schema.homeBlocks[key];
  if (!config) return;
  const entry = content.home.blocks[key] || {};
  for (const [type,name] of [['title','homeBlockTitle'],['description','homeBlockDescription'],['photo','homeBlockPhoto']]) {
    editor.querySelector('[data-home-edit-field="' + type + '"]').hidden = !Object.prototype.hasOwnProperty.call(config,type);
    field(name).value = entry[type] || '';
    field(name).placeholder = config[type] || '';
  }
  field('homeBlockPosition').value = entry.position || '';
  updateHomeBlockPreview();
}
function updateHomeBlockPreview() {
  const image = editor.querySelector('#homeBlockPhotoPreview');
  const config = schema.homeBlocks[activeHomeBlock];
  const url = schema.imageUrl(field('homeBlockPhoto').value.trim() || config?.photo || '');
  image.style.objectPosition = schema.photoPosition(field('homeBlockPosition').value) || 'center';
  image.hidden = !url;
  image.removeAttribute('src');
  if (url) image.src = url;
}
function saveHomeBlock() {
  const config = schema.homeBlocks[activeHomeBlock];
  if (!config) return;
  const entry = {};
  if (Object.prototype.hasOwnProperty.call(config,'title')) entry.title = field('homeBlockTitle').value.trim();
  if (Object.prototype.hasOwnProperty.call(config,'description')) entry.description = field('homeBlockDescription').value.trim();
  if (Object.prototype.hasOwnProperty.call(config,'photo')) {
    entry.photo = photoInput('homeBlockPhoto');
    entry.position = schema.photoPosition(field('homeBlockPosition').value);
  }
  if (Object.values(entry).some(Boolean)) content.home.blocks[activeHomeBlock] = entry;
  else delete content.home.blocks[activeHomeBlock];
}
function saveHomeFields() {
  saveHomeBlock();
  saveGuestFields();
  content.home = schema.cleanHome({
    ...content.home,
    featured: homeFeatureFields.map(select => select.value),
    hidden: [...editor.querySelectorAll('[data-home-visibility]')].filter(input => !input.checked).map(input => input.value)
  });
}
function loadHomeFields() {
  content.home = schema.cleanHome(content.home);
  for (const [key, entry] of Object.entries(content.home.blocks)) addPhoto(entry.photo, 'Saved homepage — ' + schema.homeBlocks[key].label);
  refreshHomeFeatures(content.home.featured);
  for (const input of editor.querySelectorAll('[data-home-visibility]')) input.checked = !content.home.hidden.includes(input.value);
  homeBlockSelect.value = Object.keys(schema.homeBlocks)[0];
  selectHomeBlock(homeBlockSelect.value);
  loadGuestFields();
}
function refreshDestinationOptions(selected = activeDestination) {
  destination.replaceChildren(new Option('Select a destination…', ''));
  for (const [id, region] of regionCatalog) destination.append(new Option(content.destinations[id]?.name || region.name, id));
  for (const [id, entry] of Object.entries(content.destinations).filter(([id]) => !regionCatalog.has(id))) destination.append(new Option((entry.name || id) + (entry.hidden ? ' (unpublished)' : ''), id));
  destination.value = selected || '';
}
function readList(name) {
  const lines = field(name).value.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length > 30 || lines.some(line => line.length > 300)) throw new Error('Use up to 30 lines per list, with no more than 300 characters per line.');
  return lines;
}
function updateCapacity() {
  const bytes = new TextEncoder().encode(JSON.stringify(content)).length;
  editor.querySelector('#contentCapacity').textContent = 'Saved content size: ' + Math.ceil(bytes / 1000) + ' / 200 KB (including draft entries).';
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
  const custom = content.packages[id];
  const entry = custom || content.experiences[id];
  editor.querySelector('#customPackageFields').hidden = !custom;
  editor.querySelector('#copyOriginalItinerary').hidden = Boolean(custom);
  editor.querySelector('[data-photo-target="photo"] [data-photo-clear]').textContent = custom ? 'Clear photo' : 'Restore original photo';
  if (custom) {
    field('packageName').value = custom.name;
    field('packageCategory').value = custom.category;
    field('packageHidden').checked = custom.hidden;
    for (const key of schema.listFields) field('package_' + key).value = (custom[key] || []).join('\n');
    editor.querySelector('#packagePath').textContent = 'Public link after publishing: /experiences/detail/?experience=' + id;
  }
  const original = catalog.get(id);
  field('photo').value = entry?.photo || '';
  field('photo').placeholder = original?.image || 'https://…';
  for (let i = 1; i <= 2; i++) {
    const target = 'galleryPhoto' + i;
    field(target).value = entry?.gallery?.[i - 1] || '';
    updateGalleryPreview(target);
  }
  field('alt').value = entry?.alt || '';
  field('alt').placeholder = original?.imageAlt || original?.name || '';
  field('itinerary').value = (entry?.itinerary.length ? entry.itinerary : []).map(
    step => [step.day, step.text].filter(Boolean).join('\n')
  ).join('\n\n');
  for (const key of Object.keys(detailFields)) {
    field(key).value = entry?.[key] || '';
    field(key).placeholder = original?.[key] || 'Use original content';
  }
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
  const gallery = [...new Set([photoInput('galleryPhoto1'), photoInput('galleryPhoto2')].filter(url => url && url !== photo))];
  const details = Object.fromEntries(Object.keys(detailFields).map(key => [key, field(key).value.trim()]).filter(([, value]) => value));
  if (content.packages[activeExperience]) {
    content.packages[activeExperience] = schema.cleanPackage({ name: field('packageName').value, category: field('packageCategory').value, hidden: field('packageHidden').checked, photo, alt, gallery, itinerary, ...details, ...Object.fromEntries(schema.listFields.map(key => [key, readList('package_' + key)])) });
    return;
  }
  if (photo || alt || gallery.length || itinerary.length || Object.keys(details).length) content.experiences[activeExperience] = { photo, alt, gallery, itinerary, ...details };
  else delete content.experiences[activeExperience];
}

function updateDestinationPreview() {
  const image = editor.querySelector('#destinationPhotoPreview');
  const url = schema.imageUrl(field('destinationPhoto').value);
  image.hidden = !url;
  image.removeAttribute('src');
  if (url) image.src = url;
}
function selectDestination(id) {
  activeDestination = id;
  const original = regionCatalog.get(id);
  const entry = content.destinations[id] || original;
  editor.querySelector('#destinationFields').hidden = !entry;
  if (!entry) return;
  for (const key of [...destinationTextFields, 'photo','latitude','longitude']) {
    field('destination' + key[0].toUpperCase() + key.slice(1)).value = entry[key] ?? '';
  }
  field('destinationHighlights').value = (entry.highlights || []).join('\n');
  field('destinationHidden').checked = !original && entry.hidden;
  field('destinationHidden').disabled = Boolean(original);
  editor.querySelector('#destinationHideLabel').hidden = Boolean(original);
  editor.querySelector('#resetDestination').hidden = !original;
  for (let i = 1; i <= 3; i++) {
    const select = field('destinationRelated' + i);
    select.replaceChildren(new Option('None',''));
    for (const [key, item] of catalog) select.append(new Option(item.name,key));
    for (const [key, item] of Object.entries(content.packages)) {
      select.append(new Option((item.name || key) + (item.hidden ? ' (unpublished)' : ''),key));
    }
    const value = entry.related?.[i-1] || '';
    if (value && !Array.from(select.options).some(option => option.value === value)) select.append(new Option('Unavailable — '+ value,value));
    select.value = value;
  }
  editor.querySelector('#destinationPath').textContent = 'Public link after publishing: /regions/detail/?region=' + id;
  updateDestinationPreview();
}
function saveDestinationFields() {
  const original = regionCatalog.get(activeDestination);
  if (!original && !content.destinations[activeDestination]) return;
  const entry = Object.fromEntries(destinationTextFields.map(key => [key, field('destination' + key[0].toUpperCase() + key.slice(1)).value.trim()]));
  const latitude = field('destinationLatitude').value.trim(), longitude = field('destinationLongitude').value.trim();
  const related = [1,2,3].map(i=>field('destinationRelated'+i).value).filter(Boolean);
  const updated = schema.cleanDestination({...entry, latitude, longitude, related, photo:photoInput('destinationPhoto'), highlights:readList('destinationHighlights'), hidden:!original && field('destinationHidden').checked});
  if ((latitude || longitude) && (updated.latitude == null || updated.longitude == null)) throw new Error('Enter both valid Nepal map coordinates or leave both empty.');
  if (original && JSON.stringify(updated) === JSON.stringify(schema.cleanDestination(original))) delete content.destinations[activeDestination];
  else content.destinations[activeDestination] = updated;
}
async function loadEditor(version) {
  try {
    const [draft, published] = await Promise.all([getDoc(draftRef), getDoc(publicRef)]);
    if (version !== session) return;
    const source = draft.data() || published.data();
    revision = draft.data()?.revision || 0;
    content = window.riganContent.readPayload(source?.payload || '{}');
    field('heading').value = content.design.heading;
    field('homeSubtitle').value = content.design.subtitle;
    field('homePhoto').value = content.design.photo;
    field('homePhotoPosition').value = content.design.position || '';
    field('theme').value = content.design.theme;
    addPhoto(content.design.photo, 'Saved homepage photo');
    for (const [id, entry] of Object.entries(content.experiences)) addPhoto(entry.photo, (catalog.get(id)?.name || id) + ' — saved photo');
    for (const entry of [...Object.values(content.packages), ...Object.values(content.destinations)]) addPhoto(entry.photo, (entry.name || 'Added entry') + ' — saved photo');
    for (const entry of [...Object.values(content.experiences), ...Object.values(content.packages)]) {
      (entry.gallery || []).forEach(url => addPhoto(url, 'Saved gallery photograph'));
    }
    loadHomeFields();
    loadJournalFields();
    refreshPhotoLibrary();
    updateHomePreview();
    refreshExperienceOptions('');
    selectExperience(experience.value);
    refreshDestinationOptions('');
    selectDestination('');
    updateCapacity();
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
    saveDestinationFields();
    saveHomeFields();
    saveJournalFields();
    content.design = {
      heading: field('heading').value.trim(),
      subtitle: field('homeSubtitle').value.trim(),
      photo: photoInput('homePhoto'),
      position: schema.photoPosition(field('homePhotoPosition').value),
      theme: field('theme').value
    };
    const payload = JSON.stringify(content);
    const publicPayload = publish ? JSON.stringify(schema.publishable(content)) : null;
    updateCapacity();
    if (new TextEncoder().encode(payload).length > 200000) {
      throw new Error('Website edits exceed the storage limit. Shorten or remove some itinerary overrides or journal articles.');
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
      if (publish) transaction.set(publicRef, { ...data, payload: publicPayload });
    });
    if (version !== session) return;
    revision = expected + 1;
    refreshExperienceOptions();
    refreshDestinationOptions();
    refreshJournalOptions();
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

function updateHomePreview() {
  const image = editor.querySelector('#homePhotoPreview');
  const url = window.riganContent.imageUrl(field('homePhoto').value.trim() || '/assets/images/treks/poon-hill.webp');
  image.style.objectPosition = schema.photoPosition(field('homePhotoPosition').value) || 'center';
  image.hidden = !url;
  image.removeAttribute('src');
  if (url) image.src = url;
}
function updateGalleryPreview(target) {
  const image = editor.querySelector('#' + target + 'Preview');
  const url = schema.imageUrl(field(target).value);
  image.hidden = !url;
  image.removeAttribute('src');
  if (url) image.src = url;
}
function refreshPreview(target) {
  if (target === 'homePhoto') updateHomePreview();
  else if (target === 'destinationPhoto') updateDestinationPreview();
  else if (target === 'homeBlockPhoto') updateHomeBlockPreview();
  else if (target === "guestPhoto" || target === "journalPhoto" || /^galleryPhoto[12]$/.test(target)) updateGalleryPreview(target);
  else updatePreview();
}
let activeGuest = -1;
const guestFields = ['photo','alt','name','destination','caption','quote','jaDestination','jaCaption','jaQuote','deDestination','deCaption','deQuote'];
const guestField = key => field('guest'+key[0].toUpperCase()+key.slice(1));
const guestSelect = field('guestSelect');
function saveGuestFields() {
  if (!content || activeGuest < 0 || !content.home.guestStories[activeGuest]) return;
  const raw = Object.fromEntries(guestFields.map(key=>[key,guestField(key).value.trim()]));
  raw.approved=field('guestApproved').checked;
  raw.featured=field('guestFeatured').checked;
  raw.gallery=field('guestGallery').checked;
  const clean=schema.cleanGuestStory(raw);
  if(raw.photo && !clean.photo) throw new Error('Guest photos must use your own ImageKit account or a local website image.');
  content.home.guestStories[activeGuest]=clean;
}
function refreshGuestOptions(index=activeGuest) {
  guestSelect.replaceChildren();
  const stories=content.home.guestStories;
  if(!stories.length) guestSelect.append(new Option('No guest stories yet',''));
  stories.forEach((story,i)=>guestSelect.append(new Option((i+1)+'. '+(story.name || story.destination || story.caption.slice(0,50) || 'Untitled story')+(story.featured?' — homepage + gallery':story.gallery?' — gallery only':' — hidden'),String(i))));
  selectGuest(stories.length ? Math.max(0,Math.min(index,stories.length-1)) : -1);
}
function selectGuest(index) {
  activeGuest=index;
  const entry=content.home.guestStories[index];
  editor.querySelector('#guestFields').hidden=!entry;
  guestSelect.value=entry?String(index):'';
  guestFields.forEach(key=>guestField(key).value=entry?.[key] || '');
  field('guestApproved').checked=Boolean(entry?.approved);
  field('guestFeatured').checked=Boolean(entry?.featured);
  field('guestGallery').checked=Boolean(entry?.gallery);
  const controls=editor.querySelector('[data-photo-target="guestPhoto"]');
  controls.querySelector('[data-photo-file]').value='';
  controls.querySelector('[data-photo-status]').textContent='';
  updateGalleryPreview('guestPhoto');
  editor.querySelector('#guestEarlier').disabled=index<=0;
  editor.querySelector('#guestLater').disabled=index<0 || index>=content.home.guestStories.length-1;
  editor.querySelector('#guestAdd').disabled=content.home.guestStories.length>=schema.guestStoryLimit;
}
function loadGuestFields() {
  for(const entry of content.home.guestStories) if(entry.approved) addPhoto(entry.photo,'Guest story — '+(entry.name || entry.destination || 'Photo'));
  refreshGuestOptions(0);
}
function guestAction(action) {
  if(!content) return;
  try { saveGuestFields(); action(); updateCapacity(); }
  catch(error){ notice(editor,error.message,'error'); }
}
guestSelect.addEventListener('change',()=>{
  if(!content) return;
  const index=Number(guestSelect.value);
  try { saveGuestFields(); refreshGuestOptions(index); updateCapacity(); }
  catch(error){ guestSelect.value=String(activeGuest);notice(editor,error.message,'error'); }
});
editor.querySelector('#guestAdd').addEventListener('click',()=>guestAction(()=>{
  const stories=content.home.guestStories;
  if(stories.length>=schema.guestStoryLimit) return;
  stories.push(schema.cleanGuestStory({}));
  refreshGuestOptions(stories.length-1);
  guestField('name').focus();
}));
editor.querySelector('#guestRemove').addEventListener('click',()=>{
  if(!content || activeGuest<0) return;
  if(!window.confirm('Remove this guest story from the website editor? Its ImageKit photo will not be deleted.')) return;
  content.home.guestStories.splice(activeGuest,1);
  refreshGuestOptions(activeGuest);
  updateCapacity();
});
for(const [id,offset] of [['guestEarlier',-1],['guestLater',1]]) {
  editor.querySelector('#'+id).addEventListener('click',()=>guestAction(()=>{
    const stories=content.home.guestStories,next=activeGuest+offset;
    if(activeGuest<0 || next<0 || next>=stories.length) return;
    [stories[activeGuest],stories[next]]=[stories[next],stories[activeGuest]];
    refreshGuestOptions(next);
  }));
}

let activeJournal = '';
const journalSelect=field('journalSelect');
const journalField=(lang,key)=>field('journal'+lang.toUpperCase()+key[0].toUpperCase()+key.slice(1));
function saveJournalFields() {
  if (!content || !activeJournal || !content.journal[activeJournal]) return;
  const raw={photo:field('journalPhoto').value.trim(),approved:field('journalApproved').checked,visible:field('journalVisible').checked,editions:{}};
  for (const lang of schema.journalLocales) {
    raw.editions[lang]={enabled:lang==='en'||journalField(lang,'enabled').checked};
    for (const key of Object.keys(schema.journalFields)) raw.editions[lang][key]=journalField(lang,key).value.trim();
  }
  const clean=schema.cleanJournalArticle(raw);
  if(raw.photo&&!clean.photo)throw new Error('Journal covers must use your own ImageKit account or a local website image.');
  content.journal[activeJournal]=clean;
}
function selectJournal(id) {
  activeJournal=id;
  const entry=content.journal[id];
  editor.querySelector('#journalFields').hidden=!entry;
  journalSelect.value=entry?id:'';
  field('journalPhoto').value=entry?.photo||'';
  field('journalApproved').checked=Boolean(entry?.approved);
  field('journalVisible').checked=Boolean(entry?.visible);
  for(const lang of schema.journalLocales) {
    if(lang!=='en')journalField(lang,'enabled').checked=Boolean(entry?.editions?.[lang]?.enabled);
    for(const key of Object.keys(schema.journalFields))journalField(lang,key).value=entry?.editions?.[lang]?.[key]||'';
  }
  const controls=editor.querySelector('[data-photo-target="journalPhoto"]');
  controls.querySelector('[data-photo-file]').value='';
  controls.querySelector('[data-photo-status]').textContent='';
  updateGalleryPreview('journalPhoto');
  const path=editor.querySelector('#journalPath');
  path.replaceChildren();
  if(entry){
    const link=document.createElement('a');
    link.href='/journal/article/?article='+encodeURIComponent(id);
    link.target='_blank';link.rel='noopener noreferrer';link.textContent='Open public article after publishing';
    path.append(link);
  }
  editor.querySelector('#journalAdd').disabled=Object.keys(content.journal).length>=schema.journalLimit;
}
function refreshJournalOptions(selected=activeJournal) {
  journalSelect.replaceChildren(new Option('Select an article…',''));
  for(const [id,entry] of Object.entries(content.journal))journalSelect.append(new Option((entry.editions.en.title||'Untitled article')+(entry.visible?' — selected for publication':' — draft'),id));
  selectJournal(Object.hasOwn(content.journal,selected)?selected:'');
}
function loadJournalFields() {
  content.journal=schema.cleanJournal(content.journal);
  for(const entry of Object.values(content.journal))if(entry.approved)addPhoto(entry.photo,'Journal — '+(entry.editions.en.title||'Cover'));
  refreshJournalOptions(Object.keys(content.journal)[0]||'');
}
journalSelect.addEventListener('change',()=>{
  if(!content)return;
  const next=journalSelect.value;
  try{saveJournalFields();refreshJournalOptions(next);updateCapacity();}
  catch(error){journalSelect.value=activeJournal;notice(editor,error.message,'error');}
});
editor.querySelector('#journalAdd').addEventListener('click',()=>{
  if(!content)return;
  try{
    const name=field('journalNewTitle').value.trim();
    if(!name)throw new Error('Enter the new article title first.');
    if(Object.keys(content.journal).length>=schema.journalLimit)throw new Error('Journal article limit reached.');
    saveJournalFields();
    const id=schema.availableId(name.slice(0,65)+'-'+crypto.randomUUID().slice(0,8),new Set(Object.keys(content.journal)));
    content.journal[id]=schema.cleanJournalArticle({editions:{en:{title:name}}});
    refreshJournalOptions(id);
    field('journalNewTitle').value='';
    journalField('en','title').focus();
    updateCapacity();
    notice(editor,'New journal article added. Complete the fields and save draft or publish.');
  }catch(error){notice(editor,error.message,'error');}
});
editor.querySelector('#journalRemove').addEventListener('click',()=>{
  if(!content||!activeJournal)return;
  if(!confirm('Remove this article? Its public page disappears after publishing. Its ImageKit photo will not be deleted.'))return;
  delete content.journal[activeJournal];
  refreshJournalOptions('');
  updateCapacity();
});
editor.querySelector('#journalPhotoPreview').addEventListener('error',event=>{event.target.hidden=true;});

setupCatalog();
field('homePhotoPosition').addEventListener('change', updateHomePreview);
field('homeBlockPosition').addEventListener('change', updateHomeBlockPreview);
homeBlockSelect.addEventListener('change', () => {
  const next = homeBlockSelect.value;
  try {
    saveHomeBlock();
    selectHomeBlock(next);
    updateCapacity();
  } catch(error) {
    homeBlockSelect.value = activeHomeBlock;
    notice(editor,error.message,'error');
  }
});
editor.querySelector('#resetHomeFeatures').addEventListener('click',() => {
  for (const select of homeFeatureFields) select.value = '';
});
editor.querySelector('#resetHomeBlock').addEventListener('click',() => {
  if (!content || !activeHomeBlock) return;
  delete content.home.blocks[activeHomeBlock];
  selectHomeBlock(activeHomeBlock);
  updateCapacity();
});
editor.querySelector('#homeBlockPhotoPreview').addEventListener('error',event => {event.target.hidden = true;});
for (const controls of editor.querySelectorAll('[data-photo-target]')) {
  const target = controls.dataset.photoTarget;
  const chooser = controls.querySelector('[data-photo-library]');
  const fileInput = controls.querySelector('[data-photo-file]');
  chooser.addEventListener('change', () => {
    if (!chooser.value) return;
    field(target).value = chooser.value;
    refreshPreview(target);
    chooser.value = '';
  });
  field(target).addEventListener('change', () => refreshPreview(target));
  controls.querySelector('[data-photo-clear]').addEventListener('click', () => {
    field(target).value = '';
    if (target === 'homePhoto') field('homePhotoPosition').value = '';
    if (target === 'homeBlockPhoto') field('homeBlockPosition').value = '';
    refreshPreview(target);
  });
  controls.querySelector('[data-photo-upload]').addEventListener('click', async () => {
    const version = session;
    const file = fileInput.files[0];
    const status = controls.querySelector('[data-photo-status]');
    const report = (message, type = 'info') => {
      status.textContent = message;
      status.dataset.state = type;
      notice(editor, message, type);
    };
    if (!uploadConfigured()) { report('ImageKit is not connected yet. Use Open ImageKit to upload and paste the image URL here, or finish the secure upload setup.', 'error'); return; }
    if (!file) { report('Choose a photo first.', 'error'); return; }
    if (target === 'guestPhoto' && !field('guestApproved').checked) { report('Confirm you have permission to publicly use the guest photo before uploading.', 'error'); return; }
    if (target === 'journalPhoto' && !field('journalApproved').checked) { report('Confirm permission to publicly use this journal cover before uploading.', 'error'); return; }
    busy(editor, true);
    report('Preparing photo…');
    try {
      const prepared = await preparePhoto(file);
      if (version !== session || !auth.currentUser) return;
      const token = await auth.currentUser.getIdToken();
      if (version !== session || !auth.currentUser) return;
      const url = await uploadPhotoToImageKit(prepared.blob, token, progress => {
        if (version === session) report(progress === 100 ? 'ImageKit is processing your photo…' : 'Uploading photo… ' + progress + '%');
      });
      if (version !== session) return;
      if (!schema.imageUrl(url)) throw new Error('The uploaded photo did not return a valid HTTPS URL.');
      field(target).value = url;
      addPhoto(url, file.name);
      refreshPhotoLibrary();
      refreshPreview(target);
      fileInput.value = '';
      report('Photo uploaded to ImageKit. Save draft or publish to update the website.', 'success');
    } catch (error) {
      if (version === session) report(uploadErrorMessage(error), 'error');
    } finally {
      if (version === session) busy(editor, false);
    }
  });
}
editor.querySelector('#guestPhotoPreview').addEventListener('error',event=>{event.target.hidden=true;});
editor.querySelector('#homePhotoPreview').addEventListener('error', event => { event.target.hidden = true; });
experience.addEventListener('change', () => {
  try {
    const selected = experience.value;
    saveExperienceFields();
    refreshExperienceOptions(selected);
    selectExperience(selected);
    updateCapacity();
  } catch (error) {
    experience.value = activeExperience;
    notice(editor, error.message, 'error');
  }
});
editor.querySelector('#destinationPhotoPreview').addEventListener('error', event => { event.target.hidden = true; });
editor.querySelector('#createPackage').addEventListener('click', () => {
  try {
    const name = field('newPackageName').value.trim();
    if (!name) throw new Error('Enter a name for the new package.');
    saveExperienceFields();
    const id = schema.availableId(name, new Set([...catalog.keys(), ...Object.keys(content.packages)]));
    content.packages[id] = schema.cleanPackage({ name, category: field('newPackageCategory').value });
    refreshExperienceOptions(id);
    selectExperience(id);
    field('newPackageName').value = '';
    field('packageName').focus();
    updateCapacity();
    notice(editor, 'New package added to this editor. Fill the details and save draft or publish.');
  } catch (error) { notice(editor, error.message, 'error'); }
});
editor.querySelector('#createDestination').addEventListener('click', () => {
  try {
    const name = field('newDestinationName').value.trim();
    if (!name) throw new Error('Enter a name for the new destination.');
    saveDestinationFields();
    const id = schema.availableId(name, new Set(Object.keys(content.destinations)));
    content.destinations[id] = schema.cleanDestination({ name, category: field('newDestinationCategory').value });
    refreshDestinationOptions(id);
    selectDestination(id);
    field('newDestinationName').value = '';
    field('destinationName').focus();
    updateCapacity();
    notice(editor, 'New destination added to this editor. Fill the details and save draft or publish.');
  } catch (error) { notice(editor, error.message, 'error'); }
});
editor.querySelector('#resetDestination').addEventListener('click', () => {
  if (!content || !regionCatalog.has(activeDestination)) return;
  delete content.destinations[activeDestination];
  refreshDestinationOptions(activeDestination);
  selectDestination(activeDestination);
  updateCapacity();
  notice(editor, 'Original destination restored in the editor. Save draft or publish to apply.');
});
destination.addEventListener('change', () => {
  const selected = destination.value;
  try {
    saveDestinationFields();
    refreshDestinationOptions(selected);
    selectDestination(selected);
    updateCapacity();
  } catch (error) {
    destination.value = activeDestination;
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
  editor.querySelector('#customPackageFields').hidden = true;
  editor.querySelector('#destinationFields').hidden = true;
  editor.querySelector('#journalFields').hidden = true;
  activeJournal='';
  content=undefined;
  if (!user) return;
  try {
    const access = (await getDoc(doc(db, 'admins', user.uid))).data();
    if (version !== session || access?.role !== 'admin' || access.active !== true) return;
    await Promise.all([loadEditor(version), loadPayments(version)]);
  } catch {
    if (version === session) notice(editor, 'Could not verify admin access. Reload to try again.', 'error');
  }
});



/* The published overrides are optional. Bundled content remains the fallback. */
(function () {
  const themes = new Set(['forest', 'clay', 'slate']);

  const experienceFields = Object.freeze({"subtitle":300,"overview":2500,"duration":120,"location":160,"style":160,"season":120,"difficulty":120,"groupSize":120,"accommodation":1500});

  const packageCategories = Object.freeze({signature:'Signature experiences',village:'Village stays',trek:'Trekking packages',food:'Food experiences',culture:'Culture & heritage',wellness:'Wellness',festival:'Festivals',adventure:'Adventure'});
  const regionCategories = Object.freeze({classic:'Classic Nepal',basecamp:'Himalayan Base Camps',hidden:'Hidden Trails & Remote Valleys',culture:'Culture, Heritage & Villages',wildlife:'Wildlife, Wetlands & Terai',farwest:'Far-West Nepal'});
  // Allowlisted homepage fields; the existing markup remains the fallback.
  const homeBlocks = Object.freeze({"search":{"label":"Journey finder","title":"What would you love to experience?","description":"Choose a place and an interest to discover journeys that suit you. We can help shape any of them around your travel plans."},"featured":{"label":"Featured experiences heading","title":"Signature journeys"},"discover":{"label":"Experience categories section","title":"Discover Nepal by interest","description":"Find the side of Nepal that speaks to you."},"people":{"label":"People and stories feature","title":"Every journey begins with a person.","description":"Share tea in a family kitchen, walk beside a local guide or discover a craft through the hands of its maker. We believe the people you meet can be as memorable as the places you visit.","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto/rigan/home/farmers.jpg.jpg"},"regions":{"label":"Regions heading","title":"Explore by destination"},"moments":{"label":"Moments heading","title":"Travel inspiration","description":"Explore the places, traditions and moments that can shape your journey."},"journey":{"label":"Region story feature","title":"From sacred cities to the high Himalayas.","description":"Choose sacred Kathmandu, the Annapurna foothills, Everest country, Chitwan's lowlands, Mustang's high desert or the remote landscapes of Dolpo. We will help connect the places into a journey that makes sense for you.","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg"},"philosophy":{"label":"Travel philosophy","title":"Nepal is not just a destination.\nIt’s a connection.","description":"The Rigan philosophy","photo":"/assets/images/treks/poon-hill.webp"},"planning":{"label":"Trip planning heading","title":"Plan your private journey"},"category-1":{"label":"Category tile: Trekking","title":"Trekking","description":"Walk into the Himalayas →","photo":"/assets/images/treks/annapurna-base-camp.jpg"},"category-2":{"label":"Category tile: Village Life","title":"Village life","description":"Share everyday Nepal →","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto/rigan/home/farmers.jpg.jpg"},"category-3":{"label":"Category tile: Food & Stories","title":"Food & gastronomy","description":"Meet Nepal around the table →","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/home/daal%20bhaat.jpg.jpg"},"category-4":{"label":"Category tile: Living Culture","title":"Culture & heritage","description":"Traditions that still breathe →","photo":"/assets/images/culture/cultural-journey.jpg"},"category-5":{"label":"Category tile: Festivals","title":"Festivals","description":"Celebrate with Nepal →","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg"},"category-6":{"label":"Category tile: Wellness","title":"Wellness","description":"Slow down and reconnect →","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg"},"category-7":{"label":"Category tile: Adventure","title":"Adventure","description":"Move through Nepal →","photo":"/assets/images/adventures/biking-nepal.jpg"},"category-8":{"label":"Category tile: Hidden Nepal","title":"Remote landscapes","description":"Go beyond the familiar →","photo":"/assets/images/regions/shey-phoksundo.jpg"},"region-photo-1":{"label":"Region photo: Kathmandu Valley","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-900,q-82,f-auto/rigan/home/kathmandu.jpg.jpg"},"region-photo-2":{"label":"Region photo: Pokhara & Annapurna","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-2000,q-84,f-auto,fo-auto/rigan/home/Background.jpg.jpg"},"region-photo-3":{"label":"Region photo: Everest Region","photo":"/assets/images/treks/everest-view-trek.jpg"},"region-photo-4":{"label":"Region photo: Chitwan","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg"},"region-photo-5":{"label":"Region photo: Lumbini","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg"},"region-photo-6":{"label":"Region photo: Upper Mustang","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg"},"region-photo-7":{"label":"Region photo: Dolpo & Phoksundo","photo":"/assets/images/regions/shey-phoksundo.jpg"},"moment-1":{"label":"Moment tile: Mountain Mornings","title":"Mountain Mornings","photo":"/assets/images/treks/poon-hill.webp"},"moment-2":{"label":"Moment tile: Food Shared Together","title":"Food Shared Together","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/momo.jpg.jpg"},"moment-3":{"label":"Moment tile: Living Festivals","title":"Living Festivals","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg"},"moment-4":{"label":"Moment tile: Hidden Nepal","title":"Hidden Nepal","photo":"/assets/images/regions/shey-phoksundo.jpg"},"story":{"label":"The Rigan story","title":"A name with roots.","description":"Rigan takes its name from Rita and Ganesh, our parents. What began with family is at the heart of the journeys we imagine: meaningful connections, genuine encounters and a love for Nepal."},"responsible":{"label":"Responsible travel","title":"Travel with care.","description":"Choose experiences that respect local traditions, give artisans and hosts space to tell their own stories, and help preserve the places we visit. Ask us how to make these choices part of your journey."},"category-9":{"label":"Category tile: Wildlife","title":"Wildlife","description":"Explore the lowlands →","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg"}});
  const homeSections = Object.freeze({"search":"Journey finder","featured":"Featured experiences","discover":"Experience categories","people":"People and stories","regions":"Regions","moments":"Moments","journey":"Region story","philosophy":"Travel philosophy","planning":"Trip planning","story":"The Rigan story","responsible":"Responsible travel"});
  const defaultFeatured = Object.freeze(['marriage-in-nepal','live-like-a-nepali','women-guided-trek']);
  // Fixed choices, not arbitrary CSS supplied by the editor.
  const photoPositions = new Set(['center','top','bottom','left','right','left top','right top','left bottom','right bottom']);
  function photoPosition(value) { return photoPositions.has(value) ? value : ''; }
  const guestStoryLimit = 12;
  function cleanGuestStory(raw) {
    const photo = imageUrl(raw?.photo);
    const ownPhoto = photo && (photo.startsWith('/assets/images/') || photo.startsWith('/photos/') || (new URL(photo,location.origin).origin === 'https://ik.imagekit.io' && new URL(photo,location.origin).pathname.startsWith('/hl26wgmok/')));
    return { photo:ownPhoto ? photo : '', alt:text(raw?.alt,180), name:text(raw?.name,100),
      destination:text(raw?.destination,120), caption:text(raw?.caption,400), quote:text(raw?.quote,800),
      jaCaption:text(raw?.jaCaption,400), jaQuote:text(raw?.jaQuote,800), jaDestination:text(raw?.jaDestination,120),
      deCaption:text(raw?.deCaption,400), deQuote:text(raw?.deQuote,800), deDestination:text(raw?.deDestination,120),
      approved:raw?.approved===true, featured:raw?.featured===true, gallery:raw?.gallery===true };
  }
  function cleanGuestStories(raw) {
    return Array.isArray(raw) ? raw.slice(0,guestStoryLimit).map(cleanGuestStory) : [];
  }
  function publishedGuestStories(raw) {
    return cleanGuestStories(raw).filter(story=>story.approved && story.featured && story.photo && story.alt);
  }
  function publicGalleryStories(raw) {
    return cleanGuestStories(raw).filter(story=>story.approved && (story.featured || story.gallery) && story.photo && story.alt);
  }
  // Journal drafts and language editions share the revision-checked website document.
  const journalLimit = 12;
  const journalLocales = ['en','de','ja'];
  const journalFields = Object.freeze({title:100,intro:400,body:5000,seoTitle:60,description:155,alt:180});
  function cleanJournalArticle(raw) {
    const editions = Object.create(null);
    for (const lang of journalLocales) {
      const edition = raw?.editions?.[lang];
      editions[lang] = { enabled:lang==='en'||edition?.enabled===true };
      for (const [key,limit] of Object.entries(journalFields)) editions[lang][key]=text(edition?.[key],limit);
    }
    return { photo:cleanGuestStory({photo:raw?.photo}).photo, approved:raw?.approved===true,
      visible:raw?.visible===true, editions };
  }
  function cleanJournal(raw) {
    const result = Object.create(null);
    for (const [id,entry] of Object.entries(raw || {}).filter(([id,entry])=>customId.test(id)&&entry&&typeof entry==='object').slice(0,journalLimit)) result[id]=cleanJournalArticle(entry);
    return result;
  }
  function journalEditionComplete(edition) {
    return Boolean(edition?.title && edition.intro && edition.body.split(/\r?\n/).some(line=>line.trim()&&!line.trim().startsWith('## ')) && edition.seoTitle && edition.description && edition.alt);
  }
  function publicJournal(raw, strict=false) {
    const result=Object.create(null);
    for (const [id,entry] of Object.entries(cleanJournal(raw))) {
      if (!entry.visible) continue;
      const enabled=journalLocales.filter(lang=>entry.editions[lang].enabled);
      const invalid=!entry.photo||!entry.approved||enabled.some(lang=>!journalEditionComplete(entry.editions[lang]));
      if (invalid) {
        if (strict) throw new Error('Complete the cover photo, permission and all fields in each enabled edition of journal article “'+(entry.editions.en.title||id)+'”, or keep it unpublished.');
        continue;
      }
      const editions=Object.create(null);
      for (const lang of enabled) editions[lang]=entry.editions[lang];
      result[id]={...entry,editions};
    }
    return result;
  }
  function cleanHome(raw) {
    const blocks = Object.create(null);
    for (const [key, config] of Object.entries(homeBlocks)) {
      const entry = raw?.blocks?.[key];
      if (!entry) continue;
      const cleaned = {};
      if (owns(config,'title')) cleaned.title = text(entry.title, 180);
      if (owns(config,'description')) cleaned.description = text(entry.description, 800);
      if (owns(config,'photo')) { cleaned.photo = imageUrl(entry.photo); cleaned.position = photoPosition(entry.position); }
      if (Object.values(cleaned).some(Boolean)) blocks[key] = cleaned;
    }
    const featured = defaultFeatured.map((_, index) => {
      const id = raw?.featured?.[index];
      return typeof id === 'string' && /^[a-z0-9-]{1,120}$/.test(id) ? id : '';
    });
    const hidden = Array.isArray(raw?.hidden) ? Object.keys(homeSections).filter(key => raw.hidden.includes(key)) : [];
    return { blocks, featured, hidden, guestStories:cleanGuestStories(raw?.guestStories) };
  }
  function featuredIds(home) {
    return defaultFeatured.map((id,index) => home?.featured?.[index] || id);
  }
  function validateFeatured(home, packages, catalog) {
    const ids = featuredIds(home);
    if (new Set(ids).size !== ids.length) throw new Error('Choose a different experience for each featured homepage position.');
    for (const id of ids) {
      if (customId.test(id) && !packages[id]) throw new Error('A featured homepage experience is unpublished or incomplete. Choose another experience or make that package publishable.');
      if (!customId.test(id) && !defaultFeatured.includes(id) && catalog && !catalog.has(id)) throw new Error('A featured homepage experience no longer exists. Choose another experience.');
    }
  }
  const listFields = ['highlights', 'bestFor', 'includes', 'excludes', 'packing', 'goodToKnow'];
  const builtinDestinations = new Set(["kathmandu-valley", "pokhara-annapurna", "everest-region", "chitwan-national-park", "lumbini", "bandipur", "everest-base-camp", "annapurna-base-camp", "makalu-base-camp", "kanchenjunga-base-camp", "manaslu-base-camp-circuit", "dhaulagiri-base-camp", "mardi-himal-base-camp", "upper-dolpo", "shey-phoksundo", "upper-mustang", "dho-tarap", "dolpo-to-mustang", "tsum-valley", "nar-phu-valley", "ruby-valley", "numbur-cheese-circuit", "dhorpatan", "panch-pokhari", "limi-valley", "janakpur-mithila", "tansen-palpa", "ghalegaun-ghanpokhara", "ilam-mai-pokhari", "kirtipur-newari-towns", "gorkha", "bardiya-national-park", "koshi-tappu", "parsa-wildlife-region", "tharu-villages", "khaptad-national-park", "badimalika", "api-nampa-darchula", "rara-lake-mugu", "jumla-sinja-valley"]);
  const customId = /^custom-[a-z0-9][a-z0-9-]{0,111}$/;
  const reservedIds = new Set(['custom-nepal-trip','custom-trip','custom-nepal-region']);
  const owns = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
  const list = value => Array.isArray(value) ? value.slice(0, 30).map(item => text(item, 300)).filter(Boolean) : [];
  function availableId(name, used) {
    const base = 'custom-' + (String(name).normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 95) || 'entry');
    let id = base, n = 2;
    while (used.has(id) || reservedIds.has(id)) id = base + '-' + n++;
    return id;
  }
  function cleanExperience(entry) {
    const result = {
      photo: imageUrl(entry?.photo), alt: text(entry?.alt, 180),
      gallery: Array.isArray(entry?.gallery) ? [...new Set(entry.gallery.slice(0, 10).map(imageUrl).filter(Boolean))].slice(0, 2) : [],
      itinerary: Array.isArray(entry?.itinerary) ? entry.itinerary.slice(0, 60).map(step => ({
        day: text(step?.day, 120), text: text(step?.text, 2000)
      })).filter(step => step.day) : []
    };
    for (const [key, limit] of Object.entries(experienceFields)) {
      const value = text(entry?.[key], limit);
      if (value) result[key] = value;
    }
    return result;
  }
  function cleanPackage(entry) {
    return {
      ...cleanExperience(entry), name: text(entry?.name, 160),
      category: owns(packageCategories, entry?.category) ? entry.category : 'signature',
      hidden: entry?.hidden === true,
      ...Object.fromEntries(listFields.map(key => [key, list(entry?.[key])]))
    };
  }
  function mapCoordinate(value, min, max) {
    if (value == null || (typeof value !== 'number' && typeof value !== 'string') || String(value).trim() === '') return null;
    const number = Number(value);
    return Number.isFinite(number) && number >= min && number <= max ? number : null;
  }
  function cleanDestination(entry) {
    const lat = mapCoordinate(entry?.latitude, 26, 31), lon = mapCoordinate(entry?.longitude, 80, 89);
    return {
      name: text(entry?.name, 160),
      category: owns(regionCategories, entry?.category) ? entry.category : 'classic',
      description: text(entry?.description, 2500), duration: text(entry?.duration, 120),
      season: text(entry?.season, 120), bestFor: text(entry?.bestFor, 300),
      highlights: list(entry?.highlights), photo: imageUrl(entry?.photo), hidden: entry?.hidden === true,
      story: text(entry?.story, 2500), travelNotes: text(entry?.travelNotes, 1800),
      mapLabel: text(entry?.mapLabel, 160), latitude: lat !== null && lon !== null ? lat : null,
      longitude: lat !== null && lon !== null ? lon : null,
      related: Array.isArray(entry?.related) ? [...new Set(entry.related.slice(0, 12).filter(id => typeof id === 'string' && /^[a-z0-9-]{1,120}$/.test(id)))].slice(0, 3) : []
    };
  }
  function packageComplete(entry) {
    return Boolean(entry.name && entry.subtitle && entry.overview && entry.location && entry.duration && entry.photo);
  }
  function destinationComplete(entry) {
    return Boolean(entry.name && entry.description && entry.duration && entry.season && entry.bestFor && entry.photo);
  }
  function publishable(content) {
    const packages = Object.create(null), destinations = Object.create(null);
    for (const [id, entry] of Object.entries(content.packages || {})) {
      if (entry.hidden) continue;
      if (!packageComplete(entry)) throw new Error('Complete the name, description, overview, duration, location and photo for “' + (entry.name || id) + '”, or hide it before publishing.');
      packages[id] = entry;
    }
    for (const [id, entry] of Object.entries(content.destinations || {})) {
      if (entry.hidden && !builtinDestinations.has(id)) continue;
      if (!destinationComplete(entry)) throw new Error('Complete the name, description, duration, season, best for and photo for “' + (entry.name || id) + '”, or hide it before publishing.');
      destinations[id] = entry;
    }
    const home = cleanHome(content.home);
    const builtins = window.experienceDataV2 ? new Set(Object.values(window.experienceDataV2).flatMap(group => (group.items || []).map(item => item.id))) : null;
    validateFeatured(home, packages, builtins);
    for (const story of home.guestStories) {
      if ((story.featured || story.gallery) && (!story.approved || !story.photo || !story.alt)) throw new Error('To publish a guest story, confirm guest permission and add a photo and photo description.');
    }
    home.guestStories = publicGalleryStories(home.guestStories);
    return { ...content, home, packages, destinations, journal:publicJournal(content.journal,true) };
  }

  function imageUrl(value) {
    if (typeof value !== 'string' || value.length > 1500) return '';
    try {
      const url = new URL(value, location.origin);
      const local = value.startsWith('/') && url.origin === location.origin
        && /^\/(assets\/images|photos)\//.test(url.pathname);
      if (!local && (!/^https:\/\//i.test(value) || url.username || url.password)) return '';
      return (local ? url.pathname + url.search : url.href).replace(/'/g, '%27');
    } catch {
      return '';
    }
  }

  function text(value, limit) {
    return typeof value === 'string' ? value.trim().slice(0, limit) : '';
  }

  function readPayload(raw) {
    const content = { design: {}, home: cleanHome(null), experiences: Object.create(null), packages: Object.create(null), destinations: Object.create(null), journal: Object.create(null) };
    if (typeof raw !== 'string' || raw.length > 200000) return content;
    const data = JSON.parse(raw);
    const design = data?.design;
    content.home = cleanHome(data?.home);
    content.journal = cleanJournal(data?.journal);
    content.design = {
      heading: text(design?.heading, 120),
      subtitle: text(design?.subtitle, 300),
      photo: imageUrl(design?.photo),
      position: photoPosition(design?.position),
      theme: themes.has(design?.theme) ? design.theme : 'forest'
    };
    for (const [id, entry] of Object.entries(data?.experiences || {})) {
      if (!/^[a-z0-9-]{1,120}$/.test(id) || !entry) continue;
      content.experiences[id] = cleanExperience(entry);
    }
    for (const [id, entry] of Object.entries(data?.packages || {})) {
      if (customId.test(id) && !reservedIds.has(id) && entry && owns(packageCategories, entry.category)) content.packages[id] = cleanPackage(entry);
    }
    for (const [id, entry] of Object.entries(data?.destinations || {})) {
      if ((builtinDestinations.has(id) || (customId.test(id) && !reservedIds.has(id))) && entry && owns(regionCategories, entry.category)) {
        content.destinations[id] = cleanDestination(entry);
        if (builtinDestinations.has(id)) content.destinations[id].hidden = false;
      }
    }
    return content;
  }

  function applyExperiences(content) {
    for (const category of Object.values(window.experienceDataV2 || {})) {
      for (const item of category.items || []) {
        const entry = content?.experiences?.[item.id];
        if (!entry) continue;
        if (entry.photo) {
          item.image = entry.photo;
          item.gallery = [entry.photo, ...(item.gallery || []).filter(photo => photo !== entry.photo)].slice(0, 3);
          item.imageAlt = entry.alt || item.name;
        } else if (entry.alt) {
          item.imageAlt = entry.alt;
        }
        if (entry.gallery?.length) item.gallery = [...new Set([item.image, ...entry.gallery].filter(Boolean))].slice(0, 3);
        if (entry.itinerary.length) item.itinerary = entry.itinerary;
        for (const key of Object.keys(experienceFields)) {
          if (entry[key]) item[key] = entry[key];
        }
      }
    }
    const catalog = window.experienceDataV2 || {};
    const used = new Set(Object.values(catalog).flatMap(group => (group.items || []).map(item => item.id)));
    for (const [id, entry] of Object.entries(content?.packages || {})) {
      if (entry.hidden || !packageComplete(entry) || used.has(id) || !catalog[entry.category]) continue;
      const item = {
        id, name: entry.name, subtitle: entry.subtitle, overview: entry.overview,
        image: entry.photo, imageAlt: entry.alt || entry.name, gallery: [...new Set([entry.photo, ...(entry.gallery || [])])].slice(0, 3), accommodation: entry.accommodation || '',
        duration: entry.duration, location: entry.location, style: entry.style || packageCategories[entry.category],
        season: entry.season || 'Confirm with us', difficulty: entry.difficulty || 'Confirm with us',
        groupSize: entry.groupSize || 'Flexible', itinerary: entry.itinerary,
        price: 'Request Quote', pricing: { mode: 'quote', currency: 'USD', amount: null },
        ...Object.fromEntries(listFields.map(key => [key, entry[key] || []]))
      };
      catalog[entry.category].items.unshift(item);
      used.add(id);
    }
  }

  function publicDestinations(content) {
    return Object.entries(content?.destinations || {}).filter(([, entry]) => !entry.hidden && destinationComplete(entry))
      .map(([slug, entry]) => ({ ...entry, slug, type: regionCategories[entry.category] }));
  }
  function applyDesign(content) {
    if (!content) return;
    const { heading, subtitle, photo, theme, position } = content.design;
    if (theme) document.body.dataset.riganTheme = theme;
    if (document.body.dataset.riganPage !== 'home') return;
    const hero = document.querySelector('.hero');
    if (position) hero.style.backgroundPosition = position;
    if (heading) {
      // Keep the existing accent span when the editor supplies a second line.
      const [firstLine, ...rest] = heading.split('\n');
      const title = hero.querySelector('h1');
      title.textContent = firstLine;
      if (rest.length) {
        const accent = document.createElement('span');
        accent.textContent = rest.join(' ');
        title.append(document.createElement('br'), accent);
      }
    }
    if (subtitle) hero.querySelector('.hero-content > p').textContent = subtitle;
    if (photo) {
      const image = new Image();
      image.onload = () => hero.style.setProperty('--home-hero-photo', `url(${JSON.stringify(photo)})`);
      image.src = photo;
    }
    for (const link of document.querySelectorAll('.home-featured-image')) {
      const id = new URL(link.href).searchParams.get('experience');
      const entry = content.experiences[id];
      if (!entry?.photo) continue;
      const replacement = new Image();
      replacement.onload = () => {
        const current = link.querySelector('img');
        current.src = entry.photo;
        if (entry.alt) current.alt = entry.alt;
      };
      replacement.src = entry.photo;
    }
  }

  async function loadPublished() {
    try {
      const response = await fetch('https://firestore.googleapis.com/v1/projects/rigan-9d5cc/databases/(default)/documents/siteContent/published', {
        signal: AbortSignal.timeout(1500)
      });
      if (!response.ok) return null;
      return readPayload((await response.json()).fields?.payload?.stringValue);
    } catch {
      return null;
    }
  }

  window.riganContent = { photoPosition, imageUrl, readPayload, applyExperiences, experienceFields, packageCategories, regionCategories, listFields, availableId, cleanPackage, cleanDestination, destinationComplete, publishable, publicDestinations, homeBlocks, homeSections, defaultFeatured, cleanHome, featuredIds, validateFeatured, cleanGuestStory, cleanGuestStories, publishedGuestStories, publicGalleryStories, guestStoryLimit, journalLimit, journalLocales, journalFields, cleanJournalArticle, cleanJournal, journalEditionComplete, publicJournal };
  window.riganContentReady = loadPublished();
  document.addEventListener('DOMContentLoaded', async () => {
    if (document.body.dataset.riganPage) applyDesign(await window.riganContentReady);
  });
})();



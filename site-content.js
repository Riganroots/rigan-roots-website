/* The published overrides are optional. Bundled content remains the fallback. */
(function () {
  const themes = new Set(['forest', 'clay', 'slate']);

  const experienceFields = Object.freeze({"subtitle":300,"overview":2500,"duration":120,"location":160,"style":160,"season":120,"difficulty":120,"groupSize":120});

  const packageCategories = Object.freeze({signature:'Signature experiences',village:'Village stays',trek:'Trekking packages',food:'Food experiences',culture:'Culture & heritage',wellness:'Wellness',festival:'Festivals',adventure:'Adventure'});
  const regionCategories = Object.freeze({classic:'Classic Nepal',basecamp:'Himalayan Base Camps',hidden:'Hidden Trails & Remote Valleys',culture:'Culture, Heritage & Villages',wildlife:'Wildlife, Wetlands & Terai',farwest:'Far-West Nepal'});
  // Allowlisted homepage fields; the existing markup remains the fallback.
  const homeBlocks = Object.freeze({"search":{"label":"Search heading","title":"Find your Nepal experience"},"featured":{"label":"Featured experiences heading","title":"Signature Experiences"},"discover":{"label":"Experience categories section","title":"What Moves You?","description":"Start with what moves you — mountain trails, village life, food, living culture, quiet places or a journey beyond the familiar."},"people":{"label":"People and stories feature","title":"Come for Nepal.\nRemember its people.","description":"Mountains may bring you here, but the moments that stay are often smaller: tea in a family kitchen, a village path walked with a local guide, a festival shared rather than watched, and stories you could never find in a guidebook.","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto/rigan/home/farmers.jpg.jpg"},"regions":{"label":"Regions heading","title":"Unique Places, Deeper Stories"},"moments":{"label":"Moments heading","title":"Nepal is more than one view.","description":"Move between mountains, kitchens, sacred places, villages and celebrations — each one revealing a different Nepal."},"journey":{"label":"Region story feature","title":"Every region tells a different story.","description":"Choose sacred Kathmandu, the Annapurna foothills, Everest country, Chitwan's lowlands, Mustang's high desert or the remote landscapes of Dolpo. We will help connect the places into a journey that makes sense for you.","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg"},"philosophy":{"label":"Travel philosophy","title":"Travel should leave you with more than photographs — it should leave you with people, stories and a deeper connection to Nepal.","description":"That is the kind of journey we build at Rigan Roots & Routes.","photo":"/assets/images/treks/poon-hill.webp"},"planning":{"label":"Trip planning heading","title":"How we plan your trip"},"category-1":{"label":"Category tile: Trekking","title":"Trekking","description":"Walk into the Himalayas →","photo":"/assets/images/treks/annapurna-base-camp.jpg"},"category-2":{"label":"Category tile: Village Life","title":"Village Life","description":"Share everyday Nepal →","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto/rigan/home/farmers.jpg.jpg"},"category-3":{"label":"Category tile: Food & Stories","title":"Food & Stories","description":"Meet Nepal around the table →","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/home/daal%20bhaat.jpg.jpg"},"category-4":{"label":"Category tile: Living Culture","title":"Living Culture","description":"Traditions that still breathe →","photo":"/assets/images/culture/cultural-journey.jpg"},"category-5":{"label":"Category tile: Festivals","title":"Festivals","description":"Celebrate with Nepal →","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg"},"category-6":{"label":"Category tile: Wellness","title":"Wellness","description":"Slow down and reconnect →","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg"},"category-7":{"label":"Category tile: Adventure","title":"Adventure","description":"Move through Nepal →","photo":"/assets/images/adventures/biking-nepal.jpg"},"category-8":{"label":"Category tile: Hidden Nepal","title":"Hidden Nepal","description":"Go beyond the familiar →","photo":"/assets/images/regions/shey-phoksundo.jpg"},"region-photo-1":{"label":"Region photo: Kathmandu Valley","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-900,q-82,f-auto/rigan/home/kathmandu.jpg.jpg"},"region-photo-2":{"label":"Region photo: Pokhara & Annapurna","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-2000,q-84,f-auto,fo-auto/rigan/home/Background.jpg.jpg"},"region-photo-3":{"label":"Region photo: Everest Region","photo":"/assets/images/treks/everest-view-trek.jpg"},"region-photo-4":{"label":"Region photo: Chitwan","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg"},"region-photo-5":{"label":"Region photo: Lumbini","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg"},"region-photo-6":{"label":"Region photo: Upper Mustang","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg"},"region-photo-7":{"label":"Region photo: Dolpo & Phoksundo","photo":"/assets/images/regions/shey-phoksundo.jpg"},"moment-1":{"label":"Moment tile: Mountain Mornings","title":"Mountain Mornings","photo":"/assets/images/treks/poon-hill.webp"},"moment-2":{"label":"Moment tile: Food Shared Together","title":"Food Shared Together","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/momo.jpg.jpg"},"moment-3":{"label":"Moment tile: Living Festivals","title":"Living Festivals","photo":"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg"},"moment-4":{"label":"Moment tile: Hidden Nepal","title":"Hidden Nepal","photo":"/assets/images/regions/shey-phoksundo.jpg"}});
  const homeSections = Object.freeze({"search":"Search","featured":"Featured experiences","discover":"Experience categories","people":"People and stories","regions":"Regions","moments":"Moments","journey":"Region story","philosophy":"Travel philosophy","planning":"Trip planning"});
  const defaultFeatured = Object.freeze(['marriage-in-nepal','live-like-a-nepali','women-guided-trek']);
  function cleanHome(raw) {
    const blocks = Object.create(null);
    for (const [key, config] of Object.entries(homeBlocks)) {
      const entry = raw?.blocks?.[key];
      if (!entry) continue;
      const cleaned = {};
      if (owns(config,'title')) cleaned.title = text(entry.title, 180);
      if (owns(config,'description')) cleaned.description = text(entry.description, 800);
      if (owns(config,'photo')) cleaned.photo = imageUrl(entry.photo);
      if (Object.values(cleaned).some(Boolean)) blocks[key] = cleaned;
    }
    const featured = defaultFeatured.map((_, index) => {
      const id = raw?.featured?.[index];
      return typeof id === 'string' && /^[a-z0-9-]{1,120}$/.test(id) ? id : '';
    });
    const hidden = Array.isArray(raw?.hidden) ? Object.keys(homeSections).filter(key => raw.hidden.includes(key)) : [];
    return { blocks, featured, hidden };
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
  function cleanDestination(entry) {
    return {
      name: text(entry?.name, 160),
      category: owns(regionCategories, entry?.category) ? entry.category : 'classic',
      description: text(entry?.description, 2500), duration: text(entry?.duration, 120),
      season: text(entry?.season, 120), bestFor: text(entry?.bestFor, 300),
      highlights: list(entry?.highlights), photo: imageUrl(entry?.photo), hidden: entry?.hidden === true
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
      if (entry.hidden) continue;
      if (!destinationComplete(entry)) throw new Error('Complete the name, description, duration, season, best for and photo for “' + (entry.name || id) + '”, or hide it before publishing.');
      destinations[id] = entry;
    }
    const home = cleanHome(content.home);
    const builtins = window.experienceDataV2 ? new Set(Object.values(window.experienceDataV2).flatMap(group => (group.items || []).map(item => item.id))) : null;
    validateFeatured(home, packages, builtins);
    return { ...content, home, packages, destinations };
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
    const content = { design: {}, home: cleanHome(null), experiences: Object.create(null), packages: Object.create(null), destinations: Object.create(null) };
    if (typeof raw !== 'string' || raw.length > 200000) return content;
    const data = JSON.parse(raw);
    const design = data?.design;
    content.home = cleanHome(data?.home);
    content.design = {
      heading: text(design?.heading, 120),
      subtitle: text(design?.subtitle, 300),
      photo: imageUrl(design?.photo),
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
      if (customId.test(id) && !reservedIds.has(id) && entry && owns(regionCategories, entry.category)) content.destinations[id] = cleanDestination(entry);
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
        image: entry.photo, imageAlt: entry.alt || entry.name, gallery: [entry.photo],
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
    const { heading, subtitle, photo, theme } = content.design;
    if (theme) document.body.dataset.riganTheme = theme;
    if (document.body.dataset.riganPage !== 'home') return;
    const hero = document.querySelector('.hero');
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

  window.riganContent = { imageUrl, readPayload, applyExperiences, experienceFields, packageCategories, regionCategories, listFields, availableId, cleanPackage, cleanDestination, publishable, publicDestinations, homeBlocks, homeSections, defaultFeatured, cleanHome, featuredIds, validateFeatured };
  window.riganContentReady = loadPublished();
  document.addEventListener('DOMContentLoaded', async () => {
    if (document.body.dataset.riganPage) applyDesign(await window.riganContentReady);
  });
})();

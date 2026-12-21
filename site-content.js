/* The published overrides are optional. Bundled content remains the fallback. */
(function () {
  const themes = new Set(['forest', 'clay', 'slate']);

  const experienceFields = Object.freeze({"subtitle":300,"overview":2500,"duration":120,"location":160,"style":160,"season":120,"difficulty":120,"groupSize":120});

  const packageCategories = Object.freeze({signature:'Signature experiences',village:'Village stays',trek:'Trekking packages',food:'Food experiences',culture:'Culture & heritage',wellness:'Wellness',festival:'Festivals',adventure:'Adventure'});
  const regionCategories = Object.freeze({classic:'Classic Nepal',basecamp:'Himalayan Base Camps',hidden:'Hidden Trails & Remote Valleys',culture:'Culture, Heritage & Villages',wildlife:'Wildlife, Wetlands & Terai',farwest:'Far-West Nepal'});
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
    return { ...content, packages, destinations };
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
    const content = { design: {}, experiences: Object.create(null), packages: Object.create(null), destinations: Object.create(null) };
    if (typeof raw !== 'string' || raw.length > 200000) return content;
    const data = JSON.parse(raw);
    const design = data?.design;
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

  window.riganContent = { imageUrl, readPayload, applyExperiences, experienceFields, packageCategories, regionCategories, listFields, availableId, cleanPackage, cleanDestination, publishable, publicDestinations };
  window.riganContentReady = loadPublished();
  document.addEventListener('DOMContentLoaded', async () => {
    if (document.body.dataset.riganPage) applyDesign(await window.riganContentReady);
  });
})();

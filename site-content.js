/* The published overrides are optional. Bundled content remains the fallback. */
(function () {
  const themes = new Set(['forest', 'clay', 'slate']);

  const experienceFields = Object.freeze({"subtitle":300,"overview":2500,"duration":120,"location":160,"style":160,"season":120,"difficulty":120,"groupSize":120});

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
    const content = { design: {}, experiences: Object.create(null) };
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
      const cleaned = content.experiences[id] = {
        photo: imageUrl(entry.photo),
        alt: text(entry.alt, 180),
        itinerary: Array.isArray(entry.itinerary) ? entry.itinerary.slice(0, 60).map(step => ({
          day: text(step?.day, 120),
          text: text(step?.text, 2000)
        })).filter(step => step.day) : []
      };
      for (const [key, limit] of Object.entries(experienceFields)) {
        const value = text(entry[key], limit);
        if (value) cleaned[key] = value;
      }
    }
    return content;
  }

  function applyExperiences(content) {
    for (const category of Object.values(window.experienceDataV2 || {})) {
      for (const item of category.items || []) {
        const entry = content?.experiences[item.id];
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

  window.riganContent = { imageUrl, readPayload, applyExperiences, experienceFields };
  window.riganContentReady = loadPublished();
  document.addEventListener('DOMContentLoaded', async () => {
    if (document.body.dataset.riganPage) applyDesign(await window.riganContentReady);
  });
})();

/* Homepage manager: use the existing editorial layout and safe content overrides. */
(function () {
  function setText(node, value) {
    if (!node || !value) return;
    const lines = value.split('\n');
    node.replaceChildren(document.createTextNode(lines[0]));
    for (const line of lines.slice(1)) node.append(document.createElement('br'), document.createTextNode(line));
  }
  function changeBackground(node, url) {
    if (!node || !url) return;
    const image = new Image();
    image.onload = () => { node.style.backgroundImage = 'url(' + JSON.stringify(url) + ')'; };
    image.src = url;
  }
  function loadCatalog() {
    if (window.experienceDataV2) return Promise.resolve(true);
    return new Promise(resolve => {
      const script = document.createElement('script');
      script.src = '/experience-data-v2.js';
      script.onload = () => resolve(Boolean(window.experienceDataV2));
      script.onerror = () => resolve(false);
      document.head.append(script);
    });
  }
  function setPhoto(card, entry) {
    const url = window.riganContent.imageUrl(entry?.photo || entry?.image);
    if (!url) return;
    const image = card.querySelector('img');
    if (!image) return;
    // Keep a valid bundled photo until the replacement actually loads.
    const replacement = new Image();
    replacement.onload = () => {
      image.src = url;
      image.alt = entry.alt || entry.imageAlt || '';
    };
    replacement.src = url;
  }
  function updateCard(card, item, slot) {
    const name = item.name;
    const path = '/experiences/detail/?experience=' + encodeURIComponent(item.id);
    const imageLink = card.querySelector('.home-featured-image');
    const heading = card.querySelector('h3');
    const titleLink = heading.querySelector('a');
    const details = card.querySelector('.home-featured-detail');
    const enquire = card.querySelector('.home-featured-enquiry');
    heading.id = 'home-featured-position-' + (slot + 1);
    card.setAttribute('aria-labelledby', heading.id);
    for (const link of [imageLink, titleLink, details]) link.href = path;
    imageLink.setAttribute('aria-label', 'View details for ' + name);
    titleLink.textContent = name;
    details.setAttribute('aria-label', 'See details for ' + name);
    enquire.href = '/plan/?experience=' + encodeURIComponent(item.id) + '#planForm';
    enquire.textContent = 'Enquire about this experience';
    enquire.removeAttribute('target');
    enquire.removeAttribute('rel');
    enquire.setAttribute('aria-label', 'Enquire about ' + name);
    card.querySelector('.home-featured-copy > p').textContent = item.subtitle || item.overview || 'Plan a personalized experience in Nepal.';
    const values = card.querySelectorAll('.home-featured-facts dd');
    values[0].textContent = item.location || 'Nepal';
    values[1].textContent = item.duration || 'Flexible';
    values[2].textContent = (Array.isArray(item.bestFor) ? item.bestFor.slice(0,2).join(', ') : item.bestFor) || item.style || 'Ask us';
    // A generic Nepal fallback avoids displaying the previous card's unrelated photo.
    const img = card.querySelector('img');
    img.src = '/assets/images/hero-boudhanath.webp';
    img.alt = '';
    setPhoto(card, item);
  }
  async function updateFeatured(content) {
    if (!content.home.featured.some(Boolean) || content.home.hidden.includes('featured')) return;
    const grid = document.querySelector('.home-featured-grid');
    if (!grid) return;
    const originals = Array.from(grid.querySelectorAll('.home-featured-card'));
    if (originals.length !== 3) return;
    const schema = window.riganContent;
    const chosen = schema.featuredIds(content.home);
    if (new Set(chosen).size !== chosen.length) return;
    // Only fetch the catalog when the homepage uses a custom featured selection.
    if (!await loadCatalog()) return;
    schema.applyExperiences(content);
    const catalog = new Map(Object.values(window.experienceDataV2).flatMap(group => (group.items || []).map(item => [item.id,item])));
    const replacements = chosen.map((id, index) => {
      const originalIndex = schema.defaultFeatured.indexOf(id);
      if (originalIndex !== -1) {
        const card = originals[originalIndex].cloneNode(true);
        const heading = card.querySelector('h3');
        heading.id = 'home-featured-position-' + (index + 1);
        card.setAttribute('aria-labelledby',heading.id);
        if (content.experiences[id]?.photo) setPhoto(card,content.experiences[id]);
        return card;
      }
      const item = catalog.get(id);
      if (!item) return null;
      const card = originals[index].cloneNode(true);
      updateCard(card,item,index);
      return card;
    });
    // Keep the original homepage intact if a selection is no longer available.
    if (replacements.every(Boolean)) grid.replaceChildren(...replacements);
  }
  document.addEventListener('DOMContentLoaded', async () => {
    const content = await window.riganContentReady;
    if (!content?.home || !window.riganContent?.featuredIds) return;
    const home = content.home;
    for (const section of document.querySelectorAll('[data-home-section]')) {
      section.hidden = home.hidden.includes(section.dataset.homeSection);
    }
    for (const block of document.querySelectorAll('[data-home-block]')) {
      const entry = home.blocks[block.dataset.homeBlock];
      if (!entry) continue;
      setText(block.querySelector('[data-home-title]'),entry.title);
      setText(block.querySelector('[data-home-description]'),entry.description);
      changeBackground(block.matches('[data-home-photo]') ? block : block.querySelector('[data-home-photo]'), entry.photo);
    }
    await updateFeatured(content);
  });
})();

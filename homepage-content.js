/* Homepage manager: use the existing editorial layout and safe content overrides. */
(function () {
  function setText(node, value) {
    if (!node || !value) return;
    const lines = value.split('\n');
    node.replaceChildren(document.createTextNode(lines[0]));
    for (const line of lines.slice(1)) node.append(document.createElement('br'), document.createTextNode(line));
  }
  // Keep canonical originals in admin content. Versioned copies are only presentation candidates.
  const localSources = Object.freeze({
    "/assets/images/adventures/biking-nepal.jpg": "/assets/images/adventures/biking-nepal-home-v1-320.webp 320w, /assets/images/adventures/biking-nepal-home-v1-640.webp 640w, /assets/images/adventures/biking-nepal-home-v1-800.webp 800w, /assets/images/adventures/biking-nepal.jpg 1066w",
    "/assets/images/culture/cultural-journey.jpg": "/assets/images/culture/cultural-journey-home-v1-320.webp 320w, /assets/images/culture/cultural-journey-home-v1-640.webp 640w, /assets/images/culture/cultural-journey-home-v1-800.webp 800w, /assets/images/culture/cultural-journey.jpg 1600w",
    "/assets/images/experiences/himalayan-village.jpg": "/assets/images/experiences/himalayan-village-home-v1-320.webp 320w, /assets/images/experiences/himalayan-village-home-v1-640.webp 640w, /assets/images/experiences/himalayan-village-home-v1-800.webp 800w, /assets/images/experiences/himalayan-village.jpg 1600w",
    "/assets/images/regions/pokhara.jpg": "/assets/images/regions/pokhara-home-v1-320.webp 320w, /assets/images/regions/pokhara-home-v1-640.webp 640w, /assets/images/regions/pokhara-home-v1-800.webp 800w, /assets/images/regions/pokhara.jpg 960w",
    "/assets/images/regions/shey-phoksundo.jpg": "/assets/images/regions/shey-phoksundo-home-v1-320.webp 320w, /assets/images/regions/shey-phoksundo-home-v1-640.webp 640w, /assets/images/regions/shey-phoksundo-home-v1-800.webp 800w, /assets/images/regions/shey-phoksundo.jpg 1066w",
    "/assets/images/treks/annapurna-base-camp.jpg": "/assets/images/treks/annapurna-base-camp-home-v1-320.webp 320w, /assets/images/treks/annapurna-base-camp-home-v1-640.webp 640w, /assets/images/treks/annapurna-base-camp-home-v1-800.webp 800w, /assets/images/treks/annapurna-base-camp.jpg 1600w",
    "/assets/images/treks/everest-view-trek.jpg": "/assets/images/treks/everest-view-trek-home-v1-320.webp 320w, /assets/images/treks/everest-view-trek-home-v1-640.webp 640w, /assets/images/treks/everest-view-trek-home-v1-800.webp 800w, /assets/images/treks/everest-view-trek.jpg 1200w"
  });
  // Limit responsive transformations to width-only URLs in our ImageKit account.
  // Other approved media URLs retain their exact original transformations.
  function responsiveSources(url) {
    if (Object.hasOwn(localSources,url)) return localSources[url];
    const match = /^https:\/\/ik\.imagekit\.io\/hl26wgmok\/tr:w-(\d+)(?:,(?:q-\d+|f-auto|fo-auto))*\//.exec(url);
    if (!match) return '';
    const cap = Number(match[1]);
    return [...new Set([320,480,640,800,960,1280,cap].filter(width => width <= cap))]
      .sort((a,b) => a-b).map(width => url.replace(/\/tr:w-\d+/, '/tr:w-' + width) + ' ' + width + 'w').join(', ');
  }
  const pendingPhoto = new WeakMap();
  function updatePhoto(image, url, alt) {
    if (!image || !url) return;
    if (image.getAttribute('src') === url) {
      if (typeof alt === 'string') image.alt = alt;
      return;
    }
    // Capture the original bundled image; if a published photo fails, restore it.
    const previous = pendingPhoto.get(image);
    if (previous) image.removeEventListener('error',previous.onError);
    const original = previous?.original || Object.fromEntries(['src','srcset','sizes','alt'].map(name=>[name,image.getAttribute(name)]));
    const onError = () => {
      pendingPhoto.delete(image);
      for (const name of ['sizes','srcset','src','alt']) {
        if (original[name] === null) image.removeAttribute(name);
        else image.setAttribute(name,original[name]);
      }
    };
    pendingPhoto.set(image,{original,onError});
    image.addEventListener('error',onError,{once:true});
    const sources = responsiveSources(url);
    if (sources) {
      image.sizes = image.dataset.photoSizes || '100vw';
      image.srcset = sources;
    } else {
      image.removeAttribute('srcset');
      image.removeAttribute('sizes');
    }
    if (typeof alt === 'string') image.alt = alt;
    image.src = url;
  }
  function changeBackground(node, url) {
    if (!node || !url) return;
    updatePhoto(node.querySelector('.home-lazy-photo'), url);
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
    updatePhoto(card.querySelector('img'),url,entry.alt || entry.imageAlt || '');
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
    img.removeAttribute('srcset');
    img.removeAttribute('sizes');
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
  function renderGuestStories(stories,lang='en') {
    const section=document.getElementById('guest-stories'),grid=document.getElementById('guestStoriesGrid');
    if(!section || !grid) return;
    const approved=window.riganContent.publishedGuestStories(stories);
    const gallery=window.riganContent.publicGalleryStories(stories);
    const link=document.getElementById('guestGalleryLink');
    if(link) link.textContent=({ja:'お客様の写真ギャラリーを見る',de:'Zur Gästegalerie'})[lang] || 'Explore the guest gallery';
    const title=document.getElementById('guestStoriesTitle');
    title.textContent=({ja:'お客様の旅の思い出',de:'Reisegeschichten unserer Gäste'})[lang] || 'Guest stories';
    const cards=approved.map(story=>{
      const card=document.createElement('figure');card.className='home-guest-card';
      const frame=document.createElement('div');frame.className='home-guest-frame';
      const image=document.createElement('img');image.alt=story.alt;image.loading='lazy';image.decoding='async';
      const sources=responsiveSources(story.photo);
      if(sources){image.sizes='(max-width: 580px) 95vw, (max-width: 900px) 48vw, 33vw';image.srcset=sources;}
      image.src=story.photo;
      frame.append(image);card.append(frame);
      const caption=document.createElement('figcaption');
      const localized=key=>story[lang+key[0].toUpperCase()+key.slice(1)] || story[key];
      for(const [tag,css,key] of [['p','guest-destination','destination'],['p','guest-caption','caption'],['blockquote','guest-quote','quote'],['p','guest-name','name']]) {
        const value=localized(key);if(!value)continue;
        const node=document.createElement(tag);node.className=css;node.textContent=value;caption.append(node);
      }
      if(caption.childNodes.length) card.append(caption);
      return card;
    });
    grid.replaceChildren(...cards);grid.hidden=!cards.length;section.hidden=!gallery.length;
  }
  // These calls to action have distinct destinations; keep all labels language-aware.
  const storyLinks={
    en:{people:'Explore village experiences ↗',story:'Read our story ↗'},
    de:{people:'Dorferlebnisse entdecken ↗',story:'Unsere Geschichte lesen ↗'},
    ja:{people:'村の暮らしを体験する ↗',story:'私たちの物語を読む ↗'},
    hi:{people:'गाँव के अनुभव देखें ↗',story:'हमारी कहानी पढ़ें ↗'},
    es:{people:'Explorar experiencias en aldeas ↗',story:'Leer nuestra historia ↗'}
  };
  function localizeStoryLinks(){
    const lang=(document.documentElement.lang||'en').split('-')[0],copy=storyLinks[lang]||storyLinks.en;
    for (const link of document.querySelectorAll('[data-home-story-link]')) link.textContent=copy[link.dataset.homeStoryLink];
    const footerLink=document.getElementById('homeGalleryFooterLink');
    if(footerLink) footerLink.textContent=({en:'Guest gallery',ja:'お客様の写真ギャラリー',de:'Gästegalerie',hi:'अतिथि फोटो गैलरी',es:'Galería de viajeros'})[lang] || 'Guest gallery';
  }
  document.addEventListener('DOMContentLoaded',localizeStoryLinks);
  document.addEventListener('rigan:languagechange',localizeStoryLinks);

  document.addEventListener('DOMContentLoaded', async () => {
    const schema = window.riganContent;
    const content = await window.riganContentReady || schema.readPayload('{}');
    const home = content.home;
    renderGuestStories(home.guestStories,document.documentElement.lang);
    for (const section of document.querySelectorAll('[data-home-section]')) {
      section.hidden = home.hidden.includes(section.dataset.homeSection);
    }
    const baseBlocks = new Map();
    for (const block of document.querySelectorAll('[data-home-block]')) {
      const key = block.dataset.homeBlock;
      const entry = home.blocks[key];
      const config = schema.homeBlocks[key] || {};
      const title = block.querySelector('[data-home-title]'), description = block.querySelector('[data-home-description]');
      const base = {title:entry?.title || config.title || title?.textContent,description:entry?.description || config.description || description?.textContent};
      baseBlocks.set(block,base);
      setText(title,base.title);
      setText(description,base.description);
      const photoNode = block.matches('[data-home-photo]') ? block : block.querySelector('[data-home-photo]');
      changeBackground(photoNode, entry?.photo);
      const photoImage = photoNode?.querySelector('.home-lazy-photo');
      if (photoImage && entry?.position) photoImage.style.objectPosition = schema.photoPosition(entry.position) || 'center';
    }
    await updateFeatured(content);
    // Apply published cover overrides to the final card selection without eager preloads.
    for (const card of document.querySelectorAll('.home-featured-card')) {
      const link = card.querySelector('.home-featured-image');
      const id = new URL(link.href).searchParams.get('experience');
      if (content.experiences[id]?.photo) setPhoto(card,content.experiences[id]);
    }
    const baseHero = {heading:content.design.heading || 'Nepal, beyond\nthe expected.',subtitle:content.design.subtitle || 'From the quiet of the Himalayas to the warmth of a Nepali home, discover a country through the people who know it best.'};
    const baseCards = Array.from(document.querySelectorAll('.home-featured-card')).map(card=>{
      const link=card.querySelector('.home-featured-detail'), title=card.querySelector('h3 a'), description=card.querySelector('.home-featured-copy > p');
      const facts=Array.from(card.querySelectorAll('.home-featured-facts dd'));
      return {card,id:new URL(link.href).searchParams.get('experience'),title,description,facts,name:title.textContent,subtitle:description.textContent,values:facts.map(node=>node.textContent)};
    });
    const regionTiles=Array.from(document.querySelectorAll('[data-home-block^="region-photo-"]')).map(tile=>({id:new URL(tile.href).searchParams.get('region'),node:tile.querySelector('span'),name:tile.querySelector('span')?.textContent}));
    let version=0;
    async function translateHome(){
      const request=++version;
      const locale=await window.RiganTranslations.load();
      if(request!==version)return;
      renderGuestStories(home.guestStories,locale.lang);
      const hero=window.RiganTranslations.hero(baseHero,content,locale);
      const heading=document.querySelector('.hero h1');
      if(hero.heading===baseHero.heading){
        const [first,...rest]=baseHero.heading.split('\n');
        heading.replaceChildren(document.createTextNode(first));
        if(rest.length){const accent=document.createElement('span');accent.textContent=rest.join(' ');heading.append(document.createElement('br'),accent);}
      }else setText(heading,hero.heading);
      setText(document.querySelector('.hero-content > p'),hero.subtitle);
      for(const [block,base] of baseBlocks){
        const value=window.RiganTranslations.home(base,content,locale,block.dataset.homeBlock);
        setText(block.querySelector('[data-home-title]'),value.title);
        setText(block.querySelector('[data-home-description]'),value.description);
      }
      for(const tile of regionTiles) {
        setText(tile.node,locale.data.destinations[tile.id]?.name || locale.defaults.destinations?.[tile.id]?.name || tile.name);
      }
      for(const entry of baseCards){
        const localized=window.RiganTranslations.experience({id:entry.id,name:entry.name,subtitle:entry.subtitle,location:entry.values[0],duration:entry.values[1]},content,locale);
        setText(entry.title,localized.name);setText(entry.description,localized.subtitle);
        setText(entry.facts[0],localized.location);setText(entry.facts[1],localized.duration);
        setText(entry.facts[2],Array.isArray(localized.bestFor)?localized.bestFor.slice(0,2).join(', '):entry.values[2]);
      }
    }
    document.addEventListener('rigan:languagechange',translateHome);
    await translateHome();
  });
})();


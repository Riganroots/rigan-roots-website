(function () {
  'use strict';
  const $ = id => document.getElementById(id);
  const put = (id,value) => { $(id).textContent = value || ''; };
  const paths = id => '/experiences/detail/?experience=' + encodeURIComponent(id);
  function showError() {
    put('destination-status', 'This destination is unavailable. ');
    const link = document.createElement('a');
    link.href = '/regions/';
    link.textContent = 'Browse all destinations';
    $('destination-status').append(link);
  }
  function makeCard(item) {
    const link = document.createElement('a');
    link.className = 'destination-experience';
    link.href = paths(item.id);
    const url = window.riganContent.imageUrl(item.image);
    if (url) {
      const img = document.createElement('img');
      img.src = url;
      img.alt = item.imageAlt || item.name;
      img.loading = 'lazy';
      img.decoding = 'async';
      link.append(img);
    }
    const body = document.createElement('div');
    const title = document.createElement('h3');
    title.textContent = item.name;
    const facts = document.createElement('p');
    facts.textContent = [item.duration,item.location].filter(Boolean).join(' · ');
    const action = document.createElement('span');
    action.textContent = 'View journey →';
    body.append(title,facts,action);
    link.append(body);
    return link;
  }
  document.addEventListener('DOMContentLoaded', async () => {
    try {
      const published = await window.riganContentReady;
      const schema = window.riganContent;
      const raw = new URLSearchParams(location.search).get('region');
      const slug = Object.hasOwn(window.RiganRegions.aliases,raw) ? window.RiganRegions.aliases[raw] : raw;
      const region = window.RiganRegions.resolve(published,schema).find(item => item.slug === slug);
      if (!region) { showError(); return; }
      schema.applyExperiences(published);
      const catalog = new Map(Object.values(window.experienceDataV2 || {}).flatMap(group => (group.items || []).map(item => [item.id,item])));
      const related = (region.related || []).map(id => catalog.get(id)).filter(Boolean);
      const title = region.name + ' | Rigan Roots & Routes';
      document.title = title;
      document.querySelector('meta[name="description"]').content = region.description.slice(0,160);
      const canonical = new URL('/regions/detail/?region=' + encodeURIComponent(region.slug),location.origin).href;
      document.querySelector('link[rel="canonical"]').href = canonical;
      for (const [key,value] of Object.entries({title,description:region.description.slice(0,160),image:new URL(region.photo,location.origin).href,url:canonical})) {
        document.querySelector('meta[property="og:'+key+'"]').content = value;
      }
      const cover = $('destination-cover');
      cover.addEventListener('error',()=>{cover.hidden = true;},{once:true});
      cover.src = schema.imageUrl(region.photo);
      // Existing library covers may be illustrative; avoid claiming an unverified subject.
      cover.alt = '';
      for (const [key,value] of Object.entries({name:region.name,category:region.type,duration:region.duration,season:region.season,'best-for':region.bestFor,description:region.description,story:region.story})) put('destination-'+key,value);
      put('overview-name',region.name);
      $('destination-story-section').hidden = !region.story;
      for (const highlight of region.highlights || []) {
        const li = document.createElement('li');
        li.textContent = highlight;
        $('destination-highlights-list').append(li);
      }
      $('destination-highlights-empty').hidden = Boolean(region.highlights?.length);
      if (region.travelNotes) put('destination-travel-notes',region.travelNotes);
      $('destination-map-link').href = window.RiganRegions.mapLink(region);
      const mapUrl = window.RiganRegions.embedMap(region);
      if (mapUrl) {
        put('map-caption','Reference point: '+(region.mapLabel || region.name)+'. This is an area reference, not a trekking or driving route.');
        const frame = document.createElement('iframe');
        frame.title = 'Interactive map of '+(region.mapLabel || region.name);
        frame.loading = 'lazy';
        frame.referrerPolicy = 'no-referrer';
        frame.src = mapUrl;
        $('destination-map-frame').append(frame);
        $('destination-map-frame').hidden = false;
      }
      $('destination-related').replaceChildren(...related.map(makeCard));
      $('destination-related-empty').hidden = Boolean(related.length);
      const plan = '/plan/?region=' + encodeURIComponent(region.slug);
      $('hero-plan').href = plan;
      $('aside-plan').href = plan;
      $('destination-whatsapp').href = 'https://wa.me/' + (String(window.riganSiteConfig?.phoneInternational || '9779843322695').replace(/\D/g,'')) + '?text=' + encodeURIComponent('Hello Rigan Roots & Routes! I would like to plan a private journey to '+region.name+'.');
      $('destination-status').hidden = true;
      $('destination-guide').hidden = false;
    } catch (error) {
      console.error('Destination guide unavailable',error);
      showError();
    }
  });
})();

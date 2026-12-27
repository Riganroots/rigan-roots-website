/* Responsive media for public catalog and detail pages. Canonical URLs are
   unchanged in the admin, published documents, links and SEO metadata. */
(function () {
  'use strict';
  const widths = Object.freeze({
    '/assets/images/adventures/biking-nepal.jpg':1066,
    '/assets/images/culture/cultural-journey.jpg':1600,
    '/assets/images/experiences/himalayan-village.jpg':1600,
    '/assets/images/regions/pokhara.jpg':960,
    '/assets/images/regions/shey-phoksundo.jpg':1066,
    '/assets/images/treks/annapurna-base-camp.jpg':1600,
    '/assets/images/treks/everest-view-trek.jpg':1200
  });
  const cardSizes = '(max-width: 740px) 95vw, (max-width: 1050px) 48vw, 33vw';
  function sources(url) {
    if (typeof url !== 'string' || /\s/.test(url)) return '';
    if (Object.hasOwn(widths,url)) {
      return [320,640,800].map(w=>url.replace(/\.jpg$/, '-home-v1-'+w+'.webp')+' '+w+'w')
        .concat(url+' '+widths[url]+'w').join(', ');
    }
    // Transform only the established width-only URLs in Rigan's own account.
    const match = /^https:\/\/ik\.imagekit\.io\/hl26wgmok\/tr:w-(\d+)(?:,(?:q-\d+|f-auto|fo-auto))*\//.exec(url);
    if (!match) return '';
    const cap=Number(match[1]);
    if (!Number.isSafeInteger(cap) || cap<1) return '';
    return [...new Set([320,480,640,800,960,1280,cap].filter(w=>w<=cap))]
      .sort((a,b)=>a-b).map(w=>url.replace(/\/tr:w-\d+/, '/tr:w-'+w)+' '+w+'w').join(', ');
  }
  const escape = s => String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  function attrs(url,sizes=cardSizes) {
    const candidates=sources(url);
    return candidates ? 'sizes="'+escape(sizes)+'" srcset="'+escape(candidates)+'"' : '';
  }
  function assign(img,url,sizes=cardSizes) {
    const candidates=sources(url);
    if (candidates) { img.sizes=sizes;img.srcset=candidates; }
    else { img.removeAttribute('sizes');img.removeAttribute('srcset'); }
    if (url) img.src=url;
    else img.removeAttribute('src');
  }
  function recover(img,mode='fallback') {
    if (img.hasAttribute('srcset')) {
      // The original src is still present; let the browser retry it first.
      const failedOriginal = img.currentSrc === img.src;
      img.removeAttribute('sizes');img.removeAttribute('srcset');
      if (!failedOriginal) return;
    }
    img.onerror=null;
    if (mode==='remove') {img.remove();return;}
    if (mode==='hide') {img.hidden=true;return;}
    const fallback='/assets/images/hero-boudhanath.webp';
    if (img.getAttribute('src')!==fallback) img.src=fallback;
  }
  window.RiganCatalogMedia=Object.freeze({sources,attrs,assign,recover,cardSizes});
})();

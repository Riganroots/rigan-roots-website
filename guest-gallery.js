/* Show only permission-confirmed stories from the published website payload. */
(function(){
  const copy={
    en:{title:'Guest stories & photographs',intro:'Discover Nepal through the memories of people who have explored it with us. Photographs and testimonials are shared with permission.',loading:'Loading guest stories…',empty:'Guest stories will appear here as they are shared with permission.',unavailable:'Guest stories are temporarily unavailable.',retry:'Try again',plan:'Plan your own Nepal journey',planCopy:'Tell us what you would love to experience. We will help shape a journey around you.',cta:'Plan your trip',footer:'Guest gallery',photoError:'This photograph could not be loaded.'},
    de:{title:'Reisegeschichten und Fotos unserer Gäste',intro:'Entdecken Sie Nepal durch die Erinnerungen unserer Gäste. Fotos und Erfahrungsberichte werden mit ihrer Erlaubnis veröffentlicht.',loading:'Reisegeschichten werden geladen…',empty:'Hier erscheinen Reisegeschichten, sobald die Gäste der Veröffentlichung zugestimmt haben.',unavailable:'Die Reisegeschichten sind vorübergehend nicht verfügbar.',retry:'Erneut versuchen',plan:'Planen Sie Ihre eigene Nepalreise',planCopy:'Erzählen Sie uns, was Sie erleben möchten. Wir gestalten eine Reise nach Ihren Wünschen.',cta:'Reise planen',footer:'Gästegalerie',photoError:'Dieses Foto konnte nicht geladen werden.'},
    ja:{title:'お客様の旅の思い出と写真',intro:'私たちとネパールを旅したお客様の思い出を通して、ネパールの魅力を感じてください。写真とご感想はご本人の許可を得て掲載しています。',loading:'お客様の旅の思い出を読み込んでいます…',empty:'掲載の許可をいただいたお客様の旅の思い出を、こちらで順次ご紹介します。',unavailable:'現在、お客様の旅の思い出を表示できません。',retry:'再試行',plan:'あなただけのネパール旅行を計画しませんか',planCopy:'体験したいことをお聞かせください。ご希望に合わせて旅をご提案します。',cta:'旅行を計画する',footer:'お客様の写真ギャラリー',photoError:'この写真を読み込めませんでした。'}
  };
  document.addEventListener('DOMContentLoaded',()=>{
    const byId=id=>document.getElementById(id);
    const grid=byId('guestGalleryGrid'),status=byId('galleryStatus'),retry=byId('galleryRetryArea');
    let state='loading',stories=[];
    function render(){
      const lang=(document.documentElement.lang||'en').split('-')[0],t=copy[lang]||copy.en;
      for(const [id,key] of Object.entries({galleryTitle:'title',galleryIntro:'intro',galleryRetry:'retry',galleryPlanTitle:'plan',galleryPlanCopy:'planCopy',galleryPlanLink:'cta',galleryFooterLink:'footer'})){byId(id).textContent=t[key];}
      document.title=t.title+' | Rigan Roots & Routes';
      const cards=stories.map(story=>{
        const card=document.createElement('figure');card.className='guest-gallery-card';
        const frame=document.createElement('div');frame.className='guest-gallery-frame';
        const img=document.createElement('img');img.alt=story.alt;img.loading='lazy';img.decoding='async';
        const error=document.createElement('p');error.className='guest-photo-error';error.hidden=true;error.textContent=t.photoError;
        img.addEventListener('error',()=>{img.hidden=true;error.hidden=false;},{once:true});
        frame.append(img,error);img.src=story.photo;card.append(frame);
        const caption=document.createElement('figcaption');
        for(const [tag,key] of [['p','destination'],['p','caption'],['blockquote','quote'],['p','name']]){
          const value=story[lang+key[0].toUpperCase()+key.slice(1)]||story[key];
          if(!value)continue;
          const node=document.createElement(tag);node.className='guest-gallery-'+key;node.textContent=value;caption.append(node);
        }
        if(caption.childNodes.length)card.append(caption);
        return card;
      });
      grid.replaceChildren(...cards);grid.hidden=!cards.length;
      status.hidden=cards.length>0;status.textContent=t[state==='ready'?'empty':state];
      retry.hidden=state!=='unavailable';
    }
    byId('galleryRetry').addEventListener('click',()=>location.reload());
    document.addEventListener('rigan:languagechange',render);
    render();
    Promise.resolve(window.riganContentReady).then(content=>{
      if(!content){state='unavailable';render();return;}
      stories=window.riganContent.publicGalleryStories(content.home.guestStories);state='ready';render();
    }).catch(()=>{state='unavailable';render();});
  });
})();

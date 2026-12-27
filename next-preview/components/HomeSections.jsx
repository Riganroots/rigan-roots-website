// Static server components migrated from the existing homepage. No live admin data in this prototype.
import Photo from "./Photo";

export function Hero() {
  return (
<section className={"hero"} aria-label={"Private journeys through Nepal"}>
  <div className={"hero-content"}>
    <div className={"hero-eyebrow caption-1"}>Private journeys in Nepal</div>
    <h1 className={"heading-1"}>Nepal, beyond<br /><span>the expected.</span></h1>
    <p className={"body-3"}>From the quiet of the Himalayas to the warmth of a Nepali home, discover a country through the people who know it best.</p>
    <div className={"hero-buttons"}><a href={"https://riganrootsroutes.com/plan/#planForm"} className={"btn btn-green button-md"}>Plan your private journey <span aria-hidden={"true"}>↗</span></a></div>
    <div className={"hero-proof caption-2"}>Based in Kathmandu · Personalized itineraries · Request a quotation</div>
  </div>
</section>
  );
}

export function JourneyFinder() {
  return (
<section className={"home-search"} data-home-section={"search"} data-home-block={"search"} aria-labelledby={"homeSearchTitle"}>
  <div className={"home-search-inner"}>
    <div className={"journey-finder-intro"}>
      <span className={"editorial-kicker"}>Your Nepal, your way</span>
      <h2 data-home-title="" id={"homeSearchTitle"}>What would you love to experience?</h2>
      <p data-home-description="">Choose a place and an interest to discover journeys that suit you. We can help shape any of them around your travel plans.</p>
    </div>
    <div className={"journey-finder-panel"}>
      <form action={"https://riganrootsroutes.com/experiences/#experience-results"} method={"get"} className={"journey-finder-form"} aria-labelledby={"homeSearchTitle"}>
        <input type={"hidden"} name={"scope"} value={"category"} />
        <label>Where would you like to go?
          <select name={"search"} aria-label={"Preferred destination"}>
            <option value="">Anywhere in Nepal</option>
            <option value={"Kathmandu"}>Kathmandu Valley</option>
            <option value={"Annapurna"}>Pokhara &amp; Annapurna</option>
            <option value={"Everest"}>Everest region</option>
            <option value={"Chitwan"}>Chitwan</option>
            <option value={"Lumbini"}>Lumbini</option>
            <option value={"Mustang"}>Mustang</option>
            <option value={"Dolpo"}>Dolpo</option>
            <option value={"Langtang"}>Langtang</option>
          </select>
        </label>
        <label>What inspires you?
          <select name={"category"} aria-label={"Travel interest"}>
            <option value={"signature"}>Signature experiences</option>
            <option value={"trek"}>Himalayan trekking</option>
            <option value={"culture"}>Culture &amp; heritage</option>
            <option value={"food"}>Food &amp; gastronomy</option>
            <option value={"village"}>Village life</option>
            <option value={"wellness"}>Wellness &amp; reflection</option>
            <option value={"festival"}>Festivals &amp; traditions</option>
            <option value={"adventure"}>Adventure</option>
          </select>
        </label>
        <button type={"submit"}>Discover matching journeys <span aria-hidden={"true"}>↗</span></button>
      </form>
      <form className={"journey-keyword-form"} action={"https://riganrootsroutes.com/experiences/#experience-results"} method={"get"} role={"search"}>
        <label className={"home-search-label"} htmlFor={"homeExperienceSearch"}>Already have a journey in mind?</label>
        <div className={"home-search-fields"}>
          <input type={"search"} id={"homeExperienceSearch"} name={"search"} placeholder={"Everest, food walk, wedding…"} required={true} />
          <button type={"submit"}>Search</button>
        </div>
      </form>
      <p className={"journey-finder-help"}>Not sure yet? <a href={"https://riganrootsroutes.com/plan/#planForm"}>Let us plan a private journey with you.</a></p>
    </div>
  </div>
</section>
  );
}

export function Destinations() {
  return (
<section className={"home-regions"} data-home-section={"regions"} data-home-block={"regions"} aria-labelledby={"homeRegionsTitle"}>
  <div className={"home-section-row"}>
    <div>
      
      <h2 data-home-title="" id={"homeRegionsTitle"}>Explore by destination</h2>
    </div>
    <a className={"text-link"} href={"https://riganrootsroutes.com/regions/"}>All destinations ↗</a>
  </div>
  <div className={"home-region-strip"}>
    <a data-home-block={"region-photo-1"} data-home-photo="" href={"https://riganrootsroutes.com/regions/?region=kathmandu-valley"}><Photo className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-900,q-82,f-auto/rigan/home/kathmandu.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-82,f-auto/rigan/home/kathmandu.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-82,f-auto/rigan/home/kathmandu.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-82,f-auto/rigan/home/kathmandu.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-800,q-82,f-auto/rigan/home/kathmandu.jpg.jpg 800w, https://ik.imagekit.io/hl26wgmok/tr:w-900,q-82,f-auto/rigan/home/kathmandu.jpg.jpg 900w"} sizes={"(max-width: 900px) 95vw, 50vw"} data-photo-sizes={"(max-width: 900px) 95vw, 50vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><span>Kathmandu Valley</span></a>
    <a data-home-block={"region-photo-2"} data-home-photo="" href={"https://riganrootsroutes.com/regions/?region=pokhara-annapurna"}><Photo className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-2000,q-84,f-auto,fo-auto/rigan/home/Background.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-84,f-auto,fo-auto/rigan/home/Background.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-84,f-auto,fo-auto/rigan/home/Background.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-84,f-auto,fo-auto/rigan/home/Background.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-800,q-84,f-auto,fo-auto/rigan/home/Background.jpg.jpg 800w, https://ik.imagekit.io/hl26wgmok/tr:w-960,q-84,f-auto,fo-auto/rigan/home/Background.jpg.jpg 960w, https://ik.imagekit.io/hl26wgmok/tr:w-1280,q-84,f-auto,fo-auto/rigan/home/Background.jpg.jpg 1280w, https://ik.imagekit.io/hl26wgmok/tr:w-2000,q-84,f-auto,fo-auto/rigan/home/Background.jpg.jpg 2000w"} sizes={"(max-width: 370px) 95vw, (max-width: 900px) 48vw, 25vw"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 900px) 48vw, 25vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><span>Pokhara &amp; Annapurna</span></a>
    <a data-home-block={"region-photo-3"} data-home-photo="" href={"https://riganrootsroutes.com/regions/?region=everest-region"}><Photo className={"home-lazy-photo"} src={"/assets/images/treks/everest-view-trek.jpg"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 900px) 48vw, 25vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><span>Everest Region</span></a>
    <a data-home-block={"region-photo-4"} data-home-photo="" href={"https://riganrootsroutes.com/regions/?region=chitwan-national-park"}><Photo className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg 700w"} sizes={"(max-width: 370px) 95vw, (max-width: 900px) 48vw, 25vw"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 900px) 48vw, 25vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><span>Chitwan</span></a>
    <a data-home-block={"region-photo-5"} data-home-photo="" href={"https://riganrootsroutes.com/regions/?region=lumbini"}><Photo className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg 700w"} sizes={"(max-width: 370px) 95vw, (max-width: 900px) 48vw, 25vw"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 900px) 48vw, 25vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><span>Lumbini</span></a>
    <a data-home-block={"region-photo-6"} data-home-photo="" href={"https://riganrootsroutes.com/regions/?region=upper-mustang"}><Photo className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg 700w"} sizes={"(max-width: 370px) 95vw, (max-width: 900px) 48vw, 25vw"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 900px) 48vw, 25vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><span>Upper Mustang</span></a>
    <a data-home-block={"region-photo-7"} data-home-photo="" href={"https://riganrootsroutes.com/regions/?region=shey-phoksundo"}><Photo className={"home-lazy-photo"} src={"/assets/images/regions/shey-phoksundo.jpg"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 900px) 48vw, 25vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><span>Dolpo &amp; Phoksundo</span></a>
  </div>
</section>
  );
}

export function SignatureJourneys() {
  return (
<section className={"home-featured"} data-home-section={"featured"} data-home-block={"featured"} aria-labelledby={"featuredExperiences"}>
  <div className={"home-featured-inner"}>
    <div className={"home-section-row"}>
      <h2 data-home-title="" id={"featuredExperiences"}>Signature journeys</h2>
      <a className={"text-link"} href={"https://riganrootsroutes.com/experiences/?category=signature#experience-results"}>All signature journeys ↗</a>
    </div>
    <div className={"home-featured-grid"}>
      <article className={"home-featured-card"} aria-labelledby={"signature-marriage-in-nepal"}>
        <a className={"home-featured-image"} href={"https://riganrootsroutes.com/experiences/detail/?experience=marriage-in-nepal"} aria-label={"View details for Marriage in Nepal"}>
          <Photo src={"/assets/images/regions/pokhara.jpg"} alt={""} width={960} height={640} loading={"lazy"} decoding={"async"} fetchPriority={"low"} data-photo-sizes={"(max-width: 700px) 95vw, (max-width: 900px) 48vw, 33vw"} />
        </a>
        <div className={"home-featured-copy"}>
          <h3 id={"signature-marriage-in-nepal"}><a href={"https://riganrootsroutes.com/experiences/detail/?experience=marriage-in-nepal"}>Marriage in Nepal</a></h3>
          <p>Plan a ceremony in a heritage courtyard or a celebration by the lake.</p>
          <dl className={"home-featured-facts"}>
            <div><dt>Where</dt><dd>Kathmandu Valley or Pokhara</dd></div>
            <div><dt>Duration</dt><dd>Flexible</dd></div>
            <div><dt>Best for</dt><dd>Couples and wedding guests</dd></div>
          </dl>
          <div className={"home-featured-actions"}>
            <a className={"home-featured-enquiry"} href={"https://riganrootsroutes.com/plan/?experience=marriage-in-nepal#planForm"} aria-label={"Request a quotation for Marriage in Nepal"}>Request quotation</a>
            <a className={"home-featured-detail"} href={"https://riganrootsroutes.com/experiences/detail/?experience=marriage-in-nepal"} aria-label={"See details for Marriage in Nepal"}>Explore journey ↗</a>
          </div>
        </div>
      </article>
      <article className={"home-featured-card"} aria-labelledby={"signature-live-like-a-nepali"}>
        <a className={"home-featured-image"} href={"https://riganrootsroutes.com/experiences/detail/?experience=live-like-a-nepali"} aria-label={"View details for Live Like a Nepali"}>
          <Photo src={"/assets/images/experiences/himalayan-village.jpg"} alt={""} width={1600} height={1066} loading={"lazy"} decoding={"async"} fetchPriority={"low"} data-photo-sizes={"(max-width: 700px) 95vw, (max-width: 900px) 48vw, 33vw"} />
        </a>
        <div className={"home-featured-copy"}>
          <h3 id={"signature-live-like-a-nepali"}><a href={"https://riganrootsroutes.com/experiences/detail/?experience=live-like-a-nepali"}>Live Like a Nepali</a></h3>
          <p>Stay with a local family, share home cooked meals and spend time in the village.</p>
          <dl className={"home-featured-facts"}>
            <div><dt>Where</dt><dd>Village stays in Nepal</dd></div>
            <div><dt>Duration</dt><dd>7 days</dd></div>
            <div><dt>Best for</dt><dd>Solo travellers, couples and families</dd></div>
          </dl>
          <div className={"home-featured-actions"}>
            <a className={"home-featured-enquiry"} href={"https://riganrootsroutes.com/plan/?experience=live-like-a-nepali#planForm"}>Request quotation</a>
            <a className={"home-featured-detail"} href={"https://riganrootsroutes.com/experiences/detail/?experience=live-like-a-nepali"} aria-label={"See details for Live Like a Nepali"}>Explore journey ↗</a>
          </div>
        </div>
      </article>
      <article className={"home-featured-card"} aria-labelledby={"signature-women-guided-trek"}>
        <a className={"home-featured-image"} href={"https://riganrootsroutes.com/experiences/detail/?experience=women-guided-trek"} aria-label={"View details for Women Guided Trek"}>
          <Photo src={"/assets/images/treks/poon-hill.webp"} alt={""} width={1080} height={608} loading={"lazy"} decoding={"async"} fetchPriority={"low"} data-photo-sizes={"(max-width: 700px) 95vw, (max-width: 900px) 48vw, 33vw"} />
        </a>
        <div className={"home-featured-copy"}>
          <h3 id={"signature-women-guided-trek"}><a href={"https://riganrootsroutes.com/experiences/detail/?experience=women-guided-trek"}>Women Guided Trek</a></h3>
          <p>Walk with a Nepali woman guide and choose a route that suits your experience.</p>
          <dl className={"home-featured-facts"}>
            <div><dt>Where</dt><dd>Annapurna or Langtang</dd></div>
            <div><dt>Duration</dt><dd>5–12 days</dd></div>
            <div><dt>Best for</dt><dd>Solo travellers and small groups</dd></div>
          </dl>
          <div className={"home-featured-actions"}>
            <a className={"home-featured-enquiry"} href={"https://riganrootsroutes.com/plan/?experience=women-guided-trek#planForm"}>Request quotation</a>
            <a className={"home-featured-detail"} href={"https://riganrootsroutes.com/experiences/detail/?experience=women-guided-trek"} aria-label={"See details for Women Guided Trek"}>Explore journey ↗</a>
          </div>
        </div>
      </article>
    </div>
  </div>
</section>
  );
}

export function Interests() {
  return (
<section className={"home-editorial"} data-home-section={"discover"} data-home-block={"discover"} aria-labelledby={"experienceWays"}>
  <div className={"editorial-head"}>
    
    <h2 data-home-title="" id={"experienceWays"}>Discover Nepal by interest</h2>
    <p data-home-description="">Find the side of Nepal that speaks to you.</p>
  </div>
  <div className={"editorial-categories"}>
    <a data-home-block={"category-1"} data-home-photo="" className={"editorial-cat"} href={"https://riganrootsroutes.com/experiences/?category=trek"}><Photo className={"home-lazy-photo"} src={"/assets/images/treks/annapurna-base-camp.jpg"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><div><strong data-home-title="">Trekking</strong><span data-home-description="">Walk into the Himalayas →</span></div></a>
    <a data-home-block={"category-2"} data-home-photo="" className={"editorial-cat"} href={"https://riganrootsroutes.com/experiences/?category=village"}><Photo className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto/rigan/home/farmers.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-82,f-auto/rigan/home/farmers.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-82,f-auto/rigan/home/farmers.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-82,f-auto/rigan/home/farmers.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-800,q-82,f-auto/rigan/home/farmers.jpg.jpg 800w, https://ik.imagekit.io/hl26wgmok/tr:w-960,q-82,f-auto/rigan/home/farmers.jpg.jpg 960w, https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto/rigan/home/farmers.jpg.jpg 1200w"} sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><div><strong data-home-title="">Village life</strong><span data-home-description="">Share everyday Nepal →</span></div></a>
    <a data-home-block={"category-3"} data-home-photo="" className={"editorial-cat"} href={"https://riganrootsroutes.com/experiences/?category=food"}><Photo className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/home/daal%20bhaat.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-82,f-auto,fo-auto/rigan/home/daal%20bhaat.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-82,f-auto,fo-auto/rigan/home/daal%20bhaat.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-82,f-auto,fo-auto/rigan/home/daal%20bhaat.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-800,q-82,f-auto,fo-auto/rigan/home/daal%20bhaat.jpg.jpg 800w, https://ik.imagekit.io/hl26wgmok/tr:w-960,q-82,f-auto,fo-auto/rigan/home/daal%20bhaat.jpg.jpg 960w, https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/home/daal%20bhaat.jpg.jpg 1100w"} sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><div><strong data-home-title="">Food &amp; gastronomy</strong><span data-home-description="">Meet Nepal around the table →</span></div></a>
    <a data-home-block={"category-4"} data-home-photo="" className={"editorial-cat"} href={"https://riganrootsroutes.com/experiences/?category=culture"}><Photo className={"home-lazy-photo"} src={"/assets/images/culture/cultural-journey.jpg"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><div><strong data-home-title="">Culture &amp; heritage</strong><span data-home-description="">Traditions that still breathe →</span></div></a>
    <a data-home-block={"category-5"} data-home-photo="" className={"editorial-cat"} href={"https://riganrootsroutes.com/experiences/?category=festival"}><Photo className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg 700w"} sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><div><strong data-home-title="">Festivals</strong><span data-home-description="">Celebrate with Nepal →</span></div></a>
    <a data-home-block={"category-6"} data-home-photo="" className={"editorial-cat"} href={"https://riganrootsroutes.com/experiences/?category=wellness"}><Photo className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg 700w"} sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><div><strong data-home-title="">Wellness</strong><span data-home-description="">Slow down and reconnect →</span></div></a>
    <a data-home-block={"category-7"} data-home-photo="" className={"editorial-cat"} href={"https://riganrootsroutes.com/experiences/?category=adventure"}><Photo className={"home-lazy-photo"} src={"/assets/images/adventures/biking-nepal.jpg"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><div><strong data-home-title="">Adventure</strong><span data-home-description="">Move through Nepal →</span></div></a>
    <a data-home-block={"category-8"} data-home-photo="" className={"editorial-cat"} href={"https://riganrootsroutes.com/experiences/?search=hidden-nepal"}><Photo className={"home-lazy-photo"} src={"/assets/images/regions/shey-phoksundo.jpg"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><div><strong data-home-title="">Remote landscapes</strong><span data-home-description="">Go beyond the familiar →</span></div></a>
    <a data-home-block={"category-9"} data-home-photo="" className={"editorial-cat"} href={"https://riganrootsroutes.com/regions/?region=chitwan-national-park"}><Photo className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg 700w"} sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><div><strong data-home-title="">Wildlife</strong><span data-home-description="">Explore the lowlands →</span></div></a>
  </div>
</section>
  );
}

export function People() {
  return (
<section className={"editorial-feature"} data-home-section={"people"} data-home-block={"people"}>
  <div className={"editorial-feature-grid"}>
    <div data-home-photo="" className={"editorial-feature-image"} role={"img"} aria-label={"Local life in Nepal"}><Photo className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto/rigan/home/farmers.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-82,f-auto/rigan/home/farmers.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-82,f-auto/rigan/home/farmers.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-82,f-auto/rigan/home/farmers.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-800,q-82,f-auto/rigan/home/farmers.jpg.jpg 800w, https://ik.imagekit.io/hl26wgmok/tr:w-960,q-82,f-auto/rigan/home/farmers.jpg.jpg 960w, https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto/rigan/home/farmers.jpg.jpg 1200w"} sizes={"(max-width: 700px) 95vw, 50vw"} data-photo-sizes={"(max-width: 700px) 95vw, 50vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /></div>
    <div className={"editorial-feature-copy"}>
      <span className={"editorial-kicker caption-1"}>Meet the people</span>
      <h2 data-home-title="">Every journey begins with a person.</h2>
      <p data-home-description="">Share tea in a family kitchen, walk beside a local guide or discover a craft through the hands of its maker. We believe the people you meet can be as memorable as the places you visit.</p>
      <a className={"text-link"} href={"https://riganrootsroutes.com/experiences/?category=village#experience-results"} data-home-story-link={"people"} data-no-translate="">Explore village experiences ↗</a>
    </div>
  </div>
</section>
  );
}

export function OurStory() {
  return (
<section className={"premium-story"} data-home-section={"story"} data-home-block={"story"} aria-labelledby={"riganStoryTitle"}>
  <div className={"premium-story-inner"}>
    <div><span className={"editorial-kicker caption-1"}>Our story</span><h2 data-home-title="" id={"riganStoryTitle"}>A name with roots.</h2></div>
    <div><p data-home-description="">Rigan takes its name from Rita and Ganesh, our parents. What began with family is at the heart of the journeys we imagine: meaningful connections, genuine encounters and a love for Nepal.</p><a className={"text-link"} href={"https://riganrootsroutes.com/about/"} data-home-story-link={"story"} data-no-translate="">Read our story ↗</a></div>
  </div>
</section>
  );
}

export function Philosophy() {
  return (
<section className={"home-testimonial"} data-home-section={"philosophy"} data-home-block={"philosophy"} aria-label={"Our travel philosophy"}>
  <div data-home-photo="" className={"testimonial-photo"} aria-hidden={"true"}><Photo className={"home-lazy-photo"} src={"/assets/images/treks/poon-hill.webp"} data-photo-sizes={"100vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /></div>
  <div className={"testimonial-copy"}>
    
    <blockquote data-home-title="">Nepal is not just a destination.<br />It’s a connection.</blockquote>
    <p data-home-description="">The Rigan philosophy</p>
  </div>
</section>
  );
}

export function ResponsibleTravel() {
  return (
<section className={"premium-responsible"} data-home-section={"responsible"} data-home-block={"responsible"} aria-labelledby={"responsibleTitle"}>
  <div className={"premium-responsible-inner"}><h2 data-home-title="" id={"responsibleTitle"}>Travel with care.</h2><p data-home-description="">Choose experiences that respect local traditions, give artisans and hosts space to tell their own stories, and help preserve the places we visit. Ask us how to make these choices part of your journey.</p><a className={"text-link"} href={"https://riganrootsroutes.com/plan/#planForm"}>Talk to us about your journey ↗</a></div>
</section>
  );
}

export function Landscapes() {
  return (
<section className={"editorial-feature"} data-home-section={"journey"} data-home-block={"journey"}>
  <div className={"editorial-feature-grid"}>
    <div className={"editorial-feature-copy"}>
      <span className={"editorial-kicker caption-1"}>The landscapes of Nepal</span>
      <h2 data-home-title="">From sacred cities to the high Himalayas.</h2>
      <p data-home-description="">Choose sacred Kathmandu, the Annapurna foothills, Everest country, Chitwan's lowlands, Mustang's high desert or the remote landscapes of Dolpo. We will help connect the places into a journey that makes sense for you.</p>
      <a className={"text-link"} href={"https://riganrootsroutes.com/regions/"}>Explore Nepal by region ↗</a>
    </div>
    <div data-home-photo="" className={"editorial-feature-image"} role={"img"} aria-label={"Upper Mustang landscape"}><Photo className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg 700w"} sizes={"(max-width: 700px) 95vw, 50vw"} data-photo-sizes={"(max-width: 700px) 95vw, 50vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /></div>
  </div>
</section>
  );
}

export function TravelInspiration() {
  return (
<section className={"moments-editorial"} data-home-section={"moments"} data-home-block={"moments"}>
  <div className={"editorial-head"}>
    
    <h2 data-home-title="">Travel inspiration</h2>
    <p data-home-description="">Explore the places, traditions and moments that can shape your journey.</p>
    <a className={"text-link"} href={"https://riganrootsroutes.com/journal/"} data-journal-link="">Travel journal</a>
  </div>
  <div className={"moments-grid"}>
    <a data-home-block={"moment-1"} data-home-photo="" className={"moment moment-large"} href={"https://riganrootsroutes.com/regions/?region=pokhara-annapurna"}><Photo className={"home-lazy-photo"} src={"/assets/images/treks/poon-hill.webp"} data-photo-sizes={"(max-width: 700px) 95vw, 50vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><span data-home-title="">Mountain Mornings</span></a>
    <a data-home-block={"moment-2"} data-home-photo="" className={"moment moment-wide"} href={"https://riganrootsroutes.com/experiences/?category=food"}><Photo className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/momo.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-80,f-auto,fo-auto/rigan/home/momo.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-80,f-auto,fo-auto/rigan/home/momo.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-80,f-auto,fo-auto/rigan/home/momo.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/momo.jpg.jpg 700w"} sizes={"(max-width: 700px) 95vw, 50vw"} data-photo-sizes={"(max-width: 700px) 95vw, 50vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><span data-home-title="">Food Shared Together</span></a>
    <a data-home-block={"moment-3"} data-home-photo="" className={"moment"} href={"https://riganrootsroutes.com/experiences/?category=festival"}><Photo className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg 700w"} sizes={"(max-width: 700px) 95vw, 50vw"} data-photo-sizes={"(max-width: 700px) 95vw, 50vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><span data-home-title="">Living Festivals</span></a>
    <a data-home-block={"moment-4"} data-home-photo="" className={"moment"} href={"https://riganrootsroutes.com/regions/?region=shey-phoksundo"}><Photo className={"home-lazy-photo"} src={"/assets/images/regions/shey-phoksundo.jpg"} data-photo-sizes={"(max-width: 700px) 95vw, 50vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><span data-home-title="">Hidden Nepal</span></a>
  </div>
</section>
  );
}

export function PlanJourney() {
  return (
<section className={"home-final"} data-home-section={"planning"} data-home-block={"planning"} aria-labelledby={"homePlanningTitle"}>
  <h2 data-home-title="" id={"homePlanningTitle"}>Plan your private journey</h2>
  <ol className={"home-planning-steps"}>
    <li><strong>Share your plans</strong><span>Tell us when you’d like to travel, who’s coming and what you want to do.</span></li>
    <li><strong>Get a route and a quote</strong><span>We’ll suggest an itinerary and explain what’s included.</span></li>
    <li><strong>Review the details</strong><span>Ask questions or request changes before confirming your trip.</span></li>
  </ol>
  <div className={"hero-buttons"}>
    <a href={"https://riganrootsroutes.com/plan/#planForm"} className={"btn btn-green"}>Plan your private journey ↗</a>
  </div>
</section>
  );
}

export function Footer() {
  return (
<footer className={"rigan-footer"}>
  <div className={"rigan-footer-inner"}>
    <div>
      <a className={"rigan-footer-brand"} href={"/"}>Rigan Roots &amp; Routes</a>
      <p>Nepal journeys through people, culture, and landscapes.</p>
    </div>
    <div>
      <h2>Explore</h2>
      <div className={"rigan-footer-links"}>
        <a href={"https://riganrootsroutes.com/experiences/"}>Experiences</a>
        <a href={"https://riganrootsroutes.com/regions/"}>Regions</a>
        <a href={"https://riganrootsroutes.com/work-with-us/"}>Work With Us</a>
        <a href={"https://riganrootsroutes.com/partners/"} data-partnership-link="">Travel trade partnerships</a>
        <a href={"https://riganrootsroutes.com/about/"}>Our Story</a>
        <a href={"https://riganrootsroutes.com/journal/"} data-journal-link="">Travel journal</a>
        <a href={"https://riganrootsroutes.com/private-journeys/"}>Custom Nepal itineraries</a>
        <a href={"https://riganrootsroutes.com/private-journeys/de/"} lang={"de"}>Individuelle Nepalreisen</a>
        <a href={"https://riganrootsroutes.com/private-journeys/ja/"} lang={"ja"}>ネパール個人旅行</a>
        <a href={"https://riganrootsroutes.com/plan/"}>Plan My Trip</a>
        <a href={"https://riganrootsroutes.com/contact/"}>Contact</a>
      </div>
    </div>
    <div>
      <h2>Get in touch</h2>
      <address>
        Kathmandu, Nepal<br />
        <a href={"tel:+9779843322695"}>+977 9843322695</a><br />
        <a href={"mailto:riganrootsroutes@gmail.com"}>riganrootsroutes@gmail.com</a>
      </address>
      <div className={"rigan-footer-social"}>
        <a href={"https://www.instagram.com/riganrootsandroutes/"} target={"_blank"} rel={"noopener noreferrer"}>Instagram</a>
        <a href={"https://www.facebook.com/profile.php?id=61573338796274&sk=about"} target={"_blank"} rel={"noopener noreferrer"}>Facebook</a>
        <a href={"https://www.tiktok.com/@riganrootsroutes"} target={"_blank"} rel={"noopener noreferrer"}>TikTok</a>
      </div>
    </div>
  </div>
  <div style={{"textAlign": "center", "padding": "8px 16px"}}><a href={"https://riganrootsroutes.com/privacy/"} style={{"color": "inherit", "textDecoration": "underline"}}>Privacy notice</a></div>
</footer>
  );
}

export function WhatsAppLink() {
  return (<a href={"https://wa.me/9779843322695?text=Hi%20Rigan%20Roots%20%26%20Routes,%20I%20want%20to%20plan%20a%20Nepal%20trip."} className={"whatsapp"} target={"_blank"} rel={"noopener noreferrer"}>
  <span>WhatsApp</span>
</a>);
}

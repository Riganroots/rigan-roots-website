// Server-rendered sections with small React islands for published content.
import { T, LocaleLink, LocaleTag, LocaleForm, DestinationName } from "./Locale";
import { Hero as PublishedHero, PublishedSection, PublishedText, PublishedImage, FeaturedGrid } from "./PublishedHome";

export function Hero() {
  return <PublishedHero>
    <div className={"hero-buttons"}><LocaleLink href={"https://riganrootsroutes.com/plan/#planForm"} className={"btn btn-green button-md"}><T>{"Plan your private journey"}</T>{" "}<span aria-hidden={"true"}>↗</span></LocaleLink></div>
    <div className={"hero-proof caption-2"}><T>{"Based in Kathmandu · Personalized itineraries · Request a quotation"}</T></div>
  </PublishedHero>;
}

export function JourneyFinder() {
  return (
<PublishedSection className={"home-search"} data-home-section={"search"} data-home-block={"search"} aria-labelledby={"homeSearchTitle"}>
  <div className={"home-search-inner"}>
    <div className={"journey-finder-intro"}>
      <span className={"editorial-kicker"}><T>{"Your Nepal, your way"}</T></span>
      <PublishedText as="h2" block="search" field="title" data-home-title="" id={"homeSearchTitle"}><T>{"What would you love to experience?"}</T></PublishedText>
      <PublishedText as="p" block="search" field="description" data-home-description=""><T>{"Choose a place and an interest to discover journeys that suit you. We can help shape any of them around your travel plans."}</T></PublishedText>
    </div>
    <div className={"journey-finder-panel"}>
      <LocaleForm action={"https://riganrootsroutes.com/experiences/#experience-results"} method={"get"} className={"journey-finder-form"} aria-labelledby={"homeSearchTitle"}>
        <input type={"hidden"} name={"scope"} value={"category"} />
        <label><T>{"Where would you like to go?"}</T><LocaleTag as="select" name={"search"} aria-label={"Preferred destination"}>
            <option value=""><T>{"Anywhere in Nepal"}</T></option>
            <option value={"Kathmandu"}><T>{"Kathmandu Valley"}</T></option>
            <option value={"Annapurna"}><T>{"Pokhara & Annapurna"}</T></option>
            <option value={"Everest"}><T>{"Everest region"}</T></option>
            <option value={"Chitwan"}><T>{"Chitwan"}</T></option>
            <option value={"Lumbini"}><T>{"Lumbini"}</T></option>
            <option value={"Mustang"}><T>{"Mustang"}</T></option>
            <option value={"Dolpo"}><T>{"Dolpo"}</T></option>
            <option value={"Langtang"}><T>{"Langtang"}</T></option>
          </LocaleTag>
        </label>
        <label><T>{"What inspires you?"}</T><LocaleTag as="select" name={"category"} aria-label={"Travel interest"}>
            <option value={"signature"}><T>{"Signature experiences"}</T></option>
            <option value={"trek"}><T>{"Himalayan trekking"}</T></option>
            <option value={"culture"}><T>{"Culture & heritage"}</T></option>
            <option value={"food"}><T>{"Food & gastronomy"}</T></option>
            <option value={"village"}><T>{"Village life"}</T></option>
            <option value={"wellness"}><T>{"Wellness & reflection"}</T></option>
            <option value={"festival"}><T>{"Festivals & traditions"}</T></option>
            <option value={"adventure"}><T>{"Adventure"}</T></option>
          </LocaleTag>
        </label>
        <button type={"submit"}><T>{"Discover matching journeys"}</T>{" "}<span aria-hidden={"true"}>↗</span></button>
      </LocaleForm>
      <LocaleForm className={"journey-keyword-form"} action={"https://riganrootsroutes.com/experiences/#experience-results"} method={"get"} role={"search"}>
        <label className={"home-search-label"} htmlFor={"homeExperienceSearch"}><T>{"Already have a journey in mind?"}</T></label>
        <div className={"home-search-fields"}>
          <LocaleTag as="input" type={"search"} id={"homeExperienceSearch"} name={"search"} placeholder={"Everest, food walk, wedding…"} required={true} />
          <button type={"submit"}><T>{"Search"}</T></button>
        </div>
      </LocaleForm>
      <p className={"journey-finder-help"}><T>{"Not sure yet?"}</T>{" "}<LocaleLink href={"https://riganrootsroutes.com/plan/#planForm"}><T>{"Let us plan a private journey with you."}</T></LocaleLink></p>
    </div>
  </div>
</PublishedSection>
  );
}

export function Destinations() {
  return (
<PublishedSection className={"home-regions"} data-home-section={"regions"} data-home-block={"regions"} aria-labelledby={"homeRegionsTitle"}>
  <div className={"home-section-row"}>
    <div>
      
      <PublishedText as="h2" block="regions" field="title" data-home-title="" id={"homeRegionsTitle"}><T>{"Explore by destination"}</T></PublishedText>
    </div>
    <LocaleLink className={"text-link"} href={"https://riganrootsroutes.com/regions/"}><T>{"All destinations ↗"}</T></LocaleLink>
  </div>
  <div className={"home-region-strip"}>
    <LocaleLink data-home-block={"region-photo-1"} data-home-photo="" href={"https://riganrootsroutes.com/regions/?region=kathmandu-valley"}><PublishedImage block="region-photo-1" className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-900,q-82,f-auto/rigan/home/kathmandu.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-82,f-auto/rigan/home/kathmandu.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-82,f-auto/rigan/home/kathmandu.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-82,f-auto/rigan/home/kathmandu.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-800,q-82,f-auto/rigan/home/kathmandu.jpg.jpg 800w, https://ik.imagekit.io/hl26wgmok/tr:w-900,q-82,f-auto/rigan/home/kathmandu.jpg.jpg 900w"} sizes={"(max-width: 900px) 95vw, 50vw"} data-photo-sizes={"(max-width: 900px) 95vw, 50vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><span><DestinationName id="kathmandu-valley">{"Kathmandu Valley"}</DestinationName></span></LocaleLink>
    <LocaleLink data-home-block={"region-photo-2"} data-home-photo="" href={"https://riganrootsroutes.com/regions/?region=pokhara-annapurna"}><PublishedImage block="region-photo-2" className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-2000,q-84,f-auto,fo-auto/rigan/home/Background.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-84,f-auto,fo-auto/rigan/home/Background.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-84,f-auto,fo-auto/rigan/home/Background.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-84,f-auto,fo-auto/rigan/home/Background.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-800,q-84,f-auto,fo-auto/rigan/home/Background.jpg.jpg 800w, https://ik.imagekit.io/hl26wgmok/tr:w-960,q-84,f-auto,fo-auto/rigan/home/Background.jpg.jpg 960w, https://ik.imagekit.io/hl26wgmok/tr:w-1280,q-84,f-auto,fo-auto/rigan/home/Background.jpg.jpg 1280w, https://ik.imagekit.io/hl26wgmok/tr:w-2000,q-84,f-auto,fo-auto/rigan/home/Background.jpg.jpg 2000w"} sizes={"(max-width: 370px) 95vw, (max-width: 900px) 48vw, 25vw"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 900px) 48vw, 25vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><span><DestinationName id="pokhara-annapurna">{"Pokhara & Annapurna"}</DestinationName></span></LocaleLink>
    <LocaleLink data-home-block={"region-photo-3"} data-home-photo="" href={"https://riganrootsroutes.com/regions/?region=everest-region"}><PublishedImage block="region-photo-3" className={"home-lazy-photo"} src={"/assets/images/treks/everest-view-trek.jpg"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 900px) 48vw, 25vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><span><DestinationName id="everest-region">{"Everest Region"}</DestinationName></span></LocaleLink>
    <LocaleLink data-home-block={"region-photo-4"} data-home-photo="" href={"https://riganrootsroutes.com/regions/?region=chitwan-national-park"}><PublishedImage block="region-photo-4" className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg 700w"} sizes={"(max-width: 370px) 95vw, (max-width: 900px) 48vw, 25vw"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 900px) 48vw, 25vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><span><DestinationName id="chitwan-national-park">{"Chitwan"}</DestinationName></span></LocaleLink>
    <LocaleLink data-home-block={"region-photo-5"} data-home-photo="" href={"https://riganrootsroutes.com/regions/?region=lumbini"}><PublishedImage block="region-photo-5" className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg 700w"} sizes={"(max-width: 370px) 95vw, (max-width: 900px) 48vw, 25vw"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 900px) 48vw, 25vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><span><DestinationName id="lumbini">{"Lumbini"}</DestinationName></span></LocaleLink>
    <LocaleLink data-home-block={"region-photo-6"} data-home-photo="" href={"https://riganrootsroutes.com/regions/?region=upper-mustang"}><PublishedImage block="region-photo-6" className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg 700w"} sizes={"(max-width: 370px) 95vw, (max-width: 900px) 48vw, 25vw"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 900px) 48vw, 25vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><span><DestinationName id="upper-mustang">{"Upper Mustang"}</DestinationName></span></LocaleLink>
    <LocaleLink data-home-block={"region-photo-7"} data-home-photo="" href={"https://riganrootsroutes.com/regions/?region=shey-phoksundo"}><PublishedImage block="region-photo-7" className={"home-lazy-photo"} src={"/assets/images/regions/shey-phoksundo.jpg"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 900px) 48vw, 25vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><span><DestinationName id="shey-phoksundo">{"Dolpo & Phoksundo"}</DestinationName></span></LocaleLink>
  </div>
</PublishedSection>
  );
}

export function SignatureJourneys() {
  return (
<PublishedSection className={"home-featured"} data-home-section={"featured"} data-home-block={"featured"} aria-labelledby={"featuredExperiences"}>
  <div className={"home-featured-inner"}>
    <div className={"home-section-row"}>
      <PublishedText as="h2" block="featured" field="title" data-home-title="" id={"featuredExperiences"}><T>{"Signature journeys"}</T></PublishedText>
      <LocaleLink className={"text-link"} href={"https://riganrootsroutes.com/experiences/?category=signature#experience-results"}><T>{"All signature journeys ↗"}</T></LocaleLink>
    </div>
    <FeaturedGrid />
  </div>
</PublishedSection>
  );
}

export function Interests() {
  return (
<PublishedSection className={"home-editorial"} data-home-section={"discover"} data-home-block={"discover"} aria-labelledby={"experienceWays"}>
  <div className={"editorial-head"}>
    
    <PublishedText as="h2" block="discover" field="title" data-home-title="" id={"experienceWays"}><T>{"Discover Nepal by interest"}</T></PublishedText>
    <PublishedText as="p" block="discover" field="description" data-home-description=""><T>{"Find the side of Nepal that speaks to you."}</T></PublishedText>
  </div>
  <div className={"editorial-categories"}>
    <LocaleLink data-home-block={"category-1"} data-home-photo="" className={"editorial-cat"} href={"https://riganrootsroutes.com/experiences/?category=trek"}><PublishedImage block="category-1" className={"home-lazy-photo"} src={"/assets/images/treks/annapurna-base-camp.jpg"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><div><PublishedText as="strong" block="category-1" field="title" data-home-title=""><T>{"Trekking"}</T></PublishedText><PublishedText as="span" block="category-1" field="description" data-home-description=""><T>{"Walk into the Himalayas →"}</T></PublishedText></div></LocaleLink>
    <LocaleLink data-home-block={"category-2"} data-home-photo="" className={"editorial-cat"} href={"https://riganrootsroutes.com/experiences/?category=village"}><PublishedImage block="category-2" className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto/rigan/home/farmers.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-82,f-auto/rigan/home/farmers.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-82,f-auto/rigan/home/farmers.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-82,f-auto/rigan/home/farmers.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-800,q-82,f-auto/rigan/home/farmers.jpg.jpg 800w, https://ik.imagekit.io/hl26wgmok/tr:w-960,q-82,f-auto/rigan/home/farmers.jpg.jpg 960w, https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto/rigan/home/farmers.jpg.jpg 1200w"} sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><div><PublishedText as="strong" block="category-2" field="title" data-home-title=""><T>{"Village life"}</T></PublishedText><PublishedText as="span" block="category-2" field="description" data-home-description=""><T>{"Share everyday Nepal →"}</T></PublishedText></div></LocaleLink>
    <LocaleLink data-home-block={"category-3"} data-home-photo="" className={"editorial-cat"} href={"https://riganrootsroutes.com/experiences/?category=food"}><PublishedImage block="category-3" className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/home/daal%20bhaat.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-82,f-auto,fo-auto/rigan/home/daal%20bhaat.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-82,f-auto,fo-auto/rigan/home/daal%20bhaat.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-82,f-auto,fo-auto/rigan/home/daal%20bhaat.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-800,q-82,f-auto,fo-auto/rigan/home/daal%20bhaat.jpg.jpg 800w, https://ik.imagekit.io/hl26wgmok/tr:w-960,q-82,f-auto,fo-auto/rigan/home/daal%20bhaat.jpg.jpg 960w, https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/home/daal%20bhaat.jpg.jpg 1100w"} sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><div><PublishedText as="strong" block="category-3" field="title" data-home-title=""><T>{"Food & gastronomy"}</T></PublishedText><PublishedText as="span" block="category-3" field="description" data-home-description=""><T>{"Meet Nepal around the table →"}</T></PublishedText></div></LocaleLink>
    <LocaleLink data-home-block={"category-4"} data-home-photo="" className={"editorial-cat"} href={"https://riganrootsroutes.com/experiences/?category=culture"}><PublishedImage block="category-4" className={"home-lazy-photo"} src={"/assets/images/culture/cultural-journey.jpg"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><div><PublishedText as="strong" block="category-4" field="title" data-home-title=""><T>{"Culture & heritage"}</T></PublishedText><PublishedText as="span" block="category-4" field="description" data-home-description=""><T>{"Traditions that still breathe →"}</T></PublishedText></div></LocaleLink>
    <LocaleLink data-home-block={"category-5"} data-home-photo="" className={"editorial-cat"} href={"https://riganrootsroutes.com/experiences/?category=festival"}><PublishedImage block="category-5" className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg 700w"} sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><div><PublishedText as="strong" block="category-5" field="title" data-home-title=""><T>{"Festivals"}</T></PublishedText><PublishedText as="span" block="category-5" field="description" data-home-description=""><T>{"Celebrate with Nepal →"}</T></PublishedText></div></LocaleLink>
    <LocaleLink data-home-block={"category-6"} data-home-photo="" className={"editorial-cat"} href={"https://riganrootsroutes.com/experiences/?category=wellness"}><PublishedImage block="category-6" className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/lumbini.jpg.jpg 700w"} sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><div><PublishedText as="strong" block="category-6" field="title" data-home-title=""><T>{"Wellness"}</T></PublishedText><PublishedText as="span" block="category-6" field="description" data-home-description=""><T>{"Slow down and reconnect →"}</T></PublishedText></div></LocaleLink>
    <LocaleLink data-home-block={"category-7"} data-home-photo="" className={"editorial-cat"} href={"https://riganrootsroutes.com/experiences/?category=adventure"}><PublishedImage block="category-7" className={"home-lazy-photo"} src={"/assets/images/adventures/biking-nepal.jpg"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><div><PublishedText as="strong" block="category-7" field="title" data-home-title=""><T>{"Adventure"}</T></PublishedText><PublishedText as="span" block="category-7" field="description" data-home-description=""><T>{"Move through Nepal →"}</T></PublishedText></div></LocaleLink>
    <LocaleLink data-home-block={"category-8"} data-home-photo="" className={"editorial-cat"} href={"https://riganrootsroutes.com/experiences/?search=hidden-nepal"}><PublishedImage block="category-8" className={"home-lazy-photo"} src={"/assets/images/regions/shey-phoksundo.jpg"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><div><PublishedText as="strong" block="category-8" field="title" data-home-title=""><T>{"Remote landscapes"}</T></PublishedText><PublishedText as="span" block="category-8" field="description" data-home-description=""><T>{"Go beyond the familiar →"}</T></PublishedText></div></LocaleLink>
    <LocaleLink data-home-block={"category-9"} data-home-photo="" className={"editorial-cat"} href={"https://riganrootsroutes.com/regions/?region=chitwan-national-park"}><PublishedImage block="category-9" className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/chitwan.jpg.jpg 700w"} sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} data-photo-sizes={"(max-width: 370px) 95vw, (max-width: 700px) 48vw, 33vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><div><PublishedText as="strong" block="category-9" field="title" data-home-title=""><T>{"Wildlife"}</T></PublishedText><PublishedText as="span" block="category-9" field="description" data-home-description=""><T>{"Explore the lowlands →"}</T></PublishedText></div></LocaleLink>
  </div>
</PublishedSection>
  );
}

export function People() {
  return (
<PublishedSection className={"editorial-feature"} data-home-section={"people"} data-home-block={"people"}>
  <div className={"editorial-feature-grid"}>
    <LocaleTag as="div" data-home-photo="" className={"editorial-feature-image"} role={"img"} aria-label={"Local life in Nepal"}><PublishedImage block="people" className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto/rigan/home/farmers.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-82,f-auto/rigan/home/farmers.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-82,f-auto/rigan/home/farmers.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-82,f-auto/rigan/home/farmers.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-800,q-82,f-auto/rigan/home/farmers.jpg.jpg 800w, https://ik.imagekit.io/hl26wgmok/tr:w-960,q-82,f-auto/rigan/home/farmers.jpg.jpg 960w, https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto/rigan/home/farmers.jpg.jpg 1200w"} sizes={"(max-width: 700px) 95vw, 50vw"} data-photo-sizes={"(max-width: 700px) 95vw, 50vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /></LocaleTag>
    <div className={"editorial-feature-copy"}>
      <span className={"editorial-kicker caption-1"}><T>{"Meet the people"}</T></span>
      <PublishedText as="h2" block="people" field="title" data-home-title=""><T>{"Every journey begins with a person."}</T></PublishedText>
      <PublishedText as="p" block="people" field="description" data-home-description=""><T>{"Share tea in a family kitchen, walk beside a local guide or discover a craft through the hands of its maker. We believe the people you meet can be as memorable as the places you visit."}</T></PublishedText>
      <LocaleLink className={"text-link"} href={"https://riganrootsroutes.com/experiences/?category=village#experience-results"} data-home-story-link={"people"} data-no-translate=""><T>{"Explore village experiences ↗"}</T></LocaleLink>
    </div>
  </div>
</PublishedSection>
  );
}

export function OurStory() {
  return (
<PublishedSection className={"premium-story"} data-home-section={"story"} data-home-block={"story"} aria-labelledby={"riganStoryTitle"}>
  <div className={"premium-story-inner"}>
    <div><span className={"editorial-kicker caption-1"}><T>{"Our story"}</T></span><PublishedText as="h2" block="story" field="title" data-home-title="" id={"riganStoryTitle"}><T>{"A name with roots."}</T></PublishedText></div>
    <div><PublishedText as="p" block="story" field="description" data-home-description=""><T>{"Rigan takes its name from Rita and Ganesh, our parents. What began with family is at the heart of the journeys we imagine: meaningful connections, genuine encounters and a love for Nepal."}</T></PublishedText><LocaleLink className={"text-link"} href={"https://riganrootsroutes.com/about/"} data-home-story-link={"story"} data-no-translate=""><T>{"Read our story ↗"}</T></LocaleLink></div>
  </div>
</PublishedSection>
  );
}

export function Philosophy() {
  return (
<PublishedSection className={"home-testimonial"} data-home-section={"philosophy"} data-home-block={"philosophy"} aria-label={"Our travel philosophy"}>
  <div data-home-photo="" className={"testimonial-photo"} aria-hidden={"true"}><PublishedImage block="philosophy" className={"home-lazy-photo"} src={"/assets/images/treks/poon-hill.webp"} data-photo-sizes={"100vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /></div>
  <div className={"testimonial-copy"}>
    
    <PublishedText as="blockquote" block="philosophy" field="title" data-home-title=""><T>{"Nepal is not just a destination."}</T><br /><T>{"It’s a connection."}</T></PublishedText>
    <PublishedText as="p" block="philosophy" field="description" data-home-description=""><T>{"The Rigan philosophy"}</T></PublishedText>
  </div>
</PublishedSection>
  );
}

export function ResponsibleTravel() {
  return (
<PublishedSection className={"premium-responsible"} data-home-section={"responsible"} data-home-block={"responsible"} aria-labelledby={"responsibleTitle"}>
  <div className={"premium-responsible-inner"}><PublishedText as="h2" block="responsible" field="title" data-home-title="" id={"responsibleTitle"}><T>{"Travel with care."}</T></PublishedText><PublishedText as="p" block="responsible" field="description" data-home-description=""><T>{"Choose experiences that respect local traditions, give artisans and hosts space to tell their own stories, and help preserve the places we visit. Ask us how to make these choices part of your journey."}</T></PublishedText><LocaleLink className={"text-link"} href={"https://riganrootsroutes.com/plan/#planForm"}><T>{"Talk to us about your journey ↗"}</T></LocaleLink></div>
</PublishedSection>
  );
}

export function Landscapes() {
  return (
<PublishedSection className={"editorial-feature"} data-home-section={"journey"} data-home-block={"journey"}>
  <div className={"editorial-feature-grid"}>
    <div className={"editorial-feature-copy"}>
      <span className={"editorial-kicker caption-1"}><T>{"The landscapes of Nepal"}</T></span>
      <PublishedText as="h2" block="journey" field="title" data-home-title=""><T>{"From sacred cities to the high Himalayas."}</T></PublishedText>
      <PublishedText as="p" block="journey" field="description" data-home-description=""><T>{"Choose sacred Kathmandu, the Annapurna foothills, Everest country, Chitwan's lowlands, Mustang's high desert or the remote landscapes of Dolpo. We will help connect the places into a journey that makes sense for you."}</T></PublishedText>
      <LocaleLink className={"text-link"} href={"https://riganrootsroutes.com/regions/"}><T>{"Explore Nepal by region ↗"}</T></LocaleLink>
    </div>
    <LocaleTag as="div" data-home-photo="" className={"editorial-feature-image"} role={"img"} aria-label={"Upper Mustang landscape"}><PublishedImage block="journey" className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/mustang.jpg.jpg 700w"} sizes={"(max-width: 700px) 95vw, 50vw"} data-photo-sizes={"(max-width: 700px) 95vw, 50vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /></LocaleTag>
  </div>
</PublishedSection>
  );
}

export function TravelInspiration() {
  return (
<PublishedSection className={"moments-editorial"} data-home-section={"moments"} data-home-block={"moments"}>
  <div className={"editorial-head"}>
    
    <PublishedText as="h2" block="moments" field="title" data-home-title=""><T>{"Travel inspiration"}</T></PublishedText>
    <PublishedText as="p" block="moments" field="description" data-home-description=""><T>{"Explore the places, traditions and moments that can shape your journey."}</T></PublishedText>
    <LocaleLink className={"text-link"} href={"https://riganrootsroutes.com/journal/"} data-journal-link=""><T>{"Travel journal"}</T></LocaleLink>
  </div>
  <div className={"moments-grid"}>
    <LocaleLink data-home-block={"moment-1"} data-home-photo="" className={"moment moment-large"} href={"https://riganrootsroutes.com/regions/?region=pokhara-annapurna"}><PublishedImage block="moment-1" className={"home-lazy-photo"} src={"/assets/images/treks/poon-hill.webp"} data-photo-sizes={"(max-width: 700px) 95vw, 50vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><PublishedText as="span" block="moment-1" field="title" data-home-title=""><T>{"Mountain Mornings"}</T></PublishedText></LocaleLink>
    <LocaleLink data-home-block={"moment-2"} data-home-photo="" className={"moment moment-wide"} href={"https://riganrootsroutes.com/experiences/?category=food"}><PublishedImage block="moment-2" className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/momo.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-80,f-auto,fo-auto/rigan/home/momo.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-80,f-auto,fo-auto/rigan/home/momo.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-80,f-auto,fo-auto/rigan/home/momo.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/momo.jpg.jpg 700w"} sizes={"(max-width: 700px) 95vw, 50vw"} data-photo-sizes={"(max-width: 700px) 95vw, 50vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><PublishedText as="span" block="moment-2" field="title" data-home-title=""><T>{"Food Shared Together"}</T></PublishedText></LocaleLink>
    <LocaleLink data-home-block={"moment-3"} data-home-photo="" className={"moment"} href={"https://riganrootsroutes.com/experiences/?category=festival"}><PublishedImage block="moment-3" className={"home-lazy-photo"} src={"https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg"} srcSet={"https://ik.imagekit.io/hl26wgmok/tr:w-320,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg 320w, https://ik.imagekit.io/hl26wgmok/tr:w-480,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg 480w, https://ik.imagekit.io/hl26wgmok/tr:w-640,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg 640w, https://ik.imagekit.io/hl26wgmok/tr:w-700,q-80,f-auto,fo-auto/rigan/home/holi.jpg.jpg 700w"} sizes={"(max-width: 700px) 95vw, 50vw"} data-photo-sizes={"(max-width: 700px) 95vw, 50vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><PublishedText as="span" block="moment-3" field="title" data-home-title=""><T>{"Living Festivals"}</T></PublishedText></LocaleLink>
    <LocaleLink data-home-block={"moment-4"} data-home-photo="" className={"moment"} href={"https://riganrootsroutes.com/regions/?region=shey-phoksundo"}><PublishedImage block="moment-4" className={"home-lazy-photo"} src={"/assets/images/regions/shey-phoksundo.jpg"} data-photo-sizes={"(max-width: 700px) 95vw, 50vw"} alt={""} loading={"lazy"} decoding={"async"} fetchPriority={"low"} /><PublishedText as="span" block="moment-4" field="title" data-home-title=""><T>{"Hidden Nepal"}</T></PublishedText></LocaleLink>
  </div>
</PublishedSection>
  );
}

export function PlanJourney() {
  return (
<PublishedSection className={"home-final"} data-home-section={"planning"} data-home-block={"planning"} aria-labelledby={"homePlanningTitle"}>
  <PublishedText as="h2" block="planning" field="title" data-home-title="" id={"homePlanningTitle"}><T>{"Plan your private journey"}</T></PublishedText>
  <ol className={"home-planning-steps"}>
    <li><strong><T>{"Share your plans"}</T></strong><span><T>{"Tell us when you’d like to travel, who’s coming and what you want to do."}</T></span></li>
    <li><strong><T>{"Get a route and a quote"}</T></strong><span><T>{"We’ll suggest an itinerary and explain what’s included."}</T></span></li>
    <li><strong><T>{"Review the details"}</T></strong><span><T>{"Ask questions or request changes before confirming your trip."}</T></span></li>
  </ol>
  <div className={"hero-buttons"}>
    <LocaleLink href={"https://riganrootsroutes.com/plan/#planForm"} className={"btn btn-green"}><T>{"Plan your private journey ↗"}</T></LocaleLink>
  </div>
</PublishedSection>
  );
}

export function Footer() {
  return (
<footer className={"rigan-footer"}>
  <div className={"rigan-footer-inner"}>
    <div>
      <LocaleLink className={"rigan-footer-brand"} href={"/"}><T>{"Rigan Roots & Routes"}</T></LocaleLink>
      <p><T>{"Nepal journeys through people, culture, and landscapes."}</T></p>
    </div>
    <div>
      <h2><T>{"Explore"}</T></h2>
      <div className={"rigan-footer-links"}>
        <LocaleLink href={"https://riganrootsroutes.com/experiences/"}><T>{"Experiences"}</T></LocaleLink>
        <LocaleLink href={"https://riganrootsroutes.com/regions/"}><T>{"Regions"}</T></LocaleLink>
        <LocaleLink href={"https://riganrootsroutes.com/work-with-us/"}><T>{"Work With Us"}</T></LocaleLink>
        <LocaleLink href={"https://riganrootsroutes.com/partners/"} data-partnership-link=""><T>{"Travel trade partnerships"}</T></LocaleLink>
        <LocaleLink href={"https://riganrootsroutes.com/about/"}><T>{"Our Story"}</T></LocaleLink>
        <LocaleLink href={"https://riganrootsroutes.com/journal/"} data-journal-link=""><T>{"Travel journal"}</T></LocaleLink>
        <LocaleLink href={"https://riganrootsroutes.com/private-journeys/"}><T>{"Custom Nepal itineraries"}</T></LocaleLink>
        <LocaleLink href={"https://riganrootsroutes.com/private-journeys/de/"} lang={"de"}><T>{"Individuelle Nepalreisen"}</T></LocaleLink>
        <LocaleLink href={"https://riganrootsroutes.com/private-journeys/ja/"} lang={"ja"}><T>{"ネパール個人旅行"}</T></LocaleLink>
        <LocaleLink href={"https://riganrootsroutes.com/plan/"}><T>{"Plan My Trip"}</T></LocaleLink>
        <LocaleLink href={"https://riganrootsroutes.com/contact/"}><T>{"Contact"}</T></LocaleLink>
      </div>
    </div>
    <div>
      <h2><T>{"Get in touch"}</T></h2>
      <address><T>{"Kathmandu, Nepal"}</T><br />
        <LocaleLink href={"tel:+9779843322695"}><T>{"+977 9843322695"}</T></LocaleLink><br />
        <LocaleLink href={"mailto:riganrootsroutes@gmail.com"}><T>{"riganrootsroutes@gmail.com"}</T></LocaleLink>
      </address>
      <div className={"rigan-footer-social"}>
        <LocaleLink href={"https://www.instagram.com/riganrootsandroutes/"} target={"_blank"} rel={"noopener noreferrer"}><T>{"Instagram"}</T></LocaleLink>
        <LocaleLink href={"https://www.facebook.com/profile.php?id=61573338796274&sk=about"} target={"_blank"} rel={"noopener noreferrer"}><T>{"Facebook"}</T></LocaleLink>
        <LocaleLink href={"https://www.tiktok.com/@riganrootsroutes"} target={"_blank"} rel={"noopener noreferrer"}><T>{"TikTok"}</T></LocaleLink>
      </div>
    </div>
  </div>
  <div style={{"textAlign": "center", "padding": "8px 16px"}}><LocaleLink href={"https://riganrootsroutes.com/privacy/"} style={{"color": "inherit", "textDecoration": "underline"}}><T>{"Privacy notice"}</T></LocaleLink></div>
</footer>
  );
}

export function WhatsAppLink() {
  return (<LocaleLink href={"https://wa.me/9779843322695?text=Hi%20Rigan%20Roots%20%26%20Routes,%20I%20want%20to%20plan%20a%20Nepal%20trip."} className={"whatsapp"} target={"_blank"} rel={"noopener noreferrer"}>
  <span><T>{"WhatsApp"}</T></span>
</LocaleLink>);
}

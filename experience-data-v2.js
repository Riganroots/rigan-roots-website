/* ==========================================================================
   RIGAN CONTENT GUIDE
   --------------------------------------------------------------------------
   This file is the main editable source for Experience content.

   To ADD an experience:
   1. Copy one exp({ ... }) block inside the correct category.
   2. Give it a unique id using lowercase words and hyphens.
   3. Update name, subtitle, overview, duration, location, style and image.
   4. Add optional badge, groupSize, difficulty, season, includes, excludes,
      packing, goodToKnow and gallery when needed.
   5. Save this file. Experiences and detail pages read from this shared data.

   PRICING:
   - Do not invent a "From" price.
   - Keep pricing as "Request Quote" until Rigan has a verified selling price.
   - When verified pricing is introduced, use the pricing object below so the
     website can distinguish fixed, from-price and tailored products.

   Example:
   pricing: {
     mode: "quote",        // quote | from | fixed
     currency: "USD",
     amount: null,
     note: "Tailored to dates, group size and inclusions"
   }

   Images should use repository paths such as:
   /assets/images/treks/example.jpg
   ========================================================================== */

const RIGAN_CONTENT_GUIDE = true;

/* Shared business details.
   Update these values here when Rigan changes its public contact or social
   information. New/updated pages should read from this object rather than
   hard-coding the same information again. */
// Site-wide contact, social and booking settings live in /site-config.js.
// Keep experience data focused on experience content and media.


const defaultIncludes = [
  "Trip planning support",
  "Local coordination",
  "Guide or host support where required",
  "Basic itinerary assistance"
];

const defaultExcludes = [
  "International flights",
  "Travel insurance",
  "Personal expenses",
  "Extra meals, drinks, and tips"
];

const defaultPacking = [
  "Comfortable clothes",
  "Walking shoes",
  "Water bottle",
  "Camera or phone",
  "Light jacket"
];

function exp(data){
  return {
    groupSize: data.groupSize || "2–10 Guests",
    difficulty: data.difficulty || "Easy",
    season: data.season || "All Year",
    includes: data.includes || defaultIncludes,
    excludes: data.excludes || defaultExcludes,
    packing: data.packing || defaultPacking,
    goodToKnow: data.goodToKnow || [
      "Final quotation depends on season, route, hotel level, and group size",
      "Private customization is available",
      "Itinerary can be adjusted based on your travel style"
    ],
    gallery: data.gallery || [data.image],
    pricing: data.pricing || {
      mode: "quote",
      currency: "USD",
      amount: null,
      note: "Tailored to dates, group size and inclusions"
    },
    ...data
  };
}

window.experienceDataV2 = {

  signature: {
    title: "Signature Experiences ⭐",
    items: [
      exp({
        id: "live-like-a-nepali",
        name: "Live Like a Nepali",
        subtitle: "Stay with locals, eat home-cooked food, and experience everyday Nepal.",
        overview: "A deeply immersive cultural stay where you do not just visit Nepal — you live it.",
        duration: "7 Days",
        price: "From US$650",
        location: "Nepal",
        style: "Cultural Immersion & Village Life",
        image: "https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/experiences/guidewithguest.jpg.jpg",
        gallery: ["https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/experiences/guidewithguest.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/culture/Traditional-dress.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/culture/cultural%20activities%20.jpg.jpg"],
        badge: "Top Seller"
      }),
      exp({
        id: "marriage-in-nepal",
        name: "Marriage in Nepal",
        subtitle: "Celebrate your wedding with the people you love, from a heritage courtyard in Kathmandu to a lakeside gathering in Pokhara.",
        overview: "Plan a destination wedding around the traditions and people that matter to you. Tell us what you have in mind, whether it’s a family ceremony in the Kathmandu Valley or an intimate celebration by the lake in Pokhara. Together we can plan the setting, the ceremony and the time your guests spend in Nepal.",
        duration: "Tailor-made",
        price: "Request Quote",
        location: "Kathmandu Valley, Pokhara or a custom location",
        style: "Destination Wedding",
        groupSize: "Based on your guest list",
        difficulty: "Flexible",
        season: "Ask us about your dates",
        image: "/assets/images/regions/pokhara.jpg",
        gallery: [
          "/assets/images/regions/pokhara.jpg",
          "/assets/images/regions/kathmandu-valley.jpg"
        ],
        badge: "Destination Wedding",
        bestFor: [
          "Couples planning an intimate ceremony or a celebration with family and friends",
          "Couples interested in incorporating Nepali traditions or their own family customs"
        ],
        highlights: [
          "Explore heritage venues in the Kathmandu Valley and lakeside settings in Pokhara",
          "Shape the ceremony and celebration around your traditions, preferences and guest list",
          "Add time for guests to explore Nepal before or after the wedding"
        ],
        itinerary: [
          ["Day 1 · Welcome your guests", "Arrive and settle in. Make time for a venue walkthrough or a relaxed welcome dinner with your guests."],
          ["Day 2 · Wedding celebration", "Gather for the ceremony, photographs and a meal with your guests. The timing and traditions are yours to choose."],
          ["Day 3 · Time together", "Meet for a farewell brunch or plan an optional local outing before guests continue their travels."]
        ],
        includes: [
          "Initial planning around your date, location, guest count and budget",
          "A tailored quote with the agreed venue, services and guest arrangements"
        ],
        excludes: [
          "International flights and personal travel insurance",
          "Services outside the agreed quotation"
        ],
        packing: [
          "Ceremony attire and any meaningful items for your chosen traditions",
          "Comfortable footwear and a layer for outdoor gatherings"
        ],
        goodToKnow: [
          "Share your preferred dates, estimated guest count and budget so we can discuss suitable venues.",
          "Venue availability, catering, photography, décor, transport and accommodation can be discussed when preparing your quote."
        ],
        searchTerms: ["wedding", "elopement", "marriage ceremony", "destination wedding nepal"]
      }),
      exp({
        id: "women-guided-trek",
        name: "Women Guided Trek",
        subtitle: "Trek Nepal with experienced female guides and women-led community support.",
        overview: "A safe, empowering, and meaningful trekking experience led by female guides.",
        duration: "5–12 Days",
        price: "From US$720",
        location: "Annapurna / Langtang / Custom Route",
        style: "Women-Led Trekking Experience",
        difficulty: "Easy to Moderate",
        season: "Spring and Autumn",
        image: "/assets/images/regions/pokhara.jpg",
        badge: "Women Led"
      }),
      exp({
        id: "hidden-nepal-expedition",
        name: "Hidden Nepal Expedition",
        subtitle: "Explore remote lakes, villages, trails, and stories beyond guidebooks.",
        overview: "A signature Rigan journey for travelers who want Nepal beyond the common tourist route.",
        duration: "10–14 Days",
        price: "From US$1450",
        location: "Hidden Regions of Nepal",
        style: "Offbeat Cultural & Nature Expedition",
        difficulty: "Moderate",
        image: "/assets/images/regions/rara-lake.jpg",
        badge: "Hidden Nepal"
      }),
      exp({
        id: "rigan-signature-nepal",
        name: "Rigan Signature Nepal",
        subtitle: "The complete Rigan journey: culture, food, village life, mountains, and wellness.",
        overview: "This flagship experience combines Kathmandu heritage, local food, family stay, soft adventure, mountain views, and cultural connection.",
        duration: "12 Days",
        price: "From US$1250",
        location: "Kathmandu, Village Region, Pokhara / Mountains",
        style: "Complete Nepal Signature Journey",
        difficulty: "Easy to Moderate",
        image: "/assets/images/culture/cultural-journey.jpg",
        badge: "Rigan Special"
      }),
      exp({
        id: "breakfast-at-everest-basecamp",
        name: "Breakfast at Everest Base Camp",
        subtitle: "A premium helicopter journey into the Everest region with breakfast near the Himalayas.",
        overview: "A luxury one-day Himalayan experience for travelers who want Everest without a long trek.",
        duration: "1 Day",
        price: "From US$1350",
        location: "Everest Region",
        style: "Luxury Helicopter Experience",
        difficulty: "Easy",
        season: "March–May and September–November",
        image: "/assets/images/treks/everest-view-trek.jpg",
        badge: "Luxury"
      }),
exp({
  id: "bird-watching-nepal",
  name: "Bird Watching Nepal",
  subtitle: "Discover Nepal's remarkable birdlife with local naturalist guidance in forests, wetlands, and foothills.",
  overview: "A flexible birding journey focused on ethical wildlife viewing, local habitats, and seasonal birdlife across selected Nepal birding areas.",
  duration: "2–5 Days",
  location: "Kathmandu Valley / Chitwan / Selected Birding Areas",
  style: "Birding, Nature & Conservation",
  groupSize: "1–8 Guests",
  difficulty: "Easy",
  season: "October–April",
  image: "https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&w=1200&q=80",
  badge: "Nature Signature"
})
    ]
  },

  village: {
    title: "Village Life 🏡",
    items: [
      exp({
        id: "farm-and-harvest-experience",
        bestFor: ["Families and travellers curious about seasonal farm work"],
        name: "Farm & Harvest Experience",
        subtitle: "Join local farmers and experience Nepal’s seasonal village rhythm.",
        overview: "A hands-on village experience where travelers join local farmers in planting, harvesting, cooking, and sharing seasonal meals.",
        duration: "2 Days",
        price: "From US$160",
        location: "Rural Nepal",
        season: "Activities follow the local farming calendar",
        style: "Farming & Village Life",
        image: "https://ik.imagekit.io/hl26wgmok/tr:w-1000,q-82,f-auto,fo-auto/rigan/home/farmers.jpg.jpg"
      }),
      exp({
        id: "rice-planting-experience",
        bestFor: ["Travellers comfortable getting muddy and working in wet fields"],
        name: "Rice Planting Experience",
        subtitle: "Mud, music, food, laughter, and Nepal’s joyful rice planting tradition.",
        overview: "A seasonal monsoon experience where travelers join farmers in the rice fields.",
        duration: "1 Day",
        price: "From US$95",
        location: "Kathmandu Valley / Rural Nepal",
        style: "Seasonal Farming Festival",
        season: "June–July",
        image: "https://ik.imagekit.io/hl26wgmok/tr:w-1000,q-82,f-auto,fo-auto/rigan/home/farmers.jpg.jpg"
      }),
      exp({
        id: "mountain-farming-experience",
        bestFor: ["Small groups interested in hillside farming and village life"],
        name: "Mountain Farming Experience",
        subtitle: "Experience everyday farming life in Himalayan villages.",
        overview: "A peaceful village experience with mountain farming, local crops, and family meals.",
        duration: "2 Days",
        price: "From US$180",
        location: "Mid-Hill Nepal",
        season: "Ask what farm work is available for your dates",
        style: "Mountain Village Farming",
        image: "/assets/images/experiences/himalayan-village.jpg"
      }),
      exp({
        id: "village-immersion",
        bestFor: ["Travellers who want several days with a host family"],
        name: "Village Immersion",
        subtitle: "Slow down and connect with Nepal through village life.",
        overview: "Experience farming, local meals, community stories, and authentic village culture.",
        duration: "5 Days",
        price: "From US$520",
        location: "Rural Nepal",
        style: "Community Life & Cultural Stay",
        image: "https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/experiences/guidewithguest.jpg.jpg",
        gallery: ["https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/experiences/guidewithguest.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/culture/Traditional-dress.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/culture/tihar.jpg.jpg"],
      })
    ]
  },

  trek: {
    title: "Mountains & Treks 🏔️",
    items: [
      exp({
        id: "everest-base-camp-trek",
        name: "Everest Base Camp Trek",
        subtitle: "Walk through Sherpa villages, Sagarmatha National Park, and reach Everest Base Camp.",
        overview: "Nepal’s most iconic Himalayan journey through Namche, Tengboche, Dingboche, Lobuche, Gorak Shep, Everest Base Camp, and Kala Patthar.",
        duration: "14 Days",
        price: "Start from US$1500",
        location: "Everest Region, Nepal",
        style: "Tea House Trekking Adventure",
        groupSize: "2–12 Guests",
        difficulty: "Moderate to Challenging",
        season: "March–May and September–November",
        image: "/assets/images/treks/everest-base-camp.jpg",
        badge: "Most Popular Trek"
      }),
      exp({
        id: "annapurna-base-camp-trek",
        bestFor: ["Walkers ready for several consecutive days on mountain trails"],
        name: "Annapurna Base Camp Trek",
        subtitle: "Classic Himalayan trek to the heart of the Annapurna Sanctuary.",
        overview: "A breathtaking journey through villages, forests, rivers, and mountain landscapes leading to Annapurna Base Camp.",
        duration: "12 Days",
        price: "From US$900",
        location: "Annapurna Region",
        style: "Trekking & Mountain Adventure",
        groupSize: "2–10 Guests",
        difficulty: "Moderate",
        season: "March–May and September–November",
        image: "https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/treks/annapurna.jpg.jpg",
        gallery: ["https://ik.imagekit.io/hl26wgmok/tr:w-1400,q-82,f-auto,fo-auto/rigan/treks/annapurna.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1400,q-82,f-auto,fo-auto/rigan/treks/poonhill.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1400,q-82,f-auto,fo-auto/rigan/treks/Tilicholake.jpg.JPG"],
        badge: "Popular Trek"
      }),
      exp({
        id: "poon-hill-trek",
        bestFor: ["First-time trekkers comfortable with sustained climbs and stone steps"],
        name: "Poon Hill Sunrise Trek",
        subtitle: "A short Himalayan journey crowned by an unforgettable Annapurna sunrise.",
        overview: "Walk through Gurung villages and rhododendron forests before watching first light sweep across Dhaulagiri and the Annapurna range from Poon Hill.",
        duration: "5 Days",
        price: "From US$450",
        location: "Annapurna Region",
        style: "Short Scenic Trek",
        groupSize: "2–12 Guests",
        difficulty: "Easy to Moderate",
        season: "March–May and September–November",
        image: "https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/treks/poonhill.jpg.jpg",
        gallery: ["https://ik.imagekit.io/hl26wgmok/tr:w-1400,q-82,f-auto,fo-auto/rigan/treks/poonhill.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1400,q-82,f-auto,fo-auto/rigan/treks/annapurna.jpg.jpg"],
        badge: "Sunrise Favourite"
      }),
      exp({
        id: "langtang-valley-trek",
        bestFor: ["Trekkers interested in Tamang villages and steady multi-day walking"],
        name: "Langtang Valley Trek",
        subtitle: "A beautiful Himalayan trek close to Kathmandu with Tamang culture and mountain views.",
        overview: "Langtang Valley combines mountain landscapes, forests, rivers, yak pastures, monasteries, and Tamang culture.",
        duration: "10 Days",
        price: "From US$750",
        location: "Langtang Region",
        style: "Trekking, Culture & Nature",
        groupSize: "2–10 Guests",
        difficulty: "Moderate",
        season: "March–May and September–November",
        image: "/assets/images/treks/langtang-valley.jpg",
        badge: "Near Kathmandu"
      }),
      exp({
        id: "everest-three-passes-trek",
        name: "Everest Three Passes Trek",
        subtitle: "The ultimate Everest adventure crossing three legendary high passes.",
        overview: "A challenging Himalayan journey combining Everest Base Camp, Gokyo Lakes, and the three highest passes of the Everest region.",
        duration: "19 Days",
        price: "From US$1900",
        location: "Everest Region",
        style: "High Altitude Trekking",
        groupSize: "2–10 Guests",
        difficulty: "Advanced",
        season: "March–May & September–November",
        image: "/assets/images/regions/everest-region.jpg",
        badge: "Ultimate Everest"
      }),
      exp({
        id: "annapurna-circuit-trek",
        bestFor: ["Experienced multi-day trekkers planning a high-pass crossing"],
        name: "Annapurna Circuit Trek",
        subtitle: "One of the world's greatest trekking routes.",
        overview: "Cross Thorong La Pass and experience Nepal's most diverse trekking circuit.",
        duration: "15 Days",
        price: "From US$1350",
        location: "Annapurna Region",
        style: "Classic Circuit Trek",
        groupSize: "2–12 Guests",
        difficulty: "Moderate",
        season: "March–May & September–November",
        image: "/assets/images/treks/annapurna-north-base-camp.jfif",
        gallery: ["https://ik.imagekit.io/hl26wgmok/tr:w-1400,q-82,f-auto,fo-auto/rigan/treks/annapurna.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1400,q-82,f-auto,fo-auto/rigan/treks/Tilicholake.jpg.JPG", "https://ik.imagekit.io/hl26wgmok/tr:w-1400,q-82,f-auto,fo-auto/rigan/treks/mustang.jpg.jpg"],
        badge: "Classic Trek"
      }),
      exp({
        id: "thorong-la-pass-trek",
        bestFor: ["Experienced trekkers prepared for high altitude and a long pass day"],
        name: "Thorong La Pass Trek",
        subtitle: "Cross one of the world's highest trekking passes.",
        overview: "Experience dramatic landscapes and the iconic Thorong La Pass at 5,416m.",
        duration: "12 Days",
        price: "From US$1150",
        location: "Annapurna Region",
        style: "Pass Crossing Trek",
        groupSize: "2–10 Guests",
        difficulty: "Moderate to Challenging",
        season: "March–May & September–November",
        image: "/assets/images/treks/annapurna-north-base-camp.jfif",
        gallery: ["https://ik.imagekit.io/hl26wgmok/tr:w-1400,q-82,f-auto,fo-auto/rigan/treks/annapurna.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1400,q-82,f-auto,fo-auto/rigan/treks/Tilicholake.jpg.JPG", "https://ik.imagekit.io/hl26wgmok/tr:w-1400,q-82,f-auto,fo-auto/rigan/treks/mustang.jpg.jpg"],
        badge: "High Pass"
      }),
      exp({
        id: "mardi-himal-trek",
        bestFor: ["Trekkers with limited time who are comfortable with steep ridge walking"],
        name: "Mardi Himal Trek",
        subtitle: "A short Himalayan trek with incredible Annapurna views.",
        overview: "One of Nepal's best short treks featuring forests, ridgelines, and close-up mountain scenery.",
        duration: "5 Days",
        price: "From US$550",
        location: "Annapurna Region",
        style: "Short Trek",
        groupSize: "2–10 Guests",
        difficulty: "Easy to Moderate",
        season: "All Trekking Seasons",
        image: "/assets/images/treks/mardi-himal.jpg",
        badge: "Short Trek"
      }),
      exp({
        id: "tilicho-lake-trek",
        bestFor: ["Experienced trekkers comfortable on exposed high-altitude trails"],
        name: "Tilicho Lake Trek",
        subtitle: "Journey to one of the world's highest alpine lakes.",
        overview: "A spectacular trek through dramatic mountain scenery to the turquoise waters of Tilicho Lake.",
        duration: "12 Days",
        price: "From US$1100",
        location: "Annapurna Region",
        style: "Alpine Lake Trek",
        groupSize: "2–10 Guests",
        difficulty: "Moderate",
        season: "March–May & September–November",
        image: "https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/treks/Tilicholake.jpg.JPG",
        gallery: [
          "https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/treks/Tilicholake.jpg.JPG",
          "https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/treks/Tilicholake.jpg.JPG"
        ],
        badge: "High Lake"
      }),
      exp({
        id: "manaslu-circuit-trek",
        name: "Manaslu Circuit Trek",
        subtitle: "A quieter Himalayan circuit of mountain villages, deep valleys and the dramatic Larkya La crossing.",
        overview: "A strong alternative for trekkers looking beyond the busiest classic routes, combining changing landscapes, village culture and a challenging high-pass journey around the Manaslu region.",
        duration: "14–18 Days",
        price: "Price on Request",
        location: "Manaslu Region",
        style: "Remote Circuit Trek",
        groupSize: "2–8 Guests",
        difficulty: "Challenging",
        season: "Spring & Autumn",
        image: "/assets/images/regions/tsum-valley.jpg",
        badge: "Remote Classic",
        goodToKnow: [
          "A high-altitude trek requiring good fitness and proper acclimatization.",
          "Restricted-area rules and licensed guide requirements are handled during trip planning.",
          "The itinerary can be adjusted for acclimatization, side trips and the group's walking pace."
        ]
      }),
      exp({
        id: "kanchenjunga-base-camp-trek",
        name: "Kanchenjunga Base Camp Trek",
        subtitle: "Explore Nepal's far east on a long, remote journey beneath the world's third-highest mountain.",
        overview: "For trekkers who value wilderness and fewer crowds, this journey combines remote settlements, forests, high valleys and spectacular Himalayan viewpoints in the Kanchenjunga region.",
        duration: "20–24 Days",
        price: "Price on Request",
        location: "Eastern Nepal",
        style: "Remote Base Camp Trek",
        groupSize: "2–8 Guests",
        difficulty: "Advanced",
        season: "Spring & Autumn",
        image: "/assets/images/regions/panch-pokhari.webp",
        badge: "Far East Nepal"
      }),
      exp({
        id: "makalu-base-camp-trek",
        name: "Makalu Base Camp Trek",
        subtitle: "A demanding wilderness trek through changing ecosystems to the high Himalayan world beneath Makalu.",
        overview: "A less-travelled base-camp journey for experienced trekkers, moving from lower valleys and forests into rugged alpine terrain with a strong sense of remoteness.",
        duration: "18–22 Days",
        price: "Price on Request",
        location: "Makalu Region",
        style: "Wilderness Base Camp Trek",
        groupSize: "2–8 Guests",
        difficulty: "Advanced",
        season: "Spring & Autumn",
        image: "/assets/images/treks/annapurna-north-base-camp.jfif",
        badge: "Wilderness"
      }),
      exp({
        id: "nar-phu-valley-trek",
        name: "Nar Phu Valley Trek",
        subtitle: "Ancient highland villages, dramatic valleys and a quieter cultural journey near the Annapurna region.",
        overview: "A remote cultural trek for travellers who want traditional Himalayan settlements and high mountain landscapes while connecting naturally with the wider Annapurna trail network.",
        duration: "10–14 Days",
        price: "Price on Request",
        location: "Nar & Phu Valleys",
        style: "Hidden Valley Trek",
        groupSize: "2–8 Guests",
        difficulty: "Challenging",
        season: "Spring & Autumn",
        image: "https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/treks/mustang.jpg.jpg",
        badge: "Hidden Valley"
      }),
      exp({
        id: "lower-dolpo-phoksundo-trek",
        name: "Lower Dolpo & Shey Phoksundo Trek",
        subtitle: "One complete Dolpo journey combining turquoise Phoksundo Lake, Ringmo village, Dho Tarap, remote settlements and dramatic high-pass landscapes.",
        overview: "A more complete choice for travellers who want both the iconic beauty of Phoksundo Lake and a deeper experience of Lower Dolpo. The journey combines nature, village culture, Bon and Tibetan-influenced heritage, remote trails and high-altitude scenery instead of splitting the region into two similar trips.",
        duration: "15–18 Days",
        price: "Price on Request",
        location: "Lower Dolpo & Shey Phoksundo, Nepal",
        style: "Remote Trekking, Culture & High Passes",
        groupSize: "2–8 Guests",
        difficulty: "Challenging",
        season: "Spring & Autumn",
        image: "https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/treks/phoksundo-lake.jpg.jpg",
        gallery: ["https://ik.imagekit.io/hl26wgmok/tr:w-1400,q-82,f-auto,fo-auto/rigan/treks/phoksundo-lake.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1400,q-82,f-auto,fo-auto/rigan/treks/mustang.jpg.jpg"],
        badge: "Best of Lower Dolpo",
        goodToKnow: [
          "This is a remote high-altitude journey and requires good fitness and acclimatization.",
          "The final route and number of days can be adjusted to your pace, flight schedule and preferred cultural stops.",
          "Restricted-area permits and licensed local support may be required depending on the final itinerary.",
          "Weather can affect mountain flights and trail conditions, so keeping contingency time is recommended."
        ],
        packing: [
          "Broken-in trekking boots",
          "Warm layered clothing and insulated jacket",
          "Rain and wind protection",
          "Sun protection, reusable water bottle and personal medication",
          "Trekking poles and a comfortable daypack"
        ]
      }),
      exp({
        id: "upper-dolpo-expedition",
        name: "Upper Dolpo Complete Expedition",
        subtitle: "The complete Dolpo journey: Phoksundo Lake, Shey Gompa, Crystal Mountain, Saldang, Dho Tarap, ancient monasteries and remote Himalayan villages.",
        overview: "Our flagship Dolpo expedition combines the strongest parts of the previous Upper Dolpo, Explore Dolpo, Dho Tarap and Shey Gompa journeys into one easier-to-understand experience. It is designed for experienced trekkers who want deep cultural encounters, dramatic high-pass landscapes and enough time to experience Dolpo rather than simply pass through it.",
        duration: "25–30 Days",
        price: "Price on Request",
        location: "Upper & Lower Dolpo, Nepal",
        style: "Remote Cultural & Camping Expedition",
        groupSize: "2–8 Guests",
        difficulty: "Advanced",
        season: "Spring & Autumn",
        image: "https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/treks/phoksundo-lake.jpg.jpg",
        gallery: ["https://ik.imagekit.io/hl26wgmok/tr:w-1400,q-82,f-auto,fo-auto/rigan/treks/phoksundo-lake.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1400,q-82,f-auto,fo-auto/rigan/treks/mustang.jpg.jpg"],
        badge: "Complete Dolpo",
        goodToKnow: [
          "Best suited to experienced trekkers comfortable with long days, high altitude and basic facilities.",
          "The final itinerary is customized around acclimatization, local conditions, flights and the traveller's pace.",
          "Dolpo includes restricted trekking areas; required permits and licensed local support are arranged according to the final route.",
          "Remote mountain flights and weather can change schedules, so contingency days are strongly recommended.",
          "Accommodation may combine simple local lodges, homestay-style stays where appropriate and expedition camping."
        ],
        packing: [
          "Well broken-in trekking boots",
          "Four-season sleeping bag suitable for cold high-altitude nights",
          "Insulated jacket and layered trekking clothing",
          "Waterproof and windproof outer layers",
          "Trekking poles, sun protection and comfortable daypack",
          "Personal medication and essential hygiene items"
        ]
      }),
      exp({
        id: "dolpo-mustang-expedition",
        name: "Dolpo to Mustang Grand Traverse",
        subtitle: "A rare long-distance Himalayan expedition linking the isolated valleys of Dolpo with the dramatic landscapes of Mustang.",
        overview: "This is the specialist option for seasoned trekkers who want a true Trans-Himalayan traverse rather than a standard circuit. Expect remote camps, long trekking days, high passes and changing landscapes before reaching the Mustang and Jomsom corridor.",
        duration: "24–28 Days",
        price: "Price on Request",
        location: "Dolpo to Mustang, Nepal",
        style: "Trans-Himalayan Expedition",
        groupSize: "2–8 Guests",
        difficulty: "Advanced",
        season: "Spring & Autumn",
        image: "https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/treks/mustang.jpg.jpg",
        gallery: ["https://ik.imagekit.io/hl26wgmok/tr:w-1400,q-82,f-auto,fo-auto/rigan/treks/mustang.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1400,q-82,f-auto,fo-auto/rigan/treks/phoksundo-lake.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1400,q-82,f-auto,fo-auto/rigan/treks/annapurna.jpg.jpg"],
        badge: "Grand Traverse",
        goodToKnow: [
          "Recommended for experienced high-altitude trekkers rather than first-time Himalayan visitors.",
          "Route, camps and exit point are finalized according to permits, weather, trail conditions and group ability.",
          "Restricted-area requirements apply on parts of this journey and are handled during trip planning.",
          "Build contingency days into international travel plans because remote transport can be weather-dependent."
        ]
      })
    ]
  },

  food: {
    title: "Taste Nepal 🍲",
    sub: "Discover Nepal through food, kitchens, markets, family traditions, and regional flavors.",
    items: [
      exp({
        id: "kathmandu-food-walk",
        bestFor: ["Curious eaters who enjoy exploring a city on foot"],
        name: "Kathmandu Food Walk",
        subtitle: "Taste your way through hidden alleys, tea shops, local eateries, and street food gems.",
        overview: "Explore Kathmandu through food, local markets, tea shops, family-run eateries, and hidden food spots.",
        duration: "Half Day",
        price: "From US$65",
        location: "Kathmandu",
        style: "Street Food & Local Culture",
        image: "https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/experiences/momo.jpg.jpg",
        gallery: ["https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/experiences/momo.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/culture/Newari-dress.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/culture/cultural%20activities%20.jpg.jpg"],
        badge: "Most Popular"
      }),
      exp({
        id: "newari-food-experience",
        bestFor: ["Visitors interested in Newari food and family cooking traditions"],
        name: "Newari Food Experience",
        subtitle: "Discover the rich flavors of Nepal’s oldest urban civilization.",
        overview: "Experience authentic Newari cuisine and learn about Newar culture.",
        duration: "1 Day",
        price: "From US$95",
        location: "Kathmandu Valley",
        style: "Traditional Newari Cuisine",
        image: "https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/culture/Newari-dress.jpg.jpg",
        gallery: ["https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/culture/Newari-dress.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/experiences/momo.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/culture/Traditional-dress.jpg.jpg"],
        badge: "Cultural Favorite"
      }),
      exp({
        id: "tharu-food-culture",
        bestFor: ["Travellers interested in Tharu cooking and community life"],
        name: "Tharu Food & Culture",
        subtitle: "Taste the unique flavors and traditions of Nepal’s Terai region.",
        overview: "Enjoy traditional Tharu dishes, village life, cultural performances, and authentic hospitality.",
        duration: "2 Days",
        price: "From US$180",
        location: "Chitwan & Terai Region",
        style: "Food & Village Culture",
        image: "/assets/images/experiences/himalayan-village.jpg",
        badge: "Authentic"
      }),
      exp({
        id: "tamang-food-experience",
        bestFor: ["Small groups interested in Tamang food and home cooking"],
        name: "Tamang Food Experience",
        subtitle: "Mountain flavors, local brews, and warm Tamang hospitality.",
        overview: "Experience traditional Tamang food, local drinks, mountain village culture, and stories.",
        duration: "1 Day",
        price: "From US$110",
        location: "Kathmandu Hills",
        style: "Mountain Ethnic Cuisine",
        image: "/assets/images/experiences/himalayan-village.jpg",
        badge: "Hidden Gem"
      }),
      exp({
        id: "sherpa-kitchen-experience",
        bestFor: ["Travellers curious about Sherpa home cooking"],
        name: "Sherpa Kitchen Experience",
        subtitle: "Taste Himalayan meals inspired by Everest region traditions.",
        overview: "Learn about Sherpa food culture, butter tea, mountain meals, and Himalayan lifestyle.",
        duration: "1 Day",
        price: "From US$120",
        location: "Everest Region / Kathmandu",
        style: "Himalayan Food Experience",
        image: "/assets/images/treks/everest-view-trek.jpg",
        badge: "Himalayan Favorite"
      })
    ]
  },

  culture: {
    title: "Culture & Heritage 🛕",
    sub: "Temples, courtyards, artisans, old towns, spirituality, and living traditions.",
    items: [
      exp({
        id: "kathmandu-heritage-tour",
        bestFor: ["First-time visitors interested in architecture and living traditions"],
        name: "Kathmandu Heritage Tour",
        subtitle: "Explore temples, courtyards, old alleys, and centuries of living history.",
        overview: "A cultural journey through Kathmandu’s heritage sites, temples, old markets, hidden courtyards, local food, and living traditions.",
        duration: "2 Days",
        price: "From US$220",
        location: "Kathmandu Valley",
        style: "Culture & Heritage",
        image: "https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/culture/Traditional-dress.jpg.jpg",
        gallery: ["https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/culture/Traditional-dress.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/culture/Newari-dress.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/culture/cultural%20activities%20.jpg.jpg"],
        badge: "Classic"
      }),
      exp({
        id: "bhaktapur-living-heritage",
        bestFor: ["Visitors who enjoy walking through historic squares and artisan lanes"],
        name: "Bhaktapur Living Heritage",
        subtitle: "Ancient streets, pottery squares, temples, artisans, and Newari culture.",
        overview: "Walk through Bhaktapur’s timeless streets and experience one of Nepal’s most beautiful heritage cities.",
        duration: "1 Day",
        price: "From US$120",
        location: "Bhaktapur",
        style: "Living Heritage",
        image: "https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/culture/cultural%20activities%20.jpg.jpg",
        gallery: ["https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/culture/cultural%20activities%20.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/culture/Newari-dress.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/culture/Traditional-dress.jpg.jpg"],
        badge: "Heritage Favorite"
      }),
      exp({
        id: "patan-art-and-courtyards",
        name: "Patan Art & Courtyards Walk",
        subtitle: "Explore Patan’s palace courtyards and trace the city’s metalworking traditions through its art.",
        overview: "Walk through the old centre of Lalitpur with a guide. Visit Patan Durbar Square and the museum when open, then explore nearby brick lanes and courtyards. An artisan visit can be requested when a workshop is available.",
        duration: "Half Day",
        location: "Patan (Lalitpur), Kathmandu Valley",
        style: "Guided heritage and craft walk",
        groupSize: "Private or small group by enquiry",
        bestFor: ["Visitors who enjoy architecture, religious art and traditional craftsmanship"],
        highlights: ["Patan Durbar Square and the exterior of Krishna Mandir", "Metal sculpture and religious art at Patan Museum when open", "Newar courtyards and lanes at a walking pace"],
        itinerary: [
          ["Start at Durbar Square", "Meet your guide at an agreed landmark and walk through the square’s public courtyards. Hear how the palace and temples shaped the city."],
          ["Museum and metalwork", "Visit the museum when open to see how sculpture was made and used. Ask about adding a workshop visit if an artisan is available to receive guests."],
          ["Finish in the lanes", "Walk through nearby courtyards and pause for tea if you’d like. Agree on onward transport before the walk ends."]
        ],
        packing: ["Comfortable shoes for brick and stone lanes", "Clothing suitable for religious sites"],
        goodToKnow: ["Museum access and workshop visits depend on opening hours and availability.", "Ask whether admission, refreshments or hotel transfers are included in your quote.", "Ask before photographing artisans at work."],
        searchTerms: ["Lalitpur", "Patan Museum", "Krishna Mandir", "Newar craft", "metalwork"],
        image: "/assets/images/regions/kathmandu-valley.jpg",
        imageAlt: "Traditional temple roofs in the Kathmandu Valley"
      }),
      exp({
        id: "boudhanath-swayambhunath-stupa-tour",
        name: "Boudhanath & Swayambhunath Stupa Tour",
        subtitle: "Explore two of Kathmandu’s Buddhist landmarks and learn how pilgrims use the spaces around them.",
        overview: "Visit Boudhanath and hilltop Swayambhunath with a guide who can explain prayer wheels, offerings and the symbolism of the stupas. The day focuses on public areas, with monastery entry only when that monastery welcomes visitors.",
        duration: "1 Day",
        location: "Boudhanath and Swayambhunath, Kathmandu",
        style: "Guided Buddhist heritage tour",
        groupSize: "Private or small group by enquiry",
        bestFor: ["Visitors interested in Buddhist heritage and the daily life around sacred sites"],
        highlights: ["Walk around Boudhanath at a respectful pace", "Learn about Swayambhunath and its hilltop setting", "Discuss how to navigate active places of worship as a visitor"],
        itinerary: [
          ["Boudhanath", "Meet your guide near the stupa. Walk the public circuit, learn about local customs, and make time for tea or lunch nearby if you wish."],
          ["Swayambhunath", "Travel across Kathmandu and explore the grounds with your guide. Choose an approach based on your comfort with stairs and uneven surfaces."]
        ],
        packing: ["Modest clothing suitable for religious places", "Walking shoes with grip"],
        goodToKnow: ["The order can change with traffic and access.", "Tell us about mobility needs before booking so we can discuss the stairs and drop-off points.", "Ask before photographing worshippers or entering a shrine or monastery."],
        searchTerms: ["Boudha", "Bauddhanath", "Swayambhu", "Monkey Temple", "Buddhist pilgrimage"],
        image: "/assets/images/hero-boudhanath.webp",
        imageAlt: "Boudhanath Stupa in Kathmandu"
      }),
      exp({
        id: "lumbini-sacred-garden-and-monasteries",
        name: "Lumbini Sacred Garden & Monasteries",
        subtitle: "Visit the birthplace of the Buddha and spend time in Lumbini’s Sacred Garden and Monastic Zone.",
        overview: "Start in Lumbini for a day centred on the Maya Devi Temple, Ashoka Pillar and a selection of monasteries. Your guide will explain the site’s significance and help set a pace that leaves time for quiet visits.",
        duration: "1 Day",
        location: "Lumbini, Rupandehi",
        style: "Guided pilgrimage and heritage visit",
        groupSize: "Private or small group by enquiry",
        bestFor: ["Pilgrims and travellers interested in Buddhist history and a slower visit"],
        highlights: ["Maya Devi Temple and the Ashoka Pillar", "Time in the Sacred Garden", "Selected monasteries in the Monastic Zone when accessible"],
        itinerary: [
          ["Sacred Garden", "Meet your guide in Lumbini and visit the Maya Devi area and Ashoka Pillar. Allow time for quiet observation and follow site rules for photography."],
          ["Monastic Zone", "Visit a selection of open monasteries at a comfortable pace. Discuss local transport if you want to reduce walking between stops."]
        ],
        packing: ["Modest clothing", "Sun protection, water and comfortable shoes"],
        goodToKnow: ["The day starts in Lumbini. Ask for a separate quote if you need a hotel or travel from Kathmandu or Pokhara.", "Admission, temple access and transport within the complex should be confirmed before booking."],
        searchTerms: ["Maya Devi", "Buddha birthplace", "Ashoka Pillar", "Monastic Zone", "Buddhist pilgrimage"],
        image: "/assets/images/regions/lumbini.jpg",
        imageAlt: "A heritage site in Lumbini"
      })
    ]
  },

  wellness: {
    title: "Wellness & Spirituality 🧘",
    items: [
      exp({
        id: "yoga-meditation-retreat",
        bestFor: ["Travellers who want a quieter stay built around guided practice"],
        name: "Yoga & Meditation Retreat",
        subtitle: "Reset your body and mind in peaceful Himalayan surroundings.",
        overview: "A wellness retreat combining yoga, meditation, mindful movement, healthy food, and peaceful reflection.",
        duration: "5 Days",
        price: "From US$480",
        location: "Pokhara / Kathmandu Valley",
        style: "Yoga & Meditation",
        image: "/assets/images/wellness/wellness-retreat.jpg",
        badge: "Most Popular"
      })
    ]
  },

  festival: {
    title: "Festivals of Nepal 🎉",
    items: [
      exp({
        id: "dashain-experience",
        bestFor: ["Visitors whose travel dates overlap Dashain and who want to understand family traditions"],
        name: "Dashain Experience",
        subtitle: "Blessings, tika, bamboo swings, family food, and Nepal’s biggest festival.",
        overview: "Plan a three-day visit around Dashain, with market or neighbourhood walks and the option to meet a family that has agreed to host visitors. On Tika day, learn what tika and jamara mean and observe family traditions when invited.",
        duration: "3 Days",
        price: "Request Quote",
        location: "Kathmandu / Local Communities",
        season: "Dashain festival dates vary each year",
        style: "Festival Experience",
        image: "https://ik.imagekit.io/hl26wgmok/tr:w-1100,q-82,f-auto,fo-auto/rigan/culture/dashian.jpg.jpg",
        gallery: ["https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/culture/dashian.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/culture/Traditional-dress.jpg.jpg", "https://ik.imagekit.io/hl26wgmok/tr:w-1200,q-82,f-auto,fo-auto/rigan/culture/cultural%20activities%20.jpg.jpg"],
        searchTerms: ["Dasain", "Vijaya Dashami", "Tika", "Jamara", "bamboo swing"]
      }),
      exp({
        id: "tihar-festival-of-lights",
        name: "Tihar · Festival of Lights",
        subtitle: "Take an evening walk through lamplit neighbourhoods and learn how families celebrate Tihar.",
        overview: "Spend a festival evening in the Kathmandu Valley with a local guide. On the evening of Laxmi Puja, look for oil lamps, garlands and rangoli as homes and streets light up. Other evenings follow the traditions of that day, with a chance to hear Deusi or Bhailo songs when groups are out.",
        duration: "One evening",
        location: "Kathmandu Valley",
        season: "During Tihar · dates vary each year",
        style: "Guided festival walk",
        groupSize: "Private or small group by enquiry",
        bestFor: ["Travellers who enjoy evening walks, local traditions and festival lights"],
        highlights: ["Oil lamps, decorations and neighbourhood streets", "Context for the customs of the festival day", "Deusi or Bhailo performances when they occur along the route"],
        itinerary: [
          ["Meet your guide", "Meet at an agreed landmark and go over the evening’s route, local customs and photography etiquette."],
          ["Walk through the lights", "Explore decorated streets and public spaces. On Laxmi Puja evening, look for lamps and rangoli from public walking areas."],
          ["Finish with tea or a snack", "Make a stop if a suitable place is open. Confirm refreshments and your return arrangements when booking."]
        ],
        packing: ["Comfortable walking shoes", "A light layer and a charged phone for the evening"],
        goodToKnow: ["This walk covers one evening of the five-day festival.", "Private visits and participation are arranged only with a host’s invitation.", "Ask about adding Mha Puja or Bhai Tika on their scheduled dates."],
        searchTerms: ["Deepawali", "Diwali", "Laxmi Puja", "Deusi Bhailo"],
        image: "/assets/images/culture/cultural-journey.jpg",
        imageAlt: "Oil lamps and offerings at a ceremony in Nepal"
      }),
      exp({
        id: "mha-puja-nepal-sambat",
        name: "Mha Puja · Newar New Year",
        subtitle: "Learn about Nepal Sambat and the Newar tradition of Mha Puja during Tihar.",
        overview: "Mha Puja is a Newar ritual centred on honouring oneself. It coincides with the Nepal Sambat New Year. Meet a local guide to learn what the mandala and offerings mean. A household visit is possible when a family has agreed to host visitors.",
        duration: "Half Day",
        location: "Kathmandu Valley · host location confirmed on booking",
        season: "Mha Puja during Tihar · dates vary each year",
        style: "Newar cultural experience",
        groupSize: "Based on host capacity",
        bestFor: ["Travellers interested in Newar traditions and small-group visits"],
        highlights: ["Learn how Mha Puja and Nepal Sambat fit into the festival calendar", "Discuss the meaning of the mandala, lamps and offerings", "Spend time with a host household if invited"],
        itinerary: [
          ["Orientation in the neighbourhood", "Meet your guide for an introduction to Nepal Sambat and the customs observed that day."],
          ["Host visit or guided walk", "If a household has confirmed an invitation, follow its guidance on observing the ritual. A public cultural walk can be arranged when a household visit is unavailable."]
        ],
        packing: ["Clothing suitable for a household visit", "Shoes that are easy to remove"],
        goodToKnow: ["The host decides where guests may sit, whether to participate and whether photography is welcome.", "Confirm whether the quote is for a household visit or a public cultural walk."],
        searchTerms: ["Maha Puja", "Mha Pooja", "Nepal Sambat", "Newari New Year", "Tihar"],
        image: "/assets/images/regions/kathmandu-valley.jpg",
        imageAlt: "Traditional temple roofs in the Kathmandu Valley"
      }),
      exp({
        id: "bhai-tika-experience",
        name: "Bhai Tika · Tihar Family Traditions",
        subtitle: "Discover the final day of Tihar and the blessings shared between siblings.",
        overview: "On Bhai Tika, sisters traditionally mark their brothers’ foreheads with tika and offer blessings. This visit is arranged around a willing host household and its own schedule. Guests may learn about the ceremony, and watch or share refreshments when the family invites them to do so.",
        duration: "Half Day",
        location: "Kathmandu Valley · host location confirmed on booking",
        season: "Final day of Tihar · dates vary each year",
        style: "Hosted family visit",
        groupSize: "Based on host capacity",
        bestFor: ["Couples, solo travellers and small groups interested in family traditions"],
        highlights: ["Learn what the tika and offerings mean to your host", "Observe the family’s ceremony if invited", "Talk with the host about how Tihar is celebrated in their home"],
        itinerary: [
          ["Meet your guide and host", "Go over the visit timing and what the family is comfortable sharing before entering the home."],
          ["Spend time with the household", "Observe the parts of the celebration the family chooses to share. Refreshments and personal participation depend on the host’s invitation."]
        ],
        packing: ["Clothing suitable for a household visit", "Shoes that are easy to remove"],
        goodToKnow: ["This experience is offered only with a confirmed host invitation.", "Receiving tika, taking photos and sharing a meal depend on the family’s wishes and the confirmed arrangements."],
        searchTerms: ["Bhai Tikka", "Bhai Dooj", "siblings day", "Tihar"],
        image: "/assets/images/signature/live-like-a-nepali.jpg",
        imageAlt: "A person in traditional dress in a Nepali courtyard"
      }),
      exp({
        id: "indra-jatra-kathmandu",
        name: "Indra Jatra · Kathmandu Procession Walk",
        subtitle: "Follow a local guide through old Kathmandu on a day of public festival events.",
        overview: "Indra Jatra, also called Yenya Punhi, brings chariots, masked dancers and music into the streets of old Kathmandu. Choose a date based on the public programme. Your guide will explain the festival and choose viewing points around Basantapur according to the day’s route and access.",
        duration: "Half Day",
        location: "Basantapur and old Kathmandu",
        season: "During Indra Jatra · dates vary each year",
        style: "Guided public festival walk",
        groupSize: "Private or small group by enquiry",
        bestFor: ["Travellers comfortable walking and standing in busy streets"],
        highlights: ["Explore Kathmandu Durbar Square and nearby lanes", "Learn about the Kumari chariot and Lakhey masked dancers", "Watch the public events scheduled for your chosen day"],
        itinerary: [
          ["Meet near the old city", "Agree on a meeting point outside the busiest lanes and review the day’s public programme with your guide."],
          ["Watch the scheduled events", "Walk between accessible public viewing areas. Look for the chariot procession or masked dancing when they are part of the day’s programme."],
          ["Leave by an agreed route", "Finish at a meeting point away from the crowds and use your prearranged return plan."]
        ],
        packing: ["Comfortable walking shoes and a small bag", "Water and a charged phone"],
        goodToKnow: ["Crowds, walking routes and vehicle access change during the festival.", "Confirm the date if you want to see a particular event. Reserved viewing, photos of the Kumari and access to private rituals are subject to local rules."],
        searchTerms: ["Indra Yatra", "Yenya Punhi", "Kumari Jatra", "Lakhey", "chariot festival"],
        image: "/assets/images/regions/kathmandu-valley.jpg",
        imageAlt: "Historic rooftops in the Kathmandu Valley"
      })
    ]
  },

  adventure: {
    title: "Adventure Activities 🚁",
    items: [
      exp({
        id: "everest-helicopter-tour",
        bestFor: ["Travellers with limited time who want an aerial view of the Himalayas"],
        name: "Everest Helicopter Tour",
        subtitle: "Fly into the Himalayas and enjoy breathtaking Everest views.",
        overview: "A luxury helicopter journey to the Everest region with spectacular mountain scenery.",
        duration: "1 Day",
        price: "From US$1350",
        location: "Everest Region",
        season: "Subject to weather and operator availability",
        style: "Helicopter Adventure",
        image: "/assets/images/treks/everest-view-trek.jpg",
        badge: "Luxury"
      }),
      exp({
        id: "paragliding-pokhara",
        bestFor: ["Visitors interested in a tandem flight while staying in Pokhara"],
        name: "Paragliding in Pokhara",
        subtitle: "Fly above Phewa Lake with Himalayan views.",
        overview: "One of Nepal’s most famous adventures with views of lakes, hills, and mountains.",
        duration: "Half Day",
        price: "From US$120",
        location: "Pokhara",
        season: "Subject to flying conditions and operator availability",
        style: "Air Adventure",
        image: "/assets/images/adventures/paragliding-pokhara-wide.jpg",
        badge: "Popular"
      }),
exp({
  id: "nepal-motorbike-adventure",
  name: "Nepal Motorbike Adventure",
  subtitle: "Ride Nepal's hill roads, valleys, villages, and Himalayan landscapes on a guided motorbike journey.",
  overview: "A flexible road adventure combining scenic riding, local stops, village culture, and changing Himalayan landscapes.",
  duration: "5–10 Days",
  location: "Kathmandu / Pokhara / Selected Himalayan Routes",
  style: "Guided Motorbike Touring",
  groupSize: "2–8 Riders",
  difficulty: "Moderate",
  season: "October–May",
  image: "/assets/images/adventures/motorbike-himalaya.jpg",
  badge: "Road Adventure"
}),
exp({
  id: "nepal-cycling-adventure",
  name: "Nepal Cycling Adventure",
  subtitle: "Cycle through valley trails, villages, forest roads, and scenic Himalayan foothills.",
  overview: "A customizable cycling journey for riders who want active travel, local encounters, and Nepal's varied landscapes.",
  duration: "1–7 Days",
  location: "Kathmandu Valley / Pokhara / Selected Trails",
  style: "Cycling & Mountain Biking",
  groupSize: "1–10 Guests",
  difficulty: "Easy to Challenging",
  season: "October–May",
  image: "/assets/images/adventures/biking-nepal.jpg",
  badge: "Active Adventure"
})
    ]
  }

};

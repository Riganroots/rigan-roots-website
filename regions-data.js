/* Shared destination catalogue. Existing descriptions and images are preserved. */
(function () {
  "use strict";
const bundled = [
      {
        name: "Kathmandu Valley",
        slug: "kathmandu-valley",
        category: "classic",
        type: "Classic Nepal",
        description:
          "Nepal’s cultural heart, combining ancient royal cities, sacred temples, Buddhist stupas, hidden courtyards, artisan neighbourhoods, Newari food, festivals, and living heritage.",
        duration: "3–5 days",
        season: "All year",
        bestFor: "First-time visitors, culture, food and architecture",
        highlights: [
          "Kathmandu Durbar Square",
          "Patan",
          "Bhaktapur",
          "Boudhanath",
          "Kirtipur"
        ]
      },
      {
        name: "Pokhara & Annapurna",
        slug: "pokhara-annapurna",
        category: "classic",
        type: "Classic Nepal",
        description:
          "A lakeside gateway to Himalayan trekking, mountain villages, sunrise viewpoints, paragliding, wellness escapes, local food, and soft-adventure journeys.",
        duration: "3–14 days",
        season: "September–May",
        bestFor: "Families, couples, trekkers and adventure travellers",
        highlights: [
          "Phewa Lake",
          "Sarangkot",
          "Ghandruk",
          "Poon Hill",
          "Annapurna trails"
        ]
      },
      {
        name: "Everest Region",
        slug: "everest-region",
        category: "classic",
        type: "Classic Nepal",
        description:
          "A legendary Himalayan region of Sherpa communities, Buddhist monasteries, high-altitude trails, mountain viewpoints, Namche Bazaar, and routes toward Everest Base Camp.",
        duration: "7–18 days",
        season: "March–May, September–November",
        bestFor: "Trekkers, photographers and mountain lovers",
        highlights: [
          "Namche Bazaar",
          "Tengboche",
          "Kala Patthar",
          "Everest Base Camp",
          "Gokyo"
        ]
      },
      {
        name: "Chitwan National Park",
        slug: "chitwan-national-park",
        category: "classic",
        type: "Classic Nepal",
        description:
          "A lowland jungle region combining wildlife safaris, rhino habitats, river landscapes, canoe journeys, birdwatching, and rich Tharu culture.",
        duration: "2–4 days",
        season: "October–April",
        bestFor: "Families, wildlife lovers and photographers",
        highlights: [
          "Jeep safari",
          "Rhinos",
          "Canoe ride",
          "Tharu villages",
          "Birdwatching"
        ]
      },
      {
        name: "Lumbini",
        slug: "lumbini",
        category: "classic",
        type: "Classic Nepal",
        description:
          "The birthplace of Buddha, offering sacred gardens, international monasteries, Buddhist heritage, meditation, archaeological sites, and peaceful spiritual journeys.",
        duration: "2–3 days",
        season: "October–March",
        bestFor: "Pilgrims, spiritual travellers and families",
        highlights: [
          "Maya Devi Temple",
          "Sacred Garden",
          "Monastery Zone",
          "Kapilvastu",
          "Meditation"
        ]
      },
      {
        name: "Bandipur",
        slug: "bandipur",
        category: "classic",
        type: "Classic Nepal",
        description:
          "A preserved hill town with Newari heritage, traditional stone streets, mountain views, village walks, local food, and a calm slow-travel atmosphere.",
        duration: "1–3 days",
        season: "September–May",
        bestFor: "Couples, families and slow travellers",
        highlights: [
          "Old Bazaar",
          "Newari architecture",
          "Mountain views",
          "Siddha Cave",
          "Village walks"
        ]
      },

      {
        name: "Everest Base Camp",
        slug: "everest-base-camp",
        category: "basecamp",
        type: "Himalayan Base Camp",
        description:
          "The iconic trail through Sherpa settlements, suspension bridges, monasteries, alpine valleys, Gorak Shep, and the base of the world’s highest mountain.",
        duration: "12–16 days",
        season: "March–May, September–November",
        bestFor: "Experienced trekkers and bucket-list travellers",
        highlights: [
          "Lukla",
          "Namche",
          "Tengboche",
          "Kala Patthar",
          "Everest Base Camp"
        ]
      },
      {
        name: "Annapurna Base Camp",
        slug: "annapurna-base-camp",
        category: "basecamp",
        type: "Himalayan Base Camp",
        description:
          "A dramatic trek through Gurung villages, rhododendron forests, river valleys, mountain viewpoints, and the natural amphitheatre of the Annapurna Sanctuary.",
        duration: "8–13 days",
        season: "March–May, September–November",
        bestFor: "Moderate trekkers and mountain photographers",
        highlights: [
          "Ghandruk",
          "Chhomrong",
          "Machhapuchhre Base Camp",
          "Annapurna Sanctuary",
          "Hot springs"
        ]
      },
      {
        name: "Makalu Base Camp",
        slug: "makalu-base-camp",
        category: "basecamp",
        type: "Remote Base Camp",
        description:
          "A demanding eastern Nepal expedition through subtropical valleys, forests, high passes, remote settlements, and the wild Makalu-Barun landscape.",
        duration: "18–24 days",
        season: "April–May, October–November",
        bestFor: "Advanced trekkers and wilderness explorers",
        highlights: [
          "Makalu-Barun",
          "Shipton La",
          "Remote valleys",
          "High-altitude wilderness",
          "Makalu views"
        ]
      },
      {
        name: "Kanchenjunga Base Camp",
        slug: "kanchenjunga-base-camp",
        category: "basecamp",
        type: "Remote Base Camp",
        description:
          "A long and remote trek into Nepal’s eastern Himalaya, combining Limbu and Rai culture, forests, alpine landscapes, and north and south base-camp routes.",
        duration: "20–27 days",
        season: "April–May, October–November",
        bestFor: "Experienced trekkers seeking solitude",
        highlights: [
          "Pang Pema",
          "Yalung Base Camp",
          "Ghunsa",
          "Eastern culture",
          "Remote Himalayan trails"
        ]
      },
      {
        name: "Manaslu Base Camp & Circuit",
        slug: "manaslu-base-camp-circuit",
        category: "basecamp",
        type: "Mountain Circuit",
        description:
          "A high Himalayan route through Nubri culture, stone settlements, monasteries, glacial landscapes, Manaslu Base Camp, and the Larkya La crossing.",
        duration: "14–19 days",
        season: "March–May, September–November",
        bestFor: "Strong trekkers wanting fewer crowds",
        highlights: [
          "Samagaun",
          "Manaslu Base Camp",
          "Birendra Lake",
          "Larkya La",
          "Nubri culture"
        ]
      },
      {
        name: "Dhaulagiri Base Camp & Circuit",
        slug: "dhaulagiri-base-camp",
        category: "basecamp",
        type: "Expedition-Style Trek",
        description:
          "A serious wilderness circuit featuring Italian Base Camp, Dhaulagiri Base Camp, glaciers, French Pass, Hidden Valley, and remote alpine terrain.",
        duration: "16–22 days",
        season: "April–May, September–October",
        bestFor: "Highly experienced trekkers",
        highlights: [
          "Italian Base Camp",
          "Dhaulagiri Base Camp",
          "French Pass",
          "Hidden Valley",
          "Dhampus Pass"
        ]
      },
      {
        name: "Mardi Himal Base Camp",
        slug: "mardi-himal-base-camp",
        category: "basecamp",
        type: "Short Base Camp Trek",
        description:
          "A shorter ridge journey above Pokhara through forests, high camps, panoramic viewpoints, and close views of Machhapuchhre and the Annapurna range.",
        duration: "5–8 days",
        season: "March–May, September–December",
        bestFor: "Short-stay trekkers and photographers",
        highlights: [
          "Forest Camp",
          "High Camp",
          "Mardi viewpoint",
          "Machhapuchhre",
          "Ridge walking"
        ]
      },

      {
        name: "Upper Dolpo",
        slug: "upper-dolpo",
        category: "hidden",
        type: "Remote Expedition Region",
        description:
          "One of Nepal’s most isolated Trans-Himalayan worlds, shaped by high passes, dry valleys, ancient monasteries, Tibetan-influenced settlements and living Bon and Buddhist traditions.",
        duration: "20–32 days",
        season: "Spring & Autumn",
        bestFor: "Experienced trekkers, expedition travellers, filmmakers and cultural explorers",
        highlights: [
          "Shey Gompa",
          "Crystal Mountain",
          "Saldang",
          "High passes",
          "Bon & Buddhist heritage"
        ]
      },
      {
        name: "Shey Phoksundo",
        slug: "shey-phoksundo",
        category: "hidden",
        type: "Dolpo Lake & Culture Trail",
        description:
          "A remote journey through Shey Phoksundo National Park to brilliant Phoksundo Lake, Ringmo village, waterfalls and landscapes that form the natural gateway into Dolpo.",
        duration: "8–12 days",
        season: "Spring & Autumn",
        bestFor: "Nature lovers, photographers and first-time Dolpo trekkers",
        highlights: [
          "Phoksundo Lake",
          "Ringmo village",
          "Waterfalls",
          "Bon heritage",
          "Dolpo landscapes"
        ]
      },
      {
        name: "Upper Mustang",
        slug: "upper-mustang",
        category: "hidden",
        type: "Trans-Himalayan Culture",
        description:
          "Explore the walled town of Lo Manthang, monasteries and high-desert villages on a journey through the upper Kali Gandaki valley.",
        duration: "Tailor-made",
        season: "Ask us about your dates",
        bestFor: "Cultural travellers, photographers and overland journeys",
        highlights: ["Lo Manthang", "Monasteries", "High-desert landscapes"]
      },
      {
        name: "Dho Tarap & Tarap Valley",
        slug: "dho-tarap",
        category: "hidden",
        type: "Highland Cultural Valley",
        description:
          "A remote high-altitude valley where trekking meets living culture, with traditional settlements, monasteries, pastoral landscapes and routes connecting deeper Dolpo.",
        duration: "14–18 days",
        season: "Spring & Autumn",
        bestFor: "Cultural trekkers and travellers seeking deeper community encounters",
        highlights: [
          "Dho Tarap",
          "Tokyu",
          "Monasteries",
          "Highland villages",
          "Traditional culture"
        ]
      },
      {
        name: "Dolpo to Mustang",
        slug: "dolpo-to-mustang",
        category: "hidden",
        type: "Trans-Himalayan Expedition",
        description:
          "A major wilderness traverse linking the remote landscapes of Dolpo with Mustang and the Kali Gandaki corridor through high camps, passes and stark Himalayan terrain.",
        duration: "24–28 days",
        season: "Spring & Autumn",
        bestFor: "Seasoned expedition trekkers and long-distance Himalayan travellers",
        highlights: [
          "Upper Dolpo",
          "High passes",
          "Remote camps",
          "Mustang landscapes",
          "Jomsom finish"
        ]
      },
      {
        name: "Tsum Valley",
        slug: "tsum-valley",
        category: "hidden",
        type: "Sacred Hidden Valley",
        description:
          "A culturally preserved Himalayan valley with Tibetan Buddhist communities, ancient monasteries, sacred caves, traditional villages, and peaceful mountain trails.",
        duration: "12–18 days",
        season: "March–May, September–November",
        bestFor: "Spiritual travellers and cultural trekkers",
        highlights: [
          "Mu Gompa",
          "Rachen Gompa",
          "Milarepa Cave",
          "Chhekampar",
          "Tsum culture"
        ]
      },
      {
        name: "Nar Phu Valley",
        slug: "nar-phu-valley",
        category: "hidden",
        type: "Restricted Hidden Valley",
        description:
          "A remote valley north of the Annapurna region, featuring Tibetan-influenced villages, stone settlements, monasteries, dramatic cliffs, and the Kang La crossing.",
        duration: "10–16 days",
        season: "March–May, September–November",
        bestFor: "Experienced cultural trekkers",
        highlights: [
          "Nar village",
          "Phu village",
          "Kang La",
          "Monasteries",
          "High mountain culture"
        ]
      },
      {
        name: "Ruby Valley",
        slug: "ruby-valley",
        category: "hidden",
        type: "Community Trail",
        description:
          "A lesser-visited trail between Langtang and Manaslu, combining Tamang and Gurung villages, homestays, mountain viewpoints, hot springs, and quiet walking routes.",
        duration: "7–12 days",
        season: "March–May, September–November",
        bestFor: "Community travellers and soft trekkers",
        highlights: [
          "Homestays",
          "Tamang culture",
          "Gurung villages",
          "Pangsang Pass",
          "Quiet trails"
        ]
      },
      {
        name: "Numbur Cheese Circuit",
        slug: "numbur-cheese-circuit",
        category: "hidden",
        type: "Community Mountain Trail",
        description:
          "A quiet trail through Sherpa and Tamang settlements, yak pastures, cheese-making communities, alpine lakes, mountain viewpoints, and traditional village life.",
        duration: "10–16 days",
        season: "March–May, September–November",
        bestFor: "Slow trekkers and community tourism",
        highlights: [
          "Cheese farms",
          "Sherpa villages",
          "Alpine lakes",
          "Yak pastures",
          "Numbur Himal"
        ]
      },
      {
        name: "Dhorpatan",
        slug: "dhorpatan",
        category: "hidden",
        type: "Hidden Highland",
        description:
          "A broad highland landscape of meadows, forests, Magar communities, traditional settlements, seasonal migration routes, and remote trekking possibilities.",
        duration: "6–12 days",
        season: "March–May, September–November",
        bestFor: "Remote travellers and cultural explorers",
        highlights: [
          "Alpine meadows",
          "Magar culture",
          "Dhorpatan reserve",
          "Remote villages",
          "Hidden trekking routes"
        ]
      },
      {
        name: "Panch Pokhari",
        slug: "panch-pokhari",
        category: "hidden",
        type: "Sacred Lake Trail",
        description:
          "A quieter high-altitude route to five sacred lakes, offering open landscapes, spiritual pilgrimage traditions, mountain viewpoints, and less-commercial trekking.",
        duration: "7–12 days",
        season: "March–May, September–November",
        bestFor: "Spiritual trekkers and quiet-trail seekers",
        highlights: [
          "Five sacred lakes",
          "Pilgrimage culture",
          "Jugal Himal",
          "Remote camps",
          "Highland views"
        ]
      },
      {
        name: "Limi Valley",
        slug: "limi-valley",
        category: "hidden",
        type: "Borderland Hidden Valley",
        description:
          "An extremely remote highland region of Humla with Tibetan-influenced villages, monasteries, ancient trade routes, traditional architecture, and untouched landscapes.",
        duration: "18–25 days",
        season: "May–October",
        bestFor: "Expedition travellers and cultural researchers",
        highlights: [
          "Halji monastery",
          "Til village",
          "Jang village",
          "Ancient trade routes",
          "Tibetan-influenced culture"
        ]
      },

      {
        name: "Janakpur & Mithila",
        slug: "janakpur-mithila",
        category: "culture",
        type: "Culture & Heritage",
        description:
          "A vibrant lowland cultural region known for Janaki Mandir, Mithila art, sacred ponds, marriage traditions, festivals, music, sweets, and colourful local identity.",
        duration: "2–4 days",
        season: "October–March",
        bestFor: "Art, religion, culture and festival travellers",
        highlights: [
          "Janaki Mandir",
          "Mithila art",
          "Vivah Panchami",
          "Sacred ponds",
          "Local food"
        ]
      },
      {
        name: "Tansen, Palpa & Rani Mahal",
        slug: "tansen-palpa",
        category: "culture",
        type: "Hill Culture",
        description:
          "A historic hill-town region combining Newari and Magar culture, traditional streets, mountain views, local textiles, food, and the riverside Rani Mahal.",
        duration: "2–4 days",
        season: "September–May",
        bestFor: "Culture, photography and slow travel",
        highlights: [
          "Tansen Bazaar",
          "Rani Mahal",
          "Palpali Dhaka",
          "Srinagar Hill",
          "Magar culture"
        ]
      },
      {
        name: "Ghalegaun & Ghanpokhara",
        slug: "ghalegaun-ghanpokhara",
        category: "culture",
        type: "Community Village",
        description:
          "Gurung villages known for homestays, mountain views, traditional dances, local meals, community hospitality, farming culture, and meaningful people-to-people travel.",
        duration: "2–4 days",
        season: "September–May",
        bestFor: "Families, students and cultural travellers",
        highlights: [
          "Gurung homestays",
          "Traditional dance",
          "Local food",
          "Mountain views",
          "Village life"
        ]
      },
      {
        name: "Ilam & Mai Pokhari",
        slug: "ilam-mai-pokhari",
        category: "culture",
        type: "Eastern Slow Travel",
        description:
          "A calm eastern region of tea gardens, misty hills, local villages, sacred wetlands, mountain viewpoints, ethnic cultures, and photography-friendly landscapes.",
        duration: "3–6 days",
        season: "October–May",
        bestFor: "Nature, tea, photography and slow travel",
        highlights: [
          "Tea gardens",
          "Mai Pokhari",
          "Antu Danda",
          "Eastern villages",
          "Local food"
        ]
      },
      {
        name: "Kirtipur & Newari Towns",
        slug: "kirtipur-newari-towns",
        category: "culture",
        type: "Living Heritage",
        description:
          "Historic Newari settlements close to Kathmandu, offering temple squares, traditional houses, local food, artisan communities, festivals, and powerful local stories.",
        duration: "Half day–2 days",
        season: "All year",
        bestFor: "Food, architecture and cultural walking tours",
        highlights: [
          "Kirtipur",
          "Panauti",
          "Bungamati",
          "Khokana",
          "Newari food"
        ]
      },
      {
        name: "Gorkha",
        slug: "gorkha",
        category: "culture",
        type: "Historic Hill Region",
        description:
          "A historic district of palace heritage, hill settlements, farming communities, mountain views, religious sites, and gateways toward Manaslu and remote villages.",
        duration: "2–5 days",
        season: "September–May",
        bestFor: "History, village life and cultural exploration",
        highlights: [
          "Gorkha Durbar",
          "Gorakhnath",
          "Village walks",
          "Manaslu gateway",
          "Local history"
        ]
      },

      {
        name: "Bardiya National Park",
        slug: "bardiya-national-park",
        category: "wildlife",
        type: "Wildlife & Terai",
        description:
          "A quieter and wilder alternative to Chitwan, known for tiger tracking, river landscapes, elephants, gharials, birdlife, jungle walks, and Tharu communities.",
        duration: "3–5 days",
        season: "October–April",
        bestFor: "Wildlife lovers and photographers",
        highlights: [
          "Tiger tracking",
          "Karnali River",
          "Tharu culture",
          "Jungle walks",
          "Birdwatching"
        ]
      },
      {
        name: "Koshi Tappu",
        slug: "koshi-tappu",
        category: "wildlife",
        type: "Wetlands & Birdlife",
        description:
          "A wetland landscape in eastern Nepal with migratory birds, river channels, wild buffalo, fishing communities, rural settlements, and peaceful nature experiences.",
        duration: "2–4 days",
        season: "October–March",
        bestFor: "Birdwatchers and nature travellers",
        highlights: [
          "Migratory birds",
          "Wetlands",
          "Arna buffalo",
          "River life",
          "Village culture"
        ]
      },
      {
        name: "Parsa Wildlife Region",
        slug: "parsa-wildlife-region",
        category: "wildlife",
        type: "Lesser-Known Jungle",
        description:
          "A less-commercial jungle region with forests, wildlife corridors, rural Terai settlements, safari possibilities, and access to landscapes beyond mainstream tourism.",
        duration: "2–4 days",
        season: "October–April",
        bestFor: "Offbeat wildlife and nature travellers",
        highlights: [
          "Forest safaris",
          "Wildlife",
          "Terai villages",
          "Quiet jungle",
          "Nature photography"
        ]
      },
      {
        name: "Tharu Villages",
        slug: "tharu-villages",
        category: "wildlife",
        type: "Lowland Village Culture",
        description:
          "Traditional lowland communities offering distinctive architecture, farming practices, food, dance, festivals, oral histories, wetlands, and warm family hospitality.",
        duration: "1–3 days",
        season: "October–March",
        bestFor: "Culture, food, families and community tourism",
        highlights: [
          "Tharu homes",
          "Local food",
          "Traditional dance",
          "Farming life",
          "Village stays"
        ]
      },

      {
        name: "Khaptad National Park",
        slug: "khaptad-national-park",
        category: "farwest",
        type: "Far-West Nepal",
        description:
          "A peaceful highland plateau of rolling meadows, forests, wildflowers, spiritual sites, birdlife, remote trails, and far-western village hospitality.",
        duration: "5–10 days",
        season: "April–June, September–November",
        bestFor: "Nature, spirituality, camping and photography",
        highlights: [
          "Grasslands",
          "Khaptad Baba",
          "Wildflowers",
          "Birdwatching",
          "Remote camping"
        ]
      },
      {
        name: "Badimalika",
        slug: "badimalika",
        category: "farwest",
        type: "Sacred Far-West Trail",
        description:
          "A remote pilgrimage and trekking region of open highlands, seasonal flowers, sacred traditions, panoramic landscapes, village paths, and little-explored routes.",
        duration: "7–12 days",
        season: "May–October",
        bestFor: "Spiritual trekkers and remote explorers",
        highlights: [
          "Badimalika Temple",
          "Highland meadows",
          "Pilgrimage",
          "Remote villages",
          "Mountain landscapes"
        ]
      },
      {
        name: "Api Nampa & Darchula",
        slug: "api-nampa-darchula",
        category: "farwest",
        type: "Remote Mountain Frontier",
        description:
          "A rarely visited western frontier with high peaks, borderland communities, traditional villages, remote valleys, long trekking routes, and strong expedition potential.",
        duration: "12–22 days",
        season: "April–June, September–November",
        bestFor: "Expedition trekkers and documentary travellers",
        highlights: [
          "Api Himal",
          "Nampa peaks",
          "Darchula culture",
          "Remote valleys",
          "Borderland trails"
        ]
      },
      {
        name: "Rara Lake & Mugu",
        slug: "rara-lake-mugu",
        category: "farwest",
        type: "Hidden Himalayan Lake",
        description:
          "Nepal’s largest lake surrounded by pine forests, remote villages, high viewpoints, quiet trails, changing colours, and the dramatic landscapes of Mugu.",
        duration: "5–10 days",
        season: "April–June, September–November",
        bestFor: "Nature, photography and remote travel",
        highlights: [
          "Rara Lake",
          "Murma Top",
          "Pine forests",
          "Mugu villages",
          "Remote landscapes"
        ]
      },
      {
        name: "Jumla & Sinja Valley",
        slug: "jumla-sinja-valley",
        category: "farwest",
        type: "Remote Heritage Region",
        description:
          "A culturally important western region known for apple farming, ancient Nepali history, local grains, traditional villages, mountain trails, and access toward Rara.",
        duration: "4–8 days",
        season: "April–November",
        bestFor: "Heritage, agriculture, food and rural travel",
        highlights: [
          "Sinja Valley",
          "Apple farms",
          "Local grains",
          "Ancient heritage",
          "Village life"
        ]
      }
    ];
const regionCategoryImages = {
      classic: "/assets/images/culture/cultural-journey.jpg",
      basecamp: "/assets/images/treks/everest-view-trek.jpg",
      hidden: "/assets/images/regions/rara-lake.jpg",
      culture: "https://ik.imagekit.io/hl26wgmok/tr:w-1000,q-82,f-auto,fo-auto/rigan/home/kathmandu-valley.jpg.jpg",
      wildlife: "https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&w=1200&q=80",
      farwest: "/assets/images/regions/rara-lake.jpg"
    };

    /* One real-photography treatment per destination. This avoids the repeated,
       generated-template look caused by the old category-level fallbacks. */
    const regionImageOverrides = {
      "kathmandu-valley": "/assets/images/regions/kathmandu-valley.jpg",
      "pokhara-annapurna": "/assets/images/regions/pokhara.jpg",
      "everest-region": "/assets/images/treks/everest-view-trek.jpg",
      "chitwan-national-park": "/assets/images/regions/chitwan-national-park.jpg",
      "lumbini": "/assets/images/regions/lumbini.jpg",
      "bandipur": "/assets/images/regions/bandipur-street.jpg",
      "everest-base-camp": "/assets/images/treks/everest-base-camp.jpg",
      "annapurna-base-camp": "/assets/images/treks/annapurna-base-camp.jpg",
      "makalu-base-camp": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1200&q=82",
      "kanchenjunga-base-camp": "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=82",
      "manaslu-base-camp-circuit": "https://images.unsplash.com/photo-1483347756197-71ef80e95f73?auto=format&fit=crop&w=1200&q=82",
      "dhaulagiri-base-camp": "https://images.unsplash.com/photo-1486911278844-a81c5267e227?auto=format&fit=crop&w=1200&q=82",
      "mardi-himal-base-camp": "/assets/images/treks/mardi-himal.jpg",
      "upper-dolpo": "https://ik.imagekit.io/hl26wgmok/tr:w-1000,q-82,f-auto,fo-auto/rigan/treks/phoksundo-lake.jpg.jpg",
      "shey-phoksundo": "/assets/images/regions/shey-phoksundo.jpg",
      "upper-mustang": "/assets/images/regions/upper-mustang.jpg",
      "dho-tarap": "https://ik.imagekit.io/hl26wgmok/tr:w-1000,q-82,f-auto,fo-auto/rigan/treks/phoksundo-lake.jpg.jpg",
      "dolpo-to-mustang": "/assets/images/regions/upper-mustang.jpg",
      "tsum-valley": "/assets/images/regions/tsum-valley.jpg",
      "nar-phu-valley": "https://images.unsplash.com/photo-1464278533981-50106e6176b1?auto=format&fit=crop&w=1200&q=82",
      "ruby-valley": "https://images.unsplash.com/photo-1500534314209-a25ddb2bd429?auto=format&fit=crop&w=1200&q=82&sat=-10",
      "numbur-cheese-circuit": "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=82",
      "dhorpatan": "/assets/images/regions/dhorpatan.webp",
      "panch-pokhari": "/assets/images/regions/panch-pokhari.webp",
      "limi-valley": "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=82&sat=-18",
      "janakpur-mithila": "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=1200&q=82",
      "tansen-palpa": "https://images.unsplash.com/photo-1526392060635-9d6019884377?auto=format&fit=crop&w=1200&q=82",
      "ghalegaun-ghanpokhara": "/assets/images/experiences/himalayan-village.jpg",
      "ilam-mai-pokhari": "/assets/images/regions/ilam.jpg",
      "kirtipur-newari-towns": "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1200&q=82",
      "gorkha": "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1200&q=82&sat=-12",
      "bardiya-national-park": "https://images.unsplash.com/photo-1549366021-9f761d450615?auto=format&fit=crop&w=1200&q=82",
      "koshi-tappu": "https://images.unsplash.com/photo-1444464666168-49d633b86797?auto=format&fit=crop&w=1200&q=82",
      "parsa-wildlife-region": "https://images.unsplash.com/photo-1511497584788-876760111969?auto=format&fit=crop&w=1200&q=82",
      "tharu-villages": "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1200&q=82",
      "khaptad-national-park": "/assets/images/regions/khaptad.jpg",
      "badimalika": "https://images.unsplash.com/photo-1493246507139-91e8fad9978e?auto=format&fit=crop&w=1200&q=82",
      "api-nampa-darchula": "/assets/images/regions/eastern-nepal.jpg",
      "rara-lake-mugu": "/assets/images/regions/rara-lake.jpg",
      "jumla-sinja-valley": "https://images.unsplash.com/photo-1473448912268-2022ce9509d8?auto=format&fit=crop&w=1200&q=82&sat=-14"
    };
  const related = {
  "kathmandu-valley": [
    "kathmandu-heritage-tour",
    "patan-art-and-courtyards",
    "newari-food-experience"
  ],
  "pokhara-annapurna": [
    "poon-hill-trek",
    "annapurna-base-camp-trek",
    "paragliding-pokhara"
  ],
  "everest-region": [
    "everest-base-camp-trek",
    "everest-three-passes-trek",
    "sherpa-kitchen-experience"
  ],
  "chitwan-national-park": [
    "bird-watching-nepal",
    "tharu-food-culture"
  ],
  "lumbini": [
    "lumbini-sacred-garden-and-monasteries"
  ],
  "everest-base-camp": [
    "everest-base-camp-trek",
    "breakfast-at-everest-basecamp"
  ],
  "annapurna-base-camp": [
    "annapurna-base-camp-trek"
  ],
  "makalu-base-camp": [
    "makalu-base-camp-trek"
  ],
  "kanchenjunga-base-camp": [
    "kanchenjunga-base-camp-trek"
  ],
  "manaslu-base-camp-circuit": [
    "manaslu-circuit-trek"
  ],
  "mardi-himal-base-camp": [
    "mardi-himal-trek"
  ],
  "upper-dolpo": [
    "upper-dolpo-expedition"
  ],
  "shey-phoksundo": [
    "lower-dolpo-phoksundo-trek"
  ],
  "dolpo-to-mustang": [
    "dolpo-mustang-expedition"
  ],
  "nar-phu-valley": [
    "nar-phu-valley-trek"
  ],
  "kirtipur-newari-towns": [
    "newari-food-experience"
  ],
  "tharu-villages": [
    "tharu-food-culture"
  ]
};
  // Representative map points, not trail routes:
  // Kathmandu: https://wiki.openstreetmap.org/wiki/Nepal/Kathmandu
  // Pokhara: https://ungegn.un.org/dashboard/cities/details?id=3136
  // Namche Bazaar: https://www.geonames.org/1283011/namche-bazaar.html
  const mapPoints = {
  "kathmandu-valley": {
    "mapLabel": "Kathmandu",
    "latitude": 27.7167,
    "longitude": 85.3667
  },
  "pokhara-annapurna": {
    "mapLabel": "Pokhara",
    "latitude": 28.19936,
    "longitude": 83.99581
  },
  "everest-region": {
    "mapLabel": "Namche Bazaar",
    "latitude": 27.80528,
    "longitude": 86.71058
  }
};
  const aliases = Object.freeze({kathmandu:"kathmandu-valley",annapurna:"pokhara-annapurna",chitwan:"chitwan-national-park",mustang:"upper-mustang",dolpo:"shey-phoksundo"});
  const stories = {
    "kathmandu-valley": "Begin with the courtyards of Patan, where the details of carved wood and metalwork invite a slower look. Continue through the valley’s sacred places and neighbourhood kitchens. An artisan-led workshop or a food-focused visit can be discussed as part of your private itinerary.",
    "pokhara-annapurna": "Spend time by the lake before travelling into the Annapurna foothills. Mountain villages, changing landscapes and quiet mornings give this region a different rhythm from the higher trekking routes. Choose a gentle village walk or a longer Himalayan journey according to your interests.",
    "everest-region": "There is more to Everest country than the summit. Sherpa settlements and monasteries offer a cultural context for the mountains, while the changing landscape rewards time spent on the trail. A journey here should be paced around acclimatization rather than rushing from one viewpoint to the next.",
    "chitwan-national-park": "The lowlands offer a different side of Nepal: riverbanks, forests, birdlife and the traditions of Tharu communities. Visits with local hosts and wildlife activities can be considered when planning your stay, with respect for the people and wildlife you encounter.",
    "lumbini": "Lumbini invites a quieter pace. The sacred garden and monasteries offer space to learn about Buddhist heritage, reflect, and explore the architecture and traditions represented across the site.",
    "bandipur": "Take time to notice Bandipur’s traditional streets and buildings, then explore the surrounding hill landscapes at an unhurried pace. A walking-focused stay offers a contrast to Nepal’s busier city and mountain gateways.",
    "upper-mustang": "The high-desert landscape around Lo Manthang offers a distinctive cultural setting. Allow time to appreciate monasteries and village architecture, and discuss local customs and access requirements before planning the journey.",
    "shey-phoksundo": "Phoksundo’s lake landscape is only part of Dolpo’s appeal. The villages, local traditions and terrain invite a journey with enough time to appreciate the region. A private itinerary should leave room for changing weather and transport conditions."
  };
  const regions = bundled.map(region => ({
    ...region, photo: regionImageOverrides[region.slug] || regionCategoryImages[region.category],
    related: related[region.slug] || [], story: stories[region.slug] || "", travelNotes: "", mapLabel: "", latitude: null, longitude: null,
    ...(mapPoints[region.slug] || {})
  }));
  function resolve(content, schema) {
    const custom = schema.publicDestinations(content).filter(region => region.slug.startsWith("custom-"));
    const originals = regions.map(region => {
      const entry = content?.destinations?.[region.slug];
      if (!entry || !schema.destinationComplete(entry)) return {...region};
      return {...region, ...entry, slug:region.slug, type:entry.category === region.category ? region.type : schema.regionCategories[entry.category]};
    });
    return [...custom, ...originals];
  }
  function mapLink(region) {
    const point = region.latitude != null && region.longitude != null ? region.latitude + "," + region.longitude : (region.mapLabel || region.name) + ", Nepal";
    return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(point);
  }
  function embedMap(region) {
    if (!Number.isFinite(region.latitude) || !Number.isFinite(region.longitude)) return "";
    const lat = region.latitude, lon = region.longitude;
    const bbox = [lon-.3,lat-.2,lon+.3,lat+.2].map(value=>value.toFixed(5)).join(",");
    return "https://www.openstreetmap.org/export/embed.html?" + new URLSearchParams({bbox,layer:"mapnik",marker:lat+","+lon});
  }
  window.RiganRegions = {regions, aliases, resolve, categoryImages:regionCategoryImages, mapLink, embedMap};
})();

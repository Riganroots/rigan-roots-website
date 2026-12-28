(() => {
  'use strict';

  const LANGS = {
    en: { label: 'English', native: 'English' },
    ja: { label: 'Japanese', native: '日本語' },
    de: { label: 'German', native: 'Deutsch' },
    hi: { label: 'Hindi', native: 'हिन्दी' },
    es: { label: 'Spanish', native: 'Español' }
  };

  const translations = {
    ja: {
      'Home': 'ホーム',
      'Experiences': '体験',
      'Regions': '地域',
      'Plan My Trip': '旅行を計画',
      'Plan Your Trip': '旅行を計画',
      'About Us': '私たちについて',
      'Work With Us': '一緒に働く',
      'Contact': 'お問い合わせ',
      'Contact Us': 'お問い合わせ',
      'Explore Experiences': '体験を探す',
      'Explore Nepal': 'ネパールを探訪',
      'View Details': '詳細を見る',
      'Learn More': '詳しく見る',
      'Plan This Trip': 'この旅行を計画',
      'Get Quote on WhatsApp': 'WhatsAppで見積もり',
      'Request Quote': '見積もり依頼',
      'Tailored Quote': 'オーダーメイド見積もり',
      'Send Enquiry': 'お問い合わせを送信',
      'Send Inquiry': 'お問い合わせを送信',
      'Submit': '送信',
      'Name': 'お名前',
      'Full Name': 'お名前',
      'Email': 'メール',
      'Phone': '電話番号',
      'Phone / WhatsApp': '電話 / WhatsApp',
      'Message': 'メッセージ',
      'Duration': '期間',
      'Difficulty': '難易度',
      'Best Season': 'ベストシーズン',
      'Group Size': 'グループ人数',
      'From': '料金',
      'Includes': '含まれるもの',
      'Excludes': '含まれないもの',
      'Itinerary': '日程',
      'Highlights': 'ハイライト',
      'Packing': '持ち物',
      'Good to Know': '知っておきたいこと',
      'Trek Essentials': 'トレッキング基本情報',
      'Maximum Altitude': '最高標高',
      'Walking Time': '歩行時間',
      'Accommodation': '宿泊',
      'Meals': '食事',
      'Transport': '交通',
      'Permits': '許可証',
      'Start / Finish': '出発 / 終了',
      'Route Note': 'ルート注意事項',
      'Back to Experiences': '体験一覧に戻る',
      'Related Experiences': '関連する体験',
      'Custom Plan': 'カスタムプラン',
      'Search': '検索',
      'All': 'すべて',
      'Signature': 'シグネチャー',
      'Village': '村体験',
      'Trek & Mountains': 'トレッキング＆山',
      'Food': '食',
      'Culture': '文化',
      'Wellness': 'ウェルネス',
      'Festivals': '祭り',
      'Adventure': 'アドベンチャー',
      'Language': '言語',
      'Meet Nepal Through Its People': '人々を通してネパールに出会う',
      "You don’t come to Nepal to see. You come to feel.": 'ネパールは「見る」ためではなく、「感じる」ために訪れる場所です。',
      "You don't come to Nepal to see. You come to feel.": 'ネパールは「見る」ためではなく、「感じる」ために訪れる場所です。',
      'Why Rigan Roots & Routes?': 'なぜ Rigan Roots & Routes？',
      'Ready to experience Nepal differently?': 'いつもと違うネパールを体験しませんか？',
      'Start Planning': '計画を始める',
      'Your Name': 'お名前',
      'Your Email': 'メールアドレス',
      'Your Message': 'メッセージ',
      'Choose an experience': '体験を選択',
      'Choose Experience': '体験を選択',
      'Adults': '大人',
      'Children': '子ども',
      'Travel Date': '旅行日',
      'Estimated Budget': '予算目安',
      'Tell us about your trip': 'ご希望の旅行について教えてください'
    },
    de: {
      'Home': 'Startseite',
      'Experiences': 'Erlebnisse',
      'Regions': 'Regionen',
      'Plan My Trip': 'Reise planen',
      'Plan Your Trip': 'Reise planen',
      'About Us': 'Über uns',
      'Work With Us': 'Mit uns arbeiten',
      'Contact': 'Kontakt',
      'Contact Us': 'Kontakt',
      'Explore Experiences': 'Erlebnisse entdecken',
      'Explore Nepal': 'Nepal entdecken',
      'View Details': 'Details ansehen',
      'Learn More': 'Mehr erfahren',
      'Plan This Trip': 'Diese Reise planen',
      'Get Quote on WhatsApp': 'Angebot per WhatsApp',
      'Request Quote': 'Angebot anfordern',
      'Tailored Quote': 'Individuelles Angebot',
      'Send Enquiry': 'Anfrage senden',
      'Send Inquiry': 'Anfrage senden',
      'Submit': 'Senden',
      'Name': 'Name',
      'Full Name': 'Vollständiger Name',
      'Email': 'E-Mail',
      'Phone': 'Telefon',
      'Phone / WhatsApp': 'Telefon / WhatsApp',
      'Message': 'Nachricht',
      'Duration': 'Dauer',
      'Difficulty': 'Schwierigkeit',
      'Best Season': 'Beste Reisezeit',
      'Group Size': 'Gruppengröße',
      'From': 'Ab',
      'Includes': 'Inklusive',
      'Excludes': 'Nicht inklusive',
      'Itinerary': 'Reiseverlauf',
      'Highlights': 'Höhepunkte',
      'Packing': 'Packliste',
      'Good to Know': 'Gut zu wissen',
      'Trek Essentials': 'Trekking-Infos',
      'Maximum Altitude': 'Maximale Höhe',
      'Walking Time': 'Gehzeit',
      'Accommodation': 'Unterkunft',
      'Meals': 'Mahlzeiten',
      'Transport': 'Transport',
      'Permits': 'Genehmigungen',
      'Start / Finish': 'Start / Ende',
      'Route Note': 'Routenhinweis',
      'Back to Experiences': 'Zurück zu den Erlebnissen',
      'Related Experiences': 'Ähnliche Erlebnisse',
      'Custom Plan': 'Individueller Reiseplan',
      'Search': 'Suchen',
      'All': 'Alle',
      'Signature': 'Signature',
      'Village': 'Dorfleben',
      'Trek & Mountains': 'Trekking & Berge',
      'Food': 'Kulinarik',
      'Culture': 'Kultur',
      'Wellness': 'Wellness',
      'Festivals': 'Feste',
      'Adventure': 'Abenteuer',
      'Language': 'Sprache',
      'Meet Nepal Through Its People': 'Nepal durch seine Menschen erleben',
      "You don’t come to Nepal to see. You come to feel.": 'Nach Nepal kommt man nicht nur zum Sehen. Man kommt, um zu fühlen.',
      "You don't come to Nepal to see. You come to feel.": 'Nach Nepal kommt man nicht nur zum Sehen. Man kommt, um zu fühlen.',
      'Why Rigan Roots & Routes?': 'Warum Rigan Roots & Routes?',
      'Ready to experience Nepal differently?': 'Bereit, Nepal anders zu erleben?',
      'Start Planning': 'Planung starten',
      'Your Name': 'Ihr Name',
      'Your Email': 'Ihre E-Mail',
      'Your Message': 'Ihre Nachricht',
      'Choose an experience': 'Erlebnis auswählen',
      'Choose Experience': 'Erlebnis auswählen',
      'Adults': 'Erwachsene',
      'Children': 'Kinder',
      'Travel Date': 'Reisedatum',
      'Estimated Budget': 'Geschätztes Budget',
      'Tell us about your trip': 'Erzählen Sie uns von Ihrer Reise'
    },
    hi: {
      'Home': 'होम',
      'Experiences': 'अनुभव',
      'Regions': 'क्षेत्र',
      'Plan My Trip': 'मेरी यात्रा योजना',
      'Plan Your Trip': 'अपनी यात्रा योजना बनाएं',
      'About Us': 'हमारे बारे में',
      'Work With Us': 'हमारे साथ काम करें',
      'Contact': 'संपर्क',
      'Contact Us': 'संपर्क करें',
      'Explore Experiences': 'अनुभव देखें',
      'Explore Nepal': 'नेपाल देखें',
      'View Details': 'विवरण देखें',
      'Learn More': 'और जानें',
      'Plan This Trip': 'इस यात्रा की योजना बनाएं',
      'Get Quote on WhatsApp': 'WhatsApp पर कोटेशन लें',
      'Request Quote': 'कोटेशन मांगें',
      'Tailored Quote': 'व्यक्तिगत कोटेशन',
      'Send Enquiry': 'पूछताछ भेजें',
      'Send Inquiry': 'पूछताछ भेजें',
      'Submit': 'भेजें',
      'Name': 'नाम',
      'Full Name': 'पूरा नाम',
      'Email': 'ईमेल',
      'Phone': 'फोन',
      'Phone / WhatsApp': 'फोन / WhatsApp',
      'Message': 'संदेश',
      'Duration': 'अवधि',
      'Difficulty': 'कठिनाई',
      'Best Season': 'सबसे अच्छा मौसम',
      'Group Size': 'समूह का आकार',
      'From': 'से शुरू',
      'Includes': 'शामिल',
      'Excludes': 'शामिल नहीं',
      'Itinerary': 'यात्रा कार्यक्रम',
      'Highlights': 'मुख्य आकर्षण',
      'Packing': 'पैकिंग',
      'Good to Know': 'जानने योग्य बातें',
      'Trek Essentials': 'ट्रेक की जरूरी जानकारी',
      'Maximum Altitude': 'अधिकतम ऊंचाई',
      'Walking Time': 'चलने का समय',
      'Accommodation': 'आवास',
      'Meals': 'भोजन',
      'Transport': 'यातायात',
      'Permits': 'परमिट',
      'Start / Finish': 'शुरुआत / समाप्ति',
      'Route Note': 'रूट नोट',
      'Back to Experiences': 'अनुभवों पर वापस जाएं',
      'Related Experiences': 'संबंधित अनुभव',
      'Custom Plan': 'कस्टम योजना',
      'Search': 'खोजें',
      'All': 'सभी',
      'Signature': 'सिग्नेचर',
      'Village': 'गांव',
      'Trek & Mountains': 'ट्रेक और पहाड़',
      'Food': 'भोजन',
      'Culture': 'संस्कृति',
      'Wellness': 'वेलनेस',
      'Festivals': 'त्योहार',
      'Adventure': 'रोमांच',
      'Language': 'भाषा',
      'Meet Nepal Through Its People': 'नेपाल को उसके लोगों के माध्यम से जानें',
      "You don’t come to Nepal to see. You come to feel.": 'आप नेपाल सिर्फ देखने नहीं आते। आप यहां महसूस करने आते हैं।',
      "You don't come to Nepal to see. You come to feel.": 'आप नेपाल सिर्फ देखने नहीं आते। आप यहां महसूस करने आते हैं।',
      'Why Rigan Roots & Routes?': 'Rigan Roots & Routes क्यों?',
      'Ready to experience Nepal differently?': 'नेपाल को एक अलग तरीके से अनुभव करने के लिए तैयार हैं?',
      'Start Planning': 'योजना शुरू करें',
      'Your Name': 'आपका नाम',
      'Your Email': 'आपका ईमेल',
      'Your Message': 'आपका संदेश',
      'Choose an experience': 'एक अनुभव चुनें',
      'Choose Experience': 'अनुभव चुनें',
      'Adults': 'वयस्क',
      'Children': 'बच्चे',
      'Travel Date': 'यात्रा की तारीख',
      'Estimated Budget': 'अनुमानित बजट',
      'Tell us about your trip': 'अपनी यात्रा के बारे में बताएं'
    },
    es: {
      'Home': 'Inicio',
      'Experiences': 'Experiencias',
      'Regions': 'Regiones',
      'Plan My Trip': 'Planificar mi viaje',
      'Plan Your Trip': 'Planifica tu viaje',
      'About Us': 'Sobre nosotros',
      'Work With Us': 'Trabaja con nosotros',
      'Contact': 'Contacto',
      'Contact Us': 'Contáctanos',
      'Explore Experiences': 'Explorar experiencias',
      'Explore Nepal': 'Explorar Nepal',
      'View Details': 'Ver detalles',
      'Learn More': 'Saber más',
      'Plan This Trip': 'Planificar este viaje',
      'Get Quote on WhatsApp': 'Cotizar por WhatsApp',
      'Request Quote': 'Solicitar cotización',
      'Tailored Quote': 'Cotización personalizada',
      'Send Enquiry': 'Enviar consulta',
      'Send Inquiry': 'Enviar consulta',
      'Submit': 'Enviar',
      'Name': 'Nombre',
      'Full Name': 'Nombre completo',
      'Email': 'Correo electrónico',
      'Phone': 'Teléfono',
      'Phone / WhatsApp': 'Teléfono / WhatsApp',
      'Message': 'Mensaje',
      'Duration': 'Duración',
      'Difficulty': 'Dificultad',
      'Best Season': 'Mejor temporada',
      'Group Size': 'Tamaño del grupo',
      'From': 'Desde',
      'Includes': 'Incluye',
      'Excludes': 'No incluye',
      'Itinerary': 'Itinerario',
      'Highlights': 'Destacados',
      'Packing': 'Qué llevar',
      'Good to Know': 'Información útil',
      'Trek Essentials': 'Datos esenciales del trekking',
      'Maximum Altitude': 'Altitud máxima',
      'Walking Time': 'Tiempo de caminata',
      'Accommodation': 'Alojamiento',
      'Meals': 'Comidas',
      'Transport': 'Transporte',
      'Permits': 'Permisos',
      'Start / Finish': 'Inicio / Fin',
      'Route Note': 'Nota de la ruta',
      'Back to Experiences': 'Volver a experiencias',
      'Related Experiences': 'Experiencias relacionadas',
      'Custom Plan': 'Plan personalizado',
      'Search': 'Buscar',
      'All': 'Todas',
      'Signature': 'Signature',
      'Village': 'Aldea',
      'Trek & Mountains': 'Trekking y montañas',
      'Food': 'Gastronomía',
      'Culture': 'Cultura',
      'Wellness': 'Bienestar',
      'Festivals': 'Festivales',
      'Adventure': 'Aventura',
      'Language': 'Idioma',
      'Meet Nepal Through Its People': 'Conoce Nepal a través de su gente',
      "You don’t come to Nepal to see. You come to feel.": 'No vienes a Nepal solo para ver. Vienes para sentir.',
      "You don't come to Nepal to see. You come to feel.": 'No vienes a Nepal solo para ver. Vienes para sentir.',
      'Why Rigan Roots & Routes?': '¿Por qué Rigan Roots & Routes?',
      'Ready to experience Nepal differently?': '¿Listo para vivir Nepal de una forma diferente?',
      'Start Planning': 'Empezar a planificar',
      'Your Name': 'Tu nombre',
      'Your Email': 'Tu correo',
      'Your Message': 'Tu mensaje',
      'Choose an experience': 'Elige una experiencia',
      'Choose Experience': 'Elegir experiencia',
      'Adults': 'Adultos',
      'Children': 'Niños',
      'Travel Date': 'Fecha de viaje',
      'Estimated Budget': 'Presupuesto estimado',
      'Tell us about your trip': 'Cuéntanos sobre tu viaje'
    }
  };


  // UI labels shared by the editorial homepage, trip and region guides.
  Object.assign(translations.ja, {
  "Overview": "概要",
  "Photos": "写真",
  "Explore Destination": "地域を探訪",
  "Plan This Region": "この地域の旅を計画",
  "Request a quote": "見積もり依頼",
  "Print / save as PDF": "印刷・PDF保存",
  "Expand All": "すべて開く",
  "Collapse All": "すべて閉じる",
  "Day-by-Day Itinerary": "日ごとの旅程",
  "Accommodation and comfort": "宿泊と快適さ",
  "Journey in photographs": "写真で見る旅",
  "What’s Included": "旅行代金に含まれるもの",
  "What’s Not Included": "旅行代金に含まれないもの",
  "Important Things to Pack": "持ち物",
  "Frequently Asked Questions": "よくある質問",
  "Map": "地図",
  "Suggested duration": "おすすめの日数",
  "Best season": "ベストシーズン",
  "Best for": "おすすめの方",
  "Plan your trip": "旅を計画",
  "Plan your journey": "旅を計画",
  "Plan a private journey": "プライベート旅行を計画",
  "What to experience": "体験できること",
  "Stories from the region": "地域の物語",
  "Explore the region on a map": "地図で地域を探す",
  "Open interactive map ↗": "地図を開く ↗",
  "Journeys to explore": "おすすめの旅",
  "Explore all experiences →": "すべての体験を見る →",
  "View journey →": "旅の詳細を見る →",
  "Request a personalized trip": "オーダーメイド旅行を相談",
  "Ask us on WhatsApp": "WhatsAppで相談",
  "← All destinations": "← すべての地域",
  "Our story": "私たちの物語",
  "Our Story": "私たちの物語",
  "Work with us": "パートナー募集",
  "Where to go in Nepal": "ネパールの旅行先",
  "Browse by interest": "興味から探す",
  "Search all regions": "すべての地域を検索",
  "Private journeys in Nepal": "ネパールのプライベート旅行",
  "Plan your private journey": "プライベート旅行を計画",
  "Enquire about this experience": "この体験について相談",
  "Discover": "探訪",
  "Included": "含まれるもの"
});
  Object.assign(translations.de, {
  "Overview": "Überblick",
  "Photos": "Fotos",
  "Explore Destination": "Reiseziel entdecken",
  "Plan This Region": "Reise in diese Region planen",
  "Request a quote": "Angebot anfragen",
  "Print / save as PDF": "Drucken / als PDF speichern",
  "Expand All": "Alles aufklappen",
  "Collapse All": "Alles einklappen",
  "Day-by-Day Itinerary": "Reiseverlauf Tag für Tag",
  "Accommodation and comfort": "Unterkunft und Komfort",
  "Journey in photographs": "Die Reise in Bildern",
  "What’s Included": "Inklusive Leistungen",
  "What’s Not Included": "Nicht enthalten",
  "Important Things to Pack": "Wichtige Ausrüstung",
  "Frequently Asked Questions": "Häufig gestellte Fragen",
  "Map": "Karte",
  "Suggested duration": "Empfohlene Reisedauer",
  "Best season": "Beste Reisezeit",
  "Best for": "Ideal für",
  "Plan your trip": "Reise planen",
  "Plan your journey": "Deine Reise planen",
  "Plan a private journey": "Private Reise planen",
  "What to experience": "Was du erleben kannst",
  "Stories from the region": "Geschichten aus der Region",
  "Explore the region on a map": "Region auf der Karte erkunden",
  "Open interactive map ↗": "Interaktive Karte öffnen ↗",
  "Journeys to explore": "Passende Reisen",
  "Explore all experiences →": "Alle Erlebnisse entdecken →",
  "View journey →": "Reise ansehen →",
  "Request a personalized trip": "Individuelle Reise anfragen",
  "Ask us on WhatsApp": "Über WhatsApp fragen",
  "← All destinations": "← Alle Reiseziele",
  "Our story": "Unsere Geschichte",
  "Our Story": "Unsere Geschichte",
  "Work with us": "Mit uns arbeiten",
  "Where to go in Nepal": "Reiseziele in Nepal",
  "Browse by interest": "Nach Interesse suchen",
  "Search all regions": "Alle Regionen suchen",
  "Private journeys in Nepal": "Private Reisen in Nepal",
  "Plan your private journey": "Deine private Reise planen",
  "Enquire about this experience": "Zu diesem Erlebnis anfragen",
  "Discover": "Entdecke",
  "Included": "Inklusive"
});

  Object.assign(translations.ja, {"We will help confirm the best route, accommodation, transport and activities for your interests and dates.": "ご希望や日程に合わせて、ルート、宿泊、交通、アクティビティをご相談いただけます。", "Explore the area and nearby places. Confirm exact travel routes with Rigan before departure.": "周辺の地域や場所を探しましょう。出発前に詳しい移動ルートをリガンにご確認ください。", "Tell us what you would like to experience and we can help design a private journey.": "体験したいことをお聞かせください。あなただけの旅の計画をお手伝いします。", "Ask us about experiences suited to your interests and dates.": "ご希望と日程に合う体験をご相談ください。", "Explore journey ↗": "旅の詳細を見る ↗", "Based in Kathmandu · Personalized itineraries · Request a quotation": "カトマンズ拠点・オーダーメイド旅程・お見積もり"});
  Object.assign(translations.de, {"We will help confirm the best route, accommodation, transport and activities for your interests and dates.": "Wir helfen dir, die passende Route, Unterkunft, den Transport und Aktivitäten für deine Interessen und Reisetermine zu finden.", "Explore the area and nearby places. Confirm exact travel routes with Rigan before departure.": "Erkunde die Region und umliegende Orte. Stimme die genaue Reiseroute vor der Abreise mit Rigan ab.", "Tell us what you would like to experience and we can help design a private journey.": "Erzähle uns, was du erleben möchtest. Wir helfen dir, eine private Reise zu gestalten.", "Ask us about experiences suited to your interests and dates.": "Frag uns nach Erlebnissen, die zu deinen Interessen und Reiseterminen passen.", "Explore journey ↗": "Reise entdecken ↗", "Based in Kathmandu · Personalized itineraries · Request a quotation": "Mit Sitz in Kathmandu · Individuelle Reisepläne · Angebot anfragen"});

  // Full visitor-facing explanations, not only interface labels.
  const supportingText = {
  "ja": {
    "For journeys with overnight stays, tell us your preferred accommodation and comfort level. Specific properties and services will be confirmed in your quotation.": "宿泊を伴う旅では、ご希望の宿泊施設や快適さのレベルをお知らせください。具体的な施設とサービスはお見積りで確定します。",
    "A customizable Nepal experience designed around your interests, pace, and preferred comfort level.": "ご興味、ペース、ご希望の快適さに合わせて調整できるネパール体験です。",
    "Rigan Roots & Routes follows booking policies that explain how a journey is reserved, confirmed, changed, or cancelled. These terms help both you and our team understand the booking process, payment schedule, required documents, and responsibilities before the trip.": "Rigan Roots & Routesの予約規定では、旅行の予約、確定、変更、取消の手続きを説明しています。予約の流れ、支払日程、必要書類、出発前の双方の責任をご確認いただけます。",
    "By confirming a trekking trip with Rigan Roots & Routes, you agree to the applicable booking terms. Booking policies may be updated when operational, legal, permit, supplier, or safety requirements change.": "Rigan Roots & Routesのトレッキング旅行を確定すると、適用される予約条件に同意したことになります。運営、法令、許可、サービス提供者、安全上の要件が変わる場合、規定が更新されることがあります。",
    "All trekking trips require an advance reservation.": "すべてのトレッキング旅行には事前予約が必要です。",
    "We recommend booking at least 30 days before your preferred trekking date, especially for restricted-area or permit-dependent journeys.": "特に入域制限地域や許可証が必要な旅では、ご希望の出発日の少なくとも30日前までの予約をおすすめします。",
    "After the booking application is completed and your itinerary is confirmed, your quote will confirm any deposit amount and the payment schedule. A payment receipt or invoice will be provided.": "予約申請が完了し旅程が確定した後、お見積りで予約金の金額と支払日程をお知らせします。領収書または請求書を発行します。",
    "For trips requiring permits or other legal travel documents, we may request a clear passport copy and two passport-size photographs. Documents can be sent to": "許可証やその他の法定旅行書類が必要な旅では、鮮明なパスポートのコピーと証明写真2枚をご提出いただく場合があります。書類の送付先：",
    "Unless otherwise stated in your confirmed quotation, the remaining balance is due in Nepal on your arrival in Kathmandu before the trip begins.": "確定したお見積りに別途記載がない限り、残金はカトマンズ到着後、旅行開始前にネパールでお支払いいただきます。",
    "Cancellation, refund, date-change, and modification conditions can vary depending on permits, flights, hotels, guides, transport, local suppliers, and the specific journey. The applicable terms will be provided with your booking confirmation.": "取消、返金、日程変更、内容変更の条件は、許可証、航空便、ホテル、ガイド、交通手段、現地の手配先、旅の内容によって異なります。適用条件は予約確認時にお知らせします。",
    "Please read the final quotation and booking confirmation carefully before making payment. Trip-specific terms in your confirmed booking take priority where they differ from this general guidance.": "お支払い前に最終見積書と予約確認書をよくお読みください。一般的な案内と異なる場合は、確定した予約の旅行別条件が優先されます。",
    "Can this experience be customized?": "この体験はカスタマイズできますか？",
    "Yes. We can adjust the duration, route, activities, accommodation, transportation, budget, and travel pace.": "はい。日数、ルート、アクティビティ、宿泊、交通、予算、旅のペースを調整できます。",
    "Is it suitable for solo travellers?": "一人旅にも適していますか？",
    "Most Rigan experiences can be arranged privately for solo travellers or as small-group journeys, depending on availability.": "空き状況に応じて、Riganの多くの体験を一人旅向けのプライベートツアーや少人数旅行として手配できます。",
    "Do I need travel insurance?": "旅行保険は必要ですか？",
    "Travel insurance is recommended for all travellers. Trekking and adventure journeys should include emergency treatment and evacuation coverage.": "すべてのお客様に旅行保険への加入をおすすめします。トレッキングや冒険旅行では緊急治療と救助・搬送の補償を含めてください。",
    "How is my quote calculated?": "見積りはどのように算出されますか？",
    "Your quotation is based on your dates, group size, accommodation, transport, permits and the services included in your itinerary.": "ご希望の日程、人数、宿泊施設、交通手段、許可証、旅程に含まれるサービスに基づき算出します。",
    "Ask us to confirm the festival date, meeting point, what’s included and the terms for any programme changes. A host visit depends on the family’s invitation and availability.": "祭りの日程、集合場所、含まれる内容、プログラム変更時の条件をご確認ください。家庭訪問はご家族からの招待と都合によります。",
    "Can I choose which event to see?": "見学する行事を選べますか？",
    "Share the ceremony, procession or evening you are interested in. We’ll check the dates and what is open to visitors.": "ご興味のある儀式、行列、夜の行事をお知らせください。日程と一般見学の可否を確認します。",
    "Can I take photos or join a ritual?": "写真撮影や儀式への参加はできますか？",
    "Ask your guide or host first and follow any local rules. Household rituals depend on the family’s invitation.": "まずガイドやホストに確認し、現地のルールを守ってください。家庭の儀式への参加はご家族からの招待によります。",
    "Can we include our own traditions?": "自分たちの伝統を取り入れられますか？",
    "Yes. Tell us which traditions, family customs and ceremony details you want to include.": "はい。取り入れたい伝統、家族の慣習、儀式の詳細をお知らせください。",
    "How do we get a wedding quote?": "結婚式の見積りはどう依頼できますか？",
    "Send your preferred date, location and approximate guest count. We’ll discuss the venue and services before preparing your quote.": "ご希望の日程、場所、おおよそのゲスト人数をお知らせください。会場とサービスをご相談の上、見積りを作成します。",
    "Tell us your preferred date, location, approximate guest count and the kind of celebration you have in mind.": "ご希望の日程、場所、おおよそのゲスト人数、イメージされているお祝いの形式をお知らせください。",
    "Plan an intimate ceremony or a celebration with family and friends.": "親密な式や、ご家族・ご友人とのお祝いを計画できます。",
    "Share your preferred date and location so we can discuss venue options.": "ご希望の日程と場所をお知らせください。会場の選択肢をご相談します。",
    "Tell us your guest count, budget and the traditions you want to include.": "ゲスト人数、予算、取り入れたい伝統をお知らせください。",
    "Ask about opening hours and guide availability for your preferred date.": "ご希望の日の営業時間とガイドの空き状況をご確認ください。",
    "Confirm the meeting point, admission, transfers and any workshop or monastery access with your quote.": "集合場所、入場、送迎、工房や僧院への入場可否をお見積りでご確認ください。",
    "Share your dates, group size and the events you hope to see. We’ll confirm the programme and any host arrangements with your quote.": "日程、人数、ご希望の行事をお知らせください。プログラムとホストの手配をお見積りで確定します。",
    "Your final quotation confirms permits, guide requirements, transport, accommodation, inclusions and contingency planning.": "最終見積りで許可証、ガイドの要件、交通手段、宿泊、含まれるサービス、予備計画を確定します。",
    "Trek Essentials": "トレッキングの基本情報",
    "Indicative route facts — final logistics are reconfirmed before departure.": "ルートの参考情報です。最終手配は出発前に再確認します。",
    "Maximum Altitude": "最高標高",
    "Typical Walking": "通常の歩行時間",
    "Start / Finish": "出発／到着",
    "Route note:": "ルートの注意事項：",
    "Confirm before departure": "出発前に確認",
    "Varies by route": "ルートによって異なります",
    "According to package": "旅行プランによる",
    "According to route": "ルートによる",
    "Current requirements apply": "最新の要件が適用されます",
    "Final logistics are reconfirmed before departure.": "最終手配は出発前に再確認します。",
    "Travellers interested in this experience": "この体験に興味がある旅行者",
    "We can adjust the pace where the route allows.": "ルートに応じてペースを調整できます。",
    "Ask us about weather, trail conditions and availability for your exact dates.": "ご希望の日程の天候、トレイル状況、空き状況をご確認ください。"
  },
  "de": {
    "For journeys with overnight stays, tell us your preferred accommodation and comfort level. Specific properties and services will be confirmed in your quotation.": "Teilen Sie uns bei Reisen mit Übernachtung Ihre bevorzugte Unterkunft und Ihren Komfortwunsch mit. Konkrete Unterkünfte und Leistungen werden im Angebot bestätigt.",
    "A customizable Nepal experience designed around your interests, pace, and preferred comfort level.": "Ein individuell gestaltbares Nepal-Erlebnis, abgestimmt auf Ihre Interessen, Ihr Tempo und Ihren gewünschten Komfort.",
    "Rigan Roots & Routes follows booking policies that explain how a journey is reserved, confirmed, changed, or cancelled. These terms help both you and our team understand the booking process, payment schedule, required documents, and responsibilities before the trip.": "Die Buchungsbedingungen von Rigan Roots & Routes erläutern Reservierung, Bestätigung, Änderung und Stornierung einer Reise. Sie informieren über den Buchungsablauf, Zahlungsplan, erforderliche Unterlagen und Verantwortlichkeiten vor Reisebeginn.",
    "By confirming a trekking trip with Rigan Roots & Routes, you agree to the applicable booking terms. Booking policies may be updated when operational, legal, permit, supplier, or safety requirements change.": "Mit der Bestätigung einer Trekkingreise bei Rigan Roots & Routes stimmen Sie den geltenden Buchungsbedingungen zu. Diese können bei Änderungen betrieblicher, rechtlicher, genehmigungsbezogener, dienstleisterseitiger oder sicherheitsrelevanter Anforderungen angepasst werden.",
    "All trekking trips require an advance reservation.": "Alle Trekkingreisen erfordern eine vorherige Reservierung.",
    "We recommend booking at least 30 days before your preferred trekking date, especially for restricted-area or permit-dependent journeys.": "Wir empfehlen eine Buchung mindestens 30 Tage vor Ihrem gewünschten Trekkingtermin, insbesondere für Reisen in Sperrgebiete oder mit Genehmigungspflicht.",
    "After the booking application is completed and your itinerary is confirmed, your quote will confirm any deposit amount and the payment schedule. A payment receipt or invoice will be provided.": "Nach Abschluss der Buchungsanfrage und Bestätigung der Reiseroute nennt Ihr Angebot die etwaige Anzahlung und den Zahlungsplan. Sie erhalten eine Zahlungsbestätigung oder Rechnung.",
    "For trips requiring permits or other legal travel documents, we may request a clear passport copy and two passport-size photographs. Documents can be sent to": "Für Reisen mit erforderlichen Genehmigungen oder weiteren gesetzlichen Reisedokumenten können wir eine gut lesbare Passkopie und zwei Passfotos anfordern. Senden Sie die Unterlagen an",
    "Unless otherwise stated in your confirmed quotation, the remaining balance is due in Nepal on your arrival in Kathmandu before the trip begins.": "Sofern im bestätigten Angebot nichts anderes angegeben ist, ist der Restbetrag nach Ihrer Ankunft in Kathmandu und vor Reisebeginn in Nepal fällig.",
    "Cancellation, refund, date-change, and modification conditions can vary depending on permits, flights, hotels, guides, transport, local suppliers, and the specific journey. The applicable terms will be provided with your booking confirmation.": "Die Bedingungen für Stornierung, Erstattung, Termin- und Reiseänderungen können je nach Genehmigungen, Flügen, Hotels, Guides, Transport, lokalen Dienstleistern und Reise variieren. Die geltenden Bedingungen erhalten Sie mit Ihrer Buchungsbestätigung.",
    "Please read the final quotation and booking confirmation carefully before making payment. Trip-specific terms in your confirmed booking take priority where they differ from this general guidance.": "Lesen Sie vor der Zahlung bitte das endgültige Angebot und die Buchungsbestätigung sorgfältig. Abweichende reisespezifische Bedingungen Ihrer bestätigten Buchung haben Vorrang vor diesen allgemeinen Hinweisen.",
    "Can this experience be customized?": "Kann dieses Erlebnis individuell angepasst werden?",
    "Yes. We can adjust the duration, route, activities, accommodation, transportation, budget, and travel pace.": "Ja. Wir können Dauer, Route, Aktivitäten, Unterkunft, Transport, Budget und Reisetempo anpassen.",
    "Is it suitable for solo travellers?": "Ist es für Alleinreisende geeignet?",
    "Most Rigan experiences can be arranged privately for solo travellers or as small-group journeys, depending on availability.": "Je nach Verfügbarkeit können die meisten Rigan-Erlebnisse privat für Alleinreisende oder als Kleingruppenreise organisiert werden.",
    "Do I need travel insurance?": "Benötige ich eine Reiseversicherung?",
    "Travel insurance is recommended for all travellers. Trekking and adventure journeys should include emergency treatment and evacuation coverage.": "Wir empfehlen allen Reisenden eine Reiseversicherung. Bei Trekking- und Abenteuerreisen sollte sie Notfallbehandlung und Evakuierung abdecken.",
    "How is my quote calculated?": "Wie wird mein Angebot berechnet?",
    "Your quotation is based on your dates, group size, accommodation, transport, permits and the services included in your itinerary.": "Ihr Angebot basiert auf Reisedaten, Gruppengröße, Unterkunft, Transport, Genehmigungen und den im Reiseverlauf enthaltenen Leistungen.",
    "Ask us to confirm the festival date, meeting point, what’s included and the terms for any programme changes. A host visit depends on the family’s invitation and availability.": "Lassen Sie sich Festtermin, Treffpunkt, enthaltene Leistungen und Bedingungen bei Programmänderungen bestätigen. Ein Besuch bei Gastgebern hängt von der Einladung und Verfügbarkeit der Familie ab.",
    "Can I choose which event to see?": "Kann ich auswählen, welche Veranstaltung ich besuche?",
    "Share the ceremony, procession or evening you are interested in. We’ll check the dates and what is open to visitors.": "Teilen Sie uns mit, welche Zeremonie, Prozession oder Abendveranstaltung Sie interessiert. Wir prüfen die Termine und den Zugang für Besucher.",
    "Can I take photos or join a ritual?": "Darf ich fotografieren oder an einem Ritual teilnehmen?",
    "Ask your guide or host first and follow any local rules. Household rituals depend on the family’s invitation.": "Fragen Sie zuerst Ihren Guide oder Gastgeber und beachten Sie die örtlichen Regeln. Die Teilnahme an familiären Ritualen hängt von der Einladung der Familie ab.",
    "Can we include our own traditions?": "Können wir unsere eigenen Traditionen einbeziehen?",
    "Yes. Tell us which traditions, family customs and ceremony details you want to include.": "Ja. Teilen Sie uns mit, welche Traditionen, Familienbräuche und Zeremoniedetails Sie einbeziehen möchten.",
    "How do we get a wedding quote?": "Wie erhalten wir ein Hochzeitsangebot?",
    "Send your preferred date, location and approximate guest count. We’ll discuss the venue and services before preparing your quote.": "Senden Sie uns Wunschtermin, Ort und ungefähre Gästezahl. Wir besprechen Veranstaltungsort und Leistungen, bevor wir Ihr Angebot erstellen.",
    "Tell us your preferred date, location, approximate guest count and the kind of celebration you have in mind.": "Teilen Sie uns Wunschtermin, Ort, ungefähre Gästezahl und Ihre Vorstellungen von der Feier mit.",
    "Plan an intimate ceremony or a celebration with family and friends.": "Planen Sie eine intime Zeremonie oder eine Feier mit Familie und Freunden.",
    "Share your preferred date and location so we can discuss venue options.": "Teilen Sie uns Wunschtermin und Ort mit, damit wir mögliche Veranstaltungsorte besprechen können.",
    "Tell us your guest count, budget and the traditions you want to include.": "Nennen Sie uns Gästezahl, Budget und die Traditionen, die Sie einbeziehen möchten.",
    "Ask about opening hours and guide availability for your preferred date.": "Fragen Sie nach Öffnungszeiten und Guide-Verfügbarkeit für Ihren Wunschtermin.",
    "Confirm the meeting point, admission, transfers and any workshop or monastery access with your quote.": "Bestätigen Sie Treffpunkt, Eintritt, Transfers und möglichen Zugang zu Werkstätten oder Klöstern im Angebot.",
    "Share your dates, group size and the events you hope to see. We’ll confirm the programme and any host arrangements with your quote.": "Nennen Sie uns Reisedaten, Gruppengröße und gewünschte Veranstaltungen. Programm und etwaige Gastgeberbesuche bestätigen wir im Angebot.",
    "Your final quotation confirms permits, guide requirements, transport, accommodation, inclusions and contingency planning.": "Ihr endgültiges Angebot bestätigt Genehmigungen, Guide-Anforderungen, Transport, Unterkunft, enthaltene Leistungen und Ausweichplanung.",
    "Trek Essentials": "Trekking-Informationen",
    "Indicative route facts — final logistics are reconfirmed before departure.": "Unverbindliche Routeninformationen – die endgültige Logistik wird vor Abreise bestätigt.",
    "Maximum Altitude": "Maximale Höhe",
    "Typical Walking": "Übliche Gehzeit",
    "Start / Finish": "Start / Ziel",
    "Route note:": "Routenhinweis:",
    "Confirm before departure": "Vor Abreise bestätigen",
    "Varies by route": "Je nach Route",
    "According to package": "Gemäß Reiseangebot",
    "According to route": "Gemäß Route",
    "Current requirements apply": "Aktuelle Anforderungen gelten",
    "Final logistics are reconfirmed before departure.": "Die endgültige Logistik wird vor Abreise bestätigt.",
    "Travellers interested in this experience": "Reisende mit Interesse an diesem Erlebnis",
    "We can adjust the pace where the route allows.": "Wir können das Tempo anpassen, sofern die Route es zulässt.",
    "Ask us about weather, trail conditions and availability for your exact dates.": "Fragen Sie uns nach Wetter, Wegbedingungen und Verfügbarkeit zu Ihren konkreten Reisedaten."
  }
};
  for (const lang of ['ja','de']) Object.assign(translations[lang], supportingText[lang]);
  const enquiryText = {
  "ja": {
    "Preferred reply method": "ご希望の連絡方法",
    "Email address": "メールアドレス",
    "Only your preferred contact detail is required.": "ご希望の連絡方法に必要な連絡先のみが必須です。",
    "Full name *": "お名前（必須）",
    "Travel month": "旅行予定月",
    "Trip flexibility": "日程の柔軟性",
    "How flexible are your dates?": "日程の柔軟性を選択",
    "Exact dates / month": "日程・月が決まっている",
    "Flexible by a few days": "数日程度調整可能",
    "Flexible by 1–2 weeks": "1〜2週間程度調整可能",
    "I need advice on the best time": "旅行に適した時期を相談したい",
    "Number of travellers *": "旅行人数（必須）",
    "More than 12 / Custom group": "13名以上・その他のグループ",
    "Preferred experience *": "ご希望の体験（必須）",
    "Select Experience": "体験を選択",
    "Custom Trip / I Will Decide Later": "オーダーメイド旅行・後で決める",
    "What would make this trip special?": "どのような旅をご希望ですか？",
    "Tell us your interests, accommodation preference or special requests. For groups over 12, include the number of travellers.": "ご興味、宿泊のご希望、その他のご要望をお聞かせください。13名以上の場合は人数もご記入ください。",
    "Start with the essentials.": "まずは基本情報を入力してください。",
    "We can confirm the remaining details with you directly.": "その他の詳細は直接ご相談いただけます。",
    "Request Tailored Quote": "個別のお見積もりを依頼する",
    "The WhatsApp option opens a draft message for you to review and send.": "WhatsAppでは、送信前に内容を確認できるメッセージが開きます。",
    "Phone or WhatsApp (optional)": "電話番号・WhatsApp（任意）",
    "Trip type (optional)": "旅行の種類（任意）",
    "Preferred destination (optional)": "ご希望の旅先（任意）",
    "Number of travellers (optional)": "旅行人数（任意）",
    "Email address *": "メールアドレス（必須）",
    "Tell us about your travel plans *": "旅行のご希望（必須）",
    "Send My Tour Inquiry": "旅行について問い合わせる"
  },
  "de": {
    "Preferred reply method": "Bevorzugter Kontaktweg",
    "Email address": "E-Mail-Adresse",
    "Only your preferred contact detail is required.": "Nur die Angabe zu Ihrem bevorzugten Kontaktweg ist erforderlich.",
    "Full name *": "Vollständiger Name *",
    "Travel month": "Reisemonat",
    "Trip flexibility": "Flexibilität der Reisedaten",
    "How flexible are your dates?": "Wie flexibel sind Ihre Reisedaten?",
    "Exact dates / month": "Feste Termine / fester Monat",
    "Flexible by a few days": "Einige Tage flexibel",
    "Flexible by 1–2 weeks": "1–2 Wochen flexibel",
    "I need advice on the best time": "Beratung zur besten Reisezeit gewünscht",
    "Number of travellers *": "Anzahl der Reisenden *",
    "More than 12 / Custom group": "Mehr als 12 / individuelle Gruppe",
    "Preferred experience *": "Gewünschtes Erlebnis *",
    "Select Experience": "Erlebnis auswählen",
    "Custom Trip / I Will Decide Later": "Individuelle Reise / später entscheiden",
    "What would make this trip special?": "Was würde diese Reise besonders machen?",
    "Tell us your interests, accommodation preference or special requests. For groups over 12, include the number of travellers.": "Nennen Sie Interessen, Unterkunftswünsche oder besondere Wünsche. Bei mehr als 12 Personen geben Sie bitte die Gruppengröße an.",
    "Start with the essentials.": "Beginnen Sie mit den wichtigsten Angaben.",
    "We can confirm the remaining details with you directly.": "Weitere Details können wir direkt mit Ihnen besprechen.",
    "Request Tailored Quote": "Individuelles Angebot anfragen",
    "The WhatsApp option opens a draft message for you to review and send.": "Die WhatsApp-Option öffnet einen Nachrichtenentwurf, den Sie prüfen und senden können.",
    "Phone or WhatsApp (optional)": "Telefon oder WhatsApp (optional)",
    "Trip type (optional)": "Reiseart (optional)",
    "Preferred destination (optional)": "Reiseziel (optional)",
    "Number of travellers (optional)": "Anzahl der Reisenden (optional)",
    "Email address *": "E-Mail-Adresse *",
    "Tell us about your travel plans *": "Erzählen Sie uns von Ihren Reiseplänen *",
    "Send My Tour Inquiry": "Reiseanfrage senden"
  },
  "hi": {
    "Preferred reply method": "पसंदीदा संपर्क का तरीका",
    "Email address": "ईमेल पता",
    "Only your preferred contact detail is required.": "केवल पसंदीदा संपर्क की जानकारी आवश्यक है।",
    "More than 12 / Custom group": "12 से अधिक / विशेष समूह",
    "Tell us your interests, accommodation preference or special requests. For groups over 12, include the number of travellers.": "अपनी रुचियाँ, ठहरने की पसंद या विशेष अनुरोध बताएँ। 12 से अधिक के समूह की संख्या लिखें।",
    "The WhatsApp option opens a draft message for you to review and send.": "WhatsApp विकल्प संदेश का प्रारूप खोलता है, जिसे आप जाँचकर भेज सकते हैं।",
    "Phone or WhatsApp (optional)": "फ़ोन या WhatsApp (वैकल्पिक)",
    "Trip type (optional)": "यात्रा का प्रकार (वैकल्पिक)",
    "Preferred destination (optional)": "पसंदीदा गंतव्य (वैकल्पिक)",
    "Number of travellers (optional)": "यात्रियों की संख्या (वैकल्पिक)"
  },
  "es": {
    "Preferred reply method": "Método de contacto preferido",
    "Email address": "Correo electrónico",
    "Only your preferred contact detail is required.": "Solo es obligatorio el dato de contacto que prefieras.",
    "More than 12 / Custom group": "Más de 12 / grupo personalizado",
    "Tell us your interests, accommodation preference or special requests. For groups over 12, include the number of travellers.": "Cuéntanos tus intereses, preferencias de alojamiento o peticiones especiales. Indica el número de viajeros si son más de 12.",
    "The WhatsApp option opens a draft message for you to review and send.": "La opción de WhatsApp abre un borrador para que lo revises y lo envíes.",
    "Phone or WhatsApp (optional)": "Teléfono o WhatsApp (opcional)",
    "Trip type (optional)": "Tipo de viaje (opcional)",
    "Preferred destination (optional)": "Destino preferido (opcional)",
    "Number of travellers (optional)": "Número de viajeros (opcional)"
  }
};
  for (const lang of Object.keys(enquiryText)) Object.assign(translations[lang], enquiryText[lang]);
  // Private journey enquiry copy.
  const privateQuoteText = {
  "ja": {
    "Trip details": "旅行の詳細",
    "Contact details": "連絡先",
    "What happens next?": "次のステップ",
    "Send your request": "ご希望を送信",
    "Share your travel preferences and contact details.": "旅のご希望とご連絡先をお知らせください。",
    "Receive a personalized proposal": "オーダーメイドのご提案を受け取る",
    "We review the route, availability and logistics before preparing your quotation.": "ルート、空き状況、手配内容を確認してからお見積もりを作成します。",
    "Review and confirm": "内容を確認して予約を確定",
    "Confirm your travel arrangements with our team. No payment is required to request a quote.": "旅行内容はスタッフと確認して確定します。見積もり依頼にお支払いは不要です。",
    "More experiences": "その他の体験",
    "Plan your Nepal trip": "ネパール旅行を計画する",
    "Tell us where you’d like to go, when you’re travelling and who’s coming. We’ll use those details to prepare a tailored quote.": "ご希望の行き先、旅行時期、同行者についてお聞かせください。内容に合わせてお見積もりを作成します。",
    "Tell us about your Nepal trip": "ネパール旅行のご希望をお聞かせください",
    "A few details are enough to begin. We will help shape the rest.": "まずは簡単な情報だけで十分です。残りの計画は一緒に考えましょう。",
    "Add more trip details": "旅行の詳細を追加する",
    "Optional": "任意",
    "Tailored Quotation": "個別のお見積もり",
    "We prepare your quotation after confirming dates, group size, accommodation, transport, permits and inclusions.": "日程、人数、宿泊、交通、許可証、料金に含まれる内容を確認してお見積もりを作成します。"
  },
  "de": {
    "Trip details": "Reisedetails",
    "Contact details": "Kontaktdaten",
    "What happens next?": "Wie geht es weiter?",
    "Send your request": "Anfrage senden",
    "Share your travel preferences and contact details.": "Teilen Sie uns Ihre Reisewünsche und Kontaktdaten mit.",
    "Receive a personalized proposal": "Ein individuelles Angebot erhalten",
    "We review the route, availability and logistics before preparing your quotation.": "Wir prüfen Route, Verfügbarkeit und Logistik, bevor wir Ihr Angebot erstellen.",
    "Review and confirm": "Prüfen und bestätigen",
    "Confirm your travel arrangements with our team. No payment is required to request a quote.": "Bestätigen Sie Ihre Reiseplanung mit unserem Team. Für eine Angebotsanfrage ist keine Zahlung erforderlich.",
    "More experiences": "Weitere Erlebnisse",
    "Plan your Nepal trip": "Planen Sie Ihre Nepalreise",
    "Tell us where you’d like to go, when you’re travelling and who’s coming. We’ll use those details to prepare a tailored quote.": "Wohin und wann möchten Sie reisen, und wer kommt mit? Auf dieser Grundlage erstellen wir ein individuelles Angebot.",
    "Tell us about your Nepal trip": "Erzählen Sie uns von Ihrer Nepalreise",
    "A few details are enough to begin. We will help shape the rest.": "Ein paar Angaben reichen für den Anfang. Den Rest gestalten wir gemeinsam.",
    "Add more trip details": "Weitere Reisedetails hinzufügen",
    "Optional": "Optional",
    "Tailored Quotation": "Individuelles Angebot",
    "We prepare your quotation after confirming dates, group size, accommodation, transport, permits and inclusions.": "Wir erstellen Ihr Angebot nach Klärung von Reisedaten, Gruppengröße, Unterkunft, Transport, Genehmigungen und enthaltenen Leistungen."
  },
  "hi": {
    "Trip details": "यात्रा विवरण",
    "Contact details": "संपर्क विवरण",
    "What happens next?": "अब आगे क्या होगा?",
    "Send your request": "अपना अनुरोध भेजें",
    "Share your travel preferences and contact details.": "अपनी यात्रा की पसंद और संपर्क विवरण साझा करें।",
    "Receive a personalized proposal": "व्यक्तिगत प्रस्ताव प्राप्त करें",
    "We review the route, availability and logistics before preparing your quotation.": "हम आपका कोटेशन तैयार करने से पहले मार्ग, उपलब्धता और व्यवस्थाओं की जाँच करते हैं।",
    "Review and confirm": "समीक्षा करें और पुष्टि करें",
    "Confirm your travel arrangements with our team. No payment is required to request a quote.": "हमारी टीम के साथ अपनी यात्रा व्यवस्था की पुष्टि करें। कोटेशन माँगने के लिए भुगतान आवश्यक नहीं है।",
    "More experiences": "और अनुभव",
    "Plan your Nepal trip": "अपनी नेपाल यात्रा की योजना बनाएँ",
    "Tell us where you’d like to go, when you’re travelling and who’s coming. We’ll use those details to prepare a tailored quote.": "बताएँ कि आप कहाँ जाना चाहते हैं, कब यात्रा करेंगे और आपके साथ कौन आएगा। हम इन जानकारियों के आधार पर व्यक्तिगत कोटेशन तैयार करेंगे।",
    "Tell us about your Nepal trip": "अपनी नेपाल यात्रा के बारे में बताएँ",
    "A few details are enough to begin. We will help shape the rest.": "शुरू करने के लिए कुछ जानकारी पर्याप्त है। बाकी योजना बनाने में हम मदद करेंगे।",
    "Add more trip details": "यात्रा का और विवरण जोड़ें",
    "Optional": "वैकल्पिक",
    "Tailored Quotation": "व्यक्तिगत कोटेशन",
    "We prepare your quotation after confirming dates, group size, accommodation, transport, permits and inclusions.": "हम तारीखें, समूह का आकार, आवास, परिवहन, परमिट और शामिल सेवाओं की पुष्टि के बाद आपका कोटेशन तैयार करते हैं।"
  },
  "es": {
    "Trip details": "Detalles del viaje",
    "Contact details": "Datos de contacto",
    "What happens next?": "¿Qué sucede después?",
    "Send your request": "Envía tu solicitud",
    "Share your travel preferences and contact details.": "Comparte tus preferencias de viaje y datos de contacto.",
    "Receive a personalized proposal": "Recibe una propuesta personalizada",
    "We review the route, availability and logistics before preparing your quotation.": "Revisamos la ruta, disponibilidad y logística antes de preparar tu presupuesto.",
    "Review and confirm": "Revisa y confirma",
    "Confirm your travel arrangements with our team. No payment is required to request a quote.": "Confirma los preparativos con nuestro equipo. No es necesario pagar para solicitar un presupuesto.",
    "More experiences": "Más experiencias",
    "Plan your Nepal trip": "Planifica tu viaje a Nepal",
    "Tell us where you’d like to go, when you’re travelling and who’s coming. We’ll use those details to prepare a tailored quote.": "Cuéntanos adónde quieres ir, cuándo viajarás y quién te acompaña. Con esos datos prepararemos un presupuesto a medida.",
    "Tell us about your Nepal trip": "Cuéntanos sobre tu viaje a Nepal",
    "A few details are enough to begin. We will help shape the rest.": "Bastan unos pocos datos para empezar. Te ayudaremos a dar forma al resto.",
    "Add more trip details": "Añadir más detalles del viaje",
    "Optional": "Opcional",
    "Tailored Quotation": "Presupuesto personalizado",
    "We prepare your quotation after confirming dates, group size, accommodation, transport, permits and inclusions.": "Preparamos tu presupuesto tras confirmar las fechas, el tamaño del grupo, el alojamiento, el transporte, los permisos y los servicios incluidos."
  }
};
  for (const lang of Object.keys(privateQuoteText)) Object.assign(translations[lang], privateQuoteText[lang]);
  const normalize = value => String(value || '').replace(/\s+/g, ' ').trim();
  const originalText = new WeakMap();
  const originalAttrs = new WeakMap();
  let currentLang = 'en';
  let observer;

  function getRequestedLanguage() {
    const urlLang = new URLSearchParams(location.search).get('lang');
    if (urlLang && LANGS[urlLang]) return urlLang;
    const saved = localStorage.getItem('rigan-language');
    if (saved && LANGS[saved]) return saved;
    const browser = (navigator.language || 'en').slice(0, 2).toLowerCase();
    return LANGS[browser] ? browser : 'en';
  }

  function lookup(text, lang) {
    if (lang === 'en') return null;
    const clean = normalize(text);
    if (!clean) return null;
    return translations[lang]?.[clean] || null;
  }

  function translateTextNode(node, lang) {
    if (!originalText.has(node)) originalText.set(node, node.nodeValue);
    const source = originalText.get(node);
    const clean = normalize(source);
    if (!clean) return;
    const translated = lookup(clean, lang);
    if (lang === 'en') {
      node.nodeValue = source;
    } else if (translated) {
      const leading = source.match(/^\s*/)?.[0] || '';
      const trailing = source.match(/\s*$/)?.[0] || '';
      node.nodeValue = leading + translated + trailing;
    } else {
      node.nodeValue = source;
    }
  }

  function translateAttributes(el, lang) {
    const attrs = ['placeholder', 'aria-label', 'title'];
    if (!originalAttrs.has(el)) originalAttrs.set(el, {});
    const saved = originalAttrs.get(el);
    attrs.forEach(attr => {
      if (!el.hasAttribute(attr) && saved[attr] == null) return;
      if (saved[attr] == null) saved[attr] = el.getAttribute(attr) || '';
      const source = saved[attr];
      const translated = lookup(source, lang);
      el.setAttribute(attr, lang === 'en' || !translated ? source : translated);
    });
  }

  function shouldSkip(node) {
    const parent = node.parentElement;
    if (!parent) return true;
    return ['SCRIPT', 'STYLE', 'NOSCRIPT', 'CODE', 'PRE', 'TEXTAREA'].includes(parent.tagName) ||
      parent.closest('[data-no-translate], .language-switcher');
  }

  function translateSubtree(root, lang) {
    if (!root) return;
    if (root.nodeType === Node.TEXT_NODE) {
      if (!shouldSkip(root)) translateTextNode(root, lang);
      return;
    }
    if (root.nodeType !== Node.ELEMENT_NODE && root.nodeType !== Node.DOCUMENT_NODE) return;
    if (root.nodeType === Node.ELEMENT_NODE) translateAttributes(root, lang);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeType === Node.TEXT_NODE) {
        if (!shouldSkip(node)) translateTextNode(node, lang);
      } else {
        translateAttributes(node, lang);
      }
    }
  }

  function updateUrl(lang) {
    const url = new URL(location.href);
    if (lang === 'en') url.searchParams.delete('lang');
    else url.searchParams.set('lang', lang);
    history.replaceState(null, '', url.pathname + url.search + url.hash);
  }

  function updateSwitcher(lang) {
    const button = document.querySelector('.language-switcher__button');
    if (button) {
      button.querySelector('.language-switcher__code').textContent = lang.toUpperCase();
      button.setAttribute('aria-label', `${translations[lang]?.Language || 'Language'}: ${LANGS[lang].native}`);
    }
    document.querySelectorAll('.language-switcher__option').forEach(option => {
      const active = option.dataset.lang === lang;
      option.classList.toggle('is-active', active);
      option.setAttribute('aria-pressed', String(active));
    });
  }

  function setLanguage(lang, { updateHistory = true, track = true } = {}) {
    if (!LANGS[lang]) lang = 'en';
    currentLang = lang;
    localStorage.setItem('rigan-language', lang);
    document.documentElement.lang = lang;
    if (observer) observer.disconnect();
    translateSubtree(document.body, lang);
    if (observer) observer.observe(document.body, { childList: true, subtree: true });
    updateSwitcher(lang);
    if (updateHistory) updateUrl(lang);
    if (track) window.riganAnalytics?.track('language_change');
    document.dispatchEvent(new CustomEvent('rigan:languagechange', { detail: { language: lang } }));
  }

  function buildSwitcher() {
    const wrapper = document.createElement('div');
    wrapper.className = 'language-switcher';
    wrapper.setAttribute('data-no-translate', 'true');
    wrapper.innerHTML = `
      <button type="button" class="language-switcher__button" aria-haspopup="true" aria-expanded="false">
        <span aria-hidden="true">🌐</span>
        <span class="language-switcher__code">EN</span>
        <span class="language-switcher__chevron" aria-hidden="true">▾</span>
      </button>
      <div class="language-switcher__menu" role="menu" hidden>
        ${Object.entries(LANGS).map(([code, meta]) => `
          <button type="button" class="language-switcher__option" data-lang="${code}" role="menuitem" aria-pressed="false">
            <span>${meta.native}</span><small>${code.toUpperCase()}</small>
          </button>`).join('')}
      </div>`;
    document.body.appendChild(wrapper);

    const button = wrapper.querySelector('.language-switcher__button');
    const menu = wrapper.querySelector('.language-switcher__menu');
    const close = () => {
      menu.hidden = true;
      button.setAttribute('aria-expanded', 'false');
    };
    button.addEventListener('click', event => {
      event.stopPropagation();
      const willOpen = menu.hidden;
      menu.hidden = !willOpen;
      button.setAttribute('aria-expanded', String(willOpen));
    });
    wrapper.querySelectorAll('.language-switcher__option').forEach(option => {
      option.addEventListener('click', () => {
        setLanguage(option.dataset.lang);
        close();
      });
    });
    document.addEventListener('click', event => {
      if (!wrapper.contains(event.target)) close();
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') close();
    });
  }

  function init() {
    buildSwitcher();
    observer = new MutationObserver(mutations => {
      for (const mutation of mutations) {
        mutation.addedNodes.forEach(node => translateSubtree(node, currentLang));
      }
    });
    setLanguage(getRequestedLanguage(), { updateHistory: true, track: false });
    observer.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  window.RiganI18n = { setLanguage, getLanguage: () => currentLang, languages: LANGS, translate: (value,lang=currentLang)=>lookup(value,lang)||value };
})();



// Kuber — question bank for shop visits (Indore POS research).
// Every question is bilingual. `when` decides if it is shown (cross-questions).
// Visit length: `core` = asked even in the 5-minute version, plain = 10–15 minute
// version, `deep` = only in the 20+ minute version for very interested owners.

const o = (v, en, hi, extra = {}) => ({ v, en, hi, ...extra })

export const SHOP_TYPES = [
  o('sweets', 'Sweet shop', 'मिठाई की दुकान', { icon: '🍬' }),
  o('namkeen', 'Namkeen', 'नमकीन', { icon: '🥨' }),
  o('bakery', 'Bakery', 'बेकरी', { icon: '🥐' }),
  o('cafe', 'Cafe', 'कैफ़े', { icon: '☕' }),
  o('restaurant', 'Restaurant', 'रेस्टोरेंट', { icon: '🍽️' }),
  o('dhaba', 'Dhaba / Bhojanalay', 'ढाबा / भोजनालय', { icon: '🍛' }),
  o('qsr', 'Fast food / Street food', 'फ़ास्ट फ़ूड / चाट', { icon: '🍔' }),
  o('juice', 'Juice / Ice cream', 'जूस / आइसक्रीम', { icon: '🍹' }),
  o('cloud', 'Cloud kitchen', 'क्लाउड किचन', { icon: '🛵' }),
  o('other', 'Other', 'अन्य', { icon: '🏪' }),
]

export const RESPONDENTS = [
  o('owner', 'Owner', 'मालिक'),
  o('family', 'Owner’s family', 'मालिक का परिवार'),
  o('manager', 'Manager', 'मैनेजर'),
  o('cashier', 'Cashier', 'कैशियर'),
  o('staff', 'Other staff', 'अन्य स्टाफ़'),
]

export const LANGS = [
  o('hindi', 'Hindi', 'हिंदी'),
  o('malwi', 'Malwi', 'मालवी'),
  o('english', 'English', 'अंग्रेज़ी'),
  o('marwari', 'Marwari', 'मारवाड़ी'),
  o('sindhi', 'Sindhi', 'सिंधी'),
  o('gujarati', 'Gujarati', 'गुजराती'),
  o('marathi', 'Marathi', 'मराठी'),
  o('other', 'Other', 'अन्य'),
]

export const SKIPS = [
  o('declined', 'Didn’t answer', 'जवाब नहीं दिया'),
  o('dontknow', 'Doesn’t know', 'पता नहीं'),
  o('na', 'Not relevant', 'लागू नहीं'),
]
export const LATER = o('later', 'Ask owner later', 'मालिक से पूछना है')

export const SECTIONS = [
  o('open', 'Start', 'शुरुआत'),
  o('observe', 'Look around', 'देखें'),
  o('profile', 'Business', 'कारोबार'),
  o('current', 'Current system', 'अभी का सिस्टम'),
  o('problems', 'Problems', 'परेशानियाँ'),
  o('daily', 'Daily work', 'रोज़ का काम'),
  o('type', 'Shop specific', 'दुकान के हिसाब से'),
  o('tech', 'Devices & internet', 'मशीन और इंटरनेट'),
  o('wish', 'Wishes', 'ज़रूरतें'),
  o('buy', 'Buying', 'ख़रीद'),
  o('close', 'Closing', 'समापन'),
]

export const RATE_LEVELS = [
  o(0, 'Not needed', 'ज़रूरी नहीं', { tone: 0 }),
  o(1, 'Nice to have', 'अच्छा होगा', { tone: 1 }),
  o(2, 'Must have', 'बहुत ज़रूरी', { tone: 2 }),
]

export const FREQ = [
  o(0, 'Rarely', 'कभी-कभार', { tone: 0 }),
  o(1, 'Monthly', 'हर महीने', { tone: 1 }),
  o(2, 'Weekly', 'हर हफ़्ते', { tone: 1 }),
  o(3, 'Daily', 'रोज़', { tone: 2 }),
]

// Business problems asked in EVERY shop — the heart of "does this shop need us?"
export const PROBLEMS = [
  o('queue', 'Slow billing, long queue in rush', 'भीड़ में बिल धीमे, लंबी लाइन'),
  o('mistakes', 'Wrong bills or wrong prices', 'गलत बिल या गलत दाम'),
  o('cash', 'Cash / UPI doesn’t match at day end', 'शाम को कैश/UPI का हिसाब नहीं मिलता'),
  o('theft', 'Doubt of staff leakage / theft', 'स्टाफ़ पर गड़बड़ी/चोरी का शक'),
  o('internet', 'Billing stops when internet or power goes', 'इंटरनेट या बिजली जाने पर बिलिंग रुकती है'),
  o('printer', 'Printer jams or stops', 'प्रिंटर अटकता या बंद होता है'),
  o('training', 'New staff takes long to learn', 'नए स्टाफ़ को सिखाने में समय लगता है'),
  o('stock', 'Stock runs out or gets wasted', 'माल ख़त्म या बर्बाद, हिसाब नहीं'),
  o('visibility', 'Can’t see sales when away from shop', 'दुकान से दूर हों तो बिक्री पता नहीं'),
  o('udhaar', 'Udhaar money not recovered', 'उधार का पैसा वापस नहीं आता'),
  o('advance', 'Advance / bulk orders forgotten or mixed up', 'एडवांस ऑर्डर भूलना या गड़बड़'),
  o('aggregator', 'Zomato/Swiggy orders handled separately', 'ज़ोमैटो/स्विगी ऑर्डर अलग से संभालने पड़ते'),
  o('kitchen', 'Orders reach kitchen late or wrong', 'किचन तक ऑर्डर देर से या गलत'),
  o('gst', 'GST / CA work is a headache', 'GST / CA का काम सिरदर्द'),
  o('profit', 'Don’t know which items make profit', 'किस आइटम में मुनाफ़ा है, पता नहीं'),
  o('customers', 'No customer data to call them back', 'ग्राहकों का डेटा नहीं, दोबारा बुला नहीं सकते'),
  o('software', 'Current software is slow, complex or costly', 'अभी का सॉफ़्टवेयर धीमा/मुश्किल/महँगा'),
  o('none', 'None of these', 'इनमें से कोई नहीं'),
]

const SW = ['sweets', 'namkeen', 'bakery']
const RS = ['restaurant', 'cafe', 'dhaba', 'qsr', 'cloud', 'juice']
const DINE = ['restaurant', 'cafe', 'dhaba']
const SOFTWARE = ['petpooja', 'restrogrow', 'royalpos', 'posist', 'other_pos', 'acct', 'vyapar']

const talking = (c) => c.a('open_status') === 'yes_now'
const sw = (c) => talking(c) && SW.includes(c.type)
const rs = (c) => talking(c) && RS.includes(c.type)
const dine = (c) => talking(c) && DINE.includes(c.type)
const usesSoftware = (c) => talking(c) && SOFTWARE.includes(c.a('cur_system'))
const isManual = (c) => talking(c) && ['manual', 'nothing'].includes(c.a('cur_system'))
const couldReach = (c) => ['yes_now', 'busy_later', 'owner_away'].includes(c.a('open_status'))

export const RATE_ITEMS = [
  o('offline', 'Works without internet', 'बिना इंटरनेट चले'),
  o('fast', 'Very fast billing', 'तेज़ बिलिंग'),
  o('easy', 'Easy for new staff', 'नए स्टाफ़ के लिए आसान'),
  o('hindi', 'Hindi screens', 'हिंदी में स्क्रीन'),
  o('whatsapp', 'Bill on WhatsApp', 'व्हाट्सऐप पर बिल'),
  o('owner_phone', 'Live sales on owner’s phone', 'मालिक के फ़ोन पर बिक्री'),
  o('udhaar', 'Udhaar / credit book', 'उधार खाता'),
  o('stock', 'Stock & raw material', 'स्टॉक और कच्चा माल'),
  o('aggregator', 'Zomato/Swiggy in one place', 'ज़ोमैटो-स्विगी एक जगह', { when: (c) => RS.includes(c.type) || c.has('d_orders', 'aggregator') }),
  o('weight', 'Weighing scale connected', 'तराज़ू से सीधा जुड़ा', { when: (c) => SW.includes(c.type) }),
  o('advance', 'Advance / bulk order book', 'एडवांस ऑर्डर बुक'),
  o('daily_report', 'Daily report on WhatsApp', 'रोज़ की रिपोर्ट व्हाट्सऐप पर'),
  o('kot', 'KOT / kitchen printing', 'KOT / किचन प्रिंट', { when: (c) => RS.includes(c.type) || c.a('sw_dine') === 'yes' }),
  o('tables', 'Table management', 'टेबल मैनेजमेंट', { when: (c) => DINE.includes(c.type) || c.a('sw_dine') === 'yes' }),
  o('qr_order', 'QR ordering at table', 'टेबल पर QR से ऑर्डर', { when: (c) => DINE.includes(c.type) }),
  o('barcode', 'Barcode & price labels', 'बारकोड और दाम के लेबल', { when: (c) => SW.includes(c.type) }),
  o('loyalty', 'Customer offers & loyalty', 'ग्राहक ऑफ़र और लॉयल्टी'),
  o('staff', 'Staff attendance & salary', 'स्टाफ़ हाज़िरी और तनख़्वाह'),
  o('expenses', 'Daily expense tracking', 'रोज़ के ख़र्च का हिसाब'),
  o('gst_report', 'GST reports for CA', 'CA के लिए GST रिपोर्ट'),
  o('multi_outlet', 'Many outlets in one app', 'कई ब्रांच एक ऐप में'),
  o('support', 'Quick support in Hindi', 'तुरंत हिंदी में सपोर्ट'),
]

/**
 * type: single | multi | text | number | phone | datetime | grid
 * owner: true → staff may not know; offers "Ask owner later"
 * you: true → for you to fill, don't ask the shop
 */
export const QUESTIONS = [
  // ---------- START ----------
  {
    id: 'open_status', section: 'open', type: 'single', core: true,
    en: 'Is this a good time to talk for 5–10 minutes?',
    hi: 'क्या आपके पास 5–10 मिनट हैं? आपके काम के बारे में कुछ बातें पूछनी थीं।',
    tip: 'Introduce first: “Namaste, hum Indore ki dukaanon ke liye billing software bana rahe hain. Kuch bechne nahi aaye — bas samajhna hai aapka kaam kaise chalta hai.”',
    options: [
      o('yes_now', 'Yes, talking now', 'हाँ, अभी बात कर सकते हैं'),
      o('busy_later', 'Busy — come back later', 'अभी व्यस्त — बाद में आना'),
      o('owner_away', 'Owner not here', 'मालिक अभी नहीं हैं'),
      o('refused', 'Doesn’t want to talk', 'बात नहीं करना चाहते'),
    ],
  },
  {
    id: 'open_time', section: 'open', type: 'single', core: true, when: talking,
    en: 'How much time can they give?', hi: 'कितना समय दे सकते हैं?',
    tip: 'Pick deep only for owners who are really interested. You can switch anytime from the ⋯ menu.',
    options: [
      o('quick', '5–7 minutes — key questions only', '5–7 मिनट — सिर्फ़ ज़रूरी सवाल'),
      o('full', '15–20 minutes — normal visit', '15–20 मिनट — सामान्य बातचीत'),
      o('deep', '25–30 minutes — very interested, ask everything', '25–30 मिनट — बहुत रुचि, सब पूछें'),
    ],
  },
  {
    id: 'comeback_when', section: 'open', type: 'datetime', core: true,
    when: (c) => ['busy_later', 'owner_away'].includes(c.a('open_status')),
    en: 'When should you come back?', hi: 'मैं कब आऊँ? कौन सा समय ठीक रहेगा?',
    tip: 'Ask for a quiet time — usually 3–5 pm.',
  },
  {
    id: 'owner_contact', section: 'open', type: 'text', core: true,
    when: (c) => c.a('open_status') === 'owner_away',
    en: 'Owner’s name, and when do they sit at the shop?', hi: 'मालिक का नाम क्या है, और वो दुकान पर कब मिलते हैं?',
  },
  {
    id: 'refused_reason', section: 'open', type: 'single', core: true, you: true,
    when: (c) => c.a('open_status') === 'refused',
    en: 'Why didn’t they want to talk? (your guess)', hi: 'बात क्यों नहीं की? (आपका अंदाज़ा)',
    options: [
      o('busy', 'Too busy', 'बहुत व्यस्त'),
      o('happy', 'Happy with current system', 'अभी के सिस्टम से ख़ुश'),
      o('salesman', 'Thought I was a salesman', 'सेल्समैन समझा'),
      o('no_reason', 'No reason given', 'कोई वजह नहीं बताई'),
      o('other', 'Other', 'अन्य', { other: true }),
    ],
  },

  // ---------- OBSERVE (you fill, no need to ask) ----------
  {
    id: 'ob_billing', section: 'observe', type: 'single', core: true, you: true,
    en: 'How are they making bills? (look at the counter)', hi: 'बिल कैसे बन रहे हैं? (काउंटर देखें)',
    options: [
      o('pc', 'Computer + printer', 'कंप्यूटर + प्रिंटर'),
      o('android', 'Android billing machine', 'एंड्रॉयड बिलिंग मशीन'),
      o('tablet', 'Tablet / iPad', 'टैबलेट'),
      o('phone', 'Mobile app', 'मोबाइल ऐप'),
      o('manual', 'Hand-written bill book', 'हाथ से लिखा बिल'),
      o('nobill', 'No bill given', 'बिल नहीं देते'),
      o('unsure', 'Can’t see', 'दिख नहीं रहा'),
    ],
  },
  {
    id: 'ob_printer', section: 'observe', type: 'single', you: true,
    when: (c) => ['pc', 'android', 'tablet', 'phone'].includes(c.a('ob_billing')),
    en: 'Printer type', hi: 'प्रिंटर कैसा है',
    options: [
      o('thermal', 'Thermal slip printer', 'थर्मल स्लिप प्रिंटर'),
      o('builtin', 'Built into the machine', 'मशीन में ही लगा'),
      o('a4', 'Normal A4 printer', 'साधारण A4 प्रिंटर'),
      o('none', 'No printer', 'प्रिंटर नहीं'),
    ],
  },
  {
    id: 'ob_brand', section: 'observe', type: 'text', you: true,
    when: (c) => ['pc', 'android', 'tablet', 'phone'].includes(c.a('ob_billing')),
    en: 'Software name visible? (check the screen or bottom of a printed bill)', hi: 'सॉफ़्टवेयर का नाम दिखा? (स्क्रीन या बिल के नीचे देखें)',
  },
  {
    id: 'ob_printer_brand', section: 'observe', type: 'text', you: true, deep: true,
    when: (c) => ['thermal', 'builtin'].includes(c.a('ob_printer')),
    en: 'Printer brand / model (check the sticker)', hi: 'प्रिंटर का ब्रांड / मॉडल (स्टिकर देखें)',
    tip: 'Tells us which printers our software must support.',
  },
  {
    id: 'ob_pay', section: 'observe', type: 'multi', you: true,
    en: 'Payment things on the counter', hi: 'काउंटर पर पेमेंट का सामान',
    options: [
      o('upi_qr', 'UPI QR stand', 'UPI QR स्टैंड'),
      o('soundbox', 'Soundbox (Paytm/PhonePe)', 'साउंडबॉक्स'),
      o('card', 'Card machine', 'कार्ड मशीन'),
      o('drawer', 'Cash drawer', 'कैश ड्रॉअर'),
      o('none', 'Nothing visible', 'कुछ नहीं'),
    ],
  },
  {
    id: 'ob_apps', section: 'observe', type: 'multi', you: true,
    en: 'Zomato / Swiggy signs or order tablets?', hi: 'ज़ोमैटो / स्विगी के स्टिकर या टैबलेट?',
    options: [
      o('zomato', 'Zomato', 'ज़ोमैटो'),
      o('swiggy', 'Swiggy', 'स्विगी'),
      o('magicpin', 'Magicpin / other', 'मैजिकपिन / अन्य'),
      o('tablets', 'Separate order tablets', 'अलग ऑर्डर टैबलेट'),
      o('none', 'None', 'कुछ नहीं'),
    ],
  },
  {
    id: 'ob_scale', section: 'observe', type: 'single', you: true, when: (c) => SW.includes(c.type),
    en: 'Weighing scale', hi: 'तराज़ू',
    options: [
      o('digital', 'Digital scale', 'डिजिटल तराज़ू'),
      o('label', 'Scale with label printer', 'लेबल प्रिंटर वाला तराज़ू'),
      o('old', 'Old-style scale', 'पुराना तराज़ू'),
      o('none', 'None seen', 'नहीं दिखा'),
    ],
  },
  {
    id: 'ob_size', section: 'observe', type: 'single', core: true, you: true,
    en: 'Shop size', hi: 'दुकान का आकार',
    options: [
      o('small', 'Small — 1 counter, up to 3 staff', 'छोटी — 1 काउंटर, 3 तक स्टाफ़'),
      o('medium', 'Medium — 2–3 counters or 4–10 staff', 'मध्यम — 2–3 काउंटर या 4–10 स्टाफ़'),
      o('large', 'Large — many counters or 10+ staff', 'बड़ी — कई काउंटर या 10+ स्टाफ़'),
    ],
  },
  {
    id: 'ob_seats', section: 'observe', type: 'number', you: true, when: (c) => DINE.includes(c.type),
    en: 'About how many tables?', hi: 'लगभग कितनी टेबल?', quick: [4, 8, 12, 20, 30],
  },
  {
    id: 'ob_rush', section: 'observe', type: 'single', you: true,
    en: 'Customer rush right now', hi: 'अभी ग्राहकों की भीड़',
    options: [o('low', 'Low', 'कम'), o('medium', 'Medium', 'ठीक-ठाक'), o('high', 'High', 'बहुत')],
  },
  {
    id: 'ob_notes', section: 'observe', type: 'text', you: true,
    en: 'Anything else you noticed? (queues, mistakes, staff struggling…)', hi: 'और कुछ दिखा? (लाइन, गलती, स्टाफ़ की परेशानी…)',
  },

  // ---------- BUSINESS PROFILE ----------
  {
    id: 'pf_years', section: 'profile', type: 'single', when: talking,
    en: 'How long has the shop been running?', hi: 'दुकान कितने साल से चल रही है?',
    options: [o('lt2', 'Less than 2 years', '2 साल से कम'), o('2to10', '2–10 years', '2–10 साल'), o('10to25', '10–25 years', '10–25 साल'), o('gt25', 'More than 25 years (family business)', '25 साल से ज़्यादा (पुश्तैनी)')],
  },
  {
    id: 'pf_staff', section: 'profile', type: 'single', when: talking,
    en: 'How many people work here, including you?', hi: 'आपको मिलाकर यहाँ कितने लोग काम करते हैं?',
    options: [o('1to3', '1–3', '1–3'), o('4to10', '4–10', '4–10'), o('11to25', '11–25', '11–25'), o('gt25', 'More than 25', '25 से ज़्यादा')],
  },
  {
    id: 'pf_owner_present', section: 'profile', type: 'single', core: true, when: talking,
    en: 'Does the owner sit at the shop all day?', hi: 'क्या मालिक पूरे दिन दुकान पर रहते हैं?',
    tip: 'If not — ask later how they check sales from outside. That is a strong need.',
    options: [o('always', 'Yes, all day', 'हाँ, पूरे दिन'), o('part', 'Part of the day', 'दिन में कुछ समय'), o('rarely', 'Rarely — staff runs it', 'कम ही — स्टाफ़ चलाता है')],
  },
  {
    id: 'pf_avg_bill', section: 'profile', type: 'single', when: talking,
    en: 'What is the average bill amount?', hi: 'औसतन एक बिल कितने का होता है?',
    options: [o('lt100', 'Under ₹100', '₹100 से कम'), o('100to300', '₹100 – 300', '₹100 – 300'), o('300to700', '₹300 – 700', '₹300 – 700'), o('700to1500', '₹700 – 1,500', '₹700 – 1,500'), o('gt1500', 'Above ₹1,500', '₹1,500 से ज़्यादा')],
  },
  {
    id: 'pf_daily_sale', section: 'profile', type: 'single', owner: true, deep: true, when: talking,
    en: 'Roughly, what is the sale on a normal day?', hi: 'आम दिन में लगभग कितनी बिक्री होती है?',
    tip: 'Sensitive — ask only if the talk is friendly. Ranges are enough.',
    options: [o('lt5k', 'Under ₹5,000', '₹5,000 से कम'), o('5to15k', '₹5,000 – 15,000', '₹5,000 – 15,000'), o('15to40k', '₹15,000 – 40,000', '₹15,000 – 40,000'), o('40kto1l', '₹40,000 – 1 lakh', '₹40,000 – 1 लाख'), o('gt1l', 'Above ₹1 lakh', '1 लाख से ज़्यादा')],
  },
  {
    id: 'pf_hours', section: 'profile', type: 'single', deep: true, when: talking,
    en: 'What are the shop timings?', hi: 'दुकान कितने बजे से कितने बजे तक खुलती है?',
    options: [o('day', 'Morning to evening', 'सुबह से शाम'), o('long', 'Morning to late night', 'सुबह से देर रात'), o('night', 'Evening to late night', 'शाम से देर रात'), o('24h', '24 hours', '24 घंटे')],
  },
  {
    id: 'pf_season', section: 'profile', type: 'multi', when: talking,
    en: 'Which seasons are the busiest?', hi: 'साल में सबसे ज़्यादा भीड़ कब होती है?',
    options: [
      o('diwali', 'Diwali', 'दिवाली'), o('rakhi', 'Rakhi', 'राखी'), o('holi', 'Holi', 'होली'), o('weddings', 'Wedding season', 'शादियों का सीज़न'),
      o('navratri', 'Navratri / Ganesh', 'नवरात्रि / गणेश'), o('eid', 'Ramzan / Eid', 'रमज़ान / ईद'), o('summer', 'Summer', 'गर्मी'), o('none', 'Same all year', 'पूरे साल एक जैसा'),
    ],
  },

  // ---------- CURRENT SYSTEM ----------
  {
    id: 'cur_system', section: 'current', type: 'single', core: true, when: talking,
    en: 'What do you use to make bills right now?', hi: 'बिल बनाने के लिए अभी क्या इस्तेमाल करते हैं?',
    options: [
      o('petpooja', 'Petpooja', 'पेटपूजा'),
      o('restrogrow', 'RestroGrow', 'रेस्ट्रोग्रो'),
      o('royalpos', 'Royal POS', 'रॉयल POS'),
      o('posist', 'Restroworks (Posist)', 'रेस्ट्रोवर्क्स (पोसिस्ट)'),
      o('other_pos', 'Other POS software', 'दूसरा POS सॉफ़्टवेयर', { other: true }),
      o('acct', 'Tally / Marg / Busy', 'टैली / मार्ग / बिज़ी'),
      o('vyapar', 'Vyapar / myBillBook app', 'व्यापार / myBillBook ऐप'),
      o('manual', 'Hand-written bill book', 'हाथ से लिखी बिल बुक'),
      o('nothing', 'No billing at all', 'बिल नहीं बनाते'),
    ],
  },
  {
    id: 'cur_since', section: 'current', type: 'single', when: usesSoftware,
    en: 'Since when have you used it?', hi: 'इसे कब से इस्तेमाल कर रहे हैं?',
    options: [o('lt1', 'Less than 1 year', '1 साल से कम'), o('1to3', '1–3 years', '1–3 साल'), o('gt3', 'More than 3 years', '3 साल से ज़्यादा')],
  },
  {
    id: 'cur_from', section: 'current', type: 'single', when: usesSoftware,
    en: 'Who set it up for you?', hi: 'ये आपको किसने लगाकर दिया?',
    tip: 'If a local dealer — ask the dealer’s name in a note. Dealers can become your sales partners.',
    options: [
      o('company', 'The company directly', 'सीधे कंपनी ने'),
      o('dealer', 'Local dealer / computer shop', 'लोकल डीलर / कंप्यूटर दुकान'),
      o('ca', 'CA / accountant', 'CA / अकाउंटेंट'),
      o('relative', 'Friend / relative', 'दोस्त / रिश्तेदार'),
      o('self', 'Myself', 'ख़ुद'),
    ],
  },
  {
    id: 'cur_cost', section: 'current', type: 'single', core: true, owner: true, when: usesSoftware,
    en: 'How much do you pay per year, including all add-ons?', hi: 'साल का कितना देते हैं, सब मिलाकर?',
    tip: 'If they know the break-up (software / add-ons / printer AMC), write it in a note.',
    options: [
      o('free', 'Free', 'मुफ़्त'),
      o('lt3k', 'Under ₹3,000', '₹3,000 से कम'),
      o('3to6k', '₹3,000 – 6,000', '₹3,000 – 6,000'),
      o('6to10k', '₹6,000 – 10,000', '₹6,000 – 10,000'),
      o('10to15k', '₹10,000 – 15,000', '₹10,000 – 15,000'),
      o('15to25k', '₹15,000 – 25,000', '₹15,000 – 25,000'),
      o('gt25k', 'Above ₹25,000', '₹25,000 से ज़्यादा'),
      o('onetime', 'Paid once, no yearly fee', 'एक बार दिया, सालाना नहीं'),
    ],
  },
  {
    id: 'cur_renewal', section: 'current', type: 'single', core: true, owner: true, when: usesSoftware,
    en: 'When is the next renewal or payment due?', hi: 'अगला रिन्यूअल या पेमेंट कब है?',
    tip: 'A renewal coming soon is the best time for them to switch. Note the month.',
    options: [o('lt1m', 'Within 1 month', '1 महीने के अंदर'), o('1to3m', '1–3 months', '1–3 महीने'), o('3to6m', '3–6 months', '3–6 महीने'), o('gt6m', 'More than 6 months', '6 महीने से ज़्यादा'), o('onetime', 'No renewal (one-time)', 'रिन्यूअल नहीं (एक बार का)')],
  },
  {
    id: 'cur_like', section: 'current', type: 'text', when: (c) => usesSoftware(c) && c.mode !== 'quick',
    en: 'What do you like about it?', hi: 'इसमें क्या अच्छा लगता है?',
  },
  {
    id: 'cur_pain', section: 'current', type: 'multi', core: true, when: usesSoftware,
    en: 'What irritates you about it the most?', hi: 'इसमें सबसे ज़्यादा क्या परेशान करता है?',
    tip: 'Let them speak first, then tap what matches. Don’t read the list out.',
    options: [
      o('slow', 'Slow / hangs', 'धीमा / अटकता है'),
      o('internet', 'Stops without internet', 'इंटरनेट बिना नहीं चलता'),
      o('price', 'Too costly / renewal', 'महँगा / रिन्यूअल'),
      o('support', 'Support slow or unhelpful', 'सपोर्ट देर से / मदद नहीं'),
      o('complex', 'Too complicated', 'बहुत मुश्किल'),
      o('staff', 'Staff can’t use it', 'स्टाफ़ नहीं चला पाता'),
      o('printer', 'Printer problems', 'प्रिंटर की दिक्कत'),
      o('hindi', 'No Hindi', 'हिंदी नहीं है'),
      o('reports', 'Reports not useful', 'रिपोर्ट काम की नहीं'),
      o('data', 'Lost data once', 'डेटा गया था'),
      o('missing', 'A feature is missing', 'कोई फ़ीचर नहीं है', { other: true }),
      o('none', 'Nothing major', 'कोई ख़ास नहीं'),
    ],
  },
  {
    id: 'cur_pain_story', section: 'current', type: 'text', core: true,
    when: (c) => usesSoftware(c) && (c.a('cur_pain') ?? []).some((v) => v !== 'none'),
    en: 'When did that last happen? What did you do then?', hi: 'पिछली बार ऐसा कब हुआ? तब आपने क्या किया?',
    tip: 'Stories are gold. Write their exact words — you’ll use them in your pitch.',
  },
  {
    id: 'cur_support', section: 'current', type: 'single', when: usesSoftware,
    en: 'When something goes wrong, how fast does support help?', hi: 'कोई दिक्कत आए तो सपोर्ट कितनी जल्दी मदद करता है?',
    options: [
      o('hour', 'Within an hour', 'एक घंटे में'),
      o('day', 'Same day', 'उसी दिन'),
      o('days', 'Takes days', 'कई दिन लगते हैं'),
      o('never', 'Rarely helps', 'मदद नहीं मिलती'),
      o('nevercalled', 'Never needed it', 'कभी ज़रूरत नहीं पड़ी'),
    ],
  },
  {
    id: 'cur_switch', section: 'current', type: 'single', core: true, owner: true, when: usesSoftware,
    en: 'If something clearly better came along, would you switch?', hi: 'अगर कुछ साफ़-साफ़ बेहतर मिले, तो बदलेंगे?',
    options: [o('yes', 'Yes', 'हाँ'), o('maybe', 'Maybe — must be really better', 'शायद — सच में बेहतर हो तो'), o('no', 'No, happy as it is', 'नहीं, ऐसे ही ठीक है')],
  },
  {
    id: 'cur_switch_block', section: 'current', type: 'multi',
    when: (c) => usesSoftware(c) && ['maybe', 'no'].includes(c.a('cur_switch')),
    en: 'What makes switching difficult?', hi: 'बदलने में क्या मुश्किल लगती है?',
    options: [
      o('data', 'Moving old menu & data', 'पुराना मेन्यू और डेटा'),
      o('paid', 'Already paid for this year', 'इस साल का पैसा दे चुके'),
      o('staff', 'Training staff again', 'स्टाफ़ को फिर सिखाना'),
      o('trust', 'Don’t trust a new company', 'नई कंपनी पर भरोसा नहीं'),
      o('hassle', 'Setup hassle', 'लगाने का झंझट'),
      o('happy', 'Fully happy', 'पूरी तरह ख़ुश'),
      o('other', 'Other', 'अन्य', { other: true }),
    ],
  },
  {
    id: 'cur_why_chose', section: 'current', type: 'single', when: usesSoftware,
    en: 'Why did you choose this one?', hi: 'यही सॉफ़्टवेयर क्यों चुना?',
    options: [
      o('dealer', 'Dealer suggested it', 'डीलर ने बताया'), o('cheap', 'It was cheapest', 'सबसे सस्ता था'), o('brand', 'Famous brand', 'बड़ा नाम है'),
      o('friend', 'Another shop uses it', 'दूसरी दुकान वाले चलाते हैं'), o('features', 'Had what I needed', 'ज़रूरत की चीज़ें थीं'), o('other', 'Other', 'अन्य', { other: true }),
    ],
  },
  {
    id: 'cur_features_used', section: 'current', type: 'multi', deep: true, when: usesSoftware,
    en: 'Which parts of it do you actually use?', hi: 'इसमें असल में क्या-क्या इस्तेमाल करते हैं?',
    tip: 'Shows what they pay for but don’t use — our chance to be simpler and cheaper.',
    options: [
      o('billing', 'Billing', 'बिलिंग'), o('kot', 'KOT / kitchen', 'KOT / किचन'), o('tables', 'Tables', 'टेबल'), o('inventory', 'Stock / inventory', 'स्टॉक'),
      o('reports', 'Reports', 'रिपोर्ट'), o('online', 'Zomato/Swiggy link', 'ज़ोमैटो/स्विगी जोड़'), o('crm', 'Customer data / loyalty', 'ग्राहक डेटा / लॉयल्टी'),
      o('staff', 'Staff / attendance', 'स्टाफ़ / हाज़िरी'), o('expenses', 'Expenses', 'ख़र्च'),
    ],
  },
  {
    id: 'cur_unused', section: 'current', type: 'text', deep: true, when: usesSoftware,
    en: 'Anything you pay for but never use?', hi: 'कुछ ऐसा जिसके पैसे देते हैं पर कभी इस्तेमाल नहीं करते?',
  },
  {
    id: 'cur_export', section: 'current', type: 'single', deep: true, when: usesSoftware,
    en: 'Can you take your menu and sales data out of it (Excel)?', hi: 'क्या आप इसमें से मेन्यू और बिक्री का डेटा (Excel) निकाल सकते हैं?',
    tip: 'If yes, switching is easy — we can import their menu in minutes.',
    options: [o('yes', 'Yes', 'हाँ'), o('no', 'No', 'नहीं'), o('dontknow', 'Never tried', 'कभी कोशिश नहीं की')],
  },
  {
    id: 'cur_training', section: 'current', type: 'single', deep: true, when: usesSoftware,
    en: 'How did your staff learn it?', hi: 'स्टाफ़ ने इसे कैसे सीखा?',
    options: [o('company', 'Company trained them', 'कंपनी ने सिखाया'), o('dealer', 'Dealer trained them', 'डीलर ने सिखाया'), o('self', 'Learnt themselves', 'ख़ुद सीखा'), o('struggle', 'Still struggling', 'अभी भी मुश्किल होती है')],
  },
  {
    id: 'man_why', section: 'current', type: 'single', core: true, when: isManual,
    en: 'Why haven’t you started billing software?', hi: 'बिलिंग सॉफ़्टवेयर क्यों नहीं लगाया?',
    options: [
      o('cost', 'Too expensive', 'बहुत महँगा'),
      o('complex', 'Looks complicated', 'मुश्किल लगता है'),
      o('notneeded', 'Don’t need it', 'ज़रूरत नहीं'),
      o('noone', 'No one showed me one', 'किसी ने दिखाया नहीं'),
      o('tried', 'Tried one, stopped', 'लगाया था, बंद कर दिया'),
      o('other', 'Other', 'अन्य', { other: true }),
    ],
  },
  {
    id: 'man_tried', section: 'current', type: 'text', core: true, when: (c) => isManual(c) && c.a('man_why') === 'tried',
    en: 'Which one was it, and why did you stop?', hi: 'कौन सा था? और क्यों बंद किया?',
  },
  {
    id: 'man_gst', section: 'current', type: 'single', when: isManual,
    en: 'Do you give GST bills to customers?', hi: 'क्या आप ग्राहकों को GST बिल देते हैं?',
    options: [o('yes', 'Yes', 'हाँ'), o('asked', 'Only when someone asks', 'कोई माँगे तब'), o('no', 'No', 'नहीं')],
  },

  // ---------- PROBLEMS (every shop) ----------
  {
    id: 'p_problems', section: 'problems', type: 'multi', core: true, when: talking,
    en: 'Which of these problems happen in your shop?', hi: 'इनमें से कौन सी परेशानियाँ आपकी दुकान में होती हैं?',
    tip: 'First ask open: “Sabse badi pareshani kya hai?” Tap what they say, then read 3–4 more options.',
    options: PROBLEMS,
  },
  {
    id: 'p_freq', section: 'problems', type: 'grid', core: true,
    when: (c) => talking(c) && (c.a('p_problems') ?? []).some((v) => v !== 'none'),
    en: 'How often does each one happen?', hi: 'ये परेशानियाँ कितनी बार होती हैं?',
    items: PROBLEMS, itemFilter: (c, it) => c.has('p_problems', it.v), levels: FREQ,
  },
  {
    id: 'p_worst', section: 'problems', type: 'single', core: true,
    when: (c) => talking(c) && (c.a('p_problems') ?? []).filter((v) => v !== 'none').length >= 2,
    en: 'Which one hurts the most?', hi: 'इनमें से सबसे ज़्यादा तकलीफ़ कौन सी देती है?',
    options: PROBLEMS, optFilter: (c, op) => c.has('p_problems', op.v),
  },
  {
    id: 'p_cost', section: 'problems', type: 'single', core: true,
    when: (c) => talking(c) && (c.a('p_problems') ?? []).some((v) => v !== 'none'),
    en: 'What does this problem cost you?', hi: 'इस परेशानी से आपका कितना नुकसान होता है?',
    tip: 'Money lost is the strongest reason to buy. Write any number they say in a note.',
    options: [
      o('small', 'A little money (under ₹1,000 a month)', 'थोड़ा पैसा (₹1,000/महीना से कम)'),
      o('mid', '₹1,000 – 10,000 a month', '₹1,000 – 10,000 महीना'),
      o('big', 'More than ₹10,000 a month', '₹10,000/महीना से ज़्यादा'),
      o('customers', 'We lose customers', 'ग्राहक छूट जाते हैं'),
      o('time', 'Mostly time and tension', 'ज़्यादातर समय और टेंशन'),
    ],
  },
  {
    id: 'p_story', section: 'problems', type: 'text', core: true,
    when: (c) => talking(c) && (c.a('p_problems') ?? []).some((v) => v !== 'none') && !SOFTWARE.includes(c.a('cur_system')),
    en: 'Tell me about the last time it happened.', hi: 'पिछली बार ऐसा कब हुआ था? क्या हुआ?',
    tip: 'Write their exact words — real stories sell better than features.',
  },
  {
    id: 'p_tried', section: 'problems', type: 'text',
    when: (c) => talking(c) && (c.a('p_problems') ?? []).some((v) => v !== 'none'),
    en: 'Have you tried anything to fix it?', hi: 'इसे ठीक करने के लिए आपने कुछ किया?',
  },

  // ---------- DAILY WORK ----------
  {
    id: 'd_bills', section: 'daily', type: 'single', core: true, when: talking,
    en: 'How many bills on a normal day?', hi: 'आम दिन में कितने बिल बनते हैं?',
    options: [o('lt50', 'Under 50', '50 से कम'), o('50to150', '50 – 150', '50 – 150'), o('150to300', '150 – 300', '150 – 300'), o('300to600', '300 – 600', '300 – 600'), o('gt600', 'More than 600', '600 से ज़्यादा')],
  },
  {
    id: 'd_festival', section: 'daily', type: 'single', when: talking,
    en: 'And on Diwali or festival days?', hi: 'और दिवाली या त्योहार वाले दिन?',
    options: [o('same', 'About the same', 'लगभग उतने ही'), o('2x', 'About double', 'लगभग दोगुने'), o('3to5x', '3 to 5 times', '3 से 5 गुना'), o('gt5x', 'More than 5 times', '5 गुना से ज़्यादा')],
  },
  {
    id: 'd_peak', section: 'daily', type: 'multi', when: (c) => talking(c) && c.mode !== 'quick',
    en: 'When is the rush?', hi: 'भीड़ कब होती है?',
    options: [o('morning', 'Morning (7–11)', 'सुबह (7–11)'), o('afternoon', 'Afternoon (12–4)', 'दोपहर (12–4)'), o('evening', 'Evening (5–9)', 'शाम (5–9)'), o('night', 'Night (after 9)', 'रात (9 के बाद)')],
  },
  {
    id: 'd_orders', section: 'daily', type: 'multi', core: true, when: talking,
    en: 'What kinds of orders do you get?', hi: 'किस तरह के ऑर्डर आते हैं?',
    options: [
      o('counter', 'Counter / takeaway', 'काउंटर / पार्सल'),
      o('dinein', 'Dine-in', 'बैठकर खाना'),
      o('delivery_own', 'Own delivery (phone/WhatsApp)', 'ख़ुद की डिलीवरी (फ़ोन/व्हाट्सऐप)'),
      o('aggregator', 'Zomato / Swiggy', 'ज़ोमैटो / स्विगी'),
      o('bulk', 'Bulk / advance (weddings, parties)', 'बल्क / एडवांस (शादी, पार्टी)'),
      o('corporate', 'Corporate / office orders', 'ऑफ़िस / कॉर्पोरेट ऑर्डर'),
    ],
  },
  {
    id: 'd_agg_how', section: 'daily', type: 'single', when: (c) => talking(c) && c.has('d_orders', 'aggregator'),
    en: 'How do Zomato/Swiggy orders get into your billing?', hi: 'ज़ोमैटो/स्विगी के ऑर्डर आपके बिल में कैसे आते हैं?',
    tip: 'Re-typing orders is a big pain. Ask roughly how many app orders per day — note it.',
    options: [
      o('retype', 'Separate tablet, typed again', 'अलग टैबलेट, दोबारा टाइप'),
      o('auto', 'Comes in automatically', 'अपने-आप आ जाते हैं'),
      o('notbilled', 'Not entered in billing', 'बिलिंग में नहीं डालते'),
    ],
  },
  {
    id: 'd_pay', section: 'daily', type: 'single', when: talking,
    en: 'How do most customers pay?', hi: 'ज़्यादातर ग्राहक कैसे पेमेंट करते हैं?',
    options: [o('cash', 'Mostly cash', 'ज़्यादातर कैश'), o('mixed', 'Half cash, half UPI', 'आधा कैश, आधा UPI'), o('upi', 'Mostly UPI', 'ज़्यादातर UPI'), o('card', 'Many use cards', 'काफ़ी लोग कार्ड से')],
  },
  {
    id: 'd_who_bills', section: 'daily', type: 'single', when: talking,
    en: 'Who usually makes the bills?', hi: 'बिल आमतौर पर कौन बनाता है?',
    options: [o('owner', 'Owner', 'मालिक'), o('family', 'Family member', 'परिवार का सदस्य'), o('cashier', 'Hired cashier', 'रखा हुआ कैशियर'), o('many', 'Different staff per shift', 'अलग-अलग स्टाफ़')],
  },
  {
    id: 'd_staff_comfort', section: 'daily', type: 'single', when: (c) => talking(c) && c.mode !== 'quick',
    en: 'How comfortable is that person with phones/computers?', hi: 'बिल बनाने वाले को फ़ोन/कंप्यूटर चलाना कितना आता है?',
    options: [o('good', 'Very comfortable', 'अच्छे से आता है'), o('basic', 'Basic', 'थोड़ा-बहुत'), o('low', 'Struggles', 'मुश्किल होती है')],
  },
  {
    id: 'd_lang_pref', section: 'daily', type: 'single', core: true, when: talking,
    en: 'Which language should billing software be in?', hi: 'सॉफ़्टवेयर किस भाषा में हो तो आसान रहेगा?',
    options: [o('hindi', 'Hindi', 'हिंदी'), o('english', 'English', 'अंग्रेज़ी'), o('both', 'Both / mixed', 'दोनों')],
  },
  {
    id: 'd_gst', section: 'daily', type: 'single', owner: true, when: talking,
    en: 'Are you GST registered? Who files the returns?', hi: 'क्या आप GST में रजिस्टर्ड हैं? रिटर्न कौन भरता है?',
    options: [o('ca', 'Registered — CA files', 'रजिस्टर्ड — CA भरते हैं'), o('self', 'Registered — we file', 'रजिस्टर्ड — ख़ुद भरते हैं'), o('composition', 'Composition scheme', 'कंपोज़िशन स्कीम'), o('no', 'Not registered', 'रजिस्टर्ड नहीं')],
  },
  {
    id: 'd_day_end', section: 'daily', type: 'single', when: talking,
    en: 'How do you know today’s total sale?', hi: 'आज की कुल बिक्री कैसे पता करते हैं?',
    options: [o('report', 'Software report', 'सॉफ़्टवेयर की रिपोर्ट'), o('count', 'Count cash + check UPI', 'कैश गिनकर + UPI देखकर'), o('register', 'Write in a register', 'रजिस्टर में लिखकर'), o('none', 'Don’t check daily', 'रोज़ नहीं देखते')],
  },
  {
    id: 'd_credit', section: 'daily', type: 'single', when: talking,
    en: 'Do some customers buy on credit (udhaar)? How do you note it?', hi: 'क्या कुछ ग्राहक उधार पर लेते हैं? कैसे लिखते हैं?',
    options: [o('no', 'No udhaar', 'उधार नहीं'), o('register', 'Yes — in a register', 'हाँ — रजिस्टर में'), o('app', 'Yes — Khatabook or an app', 'हाँ — खाताबुक / ऐप में'), o('software', 'Yes — in billing software', 'हाँ — बिलिंग सॉफ़्टवेयर में')],
  },
  {
    id: 'd_stock', section: 'daily', type: 'single', when: (c) => talking(c) && c.mode !== 'quick',
    en: 'How do you keep track of stock and raw material (mawa, ghee, milk…)?', hi: 'स्टॉक और कच्चा माल (मावा, घी, दूध…) कैसे संभालते हैं?',
    options: [o('none', 'Don’t track', 'हिसाब नहीं रखते'), o('eye', 'By eye / memory', 'अंदाज़े से'), o('register', 'In a register', 'रजिस्टर में'), o('software', 'In software', 'सॉफ़्टवेयर में')],
  },
  {
    id: 'd_mismatch', section: 'daily', type: 'single', owner: true, deep: true, when: (c) => talking(c) && c.mode !== 'quick',
    en: 'Does the cash ever not match at the end of the day?', hi: 'क्या कभी शाम को हिसाब नहीं मिलता?',
    tip: 'Sensitive — ask gently and skip if they look uncomfortable.',
    options: [o('never', 'Never', 'कभी नहीं'), o('sometimes', 'Sometimes', 'कभी-कभी'), o('often', 'Often', 'अक्सर')],
  },
  {
    id: 'd_outlets', section: 'daily', type: 'single', owner: true, when: (c) => talking(c) && c.mode !== 'quick',
    en: 'Do you have more than one outlet?', hi: 'क्या आपकी और ब्रांच भी हैं?',
    options: [o('one', 'Just this one', 'बस यही एक'), o('2to3', '2–3 outlets', '2–3 ब्रांच'), o('4plus', '4 or more', '4 या ज़्यादा'), o('planning', 'Planning to open more', 'और खोलने का प्लान')],
  },

  {
    id: 'd_report_want', section: 'daily', type: 'multi', when: talking,
    en: 'What would you like to see on your phone every evening?', hi: 'हर शाम अपने फ़ोन पर क्या देखना चाहेंगे?',
    options: [
      o('total', 'Total sale', 'कुल बिक्री'), o('modes', 'Cash vs UPI vs card', 'कैश / UPI / कार्ड अलग'), o('top', 'Best-selling items', 'सबसे ज़्यादा बिकने वाले आइटम'),
      o('stock', 'Stock left', 'बचा हुआ स्टॉक'), o('staff', 'Sale by each staff', 'हर स्टाफ़ की बिक्री'), o('profit', 'Profit', 'मुनाफ़ा'),
      o('udhaar', 'Udhaar pending', 'बाक़ी उधार'), o('cancel', 'Cancelled / edited bills', 'कैंसल / बदले हुए बिल'), o('nothing', 'Don’t need it', 'ज़रूरत नहीं'),
    ],
  },
  {
    id: 'd_upi_check', section: 'daily', type: 'single', when: talking,
    en: 'How do you confirm a UPI payment came?', hi: 'UPI पेमेंट आ गया, ये कैसे पक्का करते हैं?',
    options: [o('soundbox', 'Soundbox announces it', 'साउंडबॉक्स बोलता है'), o('phone', 'Check on my phone', 'अपने फ़ोन में देखते हैं'), o('screenshot', 'Trust the customer’s screen', 'ग्राहक की स्क्रीन देखकर'), o('later', 'Check at night', 'रात को मिलाते हैं')],
  },
  {
    id: 'd_discounts', section: 'daily', type: 'single', when: talking,
    en: 'Do you give discounts or offers?', hi: 'क्या आप छूट या ऑफ़र देते हैं?',
    options: [o('often', 'Often', 'अक्सर'), o('festival', 'Only on festivals', 'सिर्फ़ त्योहार पर'), o('regular', 'Only to regular customers', 'सिर्फ़ पक्के ग्राहकों को'), o('never', 'Never', 'कभी नहीं')],
  },
  {
    id: 'd_customer_data', section: 'daily', type: 'single', when: talking,
    en: 'Do you collect customers’ phone numbers?', hi: 'क्या आप ग्राहकों के फ़ोन नंबर लेते हैं?',
    options: [o('always', 'Yes, always', 'हाँ, हमेशा'), o('some', 'Only for orders/delivery', 'सिर्फ़ ऑर्डर/डिलीवरी में'), o('no', 'No', 'नहीं')],
  },
  {
    id: 'd_marketing', section: 'daily', type: 'single', deep: true, when: talking,
    en: 'Would you like to send offers to customers on WhatsApp?', hi: 'क्या आप ग्राहकों को व्हाट्सऐप पर ऑफ़र भेजना चाहेंगे?',
    options: [o('yes', 'Yes', 'हाँ'), o('already', 'Already doing it', 'पहले से भेजते हैं'), o('maybe', 'Maybe', 'शायद'), o('no', 'No', 'नहीं')],
  },
  {
    id: 'd_expenses', section: 'daily', type: 'single', deep: true, when: talking,
    en: 'Do you note daily expenses (milk, gas, salaries)?', hi: 'रोज़ के ख़र्च (दूध, गैस, तनख़्वाह) कहीं लिखते हैं?',
    options: [o('register', 'In a register', 'रजिस्टर में'), o('app', 'In an app / Excel', 'ऐप / Excel में'), o('no', 'No', 'नहीं')],
  },
  {
    id: 'd_staff_mgmt', section: 'daily', type: 'multi', deep: true, when: talking,
    en: 'How do you manage staff?', hi: 'स्टाफ़ का हिसाब कैसे रखते हैं?',
    options: [o('attendance', 'Attendance register', 'हाज़िरी रजिस्टर'), o('advance', 'Note salary advances', 'एडवांस तनख़्वाह लिखते हैं'), o('shift', 'Shift-wise cash handover', 'शिफ़्ट बदलने पर कैश मिलान'), o('nothing', 'Nothing formal', 'कुछ ख़ास नहीं')],
  },
  {
    id: 'd_phone_orders', section: 'daily', type: 'single', when: (c) => talking(c) && c.has('d_orders', 'delivery_own'),
    en: 'How many phone / WhatsApp orders a day?', hi: 'रोज़ फ़ोन / व्हाट्सऐप से कितने ऑर्डर आते हैं?',
    options: [o('lt5', 'Under 5', '5 से कम'), o('5to20', '5 – 20', '5 – 20'), o('gt20', 'More than 20', '20 से ज़्यादा')],
  },

  // ---------- SHOP SPECIFIC ----------
  {
    id: 'sw_weight', section: 'type', type: 'single', core: true, when: sw,
    en: 'Do you sell items by weight?', hi: 'क्या सामान वज़न से बिकता है?',
    options: [o('most', 'Mostly by weight', 'ज़्यादातर वज़न से'), o('some', 'Some items', 'कुछ चीज़ें'), o('no', 'No, by piece/pack', 'नहीं, नग/पैकेट से')],
  },
  {
    id: 'sw_weight_how', section: 'type', type: 'single', core: true, when: (c) => sw(c) && ['most', 'some'].includes(c.a('sw_weight')),
    en: 'After weighing, how does the weight get into the bill?', hi: 'तौलने के बाद वज़न बिल में कैसे डालते हैं?',
    options: [
      o('type', 'Type the weight into software', 'सॉफ़्टवेयर में वज़न टाइप करते हैं'),
      o('calc', 'Work out the price on a calculator', 'कैलकुलेटर से दाम निकालते हैं'),
      o('label', 'Scale prints a price label', 'तराज़ू लेबल छापता है'),
      o('packs', 'Pre-packed fixed weights', 'पहले से पैक वज़न'),
    ],
  },
  {
    id: 'sw_weight_pain', section: 'type', type: 'text', when: (c) => sw(c) && ['most', 'some'].includes(c.a('sw_weight')) && c.mode !== 'quick',
    en: 'Do mistakes or delays happen with this?', hi: 'इसमें कभी गलती या देर होती है?',
  },
  {
    id: 'sw_mixbox', section: 'type', type: 'single', when: (c) => talking(c) && ['sweets', 'bakery'].includes(c.type) && c.mode !== 'quick',
    en: 'Do you make mixed sweet boxes? How is that billed?', hi: 'मिक्स मिठाई का डिब्बा बनाते हैं? उसका बिल कैसे बनता है?',
    options: [o('often', 'Yes, often', 'हाँ, अक्सर'), o('sometimes', 'Sometimes', 'कभी-कभी'), o('no', 'No', 'नहीं')],
  },
  {
    id: 'sw_advance', section: 'type', type: 'single', when: (c) => sw(c) || (rs(c) && c.has('d_orders', 'bulk')),
    en: 'How do you note advance / bulk orders (weddings, parties)?', hi: 'शादी-पार्टी के एडवांस या बल्क ऑर्डर कैसे लिखते हैं?',
    options: [
      o('register', 'In a register / diary', 'रजिस्टर / डायरी में'),
      o('whatsapp', 'Only on phone / WhatsApp', 'सिर्फ़ फ़ोन / व्हाट्सऐप पर'),
      o('software', 'In software', 'सॉफ़्टवेयर में'),
      o('none', 'Don’t take them', 'नहीं लेते'),
    ],
  },
  {
    id: 'sw_advance_pain', section: 'type', type: 'text',
    when: (c) => (sw(c) || rs(c)) && ['register', 'whatsapp', 'software'].includes(c.a('sw_advance')),
    en: 'Has an order ever been forgotten or mixed up?', hi: 'कभी कोई ऑर्डर भूल गए या गड़बड़ हुई?',
  },
  {
    id: 'sw_festival', section: 'type', type: 'multi', when: sw,
    en: 'In the Diwali/Rakhi rush, what’s the biggest problem?', hi: 'दिवाली/राखी की भीड़ में सबसे बड़ी परेशानी क्या होती है?',
    options: [
      o('queue', 'Long billing queue', 'बिल की लंबी लाइन'),
      o('staff', 'Not enough staff', 'स्टाफ़ कम पड़ता है'),
      o('stock', 'Stock runs out', 'माल ख़त्म हो जाता है'),
      o('giftbox', 'Gift box orders', 'गिफ़्ट बॉक्स ऑर्डर'),
      o('corporate', 'Corporate orders + GST bills', 'कॉर्पोरेट ऑर्डर + GST बिल'),
      o('other', 'Other', 'अन्य', { other: true }),
    ],
  },
  {
    id: 'sw_labels', section: 'type', type: 'single', when: (c) => sw(c) && c.mode !== 'quick',
    en: 'Do you put labels (price / weight / expiry) on packs?', hi: 'पैकेट पर लेबल (दाम / वज़न / एक्सपायरी) लगाते हैं?',
    options: [o('printed', 'Printed labels', 'छपे हुए लेबल'), o('hand', 'Hand-written', 'हाथ से लिखे'), o('no', 'No labels', 'लेबल नहीं')],
  },
  {
    id: 'sw_wastage', section: 'type', type: 'single', when: (c) => sw(c) && c.mode !== 'quick',
    en: 'Do you keep account of unsold or spoiled items?', hi: 'बची या ख़राब हुई मिठाई का हिसाब रखते हैं?',
    options: [o('yes', 'Yes', 'हाँ'), o('rough', 'Roughly', 'अंदाज़े से'), o('no', 'No', 'नहीं')],
  },
  {
    id: 'sw_dine', section: 'type', type: 'single', when: sw,
    en: 'Do you also serve snacks or meals to eat here (chaat, thali…)?', hi: 'क्या यहाँ बैठकर खाने का (चाट, नाश्ता, थाली) भी है?',
    tip: 'Many Indore sweet shops are half restaurant — then they also need KOT and tables.',
    options: [o('yes', 'Yes', 'हाँ'), o('counter', 'Only standing counter snacks', 'सिर्फ़ खड़े होकर नाश्ता'), o('no', 'No', 'नहीं')],
  },
  {
    id: 'sw_items', section: 'type', type: 'single', when: sw,
    en: 'How many items do you sell?', hi: 'कुल कितने आइटम बेचते हैं?',
    options: [o('lt50', 'Under 50', '50 से कम'), o('50to150', '50 – 150', '50 – 150'), o('150to300', '150 – 300', '150 – 300'), o('gt300', 'More than 300', '300 से ज़्यादा')],
  },
  {
    id: 'sw_price_change', section: 'type', type: 'single', when: sw,
    en: 'How often do your prices change?', hi: 'आपके दाम कितनी बार बदलते हैं?',
    tip: 'Ghee/mawa prices move a lot — fast price update can be a selling point.',
    options: [o('monthly', 'Every month or more', 'हर महीने या ज़्यादा'), o('few', 'A few times a year', 'साल में कुछ बार'), o('rare', 'Rarely', 'बहुत कम')],
  },
  {
    id: 'sw_counters', section: 'type', type: 'single', when: sw,
    en: 'Separate counters for sweets, namkeen, snacks?', hi: 'मिठाई, नमकीन, नाश्ते के अलग-अलग काउंटर हैं?',
    options: [o('one', 'One counter', 'एक ही काउंटर'), o('multi_one', 'Many counters, one billing desk', 'कई काउंटर, बिल एक जगह'), o('multi_sep', 'Many counters, separate billing', 'कई काउंटर, अलग-अलग बिल')],
  },
  {
    id: 'sw_gift', section: 'type', type: 'single', deep: true, when: sw,
    en: 'Festival gift boxes or corporate orders?', hi: 'त्योहार पर गिफ़्ट बॉक्स या कंपनी के ऑर्डर आते हैं?',
    options: [o('big', 'Yes, a big part of sales', 'हाँ, बिक्री का बड़ा हिस्सा'), o('small', 'Some', 'थोड़े'), o('no', 'No', 'नहीं')],
  },
  {
    id: 'sw_production', section: 'type', type: 'single', deep: true, when: sw,
    en: 'Do you make items in-house? Do you track made vs sold?', hi: 'माल ख़ुद बनाते हैं? कितना बना और कितना बिका, इसका हिसाब रखते हैं?',
    options: [o('track', 'Make it, and track', 'बनाते हैं, हिसाब रखते हैं'), o('notrack', 'Make it, no tracking', 'बनाते हैं, हिसाब नहीं'), o('buy', 'Buy ready-made', 'बना-बनाया ख़रीदते हैं')],
  },
  {
    id: 'rs_kot', section: 'type', type: 'single', core: true, when: rs,
    en: 'How does an order reach the kitchen?', hi: 'ऑर्डर किचन तक कैसे पहुँचता है?',
    options: [o('paper', 'Waiter’s paper slip', 'वेटर की पर्ची'), o('kot', 'KOT printer', 'KOT प्रिंटर'), o('verbal', 'Told verbally', 'बोलकर'), o('screen', 'Kitchen screen', 'किचन स्क्रीन')],
  },
  {
    id: 'rs_order_taking', section: 'type', type: 'single', when: dine,
    en: 'How do waiters take orders at tables?', hi: 'वेटर टेबल से ऑर्डर कैसे लेते हैं?',
    options: [o('paper', 'On a paper pad', 'पर्ची पर'), o('app', 'Phone / tablet app', 'फ़ोन / टैबलेट ऐप'), o('memory', 'From memory', 'याद रखकर'), o('counter', 'Customers order at counter', 'ग्राहक काउंटर पर बताते हैं')],
  },
  {
    id: 'rs_mistakes', section: 'type', type: 'single', when: rs,
    en: 'How often do wrong or missed orders happen?', hi: 'गलत या छूटे ऑर्डर कितनी बार होते हैं?',
    options: [o('rare', 'Rarely', 'बहुत कम'), o('weekly', 'Every week', 'हर हफ़्ते'), o('daily', 'Every day', 'रोज़')],
  },
  {
    id: 'rs_tables_ops', section: 'type', type: 'multi', when: (c) => dine(c) && c.mode !== 'quick',
    en: 'Which of these happen often?', hi: 'इनमें से क्या अक्सर होता है?',
    options: [
      o('split', 'Split the bill', 'बिल बाँटना'),
      o('move', 'Move to another table', 'टेबल बदलना'),
      o('merge', 'Join tables', 'टेबल जोड़ना'),
      o('addon', 'Add items after billing', 'बिल के बाद आइटम जोड़ना'),
      o('none', 'None', 'कोई नहीं'),
    ],
  },
  {
    id: 'rs_qr', section: 'type', type: 'single', when: (c) => dine(c) && c.mode !== 'quick',
    en: 'Customers ordering by scanning a QR at the table — useful?', hi: 'टेबल पर QR स्कैन करके ग्राहक ख़ुद ऑर्डर करें — काम का है?',
    options: [o('have', 'Already have it', 'पहले से है'), o('want', 'Would like it', 'चाहिए'), o('no', 'Not for us', 'हमारे लिए नहीं')],
  },
  {
    id: 'rs_costing', section: 'type', type: 'single', when: (c) => rs(c) && c.mode !== 'quick',
    en: 'Do you know the cost of making each dish?', hi: 'हर डिश बनाने की लागत पता है?',
    options: [o('yes', 'Yes, exactly', 'हाँ, सही-सही'), o('rough', 'Roughly', 'अंदाज़े से'), o('no', 'No', 'नहीं')],
  },
  {
    id: 'rs_menu_size', section: 'type', type: 'single', when: rs,
    en: 'How many items on the menu?', hi: 'मेन्यू में कितने आइटम हैं?',
    options: [o('lt50', 'Under 50', '50 से कम'), o('50to150', '50 – 150', '50 – 150'), o('gt150', 'More than 150', '150 से ज़्यादा')],
  },
  {
    id: 'rs_online_count', section: 'type', type: 'single', when: (c) => rs(c) && c.has('d_orders', 'aggregator'),
    en: 'How many Zomato/Swiggy orders a day?', hi: 'रोज़ ज़ोमैटो/स्विगी से कितने ऑर्डर आते हैं?',
    options: [o('lt10', 'Under 10', '10 से कम'), o('10to30', '10 – 30', '10 – 30'), o('30to80', '30 – 80', '30 – 80'), o('gt80', 'More than 80', '80 से ज़्यादा')],
  },
  {
    id: 'rs_kitchens', section: 'type', type: 'single', deep: true, when: rs,
    en: 'How many kitchen sections (tandoor, Chinese, bar…)?', hi: 'किचन के कितने हिस्से हैं (तंदूर, चाइनीज़, बार…)?',
    options: [o('one', 'One', 'एक'), o('2to3', '2 – 3', '2 – 3'), o('more', 'More than 3', '3 से ज़्यादा')],
  },
  {
    id: 'rs_booking', section: 'type', type: 'single', deep: true, when: dine,
    en: 'Do customers book tables in advance?', hi: 'क्या ग्राहक पहले से टेबल बुक करते हैं?',
    options: [o('often', 'Often', 'अक्सर'), o('sometimes', 'Sometimes', 'कभी-कभी'), o('never', 'Never', 'कभी नहीं')],
  },
  {
    id: 'rs_reviews', section: 'type', type: 'single', deep: true, when: rs,
    en: 'Do you ask customers for feedback or Google reviews?', hi: 'क्या ग्राहकों से फ़ीडबैक या Google रिव्यू माँगते हैं?',
    options: [o('yes', 'Yes', 'हाँ'), o('want', 'Want to, but don’t', 'चाहते हैं, पर नहीं करते'), o('no', 'No', 'नहीं')],
  },
  {
    id: 'qsr_token', section: 'type', type: 'single', when: (c) => talking(c) && ['qsr', 'juice'].includes(c.type),
    en: 'Do you use token numbers for orders?', hi: 'ऑर्डर के लिए टोकन नंबर देते हैं?',
    options: [o('printed', 'Yes, printed', 'हाँ, छपा हुआ'), o('manual', 'Yes, by hand / shouting', 'हाँ, हाथ से / आवाज़ देकर'), o('no', 'No', 'नहीं')],
  },

  // ---------- DEVICES & INTERNET ----------
  {
    id: 't_device', section: 'tech', type: 'multi', when: talking,
    en: 'What devices do you have at the counter?', hi: 'काउंटर पर कौन-कौन सी मशीनें हैं?',
    options: [o('pc', 'Computer / laptop', 'कंप्यूटर / लैपटॉप'), o('android_pos', 'Android billing machine', 'एंड्रॉयड बिलिंग मशीन'), o('tablet', 'Tablet', 'टैबलेट'), o('phone', 'Only a mobile phone', 'सिर्फ़ मोबाइल'), o('printer', 'Bill printer', 'बिल प्रिंटर'), o('none', 'Nothing', 'कुछ नहीं')],
  },
  {
    id: 't_internet', section: 'tech', type: 'single', core: true, when: talking,
    en: 'What internet do you use at the shop?', hi: 'दुकान पर इंटरनेट कैसा है?',
    options: [o('wifi', 'WiFi broadband', 'वाईफ़ाई ब्रॉडबैंड'), o('hotspot', 'Mobile hotspot', 'मोबाइल हॉटस्पॉट'), o('none', 'No internet', 'इंटरनेट नहीं')],
  },
  {
    id: 't_net_down', section: 'tech', type: 'single', core: true, when: (c) => talking(c) && ['wifi', 'hotspot'].includes(c.a('t_internet')),
    en: 'How often does the internet go off?', hi: 'इंटरनेट कितनी बार बंद होता है?',
    options: [o('daily', 'Every day', 'रोज़'), o('weekly', 'Every week', 'हर हफ़्ते'), o('monthly', 'Once a month or so', 'महीने में एकाध बार'), o('rare', 'Almost never', 'लगभग कभी नहीं')],
  },
  {
    id: 't_power', section: 'tech', type: 'single', when: talking,
    en: 'During power cuts, does the counter keep running?', hi: 'बिजली जाने पर काउंटर चलता रहता है?',
    options: [o('inverter', 'Yes — inverter / UPS', 'हाँ — इन्वर्टर / UPS'), o('stops', 'No, billing stops', 'नहीं, बिलिंग रुक जाती है'), o('rare', 'Power cuts are rare', 'बिजली कम ही जाती है')],
  },
  {
    id: 't_owner_phone', section: 'tech', type: 'single', when: talking,
    en: 'Which phone does the owner use?', hi: 'मालिक कौन सा फ़ोन चलाते हैं?',
    options: [o('android', 'Android', 'एंड्रॉयड'), o('iphone', 'iPhone', 'आईफ़ोन'), o('keypad', 'Keypad phone', 'कीपैड फ़ोन')],
  },
  {
    id: 't_whatsapp', section: 'tech', type: 'single', when: talking,
    en: 'Do you use WhatsApp Business for the shop?', hi: 'क्या दुकान के लिए व्हाट्सऐप बिज़नेस चलाते हैं?',
    options: [o('business', 'WhatsApp Business', 'व्हाट्सऐप बिज़नेस'), o('normal', 'Normal WhatsApp', 'साधारण व्हाट्सऐप'), o('no', 'No', 'नहीं')],
  },
  {
    id: 't_owner_comfort', section: 'tech', type: 'single', deep: true, when: talking,
    en: 'How comfortable is the owner with apps?', hi: 'मालिक को मोबाइल ऐप चलाना कितना आता है?',
    options: [o('good', 'Very comfortable', 'अच्छे से'), o('basic', 'Basic', 'थोड़ा-बहुत'), o('low', 'Needs help', 'मदद चाहिए')],
  },

  // ---------- WISHES ----------
  {
    id: 'w_one', section: 'wish', type: 'text', core: true, when: talking,
    en: 'If you could change ONE thing about your billing, what would it be?', hi: 'अपने बिलिंग में एक चीज़ बदल सकते तो क्या बदलते?',
    tip: 'The most important answer of the visit. Write their exact words.',
  },
  {
    id: 'w_rate', section: 'wish', type: 'grid', core: true, when: talking,
    en: 'How important is each of these for you?', hi: 'ये चीज़ें आपके लिए कितनी ज़रूरी हैं?',
    tip: 'Read each one quickly. Unanswered rows are fine.',
    items: RATE_ITEMS, itemFilter: (c, it) => !it.when || it.when(c), levels: RATE_LEVELS,
  },
  {
    id: 'w_dealbreaker', section: 'wish', type: 'text', when: talking,
    en: 'What would make you NOT use a new software?', hi: 'किस वजह से आप नया सॉफ़्टवेयर नहीं अपनाएँगे?',
    tip: 'Their fears = what our pitch must answer.',
  },
  {
    id: 'w_support', section: 'wish', type: 'single', when: talking,
    en: 'When you get stuck, how should help come?', hi: 'कोई दिक्कत आए तो मदद कैसे चाहिए?',
    options: [o('call', 'Phone call', 'फ़ोन कॉल'), o('whatsapp', 'WhatsApp', 'व्हाट्सऐप'), o('visit', 'Someone comes to the shop', 'कोई दुकान पर आए'), o('video', 'Video call / screen share', 'वीडियो कॉल')],
  },

  // ---------- BUYING ----------
  {
    id: 'b_decider', section: 'buy', type: 'single', owner: true, when: talking,
    en: 'Who decides when buying software for the shop?', hi: 'दुकान के लिए सॉफ़्टवेयर लेने का फ़ैसला कौन करता है?',
    options: [o('me', 'Me', 'मैं'), o('partner', 'Partner / elder', 'पार्टनर / बड़े'), o('child', 'Son / daughter', 'बेटा / बेटी'), o('manager', 'Manager', 'मैनेजर')],
  },
  {
    id: 'b_price', section: 'buy', type: 'single', core: true, owner: true, when: talking,
    en: 'If a software fixed your biggest problem, what monthly price would feel fair?', hi: 'अगर कोई सॉफ़्टवेयर आपकी सबसे बड़ी परेशानी दूर कर दे, तो महीने का कितना ठीक लगेगा?',
    tip: 'Don’t suggest a number. Let them say it first.',
    options: [
      o('free', 'Only if free', 'मुफ़्त हो तभी'),
      o('lt300', 'Under ₹300', '₹300 से कम'),
      o('300to500', '₹300 – 500', '₹300 – 500'),
      o('500to800', '₹500 – 800', '₹500 – 800'),
      o('800to1200', '₹800 – 1,200', '₹800 – 1,200'),
      o('gt1200', 'Above ₹1,200', '₹1,200 से ज़्यादा'),
    ],
  },
  {
    id: 'b_plan', section: 'buy', type: 'single', when: (c) => talking(c) && c.mode !== 'quick',
    en: 'Would you prefer paying monthly, yearly or one time?', hi: 'पेमेंट महीने का, साल का, या एक बार में — क्या पसंद है?',
    options: [o('monthly', 'Monthly', 'महीने का'), o('yearly', 'Yearly', 'साल का'), o('onetime', 'One time', 'एक बार में')],
  },
  {
    id: 'b_trust', section: 'buy', type: 'multi', core: true, when: talking,
    en: 'What would make you try a new software?', hi: 'नया सॉफ़्टवेयर आज़माने के लिए आपको क्या चाहिए?',
    options: [
      o('trial', 'Free trial', 'फ़्री ट्रायल'),
      o('local', 'Local person for setup & support', 'लोकल आदमी जो लगाए और सँभाले'),
      o('reference', 'Another shop recommends it', 'कोई दूसरी दुकान बताए'),
      o('parallel', 'Run alongside old system first', 'पहले पुराने के साथ चलाकर देखें'),
      o('demo', 'See a demo', 'डेमो देखें'),
      o('price', 'Low price', 'कम दाम'),
      o('other', 'Other', 'अन्य', { other: true }),
    ],
  },
  {
    id: 'b_hardware', section: 'buy', type: 'single', when: (c) => talking(c) && c.mode !== 'quick',
    en: 'Would you need new hardware for it?', hi: 'क्या इसके लिए नया सामान (कंप्यूटर/प्रिंटर) चाहिए होगा?',
    options: [o('have', 'Have everything', 'सब है'), o('printer', 'Need a printer', 'प्रिंटर चाहिए'), o('all', 'Need full setup', 'पूरा सेटअप चाहिए'), o('unsure', 'Not sure', 'पता नहीं')],
  },

  {
    id: 'b_when', section: 'buy', type: 'single', core: true, owner: true, when: talking,
    en: 'If it suits you, when could you start using it?', hi: 'अगर पसंद आए, तो कब से चालू कर सकते हैं?',
    options: [o('now', 'Right away', 'तुरंत'), o('after_festival', 'After the festival rush', 'त्योहार की भीड़ के बाद'), o('renewal', 'When the current plan ends', 'अभी वाला प्लान ख़त्म होने पर'), o('unsure', 'Not sure', 'पता नहीं')],
  },
  {
    id: 'b_influencer', section: 'buy', type: 'multi', when: talking,
    en: 'Whose advice do you take on such things?', hi: 'ऐसी चीज़ों में आप किसकी सलाह लेते हैं?',
    tip: 'These people can become our referral partners.',
    options: [o('ca', 'CA / accountant', 'CA / अकाउंटेंट'), o('dealer', 'Computer dealer', 'कंप्यूटर डीलर'), o('family', 'Son / daughter', 'बेटा / बेटी'), o('owners', 'Other shop owners', 'दूसरे दुकानदार'), o('association', 'Traders’ association', 'व्यापारी संघ'), o('self', 'Decide myself', 'ख़ुद तय करते हैं')],
  },
  {
    id: 'b_setup_fee', section: 'buy', type: 'single', deep: true, owner: true, when: talking,
    en: 'Is a one-time setup fee okay, or only monthly?', hi: 'एक बार का सेटअप चार्ज ठीक है, या सिर्फ़ महीने का?',
    options: [o('ok', 'Setup fee is okay', 'सेटअप चार्ज ठीक है'), o('small', 'Only if small', 'कम हो तो ठीक'), o('no', 'Only monthly, no setup fee', 'सिर्फ़ महीने का')],
  },

  // ---------- CLOSING ----------
  {
    id: 'c_pilot', section: 'close', type: 'single', core: true, when: talking,
    en: 'Can I come back in about 3 weeks to show you what I’m building — free trial at your shop?', hi: 'क्या मैं लगभग 3 हफ़्ते बाद आकर आपको दिखा दूँ? आपकी दुकान पर फ़्री ट्रायल?',
    options: [o('yes', 'Yes, interested', 'हाँ, ज़रूर'), o('maybe', 'Maybe — show me first', 'शायद — पहले दिखाओ'), o('no', 'No', 'नहीं')],
  },
  {
    id: 'c_phone', section: 'close', type: 'phone', core: true, when: couldReach,
    en: 'May I have your WhatsApp number? Only for the demo.', hi: 'आपका व्हाट्सऐप नंबर मिल सकता है? सिर्फ़ डेमो के लिए।',
    tip: 'Ask permission. If they say no, that’s fine — tap “Didn’t answer”.',
  },
  {
    id: 'c_name', section: 'close', type: 'text', core: true, when: couldReach,
    en: 'Their name', hi: 'आपका शुभ नाम?',
  },
  {
    id: 'c_best_time', section: 'close', type: 'single', when: talking,
    en: 'What’s the best time to visit you?', hi: 'आपसे मिलने का सबसे अच्छा समय?',
    options: [o('morning', 'Morning', 'सुबह'), o('afternoon', 'Afternoon', 'दोपहर'), o('evening', 'Evening', 'शाम'), o('late', 'Late night', 'देर रात')],
  },
  {
    id: 'c_referral', section: 'close', type: 'text', when: talking,
    en: 'Do you know other shop owners with the same problem?', hi: 'क्या आप ऐसे और दुकानदारों को जानते हैं जिन्हें यही परेशानी है?',
    tip: 'Write names / shops / numbers they share. Warm referrals = your next visits.',
  },
  {
    id: 'c_association', section: 'close', type: 'single', deep: true, when: talking,
    en: 'Are you part of any traders’ association?', hi: 'क्या आप किसी व्यापारी संघ से जुड़े हैं?',
    tip: 'Associations can bring many shops at once. Note the name.',
    options: [o('yes', 'Yes', 'हाँ', { other: true }), o('no', 'No', 'नहीं')],
  },
  {
    id: 'c_lead', section: 'close', type: 'single', core: true, you: true,
    en: 'Your rating: how promising is this shop?', hi: 'आपकी राय: ये दुकान कितनी उम्मीद वाली है?',
    options: [o('hot', '🔥 Hot — wants a solution', '🔥 बहुत — इन्हें चाहिए'), o('warm', 'Warm — interested', 'ठीक — रुचि है'), o('cold', 'Cold — not now', 'कम — अभी नहीं')],
  },
  {
    id: 'c_followup', section: 'close', type: 'datetime', core: true, you: true,
    when: (c) => couldReach(c) && c.a('c_pilot') !== 'no',
    en: 'When will you follow up?', hi: 'फिर कब संपर्क करेंगे?',
  },
  {
    id: 'c_notes', section: 'close', type: 'text', core: true, you: true,
    en: 'Your notes — mood, ideas, anything to remember', hi: 'आपके नोट्स — मूड, आइडिया, याद रखने लायक',
    tip: 'Before leaving: “Bahut dhanyavaad, aapne apna time diya.” 🙏',
  },
]

/**
 * Which shops need our software? Three scores (0–100) + a priority label,
 * with the reasons that drove them. Only for visits where we actually talked.
 */
export function scoreVisit(c, respondent) {
  if (c.a('open_status') !== 'yes_now') return null
  const why = []
  const probs = (c.a('p_problems') ?? []).filter((p) => p !== 'none')
  const freq = c.a('p_freq') ?? {}
  const sys = c.a('cur_system')

  let need = Math.min(probs.length * 6, 30)
  need += Math.min(probs.reduce((s, p) => s + ([1, 3, 6, 10][freq[p]] ?? 2), 0), 35)
  const daily = probs.filter((p) => freq[p] === 3).length
  if (daily) why.push(`${daily} problem${daily > 1 ? 's' : ''} every day`)
  if (['manual', 'nothing'].includes(sys)) { need += 15; why.push('No billing software yet') }
  if (c.a('cur_switch') === 'yes') { need += 10; why.push('Ready to switch software') } else if (c.a('cur_switch') === 'maybe') need += 5
  if (['days', 'never'].includes(c.a('cur_support'))) { need += 5; why.push('Unhappy with current support') }
  const cost = c.a('p_cost')
  if (cost === 'big') { need += 10; why.push('Losing ₹10,000+ a month') } else if (['mid', 'customers'].includes(cost)) need += 6
  if (c.a('pf_owner_present') === 'rarely') { need += 5; why.push('Owner is away — needs phone reports') }

  let fit = SHOP_TYPES.some((t) => t.v === c.type && t.v !== 'other') ? 25 : 5
  fit += { lt50: 5, '50to150': 15, '150to300': 25, '300to600': 25, gt600: 20 }[c.a('d_bills')] ?? 8
  if (['hindi', 'both'].includes(c.a('d_lang_pref'))) fit += 10
  if (['most', 'some'].includes(c.a('sw_weight'))) { fit += 10; why.push('Sells by weight — our strength') }
  const dev = c.a('t_device') ?? []
  if (dev.some((d) => ['pc', 'android_pos', 'tablet'].includes(d)) || ['pc', 'android', 'tablet'].includes(c.a('ob_billing'))) fit += 10
  if (['2to3', '4plus', 'planning'].includes(c.a('d_outlets'))) { fit += 10; why.push('Several outlets or expanding') }
  if (['hotspot', 'none'].includes(c.a('t_internet')) || ['daily', 'weekly'].includes(c.a('t_net_down'))) { fit += 10; why.push('Weak internet — offline billing matters') }
  if (c.has('d_orders', 'bulk')) fit += 5

  let ready = 0
  const pilot = c.a('c_pilot')
  if (pilot === 'yes') { ready += 35; why.push('Wants a free trial') } else if (pilot === 'maybe') ready += 15
  if (respondent === 'owner' || c.a('b_decider') === 'me') ready += 15
  if (['lt1m', '1to3m'].includes(c.a('cur_renewal'))) { ready += 15; why.push('Renewal due soon') }
  const when = c.a('b_when')
  if (when === 'now') { ready += 15; why.push('Can start right away') } else if (['after_festival', 'renewal'].includes(when)) ready += 8
  const price = c.a('b_price')
  if (price && price !== 'free') ready += price === 'lt300' ? 8 : 15
  if (['yes', 'maybe'].includes(c.a('cur_switch')) || ['manual', 'nothing'].includes(sys)) ready += 5

  need = Math.min(100, need); fit = Math.min(100, fit); ready = Math.min(100, ready)
  const total = Math.round(need * 0.4 + fit * 0.3 + ready * 0.3)
  return { need, fit, ready, total, label: total >= 60 ? 'high' : total >= 40 ? 'medium' : 'low', why: why.slice(0, 5) }
}

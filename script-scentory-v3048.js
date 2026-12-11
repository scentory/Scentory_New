let perfumes = [];
let cart = [];

const WHATSAPP_NUMBER = '8801410939978';
const FACEBOOK_PAGE_URL = 'https://m.me/Scentorybd';
// Paste your deployed Google Apps Script Web App URL below. Keep it blank until setup.
const GOOGLE_SCRIPT_URL = ''; // Example: https://script.google.com/macros/s/XXXXX/exec
const DATA_VERSION = '7420';
const BEST_SELLING_IDS = [
  'dior-sauvage-edt',
  'jpg-le-male-le-parfum',
  'club-de-nuit-intesne-man-edp',
  'afnan-9-pm-night-out-edp',
  'rayhaan-lion-edp',
  'liquid-brun-by-french-avenue-edp',
  'azzaro-the-most-wanted-parfum',
  'lattafa-yara-edp',
  'stronger-with-you-intensely-edp',
  'supremacy-not-only-intense-edp',
  'dolce-gabbana-the-one-edp',
  'afnan-supremacy-collector-s-edition-edp',
];

// The carousel is populated from perfumes.json using newArrivalSequence.
// Fixed 11-card rotation: newest is the active centre card; the oldest drops from this carousel only.
let HOT_ARRIVAL_IDS = [
  'liquid-brun-limited-edition',
  'eau-de-brun-by-french-avenue',
  'lattafa-angham-edp',
  'kiss-and-sea-nicotine',
  'rayhaan-palawan',
  'mercedes-benz-club-black-edt',
  'ghaf-by-ahmed-edp',
  'veneno-by-french-avenue',
  'royal-blend-sequoia-by-french-avenue',
  'ameer-al-oudh-intense-oud-edp',
  'spicebomb-extreme',
];


const productGrid = document.getElementById('productGrid');
const bestSellingGrid = document.getElementById('bestSellingGrid');
const hotArrivalsGrid = document.getElementById('hotArrivalsGrid');
const anniversaryOffersGrid = document.getElementById('anniversaryOffersGrid');
const orderItems = document.getElementById('orderItems');
const grandTotal = document.getElementById('grandTotal');
const deliveryLocation = document.getElementById('deliveryLocation');
const searchInput = document.getElementById('searchInput');
const searchSuggestions = document.getElementById('searchSuggestions');
const stockFilter = document.getElementById('stockFilter');
const tagFilter = document.getElementById('tagFilter');
const brandFilter = document.getElementById('brandFilter');
const occasionFilter = document.getElementById('occasionFilter');
const climateFilter = document.getElementById('climateFilter');
const budgetFilter = document.getElementById('budgetFilter');
const sizeFilter = document.getElementById('sizeFilter');
const sortFilter = document.getElementById('sortFilter');
const clearDiscoveryFilters = document.getElementById('clearDiscoveryFilters');
const discoveryFilterSummary = document.getElementById('discoveryFilterSummary');
const customerName = document.getElementById('customerName');
const customerPhone = document.getElementById('customerPhone');
const customerAddress = document.getElementById('customerAddress');
const cartCount = document.getElementById('cartCount');
const perfumeCount = document.getElementById('perfumeCount');
const floatingCart = document.getElementById('floatingCart');
const floatingCartCount = document.getElementById('floatingCartCount');
const floatingCartTotal = document.getElementById('floatingCartTotal');
const toastBox = document.getElementById('toast');
const imageModal = document.getElementById('imageModal');
const imageModalImg = document.getElementById('imageModalImg');
const imageModalTitle = document.getElementById('imageModalTitle');
const imageModalClose = document.getElementById('imageModalClose');
const productModal = document.getElementById('productModal');
const productModalContent = document.getElementById('productModalContent');
const productModalClose = document.getElementById('productModalClose');
const orderFormError = document.getElementById('orderFormError');
const orderPolicyModal = document.getElementById('orderPolicyModal');
const orderPolicyClose = document.getElementById('orderPolicyClose');
const orderPolicyAccept = document.getElementById('orderPolicyAccept');
const orderPolicyContinue = document.getElementById('orderPolicyContinue');
let pendingOrderAction = null;

const modalReturnFocus = new WeakMap();
const FOCUSABLE_SELECTOR = [
  'a[href]', 'button:not([disabled])', 'input:not([disabled])',
  'select:not([disabled])', 'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])'
].join(',');

function getTopOpenModal() {
  return [orderPolicyModal, imageModal, document.getElementById('discoveryModal'), productModal]
    .find(modal => modal?.classList.contains('show')) || null;
}

function getFocusableElements(modal) {
  if (!modal) return [];
  return [...modal.querySelectorAll(FOCUSABLE_SELECTOR)].filter(element =>
    element.getAttribute('aria-hidden') !== 'true' && !element.hidden && element.getClientRects().length
  );
}

function activateAccessibleModal(modal, preferredFocus) {
  if (!modal) return;
  modalReturnFocus.set(modal, document.activeElement instanceof HTMLElement ? document.activeElement : null);
  requestAnimationFrame(() => {
    const target = preferredFocus || getFocusableElements(modal)[0] || modal;
    if (target === modal && !modal.hasAttribute('tabindex')) modal.setAttribute('tabindex', '-1');
    target.focus({ preventScroll: true });
  });
}

function deactivateAccessibleModal(modal) {
  if (!modal) return;
  const returnTarget = modalReturnFocus.get(modal);
  modalReturnFocus.delete(modal);
  requestAnimationFrame(() => {
    if (returnTarget?.isConnected && typeof returnTarget.focus === 'function') returnTarget.focus({ preventScroll: true });
  });
}

function syncModalBodyState() {
  const open = [orderPolicyModal, imageModal, productModal, document.getElementById('discoveryModal')]
    .some(modal => modal?.classList.contains('show'));
  document.body.classList.toggle('modal-open', open);
}

const taka = amount => `${Number(amount || 0).toLocaleString('en-BD')} Tk`;
const displayMl = ml => ml.replace('ml', ' ML');
const SPRAY_ESTIMATES = {3: '55–60', 6: '100–110', 10: '140–150', 15: '200–220'};
const sprayEstimate = ml => SPRAY_ESTIMATES[Number.parseInt(ml, 10)] || 'Not estimated';
const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;'
}[char]));

const shortOrderName = name => {
  const custom = {
    "Azzaro The Most Wanted (Parfum)": "Azzaro TMW Parfum",
    "Sanaya by Junaid EDP": "Sanaya",
    "Mancera Amberful EDP": "Mancera Amberful",
    "Hawas Ice Freeze": "Hawas Ice Freeze",
    "Hawas Tropical EDP": "Hawas Tropical",
    "Club De Nuit Intesne Man EDP": "CDNIM EDP",
    "Club De Nuit Intense Man PURE Parfum": "CDNIM Pure Parfum",
    "Club De Nuit Intesne Man EDT": "CDNIM EDT",
    "Club De Nuit Urban man Elixir EDP": "CDN Urban Man",
    "Club De Nuit Intense Overdose": "CDN Intense Overdose",
    "Club de Nuit Blue Iconic": "CDN Iconic Blue",
    "Club de Nuit Precieux Extrait De Parfum": "CDN Precuix",
    "Al Haramain Amber Oud Gold Edition": "Al Haramain Gold Edition",
    "Al Haramain Amber Oud Aqua Dubai": "Al Haramain Aqua Dubai",
    "Marwa by Arabiyat Prestige": "Marwa",
    "Liquid Brun by French Avenue (EDP)": "Liquid Brun",
    "Lattafa Angham EDP": "Angham",
    "Hawas For Him EDP": "Hawas",
    "Hawas Ice EDP": "Hawas Ice",
    "Oud Al Layl Midnight EDP": "Oud Al Layl",
    "Hawas Black EDP": "Hawas Black",
    "Hawas Chrome EDP": "Hawas Chrome",
    "Hawas Kobra (EDP)": "Hawas Kobra",
    "Hawas Elixir EDP": "Hawas Elixir",
    "Hawas Fire EDP": "Hawas Fire",
    "Shuhrah Boisée EDP": "Shuhrah Boisée",
    "Shuhrah Elixir EDP": "Shuhrah Elixir",
    "Rasasi Fattan EDP": "Fattan",
    "Riiffs Fareed EDP": "Riiffs Fareed",
    "Vanguard by Maison Asrar": "Vanguard",
    "Afnan Supremacy Collector's Edition EDP": "Supremacy Collector",
    "Supremacy Not Only Intense EDP": "SNOI",
    "Afnan Turathi Blue (EDP)": "Turathi Blue",
    "Afnan 9 PM Night Out EDP": "9PM Night Out",
    "Afnan 9 PM EDP": "9PM",
    "Afnan 9 PM Rebel EDP": "9PM Rebel",
    "Stronger With You Intensely EDP": "SWY Intensely",
    "Azzaro The Most Wanted EDP Intense": "Azzaro TMW Intense",
    "YSL Y (EDP)": "YSL Y",
    "Nautica Voyage EDT": "Nautica Voyage",
    "212 Men by Carolina Herrera": "212 Men",
    "Versace Eros (EDT)": "Versace Eros",
    "Kenzo Homme EDT Intense": "Kenzo Homme Intense",
    "Davidoff Cool Water (EDT)": "Cool Water",
    "Al Haramain Amber Oud Gold Edition": "Al Haramain Gold Edition",
    "Al Haramain Amber Oud Aqua Dubai": "Amber Oud Aqua",
    "Kaaf By Ahmed EDP": "Kaaf",
    "Blue By Ahmed EDP": "Blue Ahmed",
    "Zeleny By Ahmed EDP": "Zeleny Ahmed",
    "Brandy Salvage EDP": "Brandy Salvage",
    "Brandy After Swim EDP": "Brandy After Swim",
    "Brandy Inspiration EDP": "Brandy Inspiration",
    "Brandy Ambre Leather EDP": "Brandy Ambre Leather",
    "Marwa by Arabiyat Prestige": "Marwa",
    "Absolute Chill Atralia EDP": "Absolute Chill",
    "Kayaan Midnight EDP": "Kayaan Midnight",
    "Rayhaan Azul EDP": "Azul",
    "Rayhaan Pacific Aloha EDP (Upcoming)": "Pacific Aloha",
    "Rayhaan Nocturno Elixir EDP": "Nocturno Elixir",
    "Rayhaan Pharaoh EDP": "Pharaoh",
    "Rayhaan Italia EDP": "Italia",
    "Rayhaan Jungle Vibe EDP": "Jungle Vibe",
    "Rayhaan Lion EDP": "Lion",
    "Rayhaan Tiger EDP": "Tiger",
    "Rayhaan Wolf EDP": "Wolf",
    "Rayhaan Aquatica EDP": "Aquatica",
    "Rayhaan Pacific Aura EDP": "Pacific Aura",
    "Rayhaan Tropical Vibe EDP": "Tropical Vibe",
    "Rayhaan Terra EDP": "Terra",
    "Rayhaan Elixir EDP": "Rayhaan Elixir",
    "Bade'e Al Oud - 'Oud for Glory'": "Oud for Glory",
    "Bade'e Al Oud - 'Honor & Glory'": "Honor & Glory",
    "Armaf Dunescape EDP": "Armaf Dunescape",
    "Club De Nuit Intense Man PURE Parfum": "CDNIM Pure",
    "Club De Nuit Intense Man EDP": "CDNIM EDP",
    "Club de Nuit Precieux Extrait De Parfum": "CDN Precieux",
    "Club De Nuit Intense Man EDT": "CDNIM EDT",
    "Club De Nuit Urban man Elixir EDP": "CDN Urban Elixir",
    "Club de Nuit Blue Iconic": "CDN Iconic Blue",
    "Atlantis Extrait by French Avenue (EDP)": "Atlantis Extrait",
    "Zenith Blue by French Avenue (EDP)": "Zenith Blue",
    "Liquid Brun by French Avenue (EDP)": "Liquid Brun",
    "Vulcan Feu by French Avenue (EDP)": "Vulcan Feu",
    "Naseem by Gulf Orchid": "Naseem",
    "Mango Ice by Gulf Orchid": "Mango Ice",
    "Lattafa Opulent Dubai (EDP)": "Opulent Dubai",
    "Lattafa Art of Universe (EDP)": "Art of Universe",
    "Lattafa Maahir Legacy (EDP)": "Maahir Legacy",
    "Lattafa Yara EDP": "Yara",
    "Rave Now by Lattafa (EDP)": "Rave Now",
    "Dynasty by Lattafa (EDP)": "Dynasty",
    "Teriaq Intense by Lattafa (EDP)": "Teriaq Intense",
    "Lattafa Khamrah Qahwa EDP": "Khamrah Qahwa",
    "Lattafa Asad Bourbon EDP": "Asad Bourbon",
    "Lattafa Asad EDP": "Asad",
    "Lattafa Fakhar Black EDP": "Fakhar Black",
    "Lattafa Najdia (EDP)": "Najdia",
    "Lattafa Haayati (EDP)": "Haayati",
    "Khadlaj Island EDP": "Khadlaj Island",
    "Khadlaj Island Dream EDP": "Island Dream",
    "Titan by Khadlaj (EDP)": "Titan",
    "Qaed Al Fursan EDP": "Qaed Al Fursan",
    "Daring Blue EDP": "Daring Blue",
    "Dior Sauvage EDT": "Dior Sauvage",
    "Stronger With You Intensely": "SWY Intensely",
    "Stronger With You Absolutely": "SWY Absolutely",
    "Bleu De Chanel EDP": "Bleu De Chanel",
    "Bois Impérial EDP": "Bois Impérial"
  };
  if (custom[name]) return custom[name];
  return String(name || '')
    .replace(/\s*\(Upcoming\)\s*/gi, '')
    .replace(/\s*\(EDP\)\s*/gi, '')
    .replace(/\s*\(EDT\)\s*/gi, '')
    .replace(/\s*Extrait De Parfum\s*/gi, '')
    .replace(/\s*PURE Parfum\s*/gi, '')
    .replace(/\s*EDP\s*/gi, ' ')
    .replace(/\s*EDT\s*/gi, ' ')
    .replace(/\s*by French Avenue\s*/gi, ' ')
    .replace(/\s*by Lattafa\s*/gi, ' ')
    .replace(/\s*By Ahmed\s*/gi, ' ')
    .replace(/\s*by Gulf Orchid\s*/gi, ' ')
    .replace(/\s*by Khadlaj\s*/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
};

const imageFile = p => p.image || `${p.id}.jpg`;
// This deployment keeps product images directly in the repository/site root.
const imagePath = p => {
  const image = imageFile(p);
  if (/^(?:https?:|data:)/i.test(image)) return image;
  if (image === 'product-image-coming-soon.svg') return image;
  return image.replace(/^Website_Product_Posters\//i, '').replace(/^images\//i, '');
};
const productImageCandidates = p => {
  const image = imageFile(p);
  if (/^(?:https?:|data:)/i.test(image)) return [image];
  const file = image.replace(/^Website_Product_Posters\//i, '').replace(/^images\//i, '');
  return [file, `./${file}`, `/${file}`, `https://scentoryfragrance.com/${file}`];
};
const handleProductImageError = img => {
  let candidates = [];
  try { candidates = JSON.parse(img.dataset.imageCandidates || '[]'); } catch (_) {}
  const currentIndex = Number(img.dataset.imageCandidateIndex || 0);
  const nextIndex = currentIndex + 1;
  if (nextIndex < candidates.length) {
    img.dataset.imageCandidateIndex = String(nextIndex);
    img.src = candidates[nextIndex];
    return;
  }
  img.closest('.product-image-wrap, .order-item-thumb')?.classList.add('image-missing');
  img.style.display = 'none';
};
const imageAttrs = p => `src="${escapeHtml(productImageCandidates(p)[0])}" data-image-candidates='${escapeHtml(JSON.stringify(productImageCandidates(p)))}' data-image-candidate-index="0" onerror="handleProductImageError(this)"`;


const SCENT_TAGS = [
  'Fresh','Aquatic','Citrus','Green','Aromatic','Fruity','Sweet','Gourmand',
  'Warm Spicy','Spicy','Amber','Woody','Oud','Leather','Smoky','Powdery','Musky',
  'Elegant','Blue','Office','Daily Wear','Gym','Date Night','Party','Formal',
  'Summer','Winter','Strong','Beast Mode','Versatile','Evening','Coffee'
];
function getScentProfile(p) {
  const safeTags = Array.isArray(p?.tags)
    ? p.tags.filter(tag => SCENT_TAGS.includes(tag)).slice(0, 3)
    : [];

  if (safeTags.length) {
    return {
      tags: safeTags,
      recommendation: p?.recommendation || buildRecommendationFromTags(safeTags)
    };
  }

  const name = `${p?.name || ''} ${p?.id || ''}`.toLowerCase();
  const tags = new Set();
  const add = (...items) => items.forEach(item => { if (SCENT_TAGS.includes(item)) tags.add(item); });

  if (/hawas|aqua|aquatica|voyage|cool water|blue|azul|turathi|pacific|aloha|chrome|daring|zenith|kaaf|maahir|zeleny|after swim|island|mango ice|absolute chill/.test(name)) add('Fresh','Summer','Office');
  if (/oud|amber|khamrah|qahwa|asad|bourbon|opulent|pharaoh|layl|leather|ambre|teriaq|honor|glory|shuhrah|dynasty/.test(name)) add('Sweet','Date Night','Winter');
  if (/9pm|eros|wanted|intensely|rebel|night out|elixir|kobra|tiger|lion|wolf|vulcan|precieux|urban|intense man|club de nuit|snoi|supremacy/.test(name)) add('Date Night','Party','Winter');
  if (/yara|naseem|island dream|tropical|jungle|italia/.test(name)) add('Sweet','Summer','Daily Wear');
  if (/office|fattan|212|cool water|voyage|blue|turathi|kaaf|maahir|zeleny|inspiration/.test(name)) add('Office');
  if (!tags.size) add('Fresh','Office','Daily Wear');

  const tagList = Array.from(tags).slice(0, 3);
  return { tags: tagList, recommendation: buildRecommendationFromTags(tagList) };
}

function buildRecommendationFromTags(tagList = []) {
  if (tagList.includes('Aquatic')) return 'Best for fresh daytime wear, summer heat, gym, beach, and clean casual use.';
  if (tagList.includes('Oud')) return 'Best for richer moments like evening wear, formal settings, dinners, and colder weather.';
  if (tagList.includes('Beast Mode')) return 'Choose this when you want stronger projection, longer wear, and a bold presence.';
  if (tagList.includes('Date Night')) return 'Best for dates, evening plans, parties, and special occasions.';
  if (tagList.includes('Office')) return 'Easy to wear for office, university, meetings, and daily use.';
  if (tagList.includes('Gym')) return 'Great for gym, casual daytime use, and fresh outdoor plans.';
  if (tagList.includes('Summer')) return 'A good choice for warm weather, daytime outings, and casual summer plans.';
  return 'A versatile pick for exploring something new from Scentory.';
}

function perfumeBrand(p) {
  const n = `${p?.name || ''} ${p?.id || ''}`.toLowerCase();
  const rules = [
    ['Samam', /kiss (?:and|&) sea|kiss-and-sea/], ['Afnan', /\bafnan\b|supremacy-not-only-intense/], ['Rasasi', /\bhawas\b|rasasi|shuhrah|fattan/],
    ['Armaf', /club de nuit|armaf/], ['Lattafa', /ameer al oudh|lattafa|bade.?e al oud|qaed al fursan|fakhar|asad bourbon|\basad\b|haayati|najdia|khamrah|teriaq|rave now women/],
    ['Rayhaan', /rayhaan/], ['Khadlaj', /khadlaj|\btitan by khadlaj/], ['French Avenue', /french avenue|liquid brun|vulcan feu|atlantis extrait|zenith blue/],
    ['Ahmed Al Maghribi', /by ahmed|\bkaaf\b|\bzeleny\b|\bblue by ahmed/], ['Al Haramain', /al haramain/],
    ['Mykonos', /mykonos/], ['Yusuf Bhai', /yusuf bhai/], ['Brandy', /brandy/], ['Gulf Orchid', /gulf orchid|\bnaseem\b|mango ice/],
    ['Arabiyat Prestige', /arabiyat|arabian prestige|\bmarwa\b|bois blanc/], ['Riiffs', /riiffs/], ['Azzaro', /azzaro/], ['Gucci', /gucci/], ['Viktor & Rolf', /spicebomb|viktor/], ['Dior', /dior/],
    ['Versace', /versace/], ['YSL', /ysl|yves saint/], ['Dolce & Gabbana', /dolce|gabbana/], ['Carolina Herrera', /carolina herrera|212 men/],
    ['Davidoff', /davidoff/], ['Burberry', /burberry/], ['Kenzo', /kenzo/], ['Nautica', /nautica/], ['Mancera', /mancera/],
    ['Junaid Jamshed', /junaid|sanaya/], ['Ajmal', /ajmal/], ['Reef', /reef/], ['Maison Asrar', /maison asrar|vanguard/],
    ['Atralia', /atralia/], ['Maison X Cal', /maison x cal|thriller/], ['Ard Al Zaafaran', /\bmiami blue\b|by ard/], ['Aromatix', /aromatix/]
  ];
  return rules.find(([, pattern]) => pattern.test(n))?.[0] || 'Other';
}

function lowestAvailablePrice(p) {
  const prices = Object.values(p?.sizes || {}).filter(item => item?.available && item.price !== null).map(item => Number(item.price)).filter(Number.isFinite);
  return prices.length ? Math.min(...prices) : Infinity;
}

function selectedSizePrice(p) {
  const ml = sizeFilter?.value || 'all';
  if (ml === 'all') return lowestAvailablePrice(p);
  const size = p?.sizes?.[ml];
  return productHasAvailableSize(p) && size?.available && size.price != null ? Number(size.price) : Infinity;
}

function populateBrandFilter() {
  if (!brandFilter) return;
  const current = brandFilter.value || 'all';
  const brands = [...new Set(perfumes.map(perfumeBrand).filter(Boolean))].sort((a,b) => a.localeCompare(b));
  brandFilter.innerHTML = '<option value="all">All brands</option>' + brands.map(brand => `<option value="${escapeHtml(brand)}">${escapeHtml(brand)}</option>`).join('');
  brandFilter.value = brands.includes(current) ? current : 'all';
}

function updateDiscoveryFilterSummary(count) {
  if (!discoveryFilterSummary) return;
  const labels = [];
  if (brandFilter?.value && brandFilter.value !== 'all') labels.push(brandFilter.value);
  if (tagFilter?.value && tagFilter.value !== 'all') labels.push(tagFilter.options[tagFilter.selectedIndex]?.text || tagFilter.value);
  if (occasionFilter?.value && occasionFilter.value !== 'all') labels.push(occasionFilter.options[occasionFilter.selectedIndex]?.text || occasionFilter.value);
  if (climateFilter?.value && climateFilter.value !== 'all') labels.push(climateFilter.options[climateFilter.selectedIndex]?.text || climateFilter.value);
  if (sizeFilter?.value && sizeFilter.value !== 'all') labels.push(displayMl(sizeFilter.value));
  if (budgetFilter?.value && budgetFilter.value !== 'all') labels.push(`Within ${Number(budgetFilter.value).toLocaleString('en-BD')} Tk${sizeFilter?.value && sizeFilter.value !== 'all' ? ' for ' + displayMl(sizeFilter.value) : ' starting price'}`);
  discoveryFilterSummary.textContent = labels.length ? `Matching perfumes · ${labels.join(' · ')}` : 'Explore perfume decants';
}

function renderTagPills(p, limit = 4) {
  const profile = getScentProfile(p);
  return profile.tags.slice(0, limit).map(tag => `<span class="tag scent-tag">${escapeHtml(tag)}</span>`).join('');
}

const DETAIL_OCCASION_LABELS = {
  daily: 'Daily wear', office: 'Office / university', active: 'Gym / active use',
  date: 'Date night', party: 'Party / social event', formal: 'Formal occasion'
};
const DETAIL_CLIMATE_LABELS = {
  hot: 'Hot weather', monsoon: 'Monsoon / humid weather', winter: 'Cool weather',
  ac: 'Air-conditioned indoor setting', outdoor: 'Outdoor wear'
};
const DETAIL_LONGEVITY_LABELS = ['','Light','Moderate','Moderate to long','Long-lasting','Very long-lasting'];

function renderIntelligenceDetails(p) {
  const details = p?.details || {};
  const profile = p?.profile || {};
  const sourceChecked = details.verification === 'source-checked';
  const scentorySupplied = details.verification === 'scentory-supplied';
  const hasDetailedProfile = sourceChecked || scentorySupplied;
  const notes = details.notes || {};
  const noteRows = hasDetailedProfile ? [
    ['Notes', notes.listed], ['Opening notes', notes.top], ['Heart notes', notes.heart], ['Base notes', notes.base]
  ].filter(([, values]) => Array.isArray(values) && values.length) : [];
  const bestPlaces = (profile.occasions || []).map(value => DETAIL_OCCASION_LABELS[value] || value);
  const bestWeather = (profile.climates || []).map(value => DETAIL_CLIMATE_LABELS[value] || value);
  const longevity = DETAIL_LONGEVITY_LABELS[Number(profile.longevity || 0)] || 'Varies by wearer';
  const character = (profile.character || []).map(value => value.replace(/\b\w/g, letter => letter.toUpperCase()));
  const comparison = String(details.comparison || '').trim();

  if (details.keyNotes && details.bestWear && comparison) {
    const rows = [
      ['Key notes', details.keyNotes],
      ['Longevity on clothes', details.performance],
      ['Best wear', details.bestWear],
      ['Fragrance comparison', comparison]
    ];
    return `<section class="verified-perfume-details" aria-label="Perfume profile shared across all decant sizes">
      ${rows.map(([label, value]) => `<div class="profile-fact"><b>${escapeHtml(label)}</b><span>${escapeHtml(value)}</span></div>`).join('')}
    </section>`;
  }

  if (!hasDetailedProfile) {
    return `
      <section class="verified-perfume-details pending-review" aria-label="Perfume profile review status">
        <span class="profile-review-badge">Profile review in progress</span>
        <p>Scentory is rechecking the exact note pyramid and performance sources for this perfume. Until that review is complete, we do not show detailed note claims here. Please sample 3 ML first.</p>
        ${bestPlaces.length ? `<div class="profile-fact"><b>Catalogue use profile</b><span>${bestPlaces.map(escapeHtml).join(' · ')}</span></div>` : ''}
      </section>
    `;
  }

  return `
    <section class="verified-perfume-details" aria-label="Perfume profile shared across all decant sizes">
      <span class="profile-review-badge checked">Scentory supplied profile</span>
      ${character.length ? `<div class="profile-fact"><b>perfume character</b><span>${character.map(escapeHtml).join(' · ')}</span></div>` : ''}
      ${noteRows.map(([label, values]) => `<div class="profile-fact"><b>${escapeHtml(label)}</b><span>${values.map(escapeHtml).join(' · ')}</span></div>`).join('')}
      <div class="profile-fact"><b>Expected longevity</b><span>${escapeHtml(details.performance || 'Skin, weather, batch and atomizer can change real-world performance.')}</span></div>
      ${bestPlaces.length ? `<div class="profile-fact"><b>Best places to wear</b><span>${bestPlaces.map(escapeHtml).join(' · ')}</span></div>` : ''}
      ${bestWeather.length ? `<div class="profile-fact"><b>Best conditions</b><span>${bestWeather.map(escapeHtml).join(' · ')}</span></div>` : ''}
      ${comparison ? `<div class="profile-fact"><b>Compared with</b><span>${escapeHtml(comparison)}</span></div>` : ''}
      ${(details.sources || []).filter(source => /^https:\/\//.test(source.url || '')).map(source => `<p class="profile-source-note"><a href="${escapeHtml(source.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(source.title || 'Product source')}</a></p>`).join('')}
      ${details.sourceNote ? `<p class="profile-source-note">${escapeHtml(details.sourceNote)}</p>` : ''}
      <p class="profile-source-note">Performance is guidance, not a guarantee. Skin chemistry, heat, humidity and spray count can change the result.</p>
    </section>
  `;
}

function renderPriceTiles(p, extraClass = '') {
  const hasAvailable = productHasAvailableSize(p);
  const upcoming = isUpcoming(p);
  return Object.entries(p.sizes || {}).map(([ml, item]) => {
    const disabled = upcoming || !hasAvailable || !item.available || item.price === null;
    const selected = !disabled && !!getCartItem(p.id, ml);
    const label = item.price === null ? 'N/A' : (p._saleActive ? window.SaleCampaign.priceMarkup(item) : (p._anniversaryActive ? window.ScentoryAnniversary?.offerMarkup(item) || taka(item.price) : taka(item.price)));
    const note = upcoming ? '<em>Soon</em>' : (item.premium ? '<em>Premium</em>' : (disabled ? '<em>Out</em>' : '<em>&nbsp;</em>'));
    const selectedBadge = `<span class="selected-qty ${selected ? '' : 'hide'}">×${getCartQty(p.id, ml)}</span>`;
    return `
      <button type="button" class="price-tile ${extraClass} ${disabled ? 'disabled' : ''} ${selected ? 'selected' : ''}"
        ${disabled ? 'disabled' : ''}
        data-id="${escapeHtml(p.id)}"
        data-ml="${escapeHtml(ml)}"
        onclick="toggleCartItem('${escapeHtml(p.id)}', '${escapeHtml(ml)}', this)"
        aria-pressed="${selected ? 'true' : 'false'}">
        <span class="tile-top">
          <span class="ml-label">${displayMl(ml)}</span>
          ${selectedBadge}
        </span>
        <span class="tile-price">${label}</span>
        ${note}
      </button>
    `;
  }).join('');
}

function renderProductCardV3002(p) {
  const available=Object.entries(p.sizes||{}).filter(([,s])=>s.available&&s.price!=null);
  const upcoming=isUpcoming(p);
  const min=available.length?Math.min(...available.map(([,s])=>Number(s.price))):null;
  const chosen=sizeFilter?.value && sizeFilter.value !== 'all' ? sizeFilter.value : null;
  const displayPrice=chosen && p.sizes?.[chosen]?.available && !upcoming && productHasAvailableSize(p) ? Number(p.sizes[chosen].price) : min;
  const notes=(p.details?.notes?.listed||p.details?.notes?.featured||p.tags||[]).slice(0,3).join(' · ');
  const first=available[0]?.[0]||'';
  const pricedItem=chosen ? p.sizes?.[chosen] : available.find(([,s])=>Number(s.price)===min)?.[1];
  const options=Object.entries(p.sizes||{}).map(([ml,s])=>`<option value="${escapeHtml(ml)}" ${!s.available||s.price==null?'disabled':''}>${escapeHtml(displayMl(ml))}${!s.available||s.price==null?' — Unavailable':''}</option>`).join('');
  return `<article id="perfume-${escapeHtml(p.id)}" data-perfume-id="${escapeHtml(p.id)}" class="product v31-card ${available.length&&!upcoming?'':'sold-out'}">
    <a class="product-image-wrap" href="${encodeURIComponent(p.id)}.html" aria-label="View ${escapeHtml(p.name)}"><img class="product-image" ${imageAttrs(p)} alt="${escapeHtml(p.name)}" loading="lazy" decoding="async"></a>
    <div class="product-main">${window.SaleCampaign?.badge(p) || ''}<h3><a href="${encodeURIComponent(p.id)}.html">${escapeHtml(p.name)}</a></h3><p class="v31-notes">${escapeHtml(notes||'Perfume decant')}</p><strong class="v31-from">${upcoming?'Coming soon':displayPrice!=null?(chosen ? displayMl(chosen)+' · ' : 'From ')+(p._saleActive && pricedItem ? window.SaleCampaign.priceMarkup(pricedItem) : taka(displayPrice)):'Currently unavailable'}</strong>
    <div class="v31-quick" data-id="${escapeHtml(p.id)}"><label for="v31-${escapeHtml(p.id)}">Choose size</label><select id="v31-${escapeHtml(p.id)}" class="v31-size" data-id="${escapeHtml(p.id)}" ${available.length&&!upcoming?'':'disabled'}><option value="">Select size</option>${options}</select><div class="v31-selection" aria-live="polite">Select a size to see price and sprays</div><button class="v31-add" type="button" data-id="${escapeHtml(p.id)}" disabled>Add to My Picks</button></div>
    <div class="s85-card-links"><a class="details-link" href="${encodeURIComponent(p.id)}.html">View Details</a><button type="button" class="s85-compare-trigger" data-compare-id="${escapeHtml(p.id)}">+ Compare</button></div></div></article>`;
}

function openProductDetails(id) {
  const p = getPerfumeById(id);
  if (!p || !productModal || !productModalContent) return;
  const hasAvailable = productHasAvailableSize(p);
  const upcoming = isUpcoming(p);
  const profile = getScentProfile(p);
  const statusText = upcoming ? 'Upcoming' : (hasAvailable ? 'Available' : 'Out of stock');
  productModalContent.innerHTML = `
    <div class="product-modal-grid">
      <button type="button" class="product-modal-image" data-full-image="${escapeHtml(imagePath(p))}" data-full-title="${escapeHtml(p.name)}" onclick="openImageModal(this.dataset.fullImage, this.dataset.fullTitle)">
        <img ${imageAttrs(p)} alt="${escapeHtml(p.name)}" loading="eager" decoding="async">
      </button>
      <div class="product-modal-copy">
        ${window.SaleCampaign?.badge(p) || ''}<span class="tag ${upcoming ? 'upcoming' : (hasAvailable ? '' : 'out')}">${statusText}</span>
        <h2>${escapeHtml(p.name)}</h2>
        <div class="tags modal-tags">${profile.tags.map(tag => `<span class="tag scent-tag">${escapeHtml(tag)}</span>`).join('')}</div>
        <p>${escapeHtml(profile.recommendation)}</p>
        ${renderIntelligenceDetails(p)}
        <p class="small-note modal-note">Tap a size below to add or remove it from your order.</p>
        <div class="price-buttons four-row modal-price-grid">${renderPriceTiles(p, 'modal-price-tile')}</div>
        <a class="details-link" href="${encodeURIComponent(p.id)}.html">Open shareable product page</a>
      </div>
    </div>
  `;
  productModal.classList.add('show');
  productModal.setAttribute('aria-hidden', 'false');
  syncModalBodyState();
  activateAccessibleModal(productModal, productModalClose);
}

function closeProductDetails() {
  if (!productModal) return;
  productModal.classList.remove('show');
  productModal.setAttribute('aria-hidden', 'true');
  syncModalBodyState();
  deactivateAccessibleModal(productModal);
}


const getPerfumeById = id => perfumes.find(p => p.id === id) || null;
const getCartImage = item => item.image || imagePath(getPerfumeById(item.id) || { id: item.id, image: '' });
const normalizeText = value => String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

function getSearchMatches(term, limit = 10) {
  const query = normalizeText(term);
  if (!query) return [];
  return perfumes
    .map((p, index) => {
      const name = normalizeText(p.name);
      const shortName = normalizeText(shortOrderName(p.name));
      const idText = normalizeText(p.id);
      const haystack = `${name} ${shortName} ${idText}`;
      if (!haystack.includes(query)) return null;
      let score = 50;
      if (name === query || shortName === query) score = 0;
      else if (name.startsWith(query) || shortName.startsWith(query)) score = 5;
      else if (name.includes(query)) score = 12 + name.indexOf(query);
      else if (shortName.includes(query)) score = 18 + shortName.indexOf(query);
      else score = 35 + haystack.indexOf(query);
      if (isUpcoming(p)) score += 8;
      if (!productHasAvailableSize(p) && !isUpcoming(p)) score += 16;
      return { p, score, index };
    })
    .filter(Boolean)
    .sort((a, b) => a.score - b.score || a.index - b.index)
    .slice(0, limit)
    .map(item => item.p);
}

function hideSearchSuggestions() {
  if (!searchSuggestions) return;
  searchSuggestions.classList.remove('show');
  searchSuggestions.innerHTML = '';
  searchInput?.setAttribute('aria-expanded', 'false');
}

function renderSearchSuggestions() {
  if (!searchSuggestions || !searchInput) return;
  const term = searchInput.value.trim();
  if (!term) {
    hideSearchSuggestions();
    return;
  }

  const matches = getSearchMatches(term, 10);
  if (!matches.length) {
    searchSuggestions.innerHTML = '<div class="search-suggestion-empty">No perfume found</div>';
    searchSuggestions.classList.add('show');
    searchInput.setAttribute('aria-expanded', 'true');
    return;
  }

  searchSuggestions.innerHTML = matches.map(p => {
    const available = productHasAvailableSize(p);
    const upcoming = isUpcoming(p);
    const statusText = upcoming ? 'Upcoming' : (available ? 'Available' : 'Out of stock');
    return `
      <button type="button" class="search-suggestion" data-suggest-id="${escapeHtml(p.id)}" role="option">
        <img ${imageAttrs(p)} alt="" loading="lazy" decoding="async">
        <span>
          <b>${escapeHtml(p.name)}</b>
          <small>${statusText}</small>
        </span>
        <em>View</em>
      </button>
    `;
  }).join('');

  searchSuggestions.classList.add('show');
  searchInput.setAttribute('aria-expanded', 'true');
  searchSuggestions.querySelectorAll('.search-suggestion[data-suggest-id]').forEach(btn => {
    btn.addEventListener('mousedown', event => event.preventDefault());
    btn.addEventListener('click', () => selectSearchPerfume(btn.dataset.suggestId));
  });
}

function selectSearchPerfume(id) {
  const perfume = getPerfumeById(id);
  if (!perfume) return;
  hideSearchSuggestions();
  window.location.href = `${encodeURIComponent(perfume.id)}.html`;
}

function showToast(message, type = 'info') {
  if (!toastBox) return alert(message);
  toastBox.textContent = message;
  toastBox.className = `toast show ${type}`;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toastBox.className = 'toast', 2600);
}

function injectCatalogueStructuredData() {
  const oldNode = document.getElementById('catalogueStructuredData');
  oldNode?.remove();
  const availableProducts = perfumes.filter(productHasAvailableSize);
  const itemList = availableProducts.map((product, index) => {
    const offers = Object.entries(product.sizes || {})
      .filter(([, item]) => item?.available && Number.isFinite(Number(item.price)))
      .map(([size, item]) => ({
        '@type': 'Offer',
        name: `${product.name} — ${displayMl(size)}`,
        price: Number(item.price),
        priceCurrency: 'BDT',
        availability: 'https://schema.org/InStock',
        itemCondition: 'https://schema.org/NewCondition',
        url: `${location.origin}${location.pathname}#perfume-${encodeURIComponent(product.id)}`
      }));
    return {
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Product',
        '@id': `${location.origin}${location.pathname}#product-${encodeURIComponent(product.id)}`,
        name: product.name,
        image: new URL(imagePath(product), location.href).href,
        description: product.recommendation || `${product.name} perfume decants from Scentory Bangladesh.`,
        category: 'Perfume decant',
        offers
      }
    };
  });
  const node = document.createElement('script');
  node.id = 'catalogueStructuredData';
  node.type = 'application/ld+json';
  node.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Scentory — perfume decants in Bangladesh',
    itemListElement: itemList
  });
  document.head.appendChild(node);
}

async function loadPerfumes() {
  try {
    productGrid.innerHTML = '<p class="order-items empty">Loading perfumes...</p>';
    const response = await fetch(`perfumes.json?v=${DATA_VERSION}`, { cache: 'no-store' });
    if (!response.ok) throw new Error('Could not load perfume database');
    perfumes = await response.json();
    const automaticArrivals = perfumes
      .filter(p => Number.isFinite(Number(p.newArrivalSequence)) && !isUpcoming(p))
      .sort((a, b) => Number(b.newArrivalSequence) - Number(a.newArrivalSequence))
      .slice(0, 11);
    if (automaticArrivals.length) HOT_ARRIVAL_IDS = automaticArrivals.map(p => p.id);
    window.ScentoryAnniversary?.applyToCatalogue(perfumes);
    window.SaleCampaign?.applyToCatalogue(perfumes);
    normalizeCartAfterLoad();
    populateBrandFilter();
    if (document.body?.dataset?.page === 'shop') {
      const requestedBrand = new URLSearchParams(location.search).get('brand');
      if (requestedBrand && brandFilter && [...brandFilter.options].some(option => option.value === requestedBrand)) brandFilter.value = requestedBrand;
    }
    injectCatalogueStructuredData();
    renderProducts();
    renderHotArrivals();
    renderBestSelling();
    renderAnniversaryOffers();
    renderCart();
  } catch (error) {
    productGrid.innerHTML = '<p class="order-items empty">Could not load the price list. Please refresh the page.</p>';
    console.error(error);
  }
}

function productHasAvailableSize(p) {
  const status = p.status || 'available';
  if (status === 'out' || status === 'upcoming') return false;
  return Object.values(p.sizes || {}).some(s => s.available && s.price !== null);
}

function isUpcoming(p) {
  return (p.status || 'available') === 'upcoming';
}

function getCartItem(id, ml) {
  const key = `${id}-${ml}`;
  return cart.find(item => item.key === key) || null;
}

function getCartQty(id, ml) {
  return getCartItem(id, ml)?.qty || 0;
}

function normalizeCartAfterLoad() {
  if (!Array.isArray(cart)) cart = [];
  let removedCount = 0;
  let updatedCount = 0;
  const normalizedByKey = new Map();
  cart.forEach(item => {
    const perfume = perfumes.find(p => p.id === item.id);
    const size = perfume?.sizes?.[item.ml];
    const price = Number(size?.price);
    if (!perfume || ['out','upcoming'].includes(perfume.status || 'available') || !size || !size.available || !Number.isFinite(price) || price < 0) {
      removedCount += 1;
      return;
    }
    const key = `${perfume.id}-${item.ml}`;
    const quantity = Math.max(1, Math.min(20, Math.floor(Number(item.qty) || 1)));
    const previous = normalizedByKey.get(key);
    const normalized = {
      key: `${perfume.id}-${item.ml}`,
      id: perfume.id,
      ml: item.ml,
      name: perfume.name,
      image: imagePath(perfume),
      price,
      premium: !!size.premium,
      qty: Math.min(20, quantity + (previous?.qty || 0))
    };
    if (Number(item.price) !== price || item.name !== perfume.name || item.premium !== !!size.premium) updatedCount += 1;
    normalizedByKey.set(key, normalized);
  });
  cart = [...normalizedByKey.values()];
  saveCart();
  if (removedCount || updatedCount) {
    const parts = [];
    if (removedCount) parts.push(`${removedCount} unavailable or invalid cart item${removedCount === 1 ? '' : 's'} removed`);
    if (updatedCount) parts.push(`${updatedCount} item${updatedCount === 1 ? '' : 's'} refreshed to current catalogue details`);
    showToast(parts.join(' · '), removedCount ? 'info' : 'success');
  }
}

function renderProductCard(p) {
  const hasAvailable = productHasAvailableSize(p);
  const upcoming = isUpcoming(p);
  const priceButtons = Object.entries(p.sizes || {}).map(([ml, item]) => {
    const disabled = upcoming || !hasAvailable || !item.available || item.price === null;
    const selected = !disabled && !!getCartItem(p.id, ml);
    const label = item.price === null ? 'N/A' : (p._saleActive ? window.SaleCampaign.priceMarkup(item) : taka(item.price));
    const note = upcoming ? '<em>Soon</em>' : (item.premium ? '<em>Premium</em>' : (disabled ? '<em>Out</em>' : '<em>&nbsp;</em>'));
    const selectedBadge = `<span class="selected-qty ${selected ? '' : 'hide'}">×${getCartQty(p.id, ml)}</span>`;
    return `
      <button type="button" class="price-tile ${disabled ? 'disabled' : ''} ${selected ? 'selected' : ''}"
        ${disabled ? 'disabled' : ''}
        data-id="${p.id}"
        data-ml="${ml}"
        onclick="toggleCartItem('${p.id}', '${ml}', this)"
        aria-pressed="${selected ? 'true' : 'false'}">
        <span class="tile-top">
          <span class="ml-label">${displayMl(ml)}</span>
          ${selectedBadge}
        </span>
        <span class="tile-price">${label}</span>
        ${note}
      </button>
    `;
  }).join('');

  return `
    <article id="perfume-${p.id}" data-perfume-id="${p.id}" class="product ${hasAvailable ? '' : 'sold-out'} ${upcoming ? 'upcoming-card' : ''}">
      <button type="button" class="product-image-wrap" data-full-image="${escapeHtml(imagePath(p))}" data-full-title="${escapeHtml(p.name)}" onclick="openImageModal(this.dataset.fullImage, this.dataset.fullTitle)" aria-label="Open ${escapeHtml(p.name)} photo">
        <img class="product-image" ${imageAttrs(p)} alt="${escapeHtml(p.name)}" loading="lazy" decoding="async" fetchpriority="low">
      </button>
      <div class="product-main">
        <div class="product-head">
          <h3>${p.name}</h3>
          <div class="tags">
            <span class="tag ${upcoming ? 'upcoming' : (hasAvailable ? '' : 'out')}">${upcoming ? 'Upcoming' : (hasAvailable ? 'Available' : 'Out of stock')}</span>
          </div>
        </div>
      </div>
      <div class="price-buttons four-row">${priceButtons}</div>
    </article>
  `;
}



function renderAnniversaryOffers() {
  if (!anniversaryOffersGrid) return;
  const api = window.ScentoryAnniversary;
  if (!api || !api.isActive()) {
    anniversaryOffersGrid.innerHTML = '<p class="order-items empty">Anniversary prices activate at 11:00 PM, Dhaka time.</p>';
    return;
  }
  const items = perfumes.filter(p => p._anniversaryActive && productHasAvailableSize(p)).slice(0, 18);
  if (!items.length) {
    anniversaryOffersGrid.innerHTML = '<p class="order-items empty">Anniversary offers are being prepared.</p>';
    return;
  }
  anniversaryOffersGrid.innerHTML = items.map(p => {
    const available = Object.entries(p.sizes || {}).filter(([,s]) => s.available && s.price != null);
    const first = available.sort((a,b)=>Number(a[1].price)-Number(b[1].price))[0];
    const item = first?.[1];
    const regular = Number(item?._regularPrice), current = Number(item?.price);
    const price = p._anniversarySpecial
      ? `<div class="anniversary-card-price"><strong>From ${taka(current)}</strong></div><small>Already anniversary priced</small>`
      : `<div class="anniversary-card-price"><del>${taka(regular)}</del><strong>From ${taka(current)}</strong></div><small>Limited-time anniversary price</small>`;
    return `<a class="anniversary-card" href="${encodeURIComponent(p.id)}.html">${api.badge(p)}<img ${imageAttrs(p)} alt="${escapeHtml(p.name)}" loading="lazy" decoding="async"><h4>${escapeHtml(p.name)}</h4>${price}</a>`;
  }).join('');
}

function getCoverflowPrice(p) {
  const available = Object.entries(p.sizes || {})
    .filter(([, item]) => item && item.available && item.price !== null && item.price !== undefined)
    .sort(([a], [b]) => Number.parseInt(a, 10) - Number.parseInt(b, 10));
  if (!available.length) return { price: 'Currently unavailable', size: '' };
  const [ml, item] = available[0];
  const price = p._saleActive && window.SaleCampaign?.priceMarkup
    ? window.SaleCampaign.priceMarkup(item)
    : taka(item.price);
  return { price: `From ${price}`, size: displayMl(ml) };
}

function renderScentoryCoverflow(container, items, type) {
  if (!container) return;
  const isNew = type === 'new';
  const title = isNew ? 'New to Scentory' : 'Best Selling';
  if (!items.length) {
    container.innerHTML = `<p class="order-items empty">No ${isNew ? 'new arrivals' : 'best-selling perfumes'} found.</p>`;
    return;
  }

  const displayNameFor = p => p.id === 'club-de-nuit-intesne-man-edp'
    ? 'Club de Nuit Intense Man EDP'
    : (p.id === 'liquid-brun-by-french-avenue-edp' ? 'Liquid Brun' : p.name);

  const cardMarkup = (p, index) => {
    const price = getCoverflowPrice(p);
    const displayName = displayNameFor(p);
    const badge = isNew ? 'NEW' : 'BEST SELLER';
    return `
      <button type="button" class="scentory-coverflow-card" data-target-id="${escapeHtml(p.id)}" data-slide-index="${index}" aria-label="View ${escapeHtml(displayName)}">
        <span class="coverflow-card-badge">${badge}</span>
        <span class="coverflow-card-poster">
          <img ${imageAttrs(p)} alt="${escapeHtml(displayName)}" loading="lazy" decoding="async" fetchpriority="low">
        </span>
        <span class="coverflow-card-copy">
          <b>${escapeHtml(displayName)}</b>
          <small>${price.price}${price.size ? ` <span>· ${escapeHtml(price.size)}</span>` : ''}</small>
        </span>
      </button>
    `;
  };

  container.classList.add('scentory-coverflow-host');
  container.innerHTML = `
    <div class="scentory-coverflow" data-coverflow-type="${isNew ? 'new' : 'best'}" aria-label="${title} perfume carousel">
      <button type="button" class="coverflow-arrow coverflow-arrow-prev" aria-label="Previous ${title.toLowerCase()} perfume">‹</button>
      <div class="scentory-coverflow-viewport" tabindex="0" aria-label="Swipe or use arrow keys to explore ${title.toLowerCase()} perfumes">
        <div class="scentory-coverflow-track" role="group" aria-label="${title} perfumes">
          ${items.map((p, index) => cardMarkup(p, index)).join('')}
        </div>
      </div>
      <button type="button" class="coverflow-arrow coverflow-arrow-next" aria-label="Next ${title.toLowerCase()} perfume">›</button>
      <div class="coverflow-pagination" role="group" aria-label="Choose a ${title.toLowerCase()} perfume">
        ${items.map((p, index) => `<button type="button" class="coverflow-dot${index === 0 ? ' is-active' : ''}" data-dot-index="${index}" aria-label="Show ${escapeHtml(displayNameFor(p))}" aria-pressed="${index === 0 ? 'true' : 'false'}"></button>`).join('')}
      </div>
    </div>
    <p class="coverflow-hint">Swipe to explore <span aria-hidden="true">✦</span> Tap a card to view</p>
  `;

  const carousel = container.querySelector('.scentory-coverflow');
  const viewport = container.querySelector('.scentory-coverflow-viewport');
  const track = container.querySelector('.scentory-coverflow-track');
  const cards = [...track.querySelectorAll('.scentory-coverflow-card')];
  const dots = [...carousel.querySelectorAll('.coverflow-dot')];
  const previous = carousel.querySelector('.coverflow-arrow-prev');
  const next = carousel.querySelector('.coverflow-arrow-next');
  let activeIndex = 0;
  let pointerStartX = null;
  let suppressCardClick = false;
  let frame = null;

  const getStep = () => {
    const value = Number.parseFloat(getComputedStyle(carousel).getPropertyValue('--cover-step'));
    return Number.isFinite(value) && value > 0 ? value : 150;
  };

  const updateDepth = () => {
    frame = null;
    const count = cards.length;
    cards.forEach((card, index) => {
      let offset = index - activeIndex;
      if (offset > count / 2) offset -= count;
      if (offset < -count / 2) offset += count;
      const distance = Math.abs(offset);
      const scale = distance === 0 ? 1 : distance === 1 ? .88 : distance === 2 ? .77 : distance === 3 ? .66 : .56;
      const depth = distance === 0 ? 72 : distance === 1 ? 14 : distance === 2 ? -58 : distance === 3 ? -126 : -180;
      const opacity = distance === 0 ? 1 : distance === 1 ? .98 : distance === 2 ? .82 : distance === 3 ? .58 : .28;
      card.style.setProperty('--cover-x', `${offset * getStep()}px`);
      card.style.setProperty('--cover-z', `${depth}px`);
      card.style.setProperty('--cover-rotate', `${-offset * 13}deg`);
      card.style.setProperty('--cover-scale', String(scale));
      card.style.opacity = String(opacity);
      card.style.zIndex = String(100 - distance * 12);
      card.style.pointerEvents = distance <= 3 ? 'auto' : 'none';
      card.classList.toggle('is-active', distance === 0);
      card.setAttribute('aria-current', distance === 0 ? 'true' : 'false');
      card.tabIndex = distance <= 1 ? 0 : -1;
    });
    dots.forEach((dot, index) => {
      const selected = index === activeIndex;
      dot.classList.toggle('is-active', selected);
      dot.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
  };

  const scheduleDepth = () => {
    if (frame === null) frame = requestAnimationFrame(updateDepth);
  };

  const setActive = index => {
    activeIndex = (index + cards.length) % cards.length;
    scheduleDepth();
  };

  const move = direction => setActive(activeIndex + direction);

  previous?.addEventListener('click', () => move(-1));
  next?.addEventListener('click', () => move(1));
  dots.forEach(dot => dot.addEventListener('click', () => setActive(Number(dot.dataset.dotIndex) || 0)));

  viewport.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); move(-1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); move(1); }
    if (event.key === 'Home') { event.preventDefault(); setActive(0); }
    if (event.key === 'End') { event.preventDefault(); setActive(cards.length - 1); }
  });

  viewport.addEventListener('pointerdown', event => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    pointerStartX = event.clientX;
  }, { passive: true });
  viewport.addEventListener('pointerup', event => {
    if (pointerStartX === null) return;
    const delta = event.clientX - pointerStartX;
    pointerStartX = null;
    if (Math.abs(delta) > 42) {
      suppressCardClick = true;
      move(delta < 0 ? 1 : -1);
      window.setTimeout(() => { suppressCardClick = false; }, 420);
    }
  }, { passive: true });
  viewport.addEventListener('pointercancel', () => { pointerStartX = null; }, { passive: true });

  cards.forEach(card => card.addEventListener('click', event => {
    if (suppressCardClick) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    window.location.href = `${encodeURIComponent(card.dataset.targetId)}.html`;
  }));

  window.addEventListener('resize', scheduleDepth, { passive: true });
  requestAnimationFrame(updateDepth);
}

function renderHotArrivals() {
  if (!hotArrivalsGrid) return;
  const items = HOT_ARRIVAL_IDS
    .map(id => perfumes.find(p => p.id === id))
    .filter(p => p && !isUpcoming(p));
  renderScentoryCoverflow(hotArrivalsGrid, items, 'new');
}

function renderBestSelling() {
  if (!bestSellingGrid) return;
  const items = BEST_SELLING_IDS
    .map(id => perfumes.find(p => p.id === id))
    .filter(Boolean);
  renderScentoryCoverflow(bestSellingGrid, items, 'best');
}

function syncTopbarHeight() {
  const topbar = document.querySelector('.topbar');
  if (!topbar) return 0;
  const height = Math.ceil(topbar.getBoundingClientRect().height);
  document.documentElement.style.setProperty('--scentory-live-header-h', `${height}px`);
  return height;
}

function scrollElementIntoView(element, extraOffset = 0, behavior = 'smooth') {
  if (!element) return;
  syncTopbarHeight();
  if (extraOffset) element.style.scrollMarginTop = `calc(var(--scentory-live-header-h, 112px) + ${extraOffset}px)`;
  element.scrollIntoView({ behavior, block: 'start' });
}

function smoothScrollToElement(element, extraOffset = 0) {
  scrollElementIntoView(element, extraOffset, 'smooth');
}

function highlightElement(element, className = 'jump-highlight', duration = 900) {
  if (!element) return;
  element.classList.remove(className);
  element.classList.add(className);
  clearTimeout(element._scentoryHighlightTimer);
  element._scentoryHighlightTimer = setTimeout(() => element.classList.remove(className), duration);
}

function scrollToOrderCard() {
  const orderCard = document.getElementById('myOrder');
  if (!orderCard) return;
  syncTopbarHeight();
  const header = document.querySelector('.topbar');
  const headerH = header ? header.getBoundingClientRect().height : 0;
  const top = Math.max(0, orderCard.getBoundingClientRect().top + window.scrollY - headerH - 12);
  // Cart navigation is intentionally instant: no smooth/auto-scroll animation.
  window.scrollTo(0, top);
  highlightElement(orderCard, 'order-jump-highlight', 420);
}

function scrollToPerfume(id, options = {}) {
  if (!id) return;
  const perfume = getPerfumeById(id);
  if (!perfume) {
    showToast('Perfume not found in the price list.', 'error');
    return;
  }

  if (searchInput) {
    searchInput.value = perfume.name;
    searchInput.dataset.selectedId = id;
    searchInput.blur();
  }
  if (stockFilter) stockFilter.value = 'all';
  if (tagFilter) tagFilter.value = 'all';
  if (brandFilter) brandFilter.value = 'all';
  if (occasionFilter) occasionFilter.value = 'all';
  if (climateFilter) climateFilter.value = 'all';
  if (budgetFilter) budgetFilter.value = 'all';
  if (sortFilter) sortFilter.value = 'recommended';
  hideSearchSuggestions();
  renderProducts();

  // One render, one scroll. Two frames only allow layout/keyboard state to settle.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const card = document.getElementById(`perfume-${id}`);
    if (!card) {
      showToast('Could not open the selected perfume. Please try again.', 'error');
      return;
    }
    syncTopbarHeight();
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    highlightElement(card, 'jump-highlight', 900);
  }));
}

function renderProducts() {
  const term = (searchInput?.value || '').trim().toLowerCase();
  const exactId = searchInput?.dataset.selectedId || '';
  const stock = stockFilter?.value || 'all';
  const selectedTag = tagFilter?.value || 'all';
  const selectedBrand = brandFilter?.value || 'all';
  const selectedOccasion = occasionFilter?.value || 'all';
  const selectedClimate = climateFilter?.value || 'all';
  const maxBudget = budgetFilter?.value === 'all' || !budgetFilter?.value ? Infinity : Number(budgetFilter.value);
  const sortMode = sortFilter?.value || 'recommended';

  const matchesTerm = p => exactId
    ? p.id === exactId
    : (!term || `${p.name} ${p.id} ${shortOrderName(p.name)} ${perfumeBrand(p)}`.toLowerCase().includes(term));

  const collectionMode = document.body?.dataset?.page === 'shop' ? new URLSearchParams(location.search).get('collection') : '';
  const collectionIds = collectionMode === 'best' ? BEST_SELLING_IDS : (collectionMode === 'new' ? HOT_ARRIVAL_IDS : null);
  let filtered = perfumes.filter(p => {
    if (collectionIds && !collectionIds.includes(p.id)) return false;
    if (collectionMode === 'anniversary' && !p._anniversaryActive) return false;
    const hasAvailable = productHasAvailableSize(p);
    const upcoming = isUpcoming(p);
    const matchesStock = stock === 'all' ||
      (stock === 'available' && hasAvailable) ||
      (stock === 'out' && !hasAvailable && !upcoming);
    const profile = getScentProfile(p);
    const rawProfile = p.profile || {};
    const normalizedCharacter = (rawProfile.character || []).map(value => String(value).toLowerCase());
    const matchesTag = selectedTag === 'all' || profile.tags.includes(selectedTag) || normalizedCharacter.includes(selectedTag.toLowerCase());
    const matchesBrand = selectedBrand === 'all' || perfumeBrand(p) === selectedBrand;
    const occasions = (rawProfile.occasions || []).map(String);
    const climates = (rawProfile.climates || []).map(String);
    const occasionAliases = selectedOccasion === 'gym' ? ['gym','active'] : [selectedOccasion];
    const matchesOccasion = selectedOccasion === 'all' || occasionAliases.some(value => occasions.includes(value)) || profile.tags.some(tag => tag.toLowerCase().includes(selectedOccasion === 'date' ? 'date' : selectedOccasion));
    const matchesClimate = selectedClimate === 'all' || climates.includes(selectedClimate) || (selectedClimate === 'hot' && profile.tags.includes('Summer')) || (selectedClimate === 'winter' && profile.tags.includes('Winter'));
    const matchesSize = !sizeFilter || sizeFilter.value === 'all' || selectedSizePrice(p) < Infinity;
    const matchesBudget = maxBudget === Infinity || selectedSizePrice(p) <= maxBudget;
    return matchesTerm(p) && matchesStock && matchesTag && matchesBrand && matchesOccasion && matchesClimate && matchesSize && matchesBudget;
  });

  const originalIndex = new Map(perfumes.map((p, i) => [p.id, i]));
  const popularityIndex = new Map(BEST_SELLING_IDS.map((id, i) => [id, i]));
  const newIndex = new Map(HOT_ARRIVAL_IDS.map((id, i) => [id, i]));
  filtered = [...filtered].sort((a,b) => {
    if (sortMode === 'price-asc') return selectedSizePrice(a) - selectedSizePrice(b) || a.name.localeCompare(b.name);
    if (sortMode === 'price-desc') return selectedSizePrice(b) - selectedSizePrice(a) || a.name.localeCompare(b.name);
    if (sortMode === 'name') return a.name.localeCompare(b.name);
    if (sortMode === 'popular') return (popularityIndex.has(a.id) ? popularityIndex.get(a.id) : 999) - (popularityIndex.has(b.id) ? popularityIndex.get(b.id) : 999) || originalIndex.get(a.id) - originalIndex.get(b.id);
    if (sortMode === 'new') return (newIndex.has(a.id) ? newIndex.get(a.id) : 999) - (newIndex.has(b.id) ? newIndex.get(b.id) : 999) || originalIndex.get(a.id) - originalIndex.get(b.id);
    return originalIndex.get(a.id) - originalIndex.get(b.id);
  });

  const visibleProducts = document.body?.dataset?.page === 'home' ? filtered.slice(0, 8) : filtered;

  if (!visibleProducts.length) {
    productGrid.innerHTML = '<p class="order-items empty">No perfume matches those choices. Reset one filter or try another search.</p>';
  } else {
    productGrid.innerHTML = visibleProducts.map(renderProductCardV3002).join('');
  }
  updateDiscoveryFilterSummary(filtered.length);
  updatePriceTileStates();
}

function openImageModal(src, title) {
  if (!imageModal || !imageModalImg) return;
  imageModalImg.src = src;
  imageModalImg.alt = title || 'Product photo';
  if (imageModalTitle) imageModalTitle.textContent = title || '';
  imageModal.classList.add('show');
  imageModal.setAttribute('aria-hidden', 'false');
  syncModalBodyState();
  activateAccessibleModal(imageModal, imageModalClose);
}

function closeImageModal() {
  if (!imageModal || !imageModalImg) return;
  imageModal.classList.remove('show');
  imageModal.setAttribute('aria-hidden', 'true');
  syncModalBodyState();
  deactivateAccessibleModal(imageModal);
  imageModalImg.src = '';
}

function updatePriceTileStates() {
  document.querySelectorAll('.price-tile[data-id][data-ml]').forEach(btn => {
    const id = btn.dataset.id;
    const ml = btn.dataset.ml;
    const item = getCartItem(id, ml);
    const selected = !!item;
    btn.classList.toggle('selected', selected);
    btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    const qtyBadge = btn.querySelector('.selected-qty');
    if (qtyBadge) {
      qtyBadge.textContent = selected ? `×${item.qty}` : '';
      qtyBadge.classList.toggle('hide', !selected);
    }
  });
}

function addToCart(id, ml) {
  const perfume = perfumes.find(p => p.id === id);
  if (!perfume || ['out','upcoming'].includes(perfume.status || 'available') || !perfume.sizes || !perfume.sizes[ml] || !perfume.sizes[ml].available || perfume.sizes[ml].price === null) return;
  const key = `${id}-${ml}`;
  if (cart.find(item => item.key === key)) return;
  cart.push({
    key,
    id,
    ml,
    name: perfume.name,
    image: imagePath(perfume),
    price: perfume.sizes[ml].price,
    premium: perfume.sizes[ml].premium,
    qty: 1
  });
  saveCart();
  renderCart();
  updatePriceTileStates();
  return true;
}

function removeFromCart(id, ml) {
  const key = `${id}-${ml}`;
  cart = cart.filter(item => item.key !== key);
  saveCart();
  renderCart();
  updatePriceTileStates();
}


function animateLiquidToCart(sourceEl) {
  if (!sourceEl || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
  const target = document.querySelector('.cart-pill');
  if (!target) return;
  const from = sourceEl.getBoundingClientRect();
  const to = target.getBoundingClientRect();
  const drop = document.createElement('span');
  drop.className = 'liquid-cart-drop';
  drop.style.left = `${from.left + from.width / 2 - 6}px`;
  drop.style.top = `${from.top + from.height / 2 - 9}px`;
  document.body.appendChild(drop);
  const dx = (to.left + to.width / 2) - (from.left + from.width / 2);
  const dy = (to.top + to.height / 2) - (from.top + from.height / 2);
  const done = () => {
    drop.remove();
    target.classList.remove('liquid-hit');
    void target.offsetWidth;
    target.classList.add('liquid-hit');
    setTimeout(() => target.classList.remove('liquid-hit'), 300);
  };
  if (drop.animate) {
    const motion = drop.animate([
      { transform:'translate3d(0,0,0) scale(1)', opacity:.98, borderRadius:'60% 60% 68% 68% / 72% 72% 42% 42%' },
      { transform:`translate3d(${dx*.58}px,${dy*.50}px,0) scale(.82,.58)`, opacity:.92, borderRadius:'48% 48% 60% 60%' },
      { transform:`translate3d(${dx}px,${dy}px,0) scale(.28)`, opacity:.15 }
    ], { duration:460, easing:'cubic-bezier(.2,.78,.22,1)', fill:'forwards' });
    motion.onfinish = done;
  } else {
    drop.style.transition='transform .46s ease, opacity .46s ease';
    requestAnimationFrame(()=>{ drop.style.transform=`translate(${dx}px,${dy}px) scale(.28)`; drop.style.opacity='.15'; });
    setTimeout(done,470);
  }
}

function toggleCartItem(id, ml, sourceEl = null) {
  const perfume = perfumes.find(p => p.id === id);
  const existing = getCartItem(id, ml);
  if (existing) {
    removeFromCart(id, ml);
    showToast(`${perfume?.name || 'Item'} was removed.`, 'info');
  } else {
    const added = addToCart(id, ml);
    if (added) {
      animateLiquidToCart(sourceEl);
      showToast(`${perfume?.name || 'Item'} was added. Tap the bottom order bar to review.`, 'success');
    }
  }
}

function changeQty(key, delta) {
  const item = cart.find(i => i.key === key);
  if (!item) return;
  item.qty = Math.min(20, item.qty + delta);
  if (item.qty <= 0) cart = cart.filter(i => i.key !== key);
  saveCart();
  renderCart();
  updatePriceTileStates();
}

function getSubtotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function getDeliveryCharge() {
  return Number(deliveryLocation.value || 0);
}

function hasDeliverySelected() {
  return deliveryLocation && deliveryLocation.value !== '';
}

function setFieldError(field, message = '') {
  if (!field) return;
  const hasError = Boolean(message);
  field.classList.toggle('field-error', hasError);
  field.setAttribute('aria-invalid', hasError ? 'true' : 'false');
  const errorNode = document.getElementById(`${field.id}Error`);
  if (errorNode) {
    errorNode.textContent = hasError ? String(message) : '';
    errorNode.hidden = !hasError;
  }
}

function setOrderFormError(message = '') {
  if (!orderFormError) return;
  orderFormError.textContent = message;
  orderFormError.hidden = !message;
}

function validateOrder({ requireCustomer = true } = {}) {
  [deliveryLocation, customerName, customerPhone, customerAddress].forEach(field => setFieldError(field));
  setOrderFormError();
  const errors = [];
  if (!cart.length) errors.push({ field: null, message: 'Your order is empty. Add at least one perfume before continuing.' });
  if (!hasDeliverySelected()) errors.push({ field: deliveryLocation, message: 'Select Inside Dhaka or Outside Dhaka.' });

  if (requireCustomer) {
    const name = (customerName?.value || '').trim();
    const phone = (customerPhone?.value || '').replace(/[\s-]/g, '');
    const address = (customerAddress?.value || '').trim();
    if (!name) errors.push({ field: customerName, message: 'Enter the customer name.' });
    if (!phone) errors.push({ field: customerPhone, message: 'Enter a phone number.' });
    else if (!/^(?:\+?88)?01[3-9]\d{8}$/.test(phone)) errors.push({ field: customerPhone, message: 'Enter a valid Bangladesh mobile number, such as 01XXXXXXXXX.' });
    if (!address) errors.push({ field: customerAddress, message: 'Enter the complete delivery address.' });
    else if (address.length < 8) errors.push({ field: customerAddress, message: 'Add more address details, including the area or district.' });
  }

  if (errors.length) {
    errors.forEach(error => error.field ? setFieldError(error.field, error.message) : setOrderFormError(error.message));
    const first = errors[0];
    showToast(first.message, 'error');
    (first.field || orderFormError)?.focus();
    return false;
  }
  return true;
}

function renderCart() {
  const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = getSubtotal();
  const delivery = getDeliveryCharge();
  const total = subtotal + delivery;

  if (cartCount) cartCount.textContent = itemCount;
  if (cart.length) setOrderFormError();
  if (!cart.length) {
    orderItems.className = 'order-items empty';
    orderItems.innerHTML = 'No item added yet.';
  } else {
    orderItems.className = 'order-items';
    orderItems.innerHTML = cart.map(item => {
      const unitText = `${displayMl(item.ml)}${item.premium ? ' Premium Atomizer' : ''}`;
      const lineTotal = item.price * item.qty;
      const priceText = item.qty > 1
        ? `${taka(item.price)} × ${item.qty} = ${taka(lineTotal)}`
        : `${taka(item.price)}`;
      const thumbSrc = getCartImage(item);
      return `
        <div class="order-item">
          <button type="button" class="order-item-thumb" data-full-image="${escapeHtml(thumbSrc)}" data-full-title="${escapeHtml(item.name)}" onclick="openImageModal(this.dataset.fullImage, this.dataset.fullTitle)" aria-label="View ${escapeHtml(item.name)} photo">
            <img src="${escapeHtml(thumbSrc)}" alt="${escapeHtml(item.name)}" loading="lazy" decoding="async" onerror="this.closest('.order-item-thumb')?.classList.add('image-missing')">
          </button>
          <div class="order-item-copy">
            <strong>${escapeHtml(shortOrderName(item.name))}</strong>
            <small>${unitText}</small>
            <span class="cart-price-line">${priceText}</span>
          </div>
          <div class="order-item-actions">
            <span class="line-total">${taka(lineTotal)}</span>
            <div class="qty-controls">
              <button onclick="changeQty('${item.key}', -1)" aria-label="Decrease quantity">−</button>
              <b>${item.qty}</b>
              <button onclick="changeQty('${item.key}', 1)" aria-label="Increase quantity">+</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
  }
  grandTotal.textContent = taka(total);
  updateFloatingCart(itemCount, total);
}

function updateFloatingCart(itemCount, total) {
  if (!floatingCart) return;
  floatingCart.classList.toggle('show', itemCount > 0);
  if (floatingCartCount) floatingCartCount.textContent = `${itemCount} ${itemCount === 1 ? 'item' : 'items'}`;
  if (floatingCartTotal) floatingCartTotal.textContent = taka(total);
}

function buildPrivateOrderPayload() {
  const subtotal = getSubtotal();
  const delivery = getDeliveryCharge();
  const totalDue = subtotal + delivery;
  return {
    orderId: `SC-${Date.now()}`,
    date: new Date().toISOString(),
    customer: {
      name: (customerName?.value || '').trim(),
      phone: (customerPhone?.value || '').trim(),
      address: (customerAddress?.value || '').trim()
    },
    deliveryCharge: delivery,
    subtotal,
    totalDue,
    source: 'Scentory Website',
    items: cart.map(item => ({
      productId: item.id,
      productName: item.name,
      sizeText: displayMl(item.ml),
      ml: Number(String(item.ml).replace(/[^0-9.]/g, '')),
      qty: Number(item.qty || 1),
      sellingPrice: Number(item.price || 0),
      lineSales: Number(item.price || 0) * Number(item.qty || 1)
    }))
  };
}

function saveOrderToPrivateSheet() {
  if (!GOOGLE_SCRIPT_URL || !GOOGLE_SCRIPT_URL.includes('script.google.com')) return;
  const payload = JSON.stringify(buildPrivateOrderPayload());
  try {
    const blob = new Blob([payload], { type: 'text/plain;charset=UTF-8' });
    if (navigator.sendBeacon && navigator.sendBeacon(GOOGLE_SCRIPT_URL, blob)) return;
  } catch (e) {}
  try {
    fetch(GOOGLE_SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: payload,
      keepalive: true
    }).catch(() => {});
  } catch (e) {}
}

function buildOrderText() {
  const subtotal = getSubtotal();
  const delivery = getDeliveryCharge();
  const totalDue = subtotal + delivery;
  const name = (customerName?.value || '').trim();
  const phone = (customerPhone?.value || '').trim();
  const address = (customerAddress?.value || '').trim();
  const productLines = cart.map((item, index) => {
    const qtyText = item.qty > 1 ? ` - ${item.qty} pcs` : '';
    return `${index + 1}. ${shortOrderName(item.name)} - ${displayMl(item.ml)}${qtyText}`;
  });

  return [
    `Name: ${name}`,
    `Delivery Address: ${address}`,
    `Phone Number: ${phone}`,
    '',
    'Products -',
    ...productLines,
    '',
    `Total - ${taka(subtotal)}`,
    `Delivery charge - ${taka(delivery)}`,
    `Total Due - ${taka(totalDue)}`
  ].join('\n');
}

async function performCopyOrder(showAlert = true) {
  if (!validateOrder({ requireCustomer: true })) return false;
  const text = buildOrderText();
  try {
    await navigator.clipboard.writeText(text);
    if (showAlert) showToast('Order copied successfully.', 'success');
    return true;
  } catch (e) {
    prompt('Copy this order text:', text);
    return true;
  }
}

function performWhatsAppOrder() {
  if (!validateOrder({ requireCustomer: true })) return;
  saveOrderToPrivateSheet();
  const text = encodeURIComponent(buildOrderText());
  const url = WHATSAPP_NUMBER
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`
    : `https://wa.me/?text=${text}`;
  window.open(url, '_blank');
}

async function performFacebookOrder() {
  if (!validateOrder({ requireCustomer: true })) return;
  const orderText = buildOrderText();
  saveOrderToPrivateSheet();
  try {
    await navigator.clipboard.writeText(orderText);
  } catch (e) {}
  const separator = FACEBOOK_PAGE_URL.includes('?') ? '&' : '?';
  const messengerUrl = `${FACEBOOK_PAGE_URL}${separator}text=${encodeURIComponent(orderText)}`;
  window.open(messengerUrl, '_blank');
  showToast('Order copied. Messenger is opening — paste and send to confirm.', 'success');
}

function closeOrderPolicy() {
  if (!orderPolicyModal) return;
  orderPolicyModal.classList.remove('show');
  orderPolicyModal.setAttribute('aria-hidden', 'true');
  pendingOrderAction = null;
  if (orderPolicyAccept) orderPolicyAccept.checked = false;
  if (orderPolicyContinue) orderPolicyContinue.disabled = true;
  syncModalBodyState();
  deactivateAccessibleModal(orderPolicyModal);
}

function openOrderPolicy(action) {
  if (!validateOrder({ requireCustomer: true })) return;
  if (!orderPolicyModal) {
    if (action === 'facebook') performFacebookOrder();
    else if (action === 'whatsapp') performWhatsAppOrder();
    else performCopyOrder(true);
    return;
  }
  pendingOrderAction = action;
  if (orderPolicyAccept) orderPolicyAccept.checked = false;
  if (orderPolicyContinue) orderPolicyContinue.disabled = true;
  orderPolicyModal.classList.add('show');
  orderPolicyModal.setAttribute('aria-hidden', 'false');
  syncModalBodyState();
  activateAccessibleModal(orderPolicyModal, orderPolicyAccept);
}

function continueAfterPolicy() {
  if (!orderPolicyAccept?.checked || !pendingOrderAction) return;
  const action = pendingOrderAction;
  orderPolicyModal?.classList.remove('show');
  orderPolicyModal?.setAttribute('aria-hidden', 'true');
  pendingOrderAction = null;
  syncModalBodyState();
  if (action === 'facebook') performFacebookOrder();
  else if (action === 'whatsapp') performWhatsAppOrder();
  else performCopyOrder(true);
}

function clearOrder() {
  cart = [];
  saveCart();
  localStorage.removeItem('scentoryCustomer');
  [customerName, customerPhone, customerAddress].forEach(field => {
    if (field) {
      field.value = '';
      setFieldError(field, false);
    }
  });
  if (deliveryLocation) {
    deliveryLocation.value = '';
    setFieldError(deliveryLocation, false);
  }
  setOrderFormError();
  renderCart();
  updatePriceTileStates();
  showToast('Order cleared. Everything is reset.', 'success');
}

function saveCart() { localStorage.setItem('scentoryCart', JSON.stringify(cart)); try{window.dispatchEvent(new Event('scentory-cart-change'));}catch(e){} }
function restoreCart() {
  try { cart = JSON.parse(localStorage.getItem('scentoryCart') || '[]'); }
  catch { cart = []; }
}
function syncCartFromStorage() {
  try { const stored = JSON.parse(localStorage.getItem('scentoryCart') || '[]'); cart = Array.isArray(stored) ? stored : []; }
  catch { cart = []; }
  if (perfumes.length) { renderCart(); updatePriceTileStates(); }
}
function saveCustomerData() {
  const data = {
    name: customerName?.value || '',
    phone: customerPhone?.value || '',
    address: customerAddress?.value || '',
    delivery: deliveryLocation?.value || ''
  };
  localStorage.setItem('scentoryCustomer', JSON.stringify(data));
}
function restoreCustomerData() {
  try {
    const data = JSON.parse(localStorage.getItem('scentoryCustomer') || '{}');
    if (customerName && data.name) customerName.value = data.name;
    if (customerPhone && data.phone) customerPhone.value = data.phone;
    if (customerAddress && data.address) customerAddress.value = data.address;
    if (deliveryLocation && data.delivery) deliveryLocation.value = data.delivery;
  } catch {}
}




searchInput.addEventListener('input', () => {
  delete searchInput.dataset.selectedId;
  renderSearchSuggestions();
  // Clearing the field immediately restores the full catalogue; typing itself stays lightweight.
  if (!searchInput.value.trim()) renderProducts();
});
searchInput.addEventListener('focus', renderSearchSuggestions);
searchInput.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    hideSearchSuggestions();
    searchInput.blur();
  }
  if (event.key === 'Enter') {
    const first = getSearchMatches(searchInput.value, 1)[0];
    if (first) {
      event.preventDefault();
      selectSearchPerfume(first.id);
    }
  }
});
document.addEventListener('click', event => {
  if (!event.target.closest('.toolbar') && !event.target.closest('.top-search-wrap')) hideSearchSuggestions();
});
stockFilter.addEventListener('change', () => {
  renderProducts();
  renderSearchSuggestions();
});
tagFilter?.addEventListener('change', () => {
  renderProducts();
  renderSearchSuggestions();
});
[brandFilter, occasionFilter, climateFilter, sizeFilter, budgetFilter, sortFilter].forEach(control => control?.addEventListener('change', () => {
  renderProducts();
  renderSearchSuggestions();
}));
clearDiscoveryFilters?.addEventListener('click', () => {
  [brandFilter, tagFilter, occasionFilter, climateFilter, sizeFilter, budgetFilter, stockFilter].forEach(control => { if (control) control.value = 'all'; });
  if (sortFilter) sortFilter.value = 'recommended';
  if (searchInput) { searchInput.value = ''; delete searchInput.dataset.selectedId; }
  document.querySelectorAll('.quick-shop-chip').forEach(chip => chip.classList.toggle('active', chip.dataset.quickTag === 'all'));
  renderProducts();
  renderSearchSuggestions();
});

deliveryLocation.addEventListener('change', () => { saveCustomerData(); renderCart(); setFieldError(deliveryLocation, false); });
[customerName, customerPhone, customerAddress].forEach(field => {
  field?.addEventListener('input', () => { saveCustomerData(); setFieldError(field, false); });
});
document.getElementById('copyOrder').addEventListener('click', () => openOrderPolicy('copy'));
document.getElementById('sendWhatsApp').addEventListener('click', () => openOrderPolicy('whatsapp'));
document.getElementById('sendFacebook').addEventListener('click', () => openOrderPolicy('facebook'));
document.getElementById('clearOrder').addEventListener('click', clearOrder);

if (floatingCart) {
  floatingCart.addEventListener('click', event => {
    event.preventDefault();
    if (document.body?.dataset?.page === 'order') scrollToOrderCard();
    else window.location.href = 'order.html';
  });
}

const topCartButton = document.querySelector('.cart-pill');
const brandHomeButton = document.querySelector('.brand-center');
if (topCartButton) {
  topCartButton.addEventListener('click', event => {
    event.preventDefault();
    if (document.body?.dataset?.page === 'order') scrollToOrderCard();
    else window.location.href = 'order.html';
  });
}

if (brandHomeButton) {
  brandHomeButton.addEventListener('click', event => {
    event.preventDefault();
    window.location.href = 'index.html';
  });
}



orderPolicyAccept?.addEventListener('change', () => {
  if (orderPolicyContinue) orderPolicyContinue.disabled = !orderPolicyAccept.checked;
});
orderPolicyContinue?.addEventListener('click', continueAfterPolicy);
orderPolicyClose?.addEventListener('click', closeOrderPolicy);
orderPolicyModal?.addEventListener('click', event => {
  if (event.target === orderPolicyModal) closeOrderPolicy();
});

imageModalClose?.addEventListener('click', closeImageModal);
productModalClose?.addEventListener('click', closeProductDetails);
productModal?.addEventListener('click', event => {
  if (event.target === productModal) closeProductDetails();
});
imageModal?.addEventListener('click', event => {
  if (event.target === imageModal) closeImageModal();
});
document.addEventListener('keydown', event => {
  const modal = getTopOpenModal();
  if (!modal) return;
  if (event.key === 'Tab') {
    const focusable = getFocusableElements(modal);
    if (!focusable.length) {
      event.preventDefault();
      modal.focus({ preventScroll: true });
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    } else if (!modal.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
    }
  }
  if (event.key === 'Escape') {
    if (modal === orderPolicyModal) closeOrderPolicy();
    else if (modal === imageModal) closeImageModal();
    else if (modal === productModal) closeProductDetails();
    // Discovery modal owns its close routine in the intelligence script.
  }
});
document.addEventListener('focusin', event => {
  const modal = getTopOpenModal();
  if (!modal || modal.contains(event.target)) return;
  (getFocusableElements(modal)[0] || modal).focus({ preventScroll: true });
});

restoreCart();
restoreCustomerData();
window.addEventListener('scentory-cart-change', syncCartFromStorage);
window.addEventListener('storage', event => { if (!event.key || event.key === 'scentoryCart') syncCartFromStorage(); });

// Keep fixed-header spacing accurate across mobile orientation, browser UI and font/layout changes.
window.addEventListener('resize', syncTopbarHeight, { passive: true });
window.addEventListener('orientationchange', syncTopbarHeight, { passive: true });
if ('ResizeObserver' in window) {
  const headerObserver = new ResizeObserver(() => syncTopbarHeight());
  const observedTopbar = document.querySelector('.topbar');
  if (observedTopbar) headerObserver.observe(observedTopbar);
}
requestAnimationFrame(syncTopbarHeight);
loadPerfumes();


// v3070 simple-navigation helpers.
document.querySelectorAll('.more-nav-menu a').forEach(link => link.addEventListener('click', () => {
  const details = link.closest('details');
  if (details) details.open = false;
}));
document.querySelectorAll('.quick-shop-chip').forEach(chip => chip.addEventListener('click', () => {
  document.querySelectorAll('.quick-shop-chip').forEach(x => x.classList.remove('active'));
  chip.classList.add('active');
  const target = chip.dataset.quickTarget;
  if (target) {
    document.getElementById(target)?.scrollIntoView({behavior:'smooth', block:'start'});
    return;
  }
  if (tagFilter) tagFilter.value = chip.dataset.quickTag || 'all';
  if (stockFilter) stockFilter.value = 'all';
  if (brandFilter) brandFilter.value = 'all';
  if (occasionFilter) occasionFilter.value = chip.dataset.quickOccasion || 'all';
  if (climateFilter) climateFilter.value = 'all';
  if (budgetFilter) budgetFilter.value = 'all';
  if (sortFilter) sortFilter.value = 'recommended';
  if (searchInput) { searchInput.value=''; delete searchInput.dataset.selectedId; }
  renderProducts();
  document.getElementById('priceList')?.scrollIntoView({behavior:'smooth', block:'start'});
}));

// SCENTORY V3.1 — inline Quick Shop; reuses existing My Picks/cart implementation.
document.addEventListener('change',function(e){
 const select=e.target.closest('.v31-size');if(!select)return;
 const p=perfumes.find(x=>x.id===select.dataset.id),item=p?.sizes?.[select.value];
 const card=select.closest('.v31-quick'),label=card?.querySelector('.v31-selection'),add=card?.querySelector('.v31-add');
 if(p?.status==='upcoming'||!item?.available||item.price==null){if(label)label.textContent='Select an available size';if(add)add.disabled=true;return}
 const ml=parseInt(select.value,10);if(label)label.innerHTML=`${p._saleActive ? window.SaleCampaign.priceMarkup(item) : taka(item.price)} · Approx. ${sprayEstimate(ml)} sprays`;
 if(add){add.disabled=false;add.dataset.ml=select.value;add.textContent=getCartItem(p.id,select.value)?'Remove from My Picks':'Add to My Picks'}
});
document.addEventListener('click',function(e){
 const add=e.target.closest('.v31-add');if(!add||add.disabled)return;
 const p=perfumes.find(x=>x.id===add.dataset.id),item=p?.sizes?.[add.dataset.ml];
 if(p?.status==='upcoming'||!item?.available||item.price==null)return;
 toggleCartItem(p.id,add.dataset.ml,add);
 add.textContent=getCartItem(p.id,add.dataset.ml)?'Remove from My Picks':'Add to My Picks';
});

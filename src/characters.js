/**
 * characters.js
 * 12 completely original kawaii customer characters for Komorebi Tea.
 * Diverse species (humans, animals, food mascot, little spirits), distinct silhouettes,
 * palettes, personalities, patience levels, favorite drinks, and tip multipliers.
 * Each character renders cleanly as a vector SVG in 3 expressions: happy, neutral, upset.
 */

export const CHARACTERS = [
  {
    id: 'mochi',
    name: 'Mochi',
    species: 'Bamboo Panda',
    type: 'animal',
    personality: 'Sleepy nap-lover who sips slowly and smiles easily.',
    favoriteLabel: 'Hot Matcha · Whole · Light Sweet',
    favoriteDrink: { temp: 'hot', milk: 'whole', sweetness: 'light', topping: 'none', matchaScoops: 1 },
    patienceMult: 1.35,
    tipMult: 1.0,
    colors: { primary: '#FAF7F2', secondary: '#3B423D', accent: '#8FB58A', cheek: '#F5BBC6', outfit: '#6B8F6A' },
  },
  {
    id: 'yuzu',
    name: 'Yuzu',
    species: 'Sparky Fox',
    type: 'animal',
    personality: 'Always in a hurry, but tips big for speedy pours!',
    favoriteLabel: 'Iced Matcha · Oat · Extra Sweet · Yuzu Drizzle',
    favoriteDrink: { temp: 'iced', milk: 'oat', sweetness: 'extra', topping: 'yuzu_drizzle', matchaScoops: 1 },
    patienceMult: 0.72,
    tipMult: 1.45,
    colors: { primary: '#F4A259', secondary: '#FFF7EB', accent: '#D86C34', cheek: '#F6AEB9', outfit: '#5E4B56' },
  },
  {
    id: 'sora',
    name: 'Sora',
    species: 'Cloud Spirit',
    type: 'spirit',
    personality: 'Drifts in on gentle breezes and never rushes a good whisk.',
    favoriteLabel: 'Iced Matcha · Whole · Light Sweet · Vanilla Foam',
    favoriteDrink: { temp: 'iced', milk: 'whole', sweetness: 'light', topping: 'vanilla_foam', matchaScoops: 1 },
    patienceMult: 1.28,
    tipMult: 1.15,
    colors: { primary: '#EFF7FD', secondary: '#BBDDF2', accent: '#82B9DF', cheek: '#F7C1CE', outfit: '#98C7E8' },
  },
  {
    id: 'hana',
    name: 'Hana',
    species: 'Florist',
    type: 'human',
    personality: 'Tends tiny herbs all morning and adores floral balance.',
    favoriteLabel: 'Hot Matcha · Oat · Regular · Whipped Cream',
    favoriteDrink: { temp: 'hot', milk: 'oat', sweetness: 'regular', topping: 'whipped_cream', matchaScoops: 1 },
    patienceMult: 1.08,
    tipMult: 1.22,
    colors: { primary: '#FBE3CF', secondary: '#6D4A3A', accent: '#79A56F', cheek: '#F3AEB9', outfit: '#74956A' },
  },
  {
    id: 'kuro',
    name: 'Kuro',
    species: 'Rainy Frog',
    type: 'animal',
    personality: 'Wears a sunny raincoat even inside. Calm and dependable.',
    favoriteLabel: 'Iced Matcha · Soy · Unsweetened · Boba',
    favoriteDrink: { temp: 'iced', milk: 'soy', sweetness: 'none', topping: 'boba', matchaScoops: 1 },
    patienceMult: 1.32,
    tipMult: 1.08,
    colors: { primary: '#8FC17E', secondary: '#F7DC6F', accent: '#5D924E', cheek: '#F2A9B6', outfit: '#F4CE5A' },
  },
  {
    id: 'boba',
    name: 'Boba',
    species: 'Capybara Baker',
    type: 'animal',
    personality: 'The chillest regular in town. Smells softly of sweet buns.',
    favoriteLabel: 'Hot Matcha · Whole · Extra Sweet · Whipped Cream',
    favoriteDrink: { temp: 'hot', milk: 'whole', sweetness: 'extra', topping: 'whipped_cream', matchaScoops: 1 },
    patienceMult: 1.5,
    tipMult: 1.1,
    colors: { primary: '#C49A74', secondary: '#8E6849', accent: '#F4BCC8', cheek: '#EE9FB0', outfit: '#F4BCC8' },
  },
  {
    id: 'lumi',
    name: 'Lumi',
    species: 'Lantern Spirit',
    type: 'spirit',
    personality: 'Quiet evening wanderer who glows warmer with cozy drinks.',
    favoriteLabel: 'Hot Matcha · Almond · Regular · Vanilla Foam',
    favoriteDrink: { temp: 'hot', milk: 'almond', sweetness: 'regular', topping: 'vanilla_foam', matchaScoops: 1 },
    patienceMult: 1.12,
    tipMult: 1.25,
    colors: { primary: '#FFF0C2', secondary: '#E8A849', accent: '#755B4C', cheek: '#F4A6A0', outfit: '#8E6C5B' },
  },
  {
    id: 'piko',
    name: 'Piko',
    species: 'Skater Bunny',
    type: 'animal',
    personality: 'Rolling past between tricks — loves cold drinks fast!',
    favoriteLabel: 'Iced Matcha · Almond · Regular · Strawberry Foam',
    favoriteDrink: { temp: 'iced', milk: 'almond', sweetness: 'regular', topping: 'strawberry_foam', matchaScoops: 1 },
    patienceMult: 0.8,
    tipMult: 1.2,
    colors: { primary: '#FFF6FA', secondary: '#D9C5F2', accent: '#F29CA8', cheek: '#F6B2C0', outfit: '#F2A999' },
  },
  {
    id: 'taro',
    name: 'Taro',
    species: 'Bookworm Owl',
    type: 'animal',
    personality: 'Adjusts round spectacles while reading. Values exact ratios.',
    favoriteLabel: 'Hot Matcha · Soy · Light Sweet · None',
    favoriteDrink: { temp: 'hot', milk: 'soy', sweetness: 'light', topping: 'none', matchaScoops: 2 },
    patienceMult: 1.02,
    tipMult: 1.32,
    colors: { primary: '#A288A6', secondary: '#E6DCE8', accent: '#D87266', cheek: '#EFAAC0', outfit: '#74637C' },
  },
  {
    id: 'nori',
    name: 'Nori',
    species: 'Onigiri Mascot',
    type: 'mascot',
    personality: 'Bouncy rice-ball buddy cheering from the counter edge!',
    favoriteLabel: 'Iced Matcha · Whole · Regular · Strawberry Foam',
    favoriteDrink: { temp: 'iced', milk: 'whole', sweetness: 'regular', topping: 'strawberry_foam', matchaScoops: 1 },
    patienceMult: 1.18,
    tipMult: 1.12,
    colors: { primary: '#FFFDF8', secondary: '#354A3E', accent: '#E56D78', cheek: '#F4B6C2', outfit: '#354A3E' },
  },
  {
    id: 'kiki',
    name: 'Kiki',
    species: 'Vinyl Cat',
    type: 'animal',
    personality: 'Hums lo-fi beats through headphones and respects precision.',
    favoriteLabel: 'Iced Matcha · Oat · Regular · Boba',
    favoriteDrink: { temp: 'iced', milk: 'oat', sweetness: 'regular', topping: 'boba', matchaScoops: 2 },
    patienceMult: 0.82,
    tipMult: 1.4,
    colors: { primary: '#4D5566', secondary: '#8CE0C4', accent: '#E8A598', cheek: '#EFA5B5', outfit: '#89D5BE' },
  },
  {
    id: 'ren',
    name: 'Ren',
    species: 'Painter',
    type: 'human',
    personality: 'Sketches foam art in a worn notebook while waiting cheerfully.',
    favoriteLabel: 'Hot Matcha · Oat · Extra Sweet · Strawberry Foam',
    favoriteDrink: { temp: 'hot', milk: 'oat', sweetness: 'extra', topping: 'strawberry_foam', matchaScoops: 1 },
    patienceMult: 1.12,
    tipMult: 1.35,
    colors: { primary: '#F5D4BC', secondary: '#40537A', accent: '#E6B86A', cheek: '#F0A89D', outfit: '#5D7B9D' },
  },
];

export function getCharacterById(id) {
  return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
}

/**
 * Shared expression renderer: happy, neutral, or upset eyes + mouth + cheeks + emotes.
 */
function renderFaceFeatures(expression, ink, cheekColor, cx, cy, scale = 1, eyeGap = 20) {
  const lx = cx - eyeGap * scale;
  const rx = cx + eyeGap * scale;
  const ey = cy - 4 * scale;
  const my = cy + 12 * scale;
  let eyes = '';
  let mouth = '';
  let emote = '';

  const cheekL = `<ellipse cx="${lx - 7 * scale}" cy="${ey + 11 * scale}" rx="${7.5 * scale}" ry="${4.5 * scale}" fill="${cheekColor}" opacity="0.82"/>`;
  const cheekR = `<ellipse cx="${rx + 7 * scale}" cy="${ey + 11 * scale}" rx="${7.5 * scale}" ry="${4.5 * scale}" fill="${cheekColor}" opacity="0.82"/>`;

  if (expression === 'happy') {
    eyes = `
      <path d="M${lx - 6 * scale},${ey + 2 * scale} Q${lx},${ey - 8 * scale} ${lx + 6 * scale},${ey + 2 * scale}" fill="none" stroke="${ink}" stroke-width="${3.4 * scale}" stroke-linecap="round"/>
      <path d="M${rx - 6 * scale},${ey + 2 * scale} Q${rx},${ey - 8 * scale} ${rx + 6 * scale},${ey + 2 * scale}" fill="none" stroke="${ink}" stroke-width="${3.4 * scale}" stroke-linecap="round"/>
    `;
    mouth = `<path d="M${cx - 8 * scale},${my - 2 * scale} Q${cx},${my + 8 * scale} ${cx + 8 * scale},${my - 2 * scale}" fill="none" stroke="${ink}" stroke-width="${3.2 * scale}" stroke-linecap="round"/>`;
    emote = `
      <g transform="translate(${cx + 50 * scale}, ${cy - 44 * scale})">
        <path d="M0,4 C-6,-4 -12,2 -6,9 L0,15 L6,9 C12,2 6,-4 0,4 Z" fill="#F28FA4" stroke="${ink}" stroke-width="1.8"/>
      </g>
    `;
  } else if (expression === 'upset') {
    eyes = `
      <path d="M${lx - 7 * scale},${ey - 7 * scale} L${lx + 6 * scale},${ey - 1 * scale}" stroke="${ink}" stroke-width="${3 * scale}" stroke-linecap="round"/>
      <path d="M${rx + 7 * scale},${ey - 7 * scale} L${rx - 6 * scale},${ey - 1 * scale}" stroke="${ink}" stroke-width="${3 * scale}" stroke-linecap="round"/>
      <circle cx="${lx}" cy="${ey + 4 * scale}" r="${3.6 * scale}" fill="${ink}"/>
      <circle cx="${rx}" cy="${ey + 4 * scale}" r="${3.6 * scale}" fill="${ink}"/>
    `;
    mouth = `<path d="M${cx - 8 * scale},${my + 5 * scale} Q${cx},${my - 4 * scale} ${cx + 8 * scale},${my + 5 * scale}" fill="none" stroke="${ink}" stroke-width="${3.2 * scale}" stroke-linecap="round"/>`;
    emote = `
      <g transform="translate(${cx + 48 * scale}, ${cy - 44 * scale})">
        <path d="M0,-6 C6,4 8,10 0,14 C-8,10 -6,4 0,-6 Z" fill="#9BD4EC" stroke="${ink}" stroke-width="1.8"/>
      </g>
    `;
  } else {
    eyes = `
      <circle cx="${lx}" cy="${ey}" r="${4.6 * scale}" fill="${ink}"/>
      <circle cx="${lx - 1.4 * scale}" cy="${ey - 1.6 * scale}" r="${1.7 * scale}" fill="#FFFFFF"/>
      <circle cx="${rx}" cy="${ey}" r="${4.6 * scale}" fill="${ink}"/>
      <circle cx="${rx - 1.4 * scale}" cy="${ey - 1.6 * scale}" r="${1.7 * scale}" fill="#FFFFFF"/>
    `;
    mouth = `<path d="M${cx - 5 * scale},${my} Q${cx},${my + 5 * scale} ${cx + 5 * scale},${my}" fill="none" stroke="${ink}" stroke-width="${2.9 * scale}" stroke-linecap="round"/>`;
  }

  return `${cheekL}${cheekR}${eyes}${mouth}${emote}`;
}

/**
 * Generates a unique, crisp 180×210 SVG portrait for any character & expression.
 */
export function buildCharacterSvg(character, expression = 'neutral') {
  const c = character.colors;
  const ink = '#2E3E31';
  let body = '';

  switch (character.id) {
    case 'mochi': // Sleepy Bamboo Panda
      body = `
        <circle cx="52" cy="64" r="19" fill="${c.secondary}" stroke="${ink}" stroke-width="3.5"/>
        <circle cx="128" cy="64" r="19" fill="${c.secondary}" stroke="${ink}" stroke-width="3.5"/>
        <!-- Body -->
        <ellipse cx="90" cy="178" rx="54" ry="44" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <path d="M48,148 Q90,174 132,148 L138,208 L42,208 Z" fill="${c.outfit}" stroke="${ink}" stroke-width="3.5"/>
        <!-- Scarf -->
        <path d="M56,140 Q90,158 124,140 L122,158 Q90,172 58,158 Z" fill="${c.accent}" stroke="${ink}" stroke-width="3"/>
        <rect x="102" y="152" width="16" height="32" rx="7" fill="${c.accent}" stroke="${ink}" stroke-width="3"/>
        <!-- Head -->
        <ellipse cx="90" cy="102" rx="52" ry="46" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <!-- Eye patches -->
        <ellipse cx="68" cy="99" rx="14" ry="12" transform="rotate(-12 68 99)" fill="${c.secondary}"/>
        <ellipse cx="112" cy="99" rx="14" ry="12" transform="rotate(12 112 99)" fill="${c.secondary}"/>
        <!-- Tiny nose -->
        <ellipse cx="90" cy="109" rx="5" ry="3.5" fill="${ink}"/>
        <!-- Panda leaf on head -->
        <path d="M90,56 C100,40 116,42 108,58 C102,62 94,60 90,56 Z" fill="${c.accent}" stroke="${ink}" stroke-width="2.6"/>
        ${renderFaceFeatures(expression, '#FFF9F0', c.cheek, 90, 104, 0.92, 22).replaceAll(`stroke="${ink}"`, `stroke="#FFFFFF"`).replaceAll(`fill="${ink}"`, `fill="#FFFFFF"`)}
      `;
      break;

    case 'yuzu': // Hyper Kitsune Fox
      body = `
        <!-- Fluffy tail peeking -->
        <path d="M126,184 Q170,165 158,125 Q138,144 118,162 Z" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <path d="M158,125 Q148,136 142,146 Q156,144 162,135 Z" fill="${c.secondary}"/>
        <!-- Tall pointed ears -->
        <path d="M44,82 L36,24 L78,60 Z" fill="${c.primary}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M48,74 L43,38 L70,62 Z" fill="${c.secondary}"/>
        <path d="M136,82 L144,24 L102,60 Z" fill="${c.primary}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M132,74 L137,38 L110,62 Z" fill="${c.secondary}"/>
        <!-- Body + apron -->
        <path d="M44,208 Q44,148 90,148 Q136,148 136,208 Z" fill="${c.outfit}" stroke="${ink}" stroke-width="3.5"/>
        <path d="M62,158 L118,158 L124,208 L56,208 Z" fill="${c.secondary}" stroke="${ink}" stroke-width="3"/>
        <!-- Collar + bell -->
        <path d="M60,146 Q90,158 120,146" fill="none" stroke="${c.accent}" stroke-width="7" stroke-linecap="round"/>
        <circle cx="90" cy="158" r="9" fill="#F6C951" stroke="${ink}" stroke-width="2.5"/>
        <!-- Angled fox head -->
        <path d="M36,104 Q44,60 90,58 Q136,60 144,104 Q122,142 90,146 Q58,142 36,104 Z" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <path d="M38,108 Q64,102 90,122 Q116,102 142,108 Q122,140 90,144 Q58,140 38,108 Z" fill="${c.secondary}"/>
        <ellipse cx="90" cy="112" rx="5.5" ry="4" fill="${ink}"/>
        ${renderFaceFeatures(expression, ink, c.cheek, 90, 102, 0.95, 22)}
      `;
      break;

    case 'sora': // Cloud Spirit
      body = `
        <!-- Floating shadow puffs -->
        <circle cx="50" cy="182" r="14" fill="${c.secondary}" stroke="${ink}" stroke-width="3"/>
        <circle cx="130" cy="176" r="12" fill="${c.secondary}" stroke="${ink}" stroke-width="3"/>
        <!-- Robe cloud body -->
        <path d="M46,202 Q36,162 62,144 L118,144 Q144,162 134,202 Q118,194 106,206 Q90,192 74,206 Q62,194 46,202 Z" fill="${c.outfit}" stroke="${ink}" stroke-width="3.5"/>
        <!-- Scalloped cloud head -->
        <circle cx="52" cy="108" r="28" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <circle cx="128" cy="108" r="28" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <circle cx="68" cy="76" r="28" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <circle cx="112" cy="76" r="28" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <circle cx="90" cy="68" r="26" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <ellipse cx="90" cy="104" rx="52" ry="38" fill="${c.primary}"/>
        <!-- Inner cover to hide inner outlines -->
        <ellipse cx="90" cy="102" rx="48" ry="36" fill="${c.primary}"/>
        <circle cx="68" cy="80" r="22" fill="${c.primary}"/>
        <circle cx="112" cy="80" r="22" fill="${c.primary}"/>
        <circle cx="90" cy="72" r="22" fill="${c.primary}"/>
        <!-- Pastel sky bow -->
        <path d="M74,140 L90,148 L74,158 Z" fill="${c.accent}" stroke="${ink}" stroke-width="2.5"/>
        <path d="M106,140 L90,148 L106,158 Z" fill="${c.accent}" stroke="${ink}" stroke-width="2.5"/>
        <circle cx="90" cy="148" r="5" fill="#FFF9F0" stroke="${ink}" stroke-width="2"/>
        <!-- Floating droplet -->
        <path d="M40,66 Q32,78 40,84 Q48,78 40,66 Z" fill="${c.accent}" stroke="${ink}" stroke-width="2"/>
        ${renderFaceFeatures(expression, ink, c.cheek, 90, 102, 0.96, 20)}
      `;
      break;

    case 'hana': // Human Florist Girl
      body = `
        <!-- Hair back -->
        <path d="M42,102 Q36,46 90,44 Q144,46 138,102 Q142,138 124,146 L56,146 Q38,138 42,102 Z" fill="${c.secondary}" stroke="${ink}" stroke-width="3.5"/>
        <!-- Cream tee + olive overalls -->
        <path d="M48,208 Q48,146 90,146 Q132,146 132,208 Z" fill="#FFF9F0" stroke="${ink}" stroke-width="3.5"/>
        <path d="M58,162 L122,162 L128,208 L52,208 Z" fill="${c.outfit}" stroke="${ink}" stroke-width="3.5"/>
        <rect x="64" y="148" width="11" height="22" rx="4" fill="${c.outfit}" stroke="${ink}" stroke-width="2.8"/>
        <rect x="105" y="148" width="11" height="22" rx="4" fill="${c.outfit}" stroke="${ink}" stroke-width="2.8"/>
        <circle cx="70" cy="166" r="3.5" fill="#E8C27A"/>
        <circle cx="110" cy="166" r="3.5" fill="#E8C27A"/>
        <!-- Neck & Face -->
        <rect x="80" y="132" width="20" height="18" rx="6" fill="${c.primary}" stroke="${ink}" stroke-width="3"/>
        <ellipse cx="90" cy="100" rx="40" ry="38" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <!-- Bob bangs -->
        <path d="M48,96 Q54,52 90,52 Q126,52 132,96 Q116,74 98,78 Q88,68 74,78 Q60,72 48,96 Z" fill="${c.secondary}" stroke="${ink}" stroke-width="3"/>
        <!-- Twin leaf hairclips -->
        <path d="M62,64 C48,50 40,66 56,72 Z" fill="${c.accent}" stroke="${ink}" stroke-width="2.4"/>
        <path d="M118,64 C132,50 140,66 124,72 Z" fill="#F2B6C1" stroke="${ink}" stroke-width="2.4"/>
        <!-- Round glasses -->
        <circle cx="72" cy="97" r="13" fill="rgba(255,255,255,0.22)" stroke="#8B6850" stroke-width="2.8"/>
        <circle cx="108" cy="97" r="13" fill="rgba(255,255,255,0.22)" stroke="#8B6850" stroke-width="2.8"/>
        <path d="M85,97 L95,97" stroke="#8B6850" stroke-width="2.8"/>
        ${renderFaceFeatures(expression, ink, c.cheek, 90, 100, 0.84, 21)}
      `;
      break;

    case 'kuro': // Rainy-Day Frog
      body = `
        <!-- Yellow rain cape -->
        <path d="M36,208 Q42,140 90,140 Q138,140 144,208 Z" fill="${c.outfit}" stroke="${ink}" stroke-width="3.5"/>
        <path d="M90,148 L90,208" stroke="${ink}" stroke-width="2.6"/>
        <circle cx="90" cy="162" r="7" fill="${c.accent}" stroke="${ink}" stroke-width="2.4"/>
        <!-- Big frog head with top eye bumps -->
        <circle cx="62" cy="70" r="21" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <circle cx="118" cy="70" r="21" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <ellipse cx="90" cy="108" rx="54" ry="40" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <!-- Fill seam between bumps & head -->
        <circle cx="62" cy="72" r="18" fill="${c.primary}"/>
        <circle cx="118" cy="72" r="18" fill="${c.primary}"/>
        <!-- Rain hood trim -->
        <path d="M38,130 Q90,152 142,130" fill="none" stroke="${c.secondary}" stroke-width="6" stroke-linecap="round"/>
        <!-- Cute frog eyes perched high -->
        ${expression === 'happy' ? `
          <path d="M54,72 Q62,62 70,72" fill="none" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/>
          <path d="M110,72 Q118,62 126,72" fill="none" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/>
          <path d="M76,112 Q90,124 104,112" fill="none" stroke="${ink}" stroke-width="3.4" stroke-linecap="round"/>
        ` : expression === 'upset' ? `
          <circle cx="62" cy="72" r="6" fill="${ink}"/>
          <circle cx="118" cy="72" r="6" fill="${ink}"/>
          <path d="M52,62 L72,68" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
          <path d="M128,62 L108,68" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
          <path d="M76,118 Q90,108 104,118" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>
        ` : `
          <circle cx="62" cy="70" r="6.5" fill="${ink}"/>
          <circle cx="60" cy="68" r="2.2" fill="#FFF"/>
          <circle cx="118" cy="70" r="6.5" fill="${ink}"/>
          <circle cx="116" cy="68" r="2.2" fill="#FFF"/>
          <path d="M78,114 Q90,120 102,114" fill="none" stroke="${ink}" stroke-width="3.2" stroke-linecap="round"/>
        `}
        <ellipse cx="52" cy="108" rx="9" ry="5" fill="${c.cheek}" opacity="0.85"/>
        <ellipse cx="128" cy="108" rx="9" ry="5" fill="${c.cheek}" opacity="0.85"/>
        <circle cx="84" cy="100" r="2" fill="${ink}"/>
        <circle cx="96" cy="100" r="2" fill="${ink}"/>
      `;
      break;

    case 'boba': // Capybara Baker
      body = `
        <!-- Body + blush gingham baker apron -->
        <path d="M36,208 Q36,136 90,136 Q144,136 144,208 Z" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <path d="M52,154 L128,154 L132,208 L48,208 Z" fill="${c.outfit}" stroke="${ink}" stroke-width="3.2"/>
        <line x1="72" y1="154" x2="72" y2="208" stroke="#FFFFFF" stroke-width="4" opacity="0.55"/>
        <line x1="108" y1="154" x2="108" y2="208" stroke="#FFFFFF" stroke-width="4" opacity="0.55"/>
        <!-- Tiny rounded ears -->
        <ellipse cx="52" cy="68" rx="10" ry="8" transform="rotate(-25 52 68)" fill="${c.secondary}" stroke="${ink}" stroke-width="3"/>
        <ellipse cx="128" cy="68" rx="10" ry="8" transform="rotate(25 128 68)" fill="${c.secondary}" stroke="${ink}" stroke-width="3"/>
        <!-- Capybara boxy rounded head -->
        <rect x="44" y="64" width="92" height="82" rx="34" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <!-- Large calm snout -->
        <ellipse cx="90" cy="118" rx="28" ry="20" fill="${c.secondary}" stroke="${ink}" stroke-width="2.6"/>
        <path d="M84,112 L90,117 L96,112" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>
        <!-- Puffy white chef toque -->
        <circle cx="72" cy="48" r="18" fill="#FFFDF8" stroke="${ink}" stroke-width="3"/>
        <circle cx="108" cy="48" r="18" fill="#FFFDF8" stroke="${ink}" stroke-width="3"/>
        <circle cx="90" cy="42" r="21" fill="#FFFDF8" stroke="${ink}" stroke-width="3"/>
        <rect x="60" y="54" width="60" height="16" rx="6" fill="#FFFDF8" stroke="${ink}" stroke-width="3"/>
        ${renderFaceFeatures(expression, ink, c.cheek, 90, 96, 0.9, 24).replace(/<path d="M.*?" fill="none" stroke="#2E3E31" stroke-width="(2\.9|3\.2).*?\/>/, '')}
      `;
      break;

    case 'lumi': // Lantern Spirit
      body = `
        <!-- Soft aura halo -->
        <circle cx="90" cy="100" r="64" fill="#FFE699" opacity="0.28"/>
        <!-- Tassel robe -->
        <path d="M52,208 L64,142 L116,142 L128,208 Z" fill="${c.outfit}" stroke="${ink}" stroke-width="3.5"/>
        <path d="M74,142 L90,174 L106,142" fill="#FFF0C2" stroke="${ink}" stroke-width="2.5"/>
        <!-- Teardrop lantern body-head -->
        <path d="M90,46 C126,56 138,88 132,120 C126,144 54,144 48,120 C42,88 54,56 90,46 Z" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <!-- Ribbing lines on lantern -->
        <path d="M68,54 Q58,96 68,136" fill="none" stroke="${c.secondary}" stroke-width="2.2" opacity="0.65"/>
        <path d="M112,54 Q122,96 112,136" fill="none" stroke="${c.secondary}" stroke-width="2.2" opacity="0.65"/>
        <!-- Brass lantern cap & hanging loop -->
        <path d="M82,36 Q90,22 98,36" fill="none" stroke="${c.accent}" stroke-width="3.5"/>
        <rect x="66" y="38" width="48" height="14" rx="7" fill="${c.accent}" stroke="${ink}" stroke-width="3"/>
        <rect x="70" y="136" width="40" height="10" rx="5" fill="${c.accent}" stroke="${ink}" stroke-width="2.8"/>
        <!-- Cute side wisps -->
        <circle cx="38" cy="126" r="6" fill="#FFE18A"/>
        <circle cx="144" cy="96" r="5" fill="#FFE18A"/>
        ${renderFaceFeatures(expression, ink, c.cheek, 90, 98, 0.94, 20)}
      `;
      break;

    case 'piko': // Skater Bunny
      body = `
        <!-- One upright ear, one floppy ear -->
        <ellipse cx="64" cy="40" rx="14" ry="34" transform="rotate(-10 64 40)" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <ellipse cx="64" cy="44" rx="7" ry="22" transform="rotate(-10 64 44)" fill="${c.accent}"/>
        <path d="M114,56 Q148,50 152,96 Q146,112 132,102 Q128,80 112,72 Z" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <!-- Sporty peach hoodie -->
        <path d="M40,208 Q44,142 90,142 Q136,142 140,208 Z" fill="${c.outfit}" stroke="${ink}" stroke-width="3.5"/>
        <path d="M78,144 L76,174" stroke="#FFF9F0" stroke-width="3.5" stroke-linecap="round"/>
        <path d="M102,144 L104,174" stroke="#FFF9F0" stroke-width="3.5" stroke-linecap="round"/>
        <!-- Heart-ish bunny head -->
        <ellipse cx="90" cy="102" rx="46" ry="42" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <!-- Lavender beanie -->
        <path d="M44,92 Q46,52 90,52 Q134,52 136,92 Z" fill="${c.secondary}" stroke="${ink}" stroke-width="3.5"/>
        <rect x="42" y="80" width="96" height="16" rx="8" fill="#C4A6E8" stroke="${ink}" stroke-width="3"/>
        <!-- Tiny pink Y nose -->
        <circle cx="90" cy="112" r="3.6" fill="${c.accent}"/>
        ${renderFaceFeatures(expression, ink, c.cheek, 90, 108, 0.9, 20)}
      `;
      break;

    case 'taro': // Bookworm Owl
      body = `
        <!-- Feather tufts -->
        <path d="M50,74 L38,44 L72,58 Z" fill="${c.primary}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M130,74 L142,44 L108,58 Z" fill="${c.primary}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/>
        <!-- Plump owl body + tweed vest -->
        <ellipse cx="90" cy="176" rx="54" ry="44" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <path d="M52,144 L128,144 L132,208 L48,208 Z" fill="${c.outfit}" stroke="${ink}" stroke-width="3.5"/>
        <path d="M74,144 L90,176 L106,144 Z" fill="${c.secondary}"/>
        <!-- Red bow tie -->
        <path d="M76,142 L90,150 L76,158 Z" fill="${c.accent}" stroke="${ink}" stroke-width="2.4"/>
        <path d="M104,142 L90,150 L104,158 Z" fill="${c.accent}" stroke="${ink}" stroke-width="2.4"/>
        <circle cx="90" cy="150" r="4.5" fill="${c.accent}" stroke="${ink}" stroke-width="2"/>
        <!-- Head -->
        <ellipse cx="90" cy="100" rx="50" ry="44" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <!-- Facial disc -->
        <ellipse cx="70" cy="100" rx="22" ry="20" fill="${c.secondary}"/>
        <ellipse cx="110" cy="100" rx="22" ry="20" fill="${c.secondary}"/>
        <!-- Beak -->
        <path d="M84,106 L96,106 L90,118 Z" fill="#E8B25E" stroke="${ink}" stroke-width="2.5"/>
        <!-- Round gold spectacles -->
        <circle cx="70" cy="96" r="15" fill="none" stroke="#C49A48" stroke-width="3"/>
        <circle cx="110" cy="96" r="15" fill="none" stroke="#C49A48" stroke-width="3"/>
        <line x1="85" y1="96" x2="95" y2="96" stroke="#C49A48" stroke-width="3"/>
        ${renderFaceFeatures(expression, ink, c.cheek, 90, 98, 0.85, 23).replace(/<path d="M.*?" fill="none" stroke="#2E3E31" stroke-width="(2\.9|3\.2).*?\/>/, '')}
      `;
      break;

    case 'nori': // Onigiri Mascot
      body = `
        <!-- Cute stubby waving arms -->
        <ellipse cx="32" cy="152" rx="14" ry="9" transform="rotate(-35 32 152)" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <ellipse cx="148" cy="144" rx="14" ry="9" transform="rotate(35 148 144)" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <!-- Rounded triangular rice ball body-head -->
        <path d="M90,42 C118,42 154,142 146,184 C140,204 40,204 34,184 C26,142 62,42 90,42 Z" fill="${c.primary}" stroke="${ink}" stroke-width="4"/>
        <!-- Crisp nori seaweed wrap -->
        <path d="M52,150 L128,150 L132,202 L48,202 Z" fill="${c.secondary}" stroke="${ink}" stroke-width="3.5"/>
        <!-- Little sesame speckles -->
        <ellipse cx="64" cy="88" rx="3" ry="1.8" transform="rotate(30 64 88)" fill="#555"/>
        <ellipse cx="118" cy="94" rx="3" ry="1.8" transform="rotate(-20 118 94)" fill="#555"/>
        <ellipse cx="102" cy="72" rx="2.6" ry="1.6" fill="#555"/>
        <!-- Pickled plum beret on top -->
        <ellipse cx="90" cy="46" rx="22" ry="12" fill="${c.accent}" stroke="${ink}" stroke-width="3"/>
        <circle cx="90" cy="34" r="4" fill="${c.accent}" stroke="${ink}" stroke-width="2.4"/>
        ${renderFaceFeatures(expression, ink, c.cheek, 90, 114, 0.96, 20)}
      `;
      break;

    case 'kiki': // Vinyl Cat Barista
      body = `
        <!-- Pointy cat ears (one notched!) -->
        <path d="M46,84 L42,36 L78,62 Z" fill="${c.primary}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M52,74 L49,49 L70,64 Z" fill="${c.accent}"/>
        <path d="M134,84 L138,36 L124,48 L120,40 L102,62 Z" fill="${c.primary}" stroke="${ink}" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M128,74 L130,52 L110,64 Z" fill="${c.accent}"/>
        <!-- Striped sweater -->
        <path d="M42,208 Q44,144 90,144 Q136,144 138,208 Z" fill="${c.outfit}" stroke="${ink}" stroke-width="3.5"/>
        <path d="M46,166 L134,166" stroke="#FFF9F0" stroke-width="6"/>
        <path d="M43,188 L137,188" stroke="#FFF9F0" stroke-width="6"/>
        <!-- Sleek cat face -->
        <ellipse cx="90" cy="104" rx="46" ry="40" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <!-- Whiskers -->
        <line x1="34" y1="104" x2="54" y2="108" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="34" y1="114" x2="54" y2="114" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="146" y1="104" x2="126" y2="108" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>
        <line x1="146" y1="114" x2="126" y2="114" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>
        <!-- Bright mint headphones -->
        <path d="M44,102 Q42,46 90,46 Q138,46 136,102" fill="none" stroke="${c.secondary}" stroke-width="7"/>
        <rect x="30" y="84" width="18" height="34" rx="9" fill="${c.secondary}" stroke="${ink}" stroke-width="3"/>
        <rect x="132" y="84" width="18" height="34" rx="9" fill="${c.secondary}" stroke="${ink}" stroke-width="3"/>
        <!-- Tiny white nose -->
        <ellipse cx="90" cy="110" rx="4" ry="2.8" fill="${c.accent}"/>
        ${renderFaceFeatures(expression, '#FFF9F0', c.cheek, 90, 102, 0.9, 20).replaceAll(`stroke="${ink}"`, `stroke="#FFFFFF"`).replaceAll(`fill="${ink}"`, `fill="#FFFFFF"`)}
      `;
      break;

    case 'ren': // Painter Human
      body = `
        <!-- Curly indigo hair back -->
        <circle cx="52" cy="88" r="20" fill="${c.secondary}" stroke="${ink}" stroke-width="3.2"/>
        <circle cx="128" cy="88" r="20" fill="${c.secondary}" stroke="${ink}" stroke-width="3.2"/>
        <!-- Cream sweater & paint-splattered denim apron -->
        <path d="M46,208 Q48,144 90,144 Q132,144 134,208 Z" fill="#FFF7EB" stroke="${ink}" stroke-width="3.5"/>
        <path d="M58,158 L122,158 L128,208 L52,208 Z" fill="${c.outfit}" stroke="${ink}" stroke-width="3.5"/>
        <!-- Paint splatters -->
        <circle cx="72" cy="182" r="5" fill="#F2B6C1"/>
        <circle cx="106" cy="190" r="4.5" fill="#F2D06B"/>
        <circle cx="88" cy="196" r="3.8" fill="#A5D29C"/>
        <!-- Neck & face -->
        <rect x="80" y="132" width="20" height="16" rx="6" fill="${c.primary}" stroke="${ink}" stroke-width="3"/>
        <ellipse cx="90" cy="100" rx="40" ry="38" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>
        <!-- Curly bangs -->
        <circle cx="62" cy="70" r="14" fill="${c.secondary}"/>
        <circle cx="82" cy="64" r="15" fill="${c.secondary}"/>
        <circle cx="104" cy="65" r="14" fill="${c.secondary}"/>
        <circle cx="122" cy="74" r="12" fill="${c.secondary}"/>
        <!-- Cream painter beret -->
        <ellipse cx="94" cy="48" rx="42" ry="18" transform="rotate(-8 94 48)" fill="#FBF0D9" stroke="${ink}" stroke-width="3.5"/>
        <circle cx="90" cy="30" r="5" fill="${c.accent}" stroke="${ink}" stroke-width="2.4"/>
        <!-- Freckles -->
        <circle cx="62" cy="107" r="1.6" fill="#C4836B"/>
        <circle cx="67" cy="111" r="1.6" fill="#C4836B"/>
        <circle cx="118" cy="107" r="1.6" fill="#C4836B"/>
        <circle cx="113" cy="111" r="1.6" fill="#C4836B"/>
        ${renderFaceFeatures(expression, ink, c.cheek, 90, 99, 0.88, 19)}
      `;
      break;

    default:
      body = `<circle cx="90" cy="100" r="46" fill="${c.primary}" stroke="${ink}" stroke-width="3.5"/>${renderFaceFeatures(expression, ink, c.cheek, 90, 100)}`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 210" width="180" height="210">${body}</svg>`;
}

/**
 * Converts an SVG string to a safe UTF-8 data URL (no CORS taint, works offline).
 */
export function svgToDataUrl(svgString) {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgString)}`;
}

/**
 * Preloads all 36 character textures (12 characters × 3 expressions) into Phaser's TextureManager.
 */
export function preloadCharacterTextures(scene, onDone) {
  const expressions = ['happy', 'neutral', 'upset'];
  const jobs = [];

  for (const ch of CHARACTERS) {
    for (const expr of expressions) {
      const key = `char_${ch.id}_${expr}`;
      if (scene.textures.exists(key)) continue;
      jobs.push({ key, url: svgToDataUrl(buildCharacterSvg(ch, expr)) });
    }
  }

  if (jobs.length === 0) {
    if (onDone) onDone();
    return;
  }

  let remaining = jobs.length;
  const finishOne = () => {
    remaining -= 1;
    if (remaining <= 0 && onDone) onDone();
  };

  for (const job of jobs) {
    const img = new Image();
    img.onload = () => {
      if (!scene.textures.exists(job.key)) {
        scene.textures.addImage(job.key, img);
      }
      finishOne();
    };
    img.onerror = () => finishOne();
    img.src = job.url;
  }
}

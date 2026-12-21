/**
 * assetsSvg.js
 * Hand-crafted procedural SVG prop illustrations for Komorebi Tea!
 * Provides realistic textured ice buckets, scoops with ice cubes inside,
 * matcha/hojicha/sakura tins, bamboo chashaku scoops holding powder mounds,
 * illustrated glass milk bottles & cartons, syrup pump bottles, and topping jars.
 * Used identically by both the Desktop Phaser 3 edition and the Mobile edition.
 */

import { INGREDIENTS } from './config.js';
import { svgToDataUrl } from './characters.js';

const INK = '#2E3E31';

/**
 * Stainless frosted ice bucket overflowing with glistening translucent ice cubes.
 */
export function buildIceBinSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 92" width="110" height="92">
    <!-- Shadow -->
    <ellipse cx="55" cy="82" rx="42" ry="7" fill="#2E3E31" opacity="0.16"/>
    <!-- Ice cubes mound peeking out top -->
    <g>
      <rect x="20" y="20" width="22" height="20" rx="5" transform="rotate(-14 31 30)" fill="#C6ECFA" stroke="#5D9CB5" stroke-width="2"/>
      <line x1="25" y1="24" x2="34" y2="23" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round"/>
      <rect x="40" y="13" width="24" height="22" rx="5" transform="rotate(8 52 24)" fill="#DAF4FC" stroke="#5D9CB5" stroke-width="2"/>
      <line x1="46" y1="18" x2="56" y2="17" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>
      <rect x="64" y="19" width="23" height="20" rx="5" transform="rotate(18 75 29)" fill="#BEE8F8" stroke="#5D9CB5" stroke-width="2"/>
      <line x1="69" y1="23" x2="77" y2="24" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
      <rect x="31" y="26" width="22" height="20" rx="5" transform="rotate(-6 42 36)" fill="#E5F8FE" stroke="#5D9CB5" stroke-width="2"/>
      <rect x="52" y="25" width="22" height="20" rx="5" transform="rotate(-10 63 35)" fill="#CBEFFC" stroke="#5D9CB5" stroke-width="2"/>
      <line x1="57" y1="29" x2="66" y2="28" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>
    </g>
    <!-- Frosted stainless steel bucket -->
    <path d="M16,36 L94,36 L86,78 Q85,82 79,82 L31,82 Q25,82 24,78 Z" fill="#E3EDF2" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>
    <!-- Metallic shading bands -->
    <path d="M22,38 L36,38 L34,79 L28,79 Z" fill="#FFFFFF" opacity="0.7"/>
    <path d="M72,38 L88,38 L82,79 L69,79 Z" fill="#B7CBD6" opacity="0.55"/>
    <!-- Frosty rim -->
    <ellipse cx="55" cy="36" rx="40" ry="7" fill="none" stroke="${INK}" stroke-width="2.8"/>
    <ellipse cx="55" cy="36" rx="37" ry="4.5" fill="none" stroke="#FFFFFF" stroke-width="2" opacity="0.7"/>
    <!-- Condensation droplets -->
    <circle cx="46" cy="56" r="2.2" fill="#FFFFFF"/>
    <circle cx="62" cy="64" r="2" fill="#FFFFFF"/>
    <circle cx="52" cy="70" r="1.6" fill="#B2CEDD"/>
    <!-- Tiny ice snowflake emblem -->
    <text x="55" y="64" text-anchor="middle" font-family="Nunito, sans-serif" font-size="11" font-weight="800" fill="#4C7488">ICE</text>
  </svg>`;
}

/**
 * Silver metal ice scoop — with glistening ice cubes loaded inside when `loaded=true`!
 */
export function buildIceScoopSvg(loaded = true) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 64" width="110" height="64">
    <!-- Handle -->
    <rect x="66" y="28" width="38" height="10" rx="5" fill="#C9D7DF" stroke="${INK}" stroke-width="2.6"/>
    <line x1="72" y1="31" x2="98" y2="31" stroke="#FFFFFF" stroke-width="2" opacity="0.8"/>
    <!-- Scoop basin back -->
    <path d="M12,30 C12,12 52,12 68,26 L68,42 C52,52 14,50 12,30 Z" fill="#CFDDE5" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    ${
      loaded
        ? `<!-- Visible ice cubes nestled INSIDE the scoop! -->
      <rect x="20" y="18" width="16" height="15" rx="4" transform="rotate(-18 28 25)" fill="#CFF0FC" stroke="#5395B0" stroke-width="1.8"/>
      <line x1="24" y1="21" x2="31" y2="20" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="35" y="14" width="17" height="16" rx="4" transform="rotate(10 43 22)" fill="#E4F7FE" stroke="#5395B0" stroke-width="1.8"/>
      <line x1="40" y1="18" x2="47" y2="17" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="28" y="26" width="15" height="14" rx="4" transform="rotate(6 35 33)" fill="#BFE7F7" stroke="#5395B0" stroke-width="1.6"/>
      <rect x="46" y="23" width="14" height="14" rx="3.5" transform="rotate(-10 53 30)" fill="#DAF3FC" stroke="#5395B0" stroke-width="1.6"/>`
        : ''
    }
    <!-- Scoop lip highlight -->
    <path d="M14,34 C24,48 52,48 66,38" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.8"/>
  </svg>`;
}

/**
 * Illustrated ceremonial tea caddy tin filled with textured matcha/hojicha/sakura powder.
 */
export function buildTeaTinSvg(baseId = 'matcha') {
  const b = INGREDIENTS.bases[baseId] || INGREDIENTS.bases.matcha;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 94" width="88" height="94">
    <ellipse cx="44" cy="85" rx="30" ry="6" fill="#2E3E31" opacity="0.15"/>
    <!-- Powder mound rising above open tin rim -->
    <ellipse cx="44" cy="24" rx="26" ry="12" fill="${b.powderColor}" stroke="${INK}" stroke-width="2.2"/>
    <path d="M24,24 Q44,4 64,24" fill="${b.powderColor}" stroke="${INK}" stroke-width="2"/>
    <circle cx="38" cy="18" r="2.2" fill="${b.foamColor}"/>
    <circle cx="50" cy="20" r="2" fill="${b.foamColor}"/>
    <circle cx="44" cy="14" r="1.8" fill="${b.foamColor}"/>
    <!-- Tin body -->
    <rect x="16" y="26" width="56" height="58" rx="10" fill="${b.tinColor}" stroke="${INK}" stroke-width="3"/>
    <rect x="21" y="29" width="10" height="52" rx="4" fill="#FFFFFF" opacity="0.2"/>
    <!-- Cream paper label band -->
    <rect x="17" y="42" width="54" height="28" fill="${b.tinAccent}" stroke="${INK}" stroke-width="1.8"/>
    <text x="44" y="59" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="11" font-weight="700" fill="${INK}">${b.shortLabel}</text>
    <text x="44" y="67" text-anchor="middle" font-family="Nunito, sans-serif" font-size="7.5" font-weight="800" fill="#5F4E43">POWDER</text>
    <!-- Open rim ellipse -->
    <ellipse cx="44" cy="27" rx="28" ry="6" fill="none" stroke="${INK}" stroke-width="2.5"/>
  </svg>`;
}

/**
 * Curved bamboo chashaku tea scoop carrying a vibrant mound of matcha/hojicha/sakura powder.
 */
export function buildTeaScoopSvg(baseId = 'matcha', loaded = true) {
  const b = INGREDIENTS.bases[baseId] || INGREDIENTS.bases.matcha;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 56" width="110" height="56">
    <!-- Curved bamboo chashaku stick -->
    <path d="M12,34 Q30,44 50,36 L100,26 Q104,25 103,20 Q102,16 97,17 L48,27 Q28,33 14,26 Q8,26 12,34 Z" fill="#E3C184" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <line x1="56" y1="29" x2="96" y2="21" stroke="#FFF4D8" stroke-width="1.6" opacity="0.7"/>
    ${
      loaded
        ? `<!-- Fluffy mound of vibrant tea powder on scoop tip -->
      <path d="M12,30 Q18,12 36,15 Q48,18 46,32 Q28,38 12,30 Z" fill="${b.powderColor}" stroke="${INK}" stroke-width="2"/>
      <circle cx="26" cy="21" r="2.6" fill="${b.foamColor}"/>
      <circle cx="34" cy="23" r="2" fill="${b.foamColor}"/>
      <circle cx="21" cy="26" r="1.8" fill="${b.foamColor}"/>`
        : ''
    }
  </svg>`;
}

/**
 * Illustrated glass milk bottle OR cozy pastel carton depending on milk type!
 */
export function buildMilkBottleSvg(milkId = 'whole') {
  const m = INGREDIENTS.milks[milkId] || INGREDIENTS.milks.whole;
  if (m.shape === 'carton') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 74 102" width="74" height="102">
      <ellipse cx="37" cy="94" rx="26" ry="5" fill="#2E3E31" opacity="0.14"/>
      <!-- Gabled carton roof -->
      <path d="M15,30 L27,12 L47,12 L59,30 Z" fill="${m.bottleAccent}" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
      <rect x="27" y="8" width="20" height="8" rx="3" fill="${m.capColor}" stroke="${INK}" stroke-width="2.2"/>
      <!-- Spout cap -->
      <circle cx="48" cy="23" r="5" fill="#FFFDF8" stroke="${INK}" stroke-width="2"/>
      <!-- Body -->
      <rect x="14" y="30" width="46" height="62" rx="8" fill="${m.color}" stroke="${INK}" stroke-width="2.8"/>
      <!-- Accent stripe & glossy side -->
      <rect x="15" y="48" width="44" height="26" fill="${m.bottleAccent}" opacity="0.88"/>
      <rect x="18" y="33" width="8" height="55" rx="3" fill="#FFFFFF" opacity="0.38"/>
      <!-- Cute milk droplet emblem -->
      <path d="M37,35 Q31,42 37,45 Q43,42 37,35 Z" fill="${m.bottleAccent}"/>
      <text x="37" y="65" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="11" font-weight="700" fill="#FFFFFF">${m.shortLabel}</text>
      <text x="37" y="83" text-anchor="middle" font-family="Nunito, sans-serif" font-size="8.5" font-weight="800" fill="${INK}">MILK</text>
    </svg>`;
  }

  // Classic curved glass milk bottle
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 74 102" width="74" height="102">
    <ellipse cx="37" cy="94" rx="23" ry="5" fill="#2E3E31" opacity="0.14"/>
    <!-- Glass bottle silhouette -->
    <path d="M26,18 L48,18 L48,30 Q60,40 60,54 L60,84 Q60,92 50,92 L24,92 Q14,92 14,84 L14,54 Q14,40 26,30 Z" fill="#EDF6FA" stroke="${INK}" stroke-width="2.8" stroke-linejoin="round"/>
    <!-- Cream milk liquid inside -->
    <path d="M17,50 Q37,45 57,50 L57,83 Q57,89 49,89 L25,89 Q17,89 17,83 Z" fill="${m.color}"/>
    <!-- Pastel neck ribbon & label -->
    <rect x="17" y="57" width="40" height="22" rx="4" fill="${m.bottleAccent}" opacity="0.92"/>
    <text x="37" y="72" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-size="10.5" font-weight="700" fill="#FFFFFF">${m.shortLabel}</text>
    <!-- Glossy glass streak -->
    <path d="M22,42 Q20,62 22,82" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity="0.72"/>
    <!-- Cap -->
    <rect x="23" y="9" width="28" height="11" rx="4" fill="${m.capColor}" stroke="${INK}" stroke-width="2.5"/>
  </svg>`;
}

/**
 * Glass syrup pump bottle (Cane, Honey, Brown Sugar, Maple, Sakura).
 */
export function buildSyrupBottleSvg(syrupId = 'honey') {
  const s = INGREDIENTS.syrups[syrupId] || INGREDIENTS.syrups.cane;
  if (syrupId === 'none') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 88" width="60" height="88">
      <circle cx="30" cy="48" r="22" fill="#EFE7DA" stroke="${INK}" stroke-width="2.4" stroke-dasharray="5 4"/>
      <text x="30" y="52" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="12" font-weight="700" fill="${INK}">0%</text>
    </svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 88" width="60" height="88">
    <ellipse cx="30" cy="82" rx="19" ry="4" fill="#2E3E31" opacity="0.14"/>
    <!-- Pump nozzle -->
    <path d="M27,18 L27,10 L14,10 L14,14 L23,14 L23,18 Z" fill="#FFFDF8" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
    <rect x="22" y="18" width="16" height="8" rx="3" fill="${s.labelColor}" stroke="${INK}" stroke-width="2"/>
    <!-- Rounded syrup bottle -->
    <path d="M21,26 L39,26 Q49,34 49,48 L49,74 Q49,81 41,81 L19,81 Q11,81 11,74 L11,48 Q11,34 21,26 Z" fill="${s.bottleColor}" stroke="${INK}" stroke-width="2.6"/>
    <!-- Syrup fill shading -->
    <rect x="14" y="42" width="32" height="36" rx="6" fill="${s.color}" opacity="0.9"/>
    <rect x="14" y="50" width="32" height="17" fill="#FFFDF8" stroke="${INK}" stroke-width="1.5"/>
    <text x="30" y="62" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="8.2" font-weight="700" fill="${s.labelColor}">${s.shortLabel}</text>
    <line x1="17" y1="36" x2="17" y2="74" stroke="#FFFFFF" stroke-width="2.5" stroke-linecap="round" opacity="0.5"/>
  </svg>`;
}

/**
 * Illustrated topping jar / piping bag / shaker depending on topping kind.
 */
export function buildToppingPropSvg(toppingId = 'strawberry_foam') {
  const t = INGREDIENTS.toppings[toppingId] || INGREDIENTS.toppings.none;
  if (t.id === 'none') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 70" width="64" height="70">
      <circle cx="32" cy="36" r="22" fill="#F6EFE5" stroke="${INK}" stroke-width="2.4" stroke-dasharray="5 4"/>
      <text x="32" y="40" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="11" font-weight="700" fill="${INK}">None</text>
    </svg>`;
  }

  if (t.kind === 'drizzle') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 70" width="64" height="70">
      <ellipse cx="32" cy="64" rx="18" ry="4" fill="#2E3E31" opacity="0.14"/>
      <!-- Squeeze tip -->
      <path d="M27,18 L32,6 L37,18 Z" fill="${t.color}" stroke="${INK}" stroke-width="2.2"/>
      <!-- Squeeze bottle -->
      <rect x="17" y="18" width="30" height="44" rx="10" fill="${t.color}" stroke="${INK}" stroke-width="2.6"/>
      <rect x="18" y="34" width="28" height="16" fill="#FFFDF8" opacity="0.9"/>
      <text x="32" y="45" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="9" font-weight="700" fill="${INK}">${t.shortLabel}</text>
      <line x1="22" y1="24" x2="22" y2="56" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/>
    </svg>`;
  }

  if (t.kind === 'dust') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 70" width="64" height="70">
      <ellipse cx="32" cy="64" rx="18" ry="4" fill="#2E3E31" opacity="0.14"/>
      <!-- Glass spice shaker with holes -->
      <rect x="19" y="10" width="26" height="12" rx="5" fill="#D5DEE3" stroke="${INK}" stroke-width="2.4"/>
      <circle cx="26" cy="14" r="1.5" fill="${INK}"/><circle cx="32" cy="14" r="1.5" fill="${INK}"/><circle cx="38" cy="14" r="1.5" fill="${INK}"/>
      <rect x="16" y="22" width="32" height="40" rx="10" fill="#FFFDF8" stroke="${INK}" stroke-width="2.6"/>
      <rect x="19" y="32" width="26" height="27" rx="6" fill="${t.color}"/>
      <text x="32" y="47" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="8.2" font-weight="700" fill="${INK}">${t.shortLabel}</text>
    </svg>`;
  }

  if (t.kind === 'pearls') {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 70" width="64" height="70">
      <ellipse cx="32" cy="64" rx="20" ry="4" fill="#2E3E31" opacity="0.14"/>
      <!-- Round clear glass jar filled with pearls/jelly -->
      <rect x="14" y="20" width="36" height="42" rx="12" fill="#F7EFE7" stroke="${INK}" stroke-width="2.6"/>
      <circle cx="24" cy="52" r="5.5" fill="${t.color}" stroke="${t.stroke}" stroke-width="1.2"/>
      <circle cx="34" cy="54" r="5.5" fill="${t.color}" stroke="${t.stroke}" stroke-width="1.2"/>
      <circle cx="42" cy="50" r="5.2" fill="${t.color}" stroke="${t.stroke}" stroke-width="1.2"/>
      <circle cx="27" cy="43" r="5.2" fill="${t.color}" stroke="${t.stroke}" stroke-width="1.2"/>
      <circle cx="38" cy="42" r="5" fill="${t.color}" stroke="${t.stroke}" stroke-width="1.2"/>
      <ellipse cx="32" cy="21" rx="18" ry="5" fill="#EDE0CF" stroke="${INK}" stroke-width="2.2"/>
      <!-- Little silver ladle handle -->
      <line x1="40" y1="22" x2="52" y2="8" stroke="#9EB0BA" stroke-width="4" stroke-linecap="round"/>
      <text x="32" y="34" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="9" font-weight="700" fill="${INK}">${t.shortLabel}</text>
    </svg>`;
  }

  // Foam / Cream bowl with fluffy textured peaks
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 70" width="64" height="70">
    <ellipse cx="32" cy="64" rx="20" ry="4" fill="#2E3E31" opacity="0.14"/>
    <!-- Fluffy mound -->
    <circle cx="23" cy="30" r="10" fill="${t.color}" stroke="${t.stroke}" stroke-width="1.8"/>
    <circle cx="41" cy="30" r="10" fill="${t.color}" stroke="${t.stroke}" stroke-width="1.8"/>
    <circle cx="32" cy="22" r="12" fill="${t.color}" stroke="${t.stroke}" stroke-width="1.8"/>
    <!-- Cream ceramic ramekin -->
    <path d="M12,32 L52,32 L46,60 Q45,63 40,63 L24,63 Q19,63 18,60 Z" fill="#FFF9F0" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
    <text x="32" y="51" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="9" font-weight="700" fill="${INK}">${t.shortLabel}</text>
  </svg>`;
}

/**
 * Preloads all illustrated prop SVG textures into Phaser's TextureManager.
 */
export function preloadPropTextures(scene, onDone) {
  const jobs = [
    { key: 'prop_ice_bin', url: svgToDataUrl(buildIceBinSvg()) },
    { key: 'prop_ice_scoop_loaded', url: svgToDataUrl(buildIceScoopSvg(true)) },
    { key: 'prop_ice_scoop_empty', url: svgToDataUrl(buildIceScoopSvg(false)) },
  ];

  for (const id of Object.keys(INGREDIENTS.bases)) {
    jobs.push({ key: `prop_tin_${id}`, url: svgToDataUrl(buildTeaTinSvg(id)) });
    jobs.push({ key: `prop_tea_scoop_${id}`, url: svgToDataUrl(buildTeaScoopSvg(id, true)) });
  }
  for (const id of Object.keys(INGREDIENTS.milks)) {
    jobs.push({ key: `prop_milk_${id}`, url: svgToDataUrl(buildMilkBottleSvg(id)) });
  }
  for (const id of Object.keys(INGREDIENTS.syrups)) {
    jobs.push({ key: `prop_syrup_${id}`, url: svgToDataUrl(buildSyrupBottleSvg(id)) });
  }
  for (const id of Object.keys(INGREDIENTS.toppings)) {
    jobs.push({ key: `prop_top_${id}`, url: svgToDataUrl(buildToppingPropSvg(id)) });
  }

  let left = jobs.filter((j) => !scene.textures.exists(j.key)).length;
  if (left === 0) {
    if (onDone) onDone();
    return;
  }

  for (const j of jobs) {
    if (scene.textures.exists(j.key)) continue;
    const img = new Image();
    img.onload = () => {
      if (!scene.textures.exists(j.key)) scene.textures.addImage(j.key, img);
      left -= 1;
      if (left <= 0 && onDone) onDone();
    };
    img.onerror = () => {
      left -= 1;
      if (left <= 0 && onDone) onDone();
    };
    img.src = j.url;
  }
}

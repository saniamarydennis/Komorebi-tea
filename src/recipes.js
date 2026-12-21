/**
 * recipes.js
 * Expanded Recipe Book & Secret Menu discovery system (12 Classic + 10 Secret Menu drinks)
 * across 3 tea bases, 8 milks, 6 syrups, and 12 toppings!
 */

import { INGREDIENTS } from './config.js';
import { matchesRecipeCombo } from './drinkBuilder.js';

export const CLASSIC_RECIPES = [
  { id: 'c_matcha_hot', name: 'Classic Hot Matcha', required: [], combo: { base: 'matcha', temp: 'hot', milk: 'whole', syrup: 'cane', sweetness: 'light', topping: 'none', matchaScoops: 1 }, note: 'Velvety ceremonial matcha and steamed milk with a touch of cane syrup.', color: '#79B16C' },
  { id: 'c_iced_berry', name: 'Strawberry Cloud Matcha', required: [], combo: { base: 'matcha', temp: 'iced', milk: 'whole', syrup: 'cane', sweetness: 'regular', topping: 'strawberry_foam', matchaScoops: 1 }, note: 'Blush berry foam floating smoothly over cool Uji green tea.', color: '#F2B6C1' },
  { id: 'c_hojicha_boba', name: 'Roasted Amber Boba', required: [], combo: { base: 'hojicha', temp: 'iced', milk: 'soy', syrup: 'brown_sugar', sweetness: 'regular', topping: 'boba', matchaScoops: 1 }, note: 'Deep brown sugar pearls swirled beneath toasty hojicha.', color: '#B07D54' },
  { id: 'c_sakura_breeze', name: 'Sakura Spring Breeze', required: [], combo: { base: 'sakura_tea', temp: 'iced', milk: 'almond', syrup: 'sakura_syrup', sweetness: 'light', topping: 'vanilla_foam', matchaScoops: 1 }, note: 'Floral pink sakura blend topped with salted vanilla cold foam.', color: '#E99FB4' },
  { id: 'c_maple_hojicha', name: 'Maple Hearth Hojicha', required: [], combo: { base: 'hojicha', temp: 'hot', milk: 'oat', syrup: 'maple', sweetness: 'extra', topping: 'whipped_cream', matchaScoops: 1 }, note: 'Cozy autumn mug bursting with maple aroma and whipped cream.', color: '#C6854B' },
  { id: 'c_yuzu_coco', name: 'Yuzu Coconut Chill', required: [], combo: { base: 'matcha', temp: 'iced', milk: 'coconut', syrup: 'honey', sweetness: 'light', topping: 'yuzu_drizzle', matchaScoops: 1 }, note: 'Tropical coconut milk lifted by sunny golden citrus honey.', color: '#E8C55A' },
  { id: 'c_pistachio_mug', name: 'Pistachio Velvet Mug', required: [], combo: { base: 'matcha', temp: 'hot', milk: 'almond', syrup: 'honey', sweetness: 'regular', topping: 'pistachio', matchaScoops: 1 }, note: 'Nutty green pistachio crunch dusted over warm honey matcha.', color: '#98BD73' },
  { id: 'c_kinako_oat', name: 'Kinako Caramel Latte', required: [], combo: { base: 'hojicha', temp: 'hot', milk: 'oat', syrup: 'brown_sugar', sweetness: 'regular', topping: 'kinako', matchaScoops: 1 }, note: 'Toasted soybean powder over velvety roasted tea.', color: '#CFA66E' },
  { id: 'c_hokkaido_dream', name: 'Hokkaido Pistachio Dream', required: ['milk_hokkaido'], combo: { base: 'matcha', temp: 'iced', milk: 'hokkaido', syrup: 'cane', sweetness: 'regular', topping: 'pistachio', matchaScoops: 2 }, note: 'Ultra-creamy pasture milk paired with double matcha.', color: '#83B478' },
  { id: 'c_rose_velvet', name: 'Rose Petal Velvet', required: ['milk_rose_milk', 'topping_sakura_petals'], combo: { base: 'sakura_tea', temp: 'iced', milk: 'rose_milk', syrup: 'sakura_syrup', sweetness: 'regular', topping: 'sakura_petals', matchaScoops: 1 }, note: 'A pink botanical daydream sprinkled with blossom petals.', color: '#E88AA3' },
  { id: 'c_lychee_mist', name: 'Lychee Garden Mist', required: ['topping_crystal_jelly'], combo: { base: 'matcha', temp: 'iced', milk: 'coconut', syrup: 'cane', sweetness: 'light', topping: 'crystal_jelly', matchaScoops: 1 }, note: 'Crisp translucent jelly cubes bouncing inside green tea.', color: '#96CEDB' },
  { id: 'c_gelato_float', name: 'Island Gelato Float', required: ['milk_macadamia', 'topping_matcha_scoop'], combo: { base: 'hojicha', temp: 'iced', milk: 'macadamia', syrup: 'maple', sweetness: 'regular', topping: 'matcha_scoop', matchaScoops: 1 }, note: 'Dessert in a glass topped with rich chilled matcha gelato.', color: '#7BB26E' },
];

export const SECRET_RECIPES = [
  { id: 'secret_zen_pure', name: 'Midnight Zen Ceremony', hint: 'Pure warmth: hot matcha, whole milk, unsweetened (0%), double scoop, no topping.', combo: { base: 'matcha', temp: 'hot', milk: 'whole', sweetness: 'none', topping: 'none', matchaScoops: 2 }, bonusCoins: 18, lore: 'An old Kyoto tea-master ritual for calm evening reflection.', color: '#4F774B' },
  { id: 'secret_hanami_float', name: 'Hanami Blossom Float', hint: 'Spring festival: iced sakura blend, coconut milk, sakura syrup (regular), strawberry foam, double scoop.', combo: { base: 'sakura_tea', temp: 'iced', milk: 'coconut', syrup: 'sakura_syrup', sweetness: 'regular', topping: 'strawberry_foam', matchaScoops: 2 }, bonusCoins: 24, lore: 'Pink clouds layered over fragrant blossoms in full bloom.', color: '#EA9CB0' },
  { id: 'secret_midnight_boba', name: 'Vinyl Midnight Boba', hint: 'Kiki’s studio fuel: iced hojicha, soy milk, brown sugar (extra), boba, double scoop.', combo: { base: 'hojicha', temp: 'iced', milk: 'soy', syrup: 'brown_sugar', sweetness: 'extra', topping: 'boba', matchaScoops: 2 }, bonusCoins: 24, lore: 'Caramel pearls keeping the night shift lo-fi beat alive.', color: '#7C5338' },
  { id: 'secret_honey_meadow', name: 'Honeycomb Oat Velvet', hint: 'Warm hug: hot matcha, oat milk, wildflower honey (extra), vanilla foam.', combo: { base: 'matcha', temp: 'hot', milk: 'oat', syrup: 'honey', sweetness: 'extra', topping: 'vanilla_foam', matchaScoops: 1 }, bonusCoins: 22, lore: 'Tastes like toasted honey oat biscuits dipped in warm tea.', color: '#E8B75D' },
  { id: 'secret_sunbeam_yuzu', name: 'Komorebi Sunbeam', hint: 'Our namesake: iced matcha, almond milk, honey (light), yuzu drizzle.', combo: { base: 'matcha', temp: 'iced', milk: 'almond', syrup: 'honey', sweetness: 'light', topping: 'yuzu_drizzle', matchaScoops: 1 }, bonusCoins: 25, lore: 'Sunlight filtering gently through emerald Uji tea leaves.', color: '#F2C94C' },
  { id: 'secret_autumn_maple', name: 'Toasted Forest Hearth', hint: 'Autumn favorite: hot hojicha, almond milk, maple syrup (regular), kinako dust.', combo: { base: 'hojicha', temp: 'hot', milk: 'almond', syrup: 'maple', sweetness: 'regular', topping: 'kinako', matchaScoops: 1 }, bonusCoins: 24, lore: 'Smells softly of golden leaves and warm roasted chestnuts.', color: '#C1844F' },
  { id: 'secret_emerald_pistachio', name: 'Emerald Crunch Cloud', hint: 'Nutty green delight: iced matcha, oat milk, cane syrup (regular), pistachio crunch, double scoop.', combo: { base: 'matcha', temp: 'iced', milk: 'oat', syrup: 'cane', sweetness: 'regular', topping: 'pistachio', matchaScoops: 2 }, bonusCoins: 26, lore: 'Velvet foam dusted brightly with crushed emerald pistachios.', color: '#88BA72' },
  { id: 'secret_sakura_hearth', name: 'Whispering Petal Mug', hint: 'Cozy blossom: hot sakura blend, soy milk, honey (light), whipped cream.', combo: { base: 'sakura_tea', temp: 'hot', milk: 'soy', syrup: 'honey', sweetness: 'light', topping: 'whipped_cream', matchaScoops: 1 }, bonusCoins: 22, lore: 'A tender floral mug favored on breezy rainy afternoons.', color: '#E6A0B5' },
  { id: 'secret_imperial_rose', name: 'Imperial Rose Fantasy', hint: 'Unlock Rose Milk & Sakura Petals: iced sakura blend, rose milk, sakura syrup (extra), sakura petals.', combo: { base: 'sakura_tea', temp: 'iced', milk: 'rose_milk', syrup: 'sakura_syrup', sweetness: 'extra', topping: 'sakura_petals', matchaScoops: 1 }, bonusCoins: 34, lore: 'Triple blossom elegance brewed only for royal tea lovers.', color: '#E57C99' },
  { id: 'secret_white_cloud', name: 'Snowcap Hokkaido', hint: 'Unlock Hokkaido Milk & White Choco: hot matcha, hokkaido milk, honey (regular), white choco curls.', combo: { base: 'matcha', temp: 'hot', milk: 'hokkaido', syrup: 'honey', sweetness: 'regular', topping: 'white_choco', matchaScoops: 1 }, bonusCoins: 34, lore: 'Soft winter snow melting gently across vibrant jade foam.', color: '#EFE1C6' },
];

export function checkSecretDiscovery(drink, discoveredIds = []) {
  for (const recipe of SECRET_RECIPES) {
    if (discoveredIds.includes(recipe.id)) continue;
    if (matchesRecipeCombo(drink, recipe.combo)) return recipe;
  }
  return null;
}

export function getClassicRecipesWithStatus(unlockedIngredients = []) {
  return CLASSIC_RECIPES.map((r) => ({
    ...r,
    unlocked: r.required.every((req) => unlockedIngredients.includes(req)),
  }));
}

export function describeRecipeCombo(combo) {
  const temp = combo.temp === 'iced' ? 'Iced' : 'Hot';
  const base = INGREDIENTS.bases[combo.base || 'matcha']?.shortLabel || 'Matcha';
  const scoop = combo.matchaScoops === 2 ? '2x' : '1x';
  const milk = INGREDIENTS.milks[combo.milk]?.label || combo.milk;
  const syrup = combo.syrup && combo.syrup !== 'none' ? `${INGREDIENTS.syrups[combo.syrup]?.label} (${combo.sweetness})` : 'Unsweetened';
  const top = combo.topping && combo.topping !== 'none' ? INGREDIENTS.toppings[combo.topping]?.label : 'No Topping';
  return `${temp} · ${scoop} ${base} · ${milk} · ${syrup} · ${top}`;
}

export function buildRecipeDrinkSvg(combo, accentColor = '#7BA972') {
  const isIced = combo.temp === 'iced';
  const milkColor = INGREDIENTS.milks[combo.milk]?.color || '#FFFBF2';
  const baseColor = INGREDIENTS.bases[combo.base || 'matcha']?.powderColor || accentColor;
  const top = combo.topping;
  let toppingSvg = '';
  if (top === 'strawberry_foam') toppingSvg = `<path d="M21,28 Q26,20 34,23 Q42,19 49,28 Z" fill="#F5B6C6" stroke="#2E3E31" stroke-width="2"/>`;
  else if (top === 'vanilla_foam') toppingSvg = `<path d="M21,28 Q28,21 35,23 Q42,20 49,28 Z" fill="#FAF0D8" stroke="#2E3E31" stroke-width="2"/>`;
  else if (top === 'whipped_cream' || top === 'matcha_scoop') toppingSvg = `<path d="M22,29 Q24,18 35,16 Q46,18 48,29 Z" fill="${top === 'matcha_scoop' ? '#7BB26E' : '#FFF'}" stroke="#2E3E31" stroke-width="2"/>`;
  else if (top === 'boba' || top === 'crystal_jelly') toppingSvg = `<circle cx="28" cy="54" r="3" fill="${top === 'boba' ? '#4C2E26' : '#C6ECF5'}"/><circle cx="35" cy="55" r="3" fill="${top === 'boba' ? '#4C2E26' : '#C6ECF5'}"/><circle cx="42" cy="54" r="3" fill="${top === 'boba' ? '#4C2E26' : '#C6ECF5'}"/>`;
  else if (top === 'yuzu_drizzle') toppingSvg = `<path d="M23,29 Q29,34 35,29 Q41,34 47,29" fill="none" stroke="#F4C744" stroke-width="3.2" stroke-linecap="round"/>`;
  else if (top === 'kinako' || top === 'pistachio' || top === 'white_choco' || top === 'sakura_petals') {
    const dc = INGREDIENTS.toppings[top]?.color || '#D6B17C';
    toppingSvg = `<circle cx="26" cy="27" r="2.2" fill="${dc}"/><circle cx="34" cy="24" r="2.4" fill="${dc}"/><circle cx="43" cy="27" r="2.2" fill="${dc}"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 70 72" width="58" height="60">
    ${isIced ? `<line x1="42" y1="8" x2="36" y2="26" stroke="#E58D9F" stroke-width="4" stroke-linecap="round"/>` : `<path d="M29,12 Q26,7 30,3 M38,14 Q35,8 39,4" fill="none" stroke="#D3BDAA" stroke-width="2.2" stroke-linecap="round"/>`}
    ${isIced ? `
      <path d="M19,25 L51,25 L46,60 Q45,63 42,63 L28,63 Q25,63 24,60 Z" fill="${milkColor}" stroke="#2E3E31" stroke-width="2.5"/>
      <path d="M20,28 L50,28 L48,42 Q35,46 22,42 Z" fill="${baseColor}"/>
      <rect x="25" y="34" width="7" height="7" rx="1.5" transform="rotate(-12 28 37)" fill="#D2EFFA" stroke="#2E3E31" stroke-width="1.2"/>
    ` : `
      <path d="M51,33 Q61,33 61,43 Q61,52 49,52" fill="none" stroke="#2E3E31" stroke-width="3"/>
      <path d="M18,26 L52,26 L49,58 Q48,62 42,62 L28,62 Q22,62 21,58 Z" fill="#FFF9F0" stroke="#2E3E31" stroke-width="2.5"/>
      <ellipse cx="35" cy="27" rx="16" ry="5" fill="${baseColor}" stroke="#2E3E31" stroke-width="2"/>
    `}
    ${toppingSvg}
  </svg>`;
}

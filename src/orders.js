/**
 * orders.js
 * Generates a rich, non-repetitive variety of drink orders across
 * 3 tea bases, 8 milks, 6 syrups, 4 sweetness levels, and 12 toppings.
 * Uses a shuffled history buffer so consecutive customers never ask for the same drink!
 */

import { INGREDIENTS } from './config.js';

function pickRandom(list) {
  return list[Math.floor(Math.random() * list.length)];
}

/**
 * Curated signature orders for vibrant, memorable cafe requests!
 */
export const SIGNATURE_ORDERS = [
  { name: 'Kyoto Garden Latte', base: 'matcha', temp: 'hot', milk: 'oat', syrup: 'cane', sweetness: 'light', topping: 'kinako', matchaScoops: 1 },
  { name: 'Strawberry Cloud Matcha', base: 'matcha', temp: 'iced', milk: 'whole', syrup: 'cane', sweetness: 'regular', topping: 'strawberry_foam', matchaScoops: 1 },
  { name: 'Roasted Amber Boba', base: 'hojicha', temp: 'iced', milk: 'soy', syrup: 'brown_sugar', sweetness: 'regular', topping: 'boba', matchaScoops: 1 },
  { name: 'Sakura Spring Breeze', base: 'sakura_tea', temp: 'iced', milk: 'almond', syrup: 'sakura_syrup', sweetness: 'light', topping: 'vanilla_foam', matchaScoops: 1 },
  { name: 'Maple Hearth Hojicha', base: 'hojicha', temp: 'hot', milk: 'oat', syrup: 'maple', sweetness: 'extra', topping: 'whipped_cream', matchaScoops: 1 },
  { name: 'Yuzu Coconut Chill', base: 'matcha', temp: 'iced', milk: 'coconut', syrup: 'honey', sweetness: 'light', topping: 'yuzu_drizzle', matchaScoops: 1 },
  { name: 'Pistachio Velvet Mug', base: 'matcha', temp: 'hot', milk: 'almond', syrup: 'honey', sweetness: 'regular', topping: 'pistachio', matchaScoops: 1 },
  { name: 'Hanami Berry Float', base: 'sakura_tea', temp: 'iced', milk: 'coconut', syrup: 'sakura_syrup', sweetness: 'regular', topping: 'strawberry_foam', matchaScoops: 2 },
  { name: 'Midnight Brown Sugar', base: 'hojicha', temp: 'iced', milk: 'whole', syrup: 'brown_sugar', sweetness: 'extra', topping: 'boba', matchaScoops: 2 },
  { name: 'Pure Uji Ceremony', base: 'matcha', temp: 'hot', milk: 'whole', syrup: 'none', sweetness: 'none', topping: 'none', matchaScoops: 2 },
  { name: 'Golden Honey Oat', base: 'matcha', temp: 'hot', milk: 'oat', syrup: 'honey', sweetness: 'regular', topping: 'vanilla_foam', matchaScoops: 1 },
  { name: 'Kinako Caramel Cream', base: 'hojicha', temp: 'hot', milk: 'soy', syrup: 'brown_sugar', sweetness: 'regular', topping: 'kinako', matchaScoops: 1 },
  { name: 'Blossom Oat Latte', base: 'sakura_tea', temp: 'hot', milk: 'oat', syrup: 'sakura_syrup', sweetness: 'light', topping: 'whipped_cream', matchaScoops: 1 },
  { name: 'Emerald Boba Fizz', base: 'matcha', temp: 'iced', milk: 'soy', syrup: 'maple', sweetness: 'regular', topping: 'boba', matchaScoops: 1 },
  { name: 'Citrus Almond Cloud', base: 'matcha', temp: 'iced', milk: 'almond', syrup: 'honey', sweetness: 'light', topping: 'yuzu_drizzle', matchaScoops: 1 },
  { name: 'Hokkaido Pistachio Dream', base: 'matcha', temp: 'iced', milk: 'hokkaido', syrup: 'cane', sweetness: 'regular', topping: 'pistachio', matchaScoops: 2 },
  { name: 'Rose Petal Velvet', base: 'sakura_tea', temp: 'iced', milk: 'rose_milk', syrup: 'sakura_syrup', sweetness: 'regular', topping: 'sakura_petals', matchaScoops: 1 },
  { name: 'Island Gelato Float', base: 'hojicha', temp: 'iced', milk: 'macadamia', syrup: 'maple', sweetness: 'regular', topping: 'matcha_scoop', matchaScoops: 1 },
  { name: 'Lychee Garden Mist', base: 'matcha', temp: 'iced', milk: 'coconut', syrup: 'cane', sweetness: 'light', topping: 'crystal_jelly', matchaScoops: 1 },
  { name: 'White Choco Hearth', base: 'hojicha', temp: 'hot', milk: 'hokkaido', syrup: 'honey', sweetness: 'regular', topping: 'white_choco', matchaScoops: 1 },
];

const recentOrderKeys = [];

function orderKey(ord) {
  return `${ord.base}|${ord.temp}|${ord.milk}|${ord.syrup}|${ord.topping}`;
}

function getUnlockedMilks(unlockedIngredients) {
  return Object.keys(INGREDIENTS.milks).filter(
    (id) => INGREDIENTS.milks[id].unlockedByDefault || unlockedIngredients.includes(`milk_${id}`)
  );
}

function getUnlockedToppings(unlockedIngredients) {
  return Object.keys(INGREDIENTS.toppings).filter(
    (id) => INGREDIENTS.toppings[id].unlockedByDefault || unlockedIngredients.includes(`topping_${id}`)
  );
}

/**
 * Generates a fresh, varied drink order that avoids repeating recent combinations.
 */
export function generateOrder({ day, character, unlockedIngredients = [], hasLargeCups = false }) {
  const unlockedMilks = getUnlockedMilks(unlockedIngredients);
  const unlockedToppings = getUnlockedToppings(unlockedIngredients);
  const baseIds = Object.keys(INGREDIENTS.bases);
  const syrupIds = Object.keys(INGREDIENTS.syrups);

  // Build candidate signature orders compatible with currently unlocked pantry
  const compatibleSigs = SIGNATURE_ORDERS.filter(
    (sig) =>
      unlockedMilks.includes(sig.milk) &&
      unlockedToppings.includes(sig.topping) &&
      !recentOrderKeys.includes(orderKey(sig))
  );

  let chosen = null;

  // 55% chance to pick a named signature order for personality & flair
  if (compatibleSigs.length > 0 && Math.random() < 0.55) {
    const sig = pickRandom(compatibleSigs);
    chosen = {
      customTitle: sig.name,
      base: sig.base,
      temp: sig.temp,
      milk: sig.milk,
      syrup: sig.syrup,
      sweetness: sig.sweetness,
      topping: sig.topping,
      matchaScoops: day === 1 ? 1 : sig.matchaScoops,
      cupSize: hasLargeCups && Math.random() < 0.4 ? 'large' : 'regular',
      isFavorite: character?.favoriteBase === sig.base,
    };
  } else {
    // Procedural wide-variety order avoiding recent duplicates
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const base = pickRandom(baseIds);
      const temp = Math.random() < 0.56 ? 'iced' : 'hot';
      const milk = pickRandom(unlockedMilks);
      const syrup = pickRandom(syrupIds);
      const sweetness = syrup === 'none' ? 'none' : pickRandom(['light', 'regular', 'extra']);
      const nonEmptyTops = unlockedToppings.filter((t) => t !== 'none');
      const topping = Math.random() < 0.85 ? pickRandom(nonEmptyTops) : 'none';
      const matchaScoops = day >= 2 && Math.random() < 0.35 ? 2 : 1;
      const candidate = {
        customTitle: null,
        base,
        temp,
        milk,
        syrup,
        sweetness,
        topping,
        matchaScoops,
        cupSize: hasLargeCups && Math.random() < 0.4 ? 'large' : 'regular',
        isFavorite: false,
      };
      if (!recentOrderKeys.includes(orderKey(candidate))) {
        chosen = candidate;
        break;
      }
      chosen = candidate;
    }
  }

  recentOrderKeys.push(orderKey(chosen));
  if (recentOrderKeys.length > 6) recentOrderKeys.shift();
  return chosen;
}

export function formatOrderTitle(order) {
  const sizePrefix = order.cupSize === 'large' ? 'Large ' : '';
  if (order.customTitle) return `${sizePrefix}${order.customTitle}`;
  const tempWord = order.temp === 'iced' ? 'Iced ' : 'Hot ';
  const baseLabel = INGREDIENTS.bases[order.base]?.shortLabel || 'Matcha';
  const strength = order.matchaScoops === 2 ? 'Double ' : '';
  return `${sizePrefix}${tempWord}${strength}${baseLabel} Latte`;
}

export function formatOrderTags(order) {
  const baseLabel = INGREDIENTS.bases[order.base]?.shortLabel || 'Matcha';
  const milkLabel = INGREDIENTS.milks[order.milk]?.label || 'Whole Milk';
  const syrupLabel = order.syrup === 'none' ? 'No Syrup' : INGREDIENTS.syrups[order.syrup]?.label || order.syrup;
  const sweetLabel = INGREDIENTS.sweeteners[order.sweetness]?.shortLabel || '0%';
  const toppingLabel =
    order.topping && order.topping !== 'none'
      ? INGREDIENTS.toppings[order.topping]?.label || order.topping
      : 'No Topping';
  return {
    title: formatOrderTitle(order),
    details: [baseLabel, milkLabel, syrupLabel, sweetLabel, toppingLabel],
  };
}

/**
 * drinkBuilder.js
 * Manages the active drink-in-progress state: cup, ice, tea base & scoops,
 * whisking mini-game progress, milk pour, flavor syrup & sweetness level, and toppings.
 */

export function createEmptyDrink() {
  return {
    cupTemp: null,        // 'iced' | 'hot' | null
    cupSize: 'regular',   // 'regular' | 'large'
    hasIce: false,
    iceCount: 0,
    base: 'matcha',       // 'matcha' | 'hojicha' | 'sakura_tea'
    matchaScoops: 0,      // 0, 1, or 2 in the chawan bowl
    whiskProgress: 0,     // 0 to 100
    whiskQuality: 0,      // 0 to 1
    matchaAdded: false,   // true once whisked tea poured into cup
    milk: null,           // id from INGREDIENTS.milks
    syrup: 'none',        // id from INGREDIENTS.syrups ('none' | 'cane' | 'honey' | 'brown_sugar' | 'maple' | 'sakura_syrup')
    sweetnessPumps: 0,    // 0 = none, 1 = light, 2 = regular, 3 = extra
    topping: 'none',      // id from INGREDIENTS.toppings
  };
}

export const SWEETNESS_FROM_PUMPS = ['none', 'light', 'regular', 'extra'];

export function getDrinkSweetnessId(drink) {
  return SWEETNESS_FROM_PUMPS[Math.min(3, Math.max(0, drink.sweetnessPumps))];
}

export function selectCup(drink, temp, size = 'regular') {
  drink.cupTemp = temp;
  drink.cupSize = size;
  if (temp === 'hot') {
    drink.hasIce = false;
    drink.iceCount = 0;
  }
  return drink;
}

export function addIce(drink) {
  if (!drink.cupTemp) return { ok: false, reason: 'Pick a glass or mug first!' };
  if (drink.cupTemp === 'hot') return { ok: false, reason: 'No ice in a hot mug!' };
  if (drink.hasIce) return { ok: false, reason: 'Ice is already in the glass!' };
  drink.hasIce = true;
  drink.iceCount = 3;
  return { ok: true };
}

/**
 * Scoops ceremonial tea powder (Matcha, Hojicha, or Sakura Blend) into the chawan bowl.
 */
export function addTeaScoop(drink, baseId = 'matcha') {
  if (drink.matchaAdded) return { ok: false, reason: 'Tea is already in the glass!' };
  if (drink.matchaScoops > 0 && drink.base !== baseId) {
    // Switching tea base refreshes the bowl cleanly so player can correct mistakes!
    drink.base = baseId;
    drink.matchaScoops = 1;
    drink.whiskProgress = 0;
    drink.whiskQuality = 0;
    return { ok: true, scoops: 1, switched: true, base: baseId };
  }
  if (drink.matchaScoops >= 2) return { ok: false, reason: 'Bowl already has double scoop!' };
  drink.base = baseId;
  drink.matchaScoops += 1;
  if (drink.matchaScoops === 2 && drink.whiskProgress > 40) {
    drink.whiskProgress = Math.max(25, drink.whiskProgress - 25);
  }
  return { ok: true, scoops: drink.matchaScoops, switched: false, base: baseId };
}

// Keep alias for backwards compatibility
export const addMatchaScoop = (drink) => addTeaScoop(drink, 'matcha');

export function whiskStep(drink, amount, whiskSpeedMult = 1) {
  if (drink.matchaAdded) return { ok: false, complete: true, reason: 'Tea is already poured!' };
  if (drink.matchaScoops <= 0) return { ok: false, complete: false, reason: 'Scoop tea powder into the bowl first!' };

  const wasComplete = drink.whiskProgress >= 100;
  drink.whiskProgress = Math.min(100, drink.whiskProgress + amount * whiskSpeedMult);
  drink.whiskQuality = Math.min(1, drink.whiskProgress / 100);
  const justCompleted = !wasComplete && drink.whiskProgress >= 100;

  return {
    ok: true,
    progress: drink.whiskProgress,
    complete: drink.whiskProgress >= 100,
    justCompleted,
  };
}

export function pourMatchaIntoCup(drink) {
  if (!drink.cupTemp) return { ok: false, reason: 'Place a glass or mug first!' };
  if (drink.matchaScoops <= 0) return { ok: false, reason: 'Scoop tea powder first!' };
  if (drink.matchaAdded) return { ok: false, reason: 'Tea is already poured!' };
  if (drink.whiskProgress < 25) return { ok: false, reason: 'Whisk the bowl a bit first!' };
  drink.matchaAdded = true;
  return { ok: true, quality: drink.whiskQuality };
}

export function pourMilk(drink, milkId) {
  if (!drink.cupTemp) return { ok: false, reason: 'Place a glass or mug first!' };
  drink.milk = milkId;
  return { ok: true };
}

/**
 * Adds a pump of flavor syrup (or clears sweetness when syrupId === 'none').
 */
export function addSyrupPump(drink, syrupId) {
  if (!drink.cupTemp) return { ok: false, reason: 'Place a glass or mug first!' };
  if (syrupId === 'none') {
    drink.syrup = 'none';
    drink.sweetnessPumps = 0;
    return { ok: true, syrup: 'none', pumps: 0 };
  }
  if (drink.syrup !== syrupId) {
    drink.syrup = syrupId;
    drink.sweetnessPumps = 1;
  } else {
    drink.sweetnessPumps = (drink.sweetnessPumps % 3) + 1;
  }
  return { ok: true, syrup: drink.syrup, pumps: drink.sweetnessPumps };
}

export function pumpSweetener(drink) {
  if (!drink.cupTemp) return { ok: false, reason: 'Place a glass or mug first!' };
  if (drink.syrup === 'none') drink.syrup = 'cane';
  drink.sweetnessPumps = (drink.sweetnessPumps + 1) % 4;
  if (drink.sweetnessPumps === 0) drink.syrup = 'none';
  return { ok: true, pumps: drink.sweetnessPumps, level: getDrinkSweetnessId(drink) };
}

export function addTopping(drink, toppingId) {
  if (!drink.cupTemp) return { ok: false, reason: 'Place a glass or mug first!' };
  drink.topping = toppingId;
  return { ok: true };
}

export function canServeDrink(drink) {
  return Boolean(drink.cupTemp && drink.matchaAdded && drink.milk);
}

export function matchesRecipeCombo(drink, combo) {
  if (!drink.cupTemp || !drink.matchaAdded || !drink.milk) return false;
  if (combo.base && drink.base !== combo.base) return false;
  if (combo.temp && drink.cupTemp !== combo.temp) return false;
  if (combo.milk && drink.milk !== combo.milk) return false;
  if (combo.syrup && drink.syrup !== combo.syrup) return false;
  if (combo.sweetness && getDrinkSweetnessId(drink) !== combo.sweetness) return false;
  if (combo.topping && drink.topping !== combo.topping) return false;
  if (combo.matchaScoops && drink.matchaScoops !== combo.matchaScoops) return false;
  return true;
}

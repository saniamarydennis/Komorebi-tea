/**
 * shop.js
 * Complete catalog for:
 *  1) Luxury Ingredients & Equipment Upgrades (with most everyday ingredients unlocked Day 1!)
 *  2) Cafe Customization Shop (wallpaper, flooring, furniture, decorative plants)
 *     Every decor item visually updates the cafe AND grants passive gameplay boosts!
 */

export const UPGRADE_ITEMS = [
  {
    id: 'milk_hokkaido',
    category: 'ingredients',
    name: 'Hokkaido Cream Milk',
    price: 58,
    icon: '🥛',
    description: 'Unlocks rich pasture cream milk orders (+5 coins per drink).',
    effectText: 'Unlocks Hokkaido Milk',
    unlockKey: 'milk_hokkaido',
  },
  {
    id: 'milk_macadamia',
    category: 'ingredients',
    name: 'Macadamia Milk',
    price: 62,
    icon: '🥜',
    description: 'Unlocks buttery nut milk orders (+5 coins per drink).',
    effectText: 'Unlocks Macadamia',
    unlockKey: 'milk_macadamia',
  },
  {
    id: 'milk_rose_milk',
    category: 'ingredients',
    name: 'Rose Petal Milk',
    price: 72,
    icon: '🌹',
    description: 'Unlocks fragrant pink rose milk orders (+6 coins per drink).',
    effectText: 'Unlocks Rose Milk',
    unlockKey: 'milk_rose_milk',
  },
  {
    id: 'topping_crystal_jelly',
    category: 'ingredients',
    name: 'Crystal Lychee Jelly',
    price: 56,
    icon: '🧊',
    description: 'Unlocks bouncy translucent lychee jelly cubes (+5 coins).',
    effectText: 'Unlocks Crystal Jelly',
    unlockKey: 'topping_crystal_jelly',
  },
  {
    id: 'topping_white_choco',
    category: 'ingredients',
    name: 'White Choco Curls',
    price: 64,
    icon: '🍫',
    description: 'Unlocks shaved Belgian white chocolate curls (+5 coins).',
    effectText: 'Unlocks White Choco',
    unlockKey: 'topping_white_choco',
  },
  {
    id: 'topping_sakura_petals',
    category: 'ingredients',
    name: 'Salted Sakura Petals',
    price: 74,
    icon: '🌸',
    description: 'Unlocks edible cherry blossom petal garnish (+6 coins).',
    effectText: 'Unlocks Sakura Petals',
    unlockKey: 'topping_sakura_petals',
  },
  {
    id: 'topping_matcha_scoop',
    category: 'ingredients',
    name: 'Matcha Gelato Scoop',
    price: 88,
    icon: '🍨',
    description: 'Unlocks chilled artisanal gelato float orders (+7 coins).',
    effectText: 'Unlocks Matcha Gelato',
    unlockKey: 'topping_matcha_scoop',
  },
  {
    id: 'tool_whisk_fast',
    category: 'tools',
    name: 'Master Bamboo Whisk',
    price: 65,
    icon: '🎋',
    description: 'Finely carved 100-prong chasen whisks tea 55% faster.',
    effectText: '+55% Whisk Speed',
  },
  {
    id: 'tool_large_cups',
    category: 'tools',
    name: 'Large Ceramic Cups',
    price: 75,
    icon: '🍵',
    description: 'Adds Large size orders worth +6 bonus coins each.',
    effectText: 'Unlocks Large Cups',
  },
  {
    id: 'tool_golden_kettle',
    category: 'tools',
    name: 'Copper Gooseneck Kettle',
    price: 92,
    icon: '🫖',
    description: 'Refined brewing raises every drink’s base value by 10%.',
    effectText: '+10% Drink Value',
  },
  {
    id: 'tool_extra_time_1',
    category: 'tools',
    name: 'Evening Lantern Sign',
    price: 80,
    icon: '⏳',
    description: 'Stay open later! Adds +30 seconds to every cafe day.',
    effectText: '+30s Day Timer',
  },
  {
    id: 'tool_extra_time_2',
    category: 'tools',
    name: 'Golden Welcome Chime',
    price: 125,
    icon: '🔔',
    description: 'Adds another +30 seconds to every day (requires Evening Sign).',
    effectText: '+30s Day Timer',
    requires: 'tool_extra_time_1',
  },
];

export const DECOR_ITEMS = [
  { id: 'wall_cream', slot: 'wallpaper', name: 'Cream Plaster', price: 0, defaultOwned: true, swatch: '#F7EEDF', accent: '#E3D3BE', description: 'Warm sunlit plaster walls — classic and cozy.', boosts: { patienceBonus: 0, tipBonus: 0, drinkValueBonus: 0 }, boostText: 'Starter style' },
  { id: 'wall_sage_stripe', slot: 'wallpaper', name: 'Sage Stripe', price: 45, swatch: '#DDEBD6', accent: '#B5CFA9', description: 'Soft tea-leaf stripes that soothe waiting guests.', boosts: { patienceBonus: 0.1, tipBonus: 0, drinkValueBonus: 0 }, boostText: '+10% Patience' },
  { id: 'wall_sakura', slot: 'wallpaper', name: 'Sakura Blossom', price: 68, swatch: '#FBE5EB', accent: '#F0B6C5', description: 'Hand-painted cherry petals brighten every tip jar.', boosts: { patienceBonus: 0, tipBonus: 0.12, drinkValueBonus: 0 }, boostText: '+12% Tips' },
  { id: 'wall_lattice', slot: 'wallpaper', name: 'Matcha Wood Lattice', price: 96, swatch: '#E7F0DF', accent: '#91AE82', description: 'Calm shoji-inspired timber paneling over soft green.', boosts: { patienceBonus: 0.12, tipBonus: 0.08, drinkValueBonus: 0 }, boostText: '+12% Patience · +8% Tips' },
  { id: 'wall_peach_sun', slot: 'wallpaper', name: 'Warm Dawn Wall', price: 112, swatch: '#F9E6D4', accent: '#E8BC96', description: 'Golden morning wash that makes guests extra generous.', boosts: { patienceBonus: 0.06, tipBonus: 0.16, drinkValueBonus: 0 }, boostText: '+6% Patience · +16% Tips' },

  { id: 'floor_oak', slot: 'flooring', name: 'Natural Oak', price: 0, defaultOwned: true, swatch: '#DEC2A2', accent: '#C4A27C', description: 'Smooth honeyed wood planks beneath your tea counter.', boosts: { patienceBonus: 0, tipBonus: 0, drinkValueBonus: 0 }, boostText: 'Starter style' },
  { id: 'floor_tatami', slot: 'flooring', name: 'Woven Tatami', price: 50, swatch: '#D9DFB8', accent: '#7D9668', description: 'Traditional calming reed mats keep the room hushed.', boosts: { patienceBonus: 0.12, tipBonus: 0, drinkValueBonus: 0 }, boostText: '+12% Patience' },
  { id: 'floor_checker', slot: 'flooring', name: 'Cream Checker Tile', price: 72, swatch: '#F5EDE1', accent: '#DFC9B5', description: 'Playful bakery-style tiles guests love to photograph.', boosts: { patienceBonus: 0, tipBonus: 0.12, drinkValueBonus: 0 }, boostText: '+12% Tips' },
  { id: 'floor_herringbone', slot: 'flooring', name: 'Honey Herringbone', price: 105, swatch: '#E4C396', accent: '#BE9362', description: 'Artisanal inlaid wood lending boutique tea-house charm.', boosts: { patienceBonus: 0.1, tipBonus: 0.1, drinkValueBonus: 0.05 }, boostText: '+10% Patience · +10% Tips · +5% Value' },

  { id: 'furn_stools', slot: 'furniture', name: 'Rattan Bar Stools', price: 48, swatch: '#D5AE82', accent: '#FFF6E8', description: 'Comfy cushioned seats give waiting guests extra patience.', boosts: { patienceBonus: 0.12, tipBonus: 0, drinkValueBonus: 0 }, boostText: '+12% Patience' },
  { id: 'furn_lanterns', slot: 'furniture', name: 'Paper Pendant Lanterns', price: 62, swatch: '#FBEBC4', accent: '#D9A75E', description: 'Soft glowing shades overhead inspire generous tipping.', boosts: { patienceBonus: 0, tipBonus: 0.12, drinkValueBonus: 0 }, boostText: '+12% Tips' },
  { id: 'furn_shelf', slot: 'furniture', name: 'Ceramic Display Shelf', price: 85, swatch: '#C8A786', accent: '#7CA873', description: 'Handmade bowls and tins elevate perceived drink value.', boosts: { patienceBonus: 0, tipBonus: 0, drinkValueBonus: 0.12 }, boostText: '+12% Drink Value' },
  { id: 'furn_vinyl', slot: 'furniture', name: 'Lo-Fi Vinyl Corner', price: 118, swatch: '#7F685C', accent: '#F2B6C1', description: 'Warm turntable spinning gentle records for happy vibes.', boosts: { patienceBonus: 0.1, tipBonus: 0.15, drinkValueBonus: 0 }, boostText: '+10% Patience · +15% Tips' },

  { id: 'plant_monstera', slot: 'plants', name: 'Potted Monstera', price: 42, swatch: '#6B9F63', accent: '#D49A7A', description: 'Lush broad leaves bring calm forest air indoors.', boosts: { patienceBonus: 0.1, tipBonus: 0, drinkValueBonus: 0 }, boostText: '+10% Patience' },
  { id: 'plant_bonsai', slot: 'plants', name: 'Mini Bonsai Pine', price: 64, swatch: '#578052', accent: '#8D6951', description: 'Sculpted centerpiece on the counter that delights regulars.', boosts: { patienceBonus: 0, tipBonus: 0.12, drinkValueBonus: 0 }, boostText: '+12% Tips' },
  { id: 'plant_pothos', slot: 'plants', name: 'Hanging Pothos Vines', price: 78, swatch: '#89BA7A', accent: '#E3CCB2', description: 'Trailing greenery framing the window makes the wait fly by.', boosts: { patienceBonus: 0.1, tipBonus: 0.06, drinkValueBonus: 0 }, boostText: '+10% Patience · +6% Tips' },
  { id: 'plant_sakura_vase', slot: 'plants', name: 'Blossom Branch Vase', price: 94, swatch: '#F4BCC8', accent: '#FFF8F0', description: 'Fresh spring branches casting delicate pink charm on the bar.', boosts: { patienceBonus: 0.04, tipBonus: 0.15, drinkValueBonus: 0 }, boostText: '+4% Patience · +15% Tips' },
];

export function getDecorById(id) {
  return DECOR_ITEMS.find((d) => d.id === id) || null;
}

export function getUpgradeById(id) {
  return UPGRADE_ITEMS.find((u) => u.id === id) || null;
}

export function calculateActiveBoosts(saveData) {
  let patienceBonus = 0;
  let tipBonus = 0;
  let drinkValueBonus = 0;

  const equipped = saveData?.decorEquipped || {};
  const activeIds = [
    equipped.wallpaper,
    equipped.flooring,
    ...(equipped.furniture || []),
    ...(equipped.plants || []),
  ].filter(Boolean);

  for (const id of activeIds) {
    const item = getDecorById(id);
    if (!item) continue;
    patienceBonus += item.boosts.patienceBonus || 0;
    tipBonus += item.boosts.tipBonus || 0;
    drinkValueBonus += item.boosts.drinkValueBonus || 0;
  }

  const ownedUpgrades = saveData?.ownedUpgrades || [];
  if (ownedUpgrades.includes('tool_golden_kettle')) drinkValueBonus += 0.1;

  return {
    patienceBonus,
    tipBonus,
    drinkValueBonus,
    whiskSpeedMult: ownedUpgrades.includes('tool_whisk_fast') ? 1.55 : 1.0,
    extraTimeLevels:
      (ownedUpgrades.includes('tool_extra_time_1') ? 1 : 0) +
      (ownedUpgrades.includes('tool_extra_time_2') ? 1 : 0),
  };
}

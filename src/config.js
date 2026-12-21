/**
 * config.js
 * Central configuration, pastel color palette, and expanded ingredient catalog
 * (tea bases, milks, syrups, sweeteners, and toppings) for Komorebi Tea.
 */

export const GAME_CONFIG = {
  WIDTH: 1280,
  HEIGHT: 720,
  DEFAULT_DAY_SECONDS: 180,
  EXTRA_DAY_TIME_PER_LEVEL: 30,
  STARTING_COINS: 65,
  BASE_RENT: 45,
  RENT_INCREASE_INTERVAL: 2,
  RENT_STEP: 18,
  GRACE_DAYS_ALLOWED: 1,
  CUSTOMER_ARRIVAL_DELAY_MS: 1050,
  CUSTOMER_BASE_PATIENCE_SEC: 50,
  MAX_PATIENCE_BONUS: 0.75,
  MIN_PATIENCE_SEC: 20,
  SAVE_KEY: 'komorebi_tea_save_v2',
  DAY_SNAPSHOT_KEY: 'komorebi_tea_day_snapshot_v2',
};

export const PALETTE = {
  INK: 0x2e3e31,
  INK_HEX: '#2E3E31',
  INK_SOFT: 0x5f4e43,
  INK_SOFT_HEX: '#5F4E43',

  CREAM: 0xfff9f0,
  CREAM_HEX: '#FFF9F0',
  CREAM_DEEP: 0xf6ecdc,
  BEIGE_LIGHT: 0xeedec9,
  BEIGE: 0xdcc3a6,
  BEIGE_DARK: 0xb69573,
  WOOD_COUNTER: 0xcfa982,
  WOOD_TOP: 0xebd7c1,

  MATCHA_PALE: 0xddecd4,
  MATCHA_LIGHT: 0xaed0a0,
  MATCHA: 0x7ba972,
  MATCHA_HEX: '#7BA972',
  MATCHA_RICH: 0x568352,
  MATCHA_DEEP: 0x3b6038,

  BLUSH_PALE: 0xfce7ec,
  BLUSH: 0xf3bcc8,
  BLUSH_HEX: '#F3BCC8',
  BLUSH_DEEP: 0xd88296,
  HONEY: 0xebb04e,
  HONEY_DARK: 0xc47f20,
  SKY_ICE: 0xc8eaf6,
  SKY_DEEP: 0x79b8cf,
  CORAL_WARN: 0xd96b6d,
  GOLD_STAR: 0xf5c34b,
  WHITE: 0xffffff,
};

/**
 * Rich, wide-variety ingredient catalog.
 * Many ingredients are unlocked right from Day 1 so every customer feels unique!
 */
export const INGREDIENTS = {
  temps: {
    iced: { id: 'iced', label: 'Iced', shortLabel: 'Iced', color: '#8ED0E8', unlockedByDefault: true },
    hot: { id: 'hot', label: 'Hot', shortLabel: 'Hot', color: '#E89B8B', unlockedByDefault: true },
  },

  // 3 Whiskable Tea Bases (all unlocked from Day 1!)
  bases: {
    matcha: {
      id: 'matcha',
      label: 'Ceremonial Matcha',
      shortLabel: 'Matcha',
      powderColor: '#69A35B',
      foamColor: '#98CC89',
      tinColor: '#568352',
      tinAccent: '#DCECD4',
      bonus: 0,
      unlockedByDefault: true,
      note: 'Vibrant shade-grown Uji green tea with sweet umami depth.',
    },
    hojicha: {
      id: 'hojicha',
      label: 'Roasted Hojicha',
      shortLabel: 'Hojicha',
      powderColor: '#9B6B46',
      foamColor: '#C59A73',
      tinColor: '#7D5335',
      tinAccent: '#F0DEC9',
      bonus: 2,
      unlockedByDefault: true,
      note: 'Toasty, caramel-warm roasted green tea with cozy nutty notes.',
    },
    sakura_tea: {
      id: 'sakura_tea',
      label: 'Sakura Blend',
      shortLabel: 'Sakura',
      powderColor: '#DF8FA4',
      foamColor: '#F5C4D1',
      tinColor: '#C87289',
      tinAccent: '#FDE8EE',
      bonus: 3,
      unlockedByDefault: true,
      note: 'Soft floral cherry-blossom green tea dusted pink with pickled petals.',
    },
  },

  // 8 Illustrated Milks (5 unlocked Day 1, 3 luxury milks in Shop)
  milks: {
    whole: { id: 'whole', label: 'Whole Milk', shortLabel: 'Whole', color: '#FFFBF2', bottleAccent: '#78A6CF', capColor: '#5A89B3', shape: 'bottle', bonus: 0, unlockedByDefault: true, note: 'Classic creamy dairy finish with velvety microfoam.' },
    oat: { id: 'oat', label: 'Oat Milk', shortLabel: 'Oat', color: '#F0E3CC', bottleAccent: '#C99B63', capColor: '#9B6E3E', shape: 'carton', bonus: 2, unlockedByDefault: true, note: 'Toasty, naturally silky sweetness beloved by forest regulars.' },
    almond: { id: 'almond', label: 'Almond Milk', shortLabel: 'Almond', color: '#F7E9DA', bottleAccent: '#D4A582', capColor: '#9F7052', shape: 'bottle', bonus: 2, unlockedByDefault: true, note: 'Delicate nutty aroma that pairs beautifully with iced pours.' },
    soy: { id: 'soy', label: 'Soy Milk', shortLabel: 'Soy', color: '#FAF0DC', bottleAccent: '#7BA972', capColor: '#4F7A48', shape: 'carton', bonus: 2, unlockedByDefault: true, note: 'Rich cafe-style plant foam with gentle roasted bean body.' },
    coconut: { id: 'coconut', label: 'Coconut Milk', shortLabel: 'Coco', color: '#FBFDF9', bottleAccent: '#68B4BD', capColor: '#3E8790', shape: 'bottle', bonus: 3, unlockedByDefault: true, note: 'Breezy tropical sweetness that cools down bright iced lattes.' },
    hokkaido: { id: 'hokkaido', label: 'Hokkaido Cream', shortLabel: 'Hokkaido', color: '#FFF6E0', bottleAccent: '#E4AE4E', capColor: '#BC8428', shape: 'bottle', bonus: 5, unlockedByDefault: false, note: 'Extra-rich pasture cream milk for dessert-like lattes.' },
    macadamia: { id: 'macadamia', label: 'Macadamia Milk', shortLabel: 'Macadam.', color: '#F5ECDC', bottleAccent: '#B7936B', capColor: '#816241', shape: 'carton', bonus: 5, unlockedByDefault: false, note: 'Buttery island nut milk that elevates roasted hojicha.' },
    rose_milk: { id: 'rose_milk', label: 'Rose Milk', shortLabel: 'Rose', color: '#FCE4EC', bottleAccent: '#E38AA3', capColor: '#BC617B', shape: 'bottle', bonus: 6, unlockedByDefault: false, note: 'Fragrant petal-infused pink milk that looks dreamy layered.' },
  },

  // 5 Flavor Syrups (all unlocked from Day 1!)
  syrups: {
    none: { id: 'none', label: 'Unsweetened', shortLabel: '0%', color: '#EAE1D2', bottleColor: '#ECE5DA', labelColor: '#9E9080', pumps: 0, note: 'Pure earthy tea flavor with zero added sugar.' },
    cane: { id: 'cane', label: 'Cane Syrup', shortLabel: 'Cane', color: '#F5DA92', bottleColor: '#F3E3B6', labelColor: '#C59A38', pumps: 1, note: 'Clean light sweetness that lets green tea shine.' },
    honey: { id: 'honey', label: 'Wildflower Honey', shortLabel: 'Honey', color: '#E9AD41', bottleColor: '#EDBE66', labelColor: '#B57A19', pumps: 2, note: 'Warm floral golden honey — cozy in hot mugs!' },
    brown_sugar: { id: 'brown_sugar', label: 'Brown Sugar', shortLabel: 'Br.Sugar', color: '#9D6238', bottleColor: '#B27A52', labelColor: '#693B1D', pumps: 2, note: 'Deep caramelized molasses ribbon — boba’s best friend.' },
    maple: { id: 'maple', label: 'Maple Syrup', shortLabel: 'Maple', color: '#C67A3B', bottleColor: '#D6945D', labelColor: '#854B1D', pumps: 2, note: 'Woodsy autumn sweetness ideal with oat milk & hojicha.' },
    sakura_syrup: { id: 'sakura_syrup', label: 'Sakura Syrup', shortLabel: 'Sakura', color: '#F3A9BC', bottleColor: '#F7C4D1', labelColor: '#C96D86', pumps: 2, note: 'Delicate cherry-blossom nectar for spring creations.' },
  },

  // Sweetness pump levels (0-3)
  sweeteners: {
    none: { id: 'none', label: 'Unsweetened', shortLabel: '0%', pumps: 0, color: '#EAE1D2', note: 'Pure earthy tea for purists.' },
    light: { id: 'light', label: 'Light Sweet', shortLabel: '25%', pumps: 1, color: '#F7E1A0', note: 'One gentle pump.' },
    regular: { id: 'regular', label: 'Regular Sweet', shortLabel: '50%', pumps: 2, color: '#F0C86E', note: 'Balanced cafe sweetness.' },
    extra: { id: 'extra', label: 'Extra Sweet', shortLabel: '100%', pumps: 3, color: '#E6A844', note: 'Rich dessert-like sweetness!' },
  },

  // 12 Illustrated Toppings (8 unlocked Day 1, 4 luxury toppings in Shop!)
  toppings: {
    none: { id: 'none', label: 'No Topping', shortLabel: 'None', color: '#F3ECE1', stroke: '#C8B8A2', kind: 'none', bonus: 0, unlockedByDefault: true, note: 'Minimalist and calm, just velvety foam.' },
    whipped_cream: { id: 'whipped_cream', label: 'Whipped Cream', shortLabel: 'Whip', color: '#FFFDF9', stroke: '#D5C7B6', kind: 'cream', bonus: 2, unlockedByDefault: true, note: 'Cloudy sweet cream rosette dusted lightly.' },
    vanilla_foam: { id: 'vanilla_foam', label: 'Vanilla Foam', shortLabel: 'Vanilla', color: '#FAF0D9', stroke: '#D9C398', kind: 'foam', bonus: 3, unlockedByDefault: true, note: 'Silky salted-vanilla cold foam cloud.' },
    strawberry_foam: { id: 'strawberry_foam', label: 'Strawberry Foam', shortLabel: 'Berry', color: '#F6BAC8', stroke: '#DC8FA1', kind: 'foam', bonus: 4, unlockedByDefault: true, note: 'Whipped pink berry cloud with tart aroma.' },
    boba: { id: 'boba', label: 'Tapioca Boba', shortLabel: 'Boba', color: '#5A3A31', stroke: '#3B231C', kind: 'pearls', bonus: 4, unlockedByDefault: true, note: 'Chewy brown-sugar pearls resting at the bottom.' },
    yuzu_drizzle: { id: 'yuzu_drizzle', label: 'Yuzu Drizzle', shortLabel: 'Yuzu', color: '#F5CB4C', stroke: '#CE9D24', kind: 'drizzle', bonus: 4, unlockedByDefault: true, note: 'Bright citrus honey ribbon bursting with sunshine.' },
    kinako: { id: 'kinako', label: 'Kinako Dust', shortLabel: 'Kinako', color: '#D6B17C', stroke: '#A57E4A', kind: 'dust', bonus: 3, unlockedByDefault: true, note: 'Nutty roasted soybean powder shaken over foam.' },
    pistachio: { id: 'pistachio', label: 'Pistachio Crunch', shortLabel: 'Pistach.', color: '#A1C47B', stroke: '#6E8F4E', kind: 'dust', bonus: 4, unlockedByDefault: true, note: 'Finely crushed green nuts adding delicate crunch.' },
    crystal_jelly: { id: 'crystal_jelly', label: 'Crystal Jelly', shortLabel: 'Jelly', color: '#D4F0F7', stroke: '#87BCCB', kind: 'pearls', bonus: 5, unlockedByDefault: false, note: 'Bouncy translucent lychee jelly cubes.' },
    white_choco: { id: 'white_choco', label: 'White Choco Curls', shortLabel: 'Choco', color: '#FFF6E6', stroke: '#DFC7A2', kind: 'dust', bonus: 5, unlockedByDefault: false, note: 'Delicate shaved Belgian white chocolate.' },
    sakura_petals: { id: 'sakura_petals', label: 'Sakura Petals', shortLabel: 'Petals', color: '#F9C9D6', stroke: '#DC8EA5', kind: 'dust', bonus: 6, unlockedByDefault: false, note: 'Salted edible cherry blossom petals floating on top.' },
    matcha_scoop: { id: 'matcha_scoop', label: 'Matcha Gelato', shortLabel: 'Gelato', color: '#79B16C', stroke: '#4A7A40', kind: 'cream', bonus: 7, unlockedByDefault: false, note: 'A whole chilled scoop melting into your latte!' },
  },
};

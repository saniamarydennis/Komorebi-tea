/**
 * scoring.js
 * Evaluates crafted drinks on tea base, temp, ice, scoop count, whisk quality,
 * milk type, flavor syrup, sweetness pumps, topping, and speed.
 */

import { INGREDIENTS } from './config.js';
import { getDrinkSweetnessId } from './drinkBuilder.js';

export function scoreDrink({
  order,
  drink,
  patienceRatio,
  character,
  boosts,
  streak = 0,
  isSecretDiscovery = false,
  secretBonusCoins = 0,
}) {
  const checks = [];
  let earnedPoints = 0;
  let maxPoints = 0;

  // 1. Tea base (16 pts)
  maxPoints += 16;
  const wantBase = order.base || 'matcha';
  if (drink.base === wantBase) {
    earnedPoints += 16;
    checks.push({ label: INGREDIENTS.bases[wantBase]?.shortLabel || 'Tea Base', ok: true });
  } else {
    checks.push({ label: 'Wrong Tea Base', ok: false });
  }

  // 2. Cup temperature match (14 pts)
  maxPoints += 14;
  if (drink.cupTemp === order.temp) {
    earnedPoints += 14;
    checks.push({ label: 'Cup Temp', ok: true });
  } else {
    checks.push({ label: 'Wrong Temp', ok: false });
  }

  // 3. Ice accuracy (10 pts for iced)
  if (order.temp === 'iced') {
    maxPoints += 10;
    if (drink.hasIce) {
      earnedPoints += 10;
      checks.push({ label: 'Chilled Ice', ok: true });
    } else {
      checks.push({ label: 'Missing Ice', ok: false });
    }
  } else if (drink.hasIce) {
    earnedPoints = Math.max(0, earnedPoints - 8);
    checks.push({ label: 'Ice in Hot!', ok: false });
  }

  // 4. Cup size when large requested (8 pts)
  if (order.cupSize === 'large') {
    maxPoints += 8;
    if (drink.cupSize === 'large') {
      earnedPoints += 8;
      checks.push({ label: 'Large Cup', ok: true });
    } else {
      checks.push({ label: 'Too Small', ok: false });
    }
  }

  // 5. Tea scoop count (10 pts)
  maxPoints += 10;
  if (drink.matchaScoops === order.matchaScoops) {
    earnedPoints += 10;
    checks.push({ label: order.matchaScoops === 2 ? 'Double Scoop' : '1 Scoop', ok: true });
  } else if (drink.matchaScoops > 0) {
    earnedPoints += 5;
    checks.push({ label: 'Scoops Off', ok: false });
  } else {
    checks.push({ label: 'No Tea!', ok: false });
  }

  // 6. Whisk foam quality (12 pts)
  maxPoints += 12;
  earnedPoints += Math.round(12 * Math.min(1, drink.whiskQuality));
  checks.push({
    label: drink.whiskQuality >= 0.85 ? 'Velvety Foam!' : 'Under-whisked',
    ok: drink.whiskQuality >= 0.72,
  });

  // 7. Milk type (14 pts)
  maxPoints += 14;
  if (drink.milk === order.milk) {
    earnedPoints += 14;
    checks.push({ label: INGREDIENTS.milks[order.milk]?.shortLabel + ' Milk', ok: true });
  } else {
    checks.push({ label: 'Wrong Milk', ok: false });
  }

  // 8. Syrup flavor & sweetness (14 pts combined)
  const wantSyrup = order.syrup || 'none';
  const actualSweet = getDrinkSweetnessId(drink);
  maxPoints += 14;
  if (wantSyrup === 'none') {
    if (drink.syrup === 'none' || drink.sweetnessPumps === 0) {
      earnedPoints += 14;
      checks.push({ label: 'Unsweetened', ok: true });
    } else {
      checks.push({ label: 'Should Be 0%', ok: false });
    }
  } else {
    let sp = 0;
    if (drink.syrup === wantSyrup) sp += 8;
    if (actualSweet === order.sweetness) sp += 6;
    else if (Math.abs(['none', 'light', 'regular', 'extra'].indexOf(actualSweet) - ['none', 'light', 'regular', 'extra'].indexOf(order.sweetness)) === 1) sp += 3;
    earnedPoints += sp;
    checks.push({
      label: sp >= 12 ? INGREDIENTS.syrups[wantSyrup]?.shortLabel : drink.syrup !== wantSyrup ? 'Wrong Syrup' : 'Sweetness Off',
      ok: sp >= 12,
    });
  }

  // 9. Topping (14 pts)
  maxPoints += 14;
  if (drink.topping === order.topping) {
    earnedPoints += 14;
    checks.push({ label: order.topping === 'none' ? 'Clean Top' : INGREDIENTS.toppings[order.topping]?.shortLabel, ok: true });
  } else {
    checks.push({ label: 'Wrong Topping', ok: false });
  }

  const accuracy = maxPoints > 0 ? Math.max(0, Math.min(1, earnedPoints / maxPoints)) : 0;
  const speedBonus = Math.max(0, Math.min(1, patienceRatio));

  let expression = 'upset';
  let verdict = 'Not quite right...';
  if (accuracy >= 0.8) {
    expression = 'happy';
    verdict = accuracy >= 0.96 ? 'Masterpiece!' : 'Delicious!';
  } else if (accuracy >= 0.48) {
    expression = 'neutral';
    verdict = 'Pretty Good!';
  }

  const baseBonus = INGREDIENTS.bases[wantBase]?.bonus || 0;
  const milkBonus = INGREDIENTS.milks[order.milk]?.bonus || 0;
  const toppingBonus = INGREDIENTS.toppings[order.topping]?.bonus || 0;
  const scoopBonus = order.matchaScoops === 2 ? 4 : 0;
  const sizeBonus = order.cupSize === 'large' ? 6 : 0;
  const basePrice = Math.round((16 + baseBonus + milkBonus + toppingBonus + scoopBonus + sizeBonus) * (1 + (boosts?.drinkValueBonus || 0)));
  const coinsEarned = Math.round(basePrice * Math.max(0.22, accuracy));

  const charTipMult = character?.tipMult || 1.0;
  const favMult = order.isFavorite ? 1.2 : 1.0;
  const streakBonus = Math.min(10, streak * 2);
  let tipEarned = 0;
  if (expression === 'happy') {
    tipEarned = Math.round((6 + speedBonus * 9 + streakBonus) * charTipMult * favMult * (1 + (boosts?.tipBonus || 0)));
  } else if (expression === 'neutral') {
    tipEarned = Math.round((2 + speedBonus * 4) * charTipMult * (1 + (boosts?.tipBonus || 0)));
  }

  const discoveryCoins = isSecretDiscovery ? secretBonusCoins : 0;

  return {
    accuracy,
    accuracyPct: Math.round(accuracy * 100),
    speedBonus,
    expression,
    verdict,
    checks,
    basePrice,
    coinsEarned,
    tipEarned,
    discoveryCoins,
    totalCoins: coinsEarned + tipEarned + discoveryCoins,
    isPerfect: accuracy >= 0.96 && drink.whiskQuality >= 0.85,
  };
}

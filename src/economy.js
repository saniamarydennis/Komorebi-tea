/**
 * economy.js
 * Rent calculation, end-of-day balance settlement, grace day rule, and difficulty scaling.
 */

import { GAME_CONFIG } from './config.js';

/**
 * Calculates daily rent for a given day number.
 * Starts approachable on Day 1 (45 coins) and steps up every 2 days.
 */
export function getDailyRent(day) {
  const safeDay = Math.max(1, day);
  const tiers = Math.floor((safeDay - 1) / GAME_CONFIG.RENT_INCREASE_INTERVAL);
  return GAME_CONFIG.BASE_RENT + tiers * GAME_CONFIG.RENT_STEP;
}

/**
 * Computes customer base patience seconds scaled by day, character, and decor boost.
 */
export function getCustomerPatienceSeconds({ day, character, patienceBonus = 0 }) {
  const dayShrink = Math.min(13, (Math.max(1, day) - 1) * 1.45);
  const rawBase = GAME_CONFIG.CUSTOMER_BASE_PATIENCE_SEC - dayShrink;
  const withChar = rawBase * (character?.patienceMult || 1.0);
  const withBoost = withChar * (1 + Math.min(GAME_CONFIG.MAX_PATIENCE_BONUS, patienceBonus));
  return Math.max(GAME_CONFIG.MIN_PATIENCE_SEC, withBoost);
}

/**
 * Settles the end of a day: subtracts daily rent even if the player earned 0.
 * Offers 1 grace day when falling short for the first time; triggers game over otherwise.
 */
export function settleEndOfDay({
  day,
  coinsBeforeDay,
  drinksCoinsEarned,
  tipsEarned,
  secretBonusEarned,
  drinksServed,
  lostCustomers,
  graceDaysUsed,
  currentCoins,
}) {
  const rentDue = getDailyRent(day);
  const totalEarned = drinksCoinsEarned + tipsEarned + secretBonusEarned;
  const coinsAfterRent = currentCoins - rentDue;

  let outcome = 'paid'; // 'paid' | 'grace' | 'gameover'
  let nextGraceDaysUsed = graceDaysUsed;
  let finalBalance = coinsAfterRent;

  if (coinsAfterRent >= 0) {
    outcome = 'paid';
    // Recovering solidly clears grace status
    if (coinsAfterRent >= 15) {
      nextGraceDaysUsed = 0;
    }
  } else if (graceDaysUsed < GAME_CONFIG.GRACE_DAYS_ALLOWED) {
    outcome = 'grace';
    nextGraceDaysUsed = graceDaysUsed + 1;
    finalBalance = 0; // Landlord grants 1 mercy day — balance floors at 0
  } else {
    outcome = 'gameover';
    finalBalance = coinsAfterRent;
  }

  return {
    day,
    coinsBeforeDay,
    drinksServed,
    lostCustomers,
    drinksCoinsEarned,
    tipsEarned,
    secretBonusEarned,
    totalEarned,
    rentDue,
    balanceBeforeRent: currentCoins,
    finalBalance,
    outcome,
    nextGraceDaysUsed,
    nextDayRent: getDailyRent(day + 1),
  };
}

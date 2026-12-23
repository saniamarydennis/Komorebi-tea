/**
 * mobileView.js
 * Tactile, large-text Dedicated Mobile Edition of Komorebi Tea.
 * Features illustrated SVG props (frosted ice bucket, loaded ice scoop animation,
 * tea tins + bamboo scoop animation, milk bottles/cartons tilting to pour,
 * syrup bottles, topping jars/shakers), live cup sitting ON the counter,
 * and REAL drag-the-cup-up-to-customer serving!
 */

import { GAME_CONFIG, INGREDIENTS } from './config.js';
import { CHARACTERS, buildCharacterSvg, svgToDataUrl } from './characters.js';
import {
  buildIceBinSvg,
  buildIceScoopSvg,
  buildTeaTinSvg,
  buildTeaScoopSvg,
  buildMilkBottleSvg,
  buildSyrupBottleSvg,
  buildToppingPropSvg,
} from './assetsSvg.js';
import { generateOrder, formatOrderTags } from './orders.js';
import {
  createEmptyDrink,
  getDrinkSweetnessId,
  selectCup,
  addTeaScoop,
  whiskStep,
  pourMatchaIntoCup,
  pourMilk,
  addSyrupPump,
  addTopping,
  canServeDrink,
} from './drinkBuilder.js';
import { scoreDrink } from './scoring.js';
import { checkSecretDiscovery } from './recipes.js';
import { DayTimer } from './dayTimer.js';
import { getDailyRent, getCustomerPatienceSeconds, settleEndOfDay } from './economy.js';
import { calculateActiveBoosts, getDecorById } from './shop.js';
import { saveDaySnapshot } from './save.js';
import { sound } from './audio.js';

function buildLiveDrinkSvg(d) {
  if (!d.cupTemp) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 96" width="70" height="76">
      <rect x="20" y="20" width="48" height="62" rx="12" fill="none" stroke="#B69573" stroke-width="3" stroke-dasharray="6 5"/>
      <text x="44" y="56" text-anchor="middle" font-family="Nunito, sans-serif" font-size="11" font-weight="800" fill="#8A725E">Cup</text>
    </svg>`;
  }

  const isIced = d.cupTemp === 'iced';
  const isLarge = d.cupSize === 'large';
  const milkHex = d.milk ? INGREDIENTS.milks[d.milk]?.color || '#FFFBF2' : null;
  const baseObj = INGREDIENTS.bases[d.base || 'matcha'] || INGREDIENTS.bases.matcha;
  const topY = isLarge ? 18 : 26;
  const botY = 86;

  const strawOrHandle = isIced
    ? `<line x1="56" y1="4" x2="46" y2="${topY + 12}" stroke="#E58D9F" stroke-width="6" stroke-linecap="round"/>`
    : `<path d="M68,${topY + 14} Q82,${topY + 14} 82,${topY + 32} Q82,${topY + 48} 66,${topY + 48}" fill="none" stroke="#2E3E31" stroke-width="5" stroke-linecap="round"/>`;

  const milkLayer = milkHex
    ? `<polygon points="21,${d.matchaAdded ? topY + 22 : topY + 12} 67,${d.matchaAdded ? topY + 22 : topY + 12} 63,${botY - 2} 25,${botY - 2}" fill="${milkHex}"/>`
    : '';

  const teaLayer = d.matchaAdded
    ? `<polygon points="20,${topY + 2} 68,${topY + 2} ${d.milk ? '66' : '63'},${d.milk ? topY + 28 : botY - 2} ${d.milk ? '22' : '25'},${d.milk ? topY + 28 : botY - 2}" fill="${baseObj.powderColor}"/>`
    : '';

  const iceLayer = d.hasIce
    ? `<rect x="27" y="${topY + 18}" width="12" height="11" rx="3" fill="#D2EFFA" stroke="#FFF" stroke-width="1.5"/>
       <rect x="46" y="${topY + 22}" width="12" height="11" rx="3" fill="#D2EFFA" stroke="#FFF" stroke-width="1.5"/>
       <rect x="37" y="${topY + 8}" width="12" height="11" rx="3" fill="#D2EFFA" stroke="#FFF" stroke-width="1.5"/>`
    : '';

  const pearlColor = d.topping === 'crystal_jelly' ? '#C7ECF7' : '#4A2E26';
  const pearlLayer =
    d.topping === 'boba' || d.topping === 'crystal_jelly'
      ? `<circle cx="32" cy="79" r="4.5" fill="${pearlColor}"/>
         <circle cx="44" cy="80" r="4.5" fill="${pearlColor}"/>
         <circle cx="56" cy="79" r="4.5" fill="${pearlColor}"/>
         <circle cx="38" cy="71" r="4" fill="${pearlColor}"/>
         <circle cx="50" cy="71" r="4" fill="${pearlColor}"/>`
      : '';

  const syrupHex = d.syrup !== 'none' ? INGREDIENTS.syrups[d.syrup]?.color || '#F1BE54' : '#F1BE54';
  const sweetDots = Array.from({ length: d.sweetnessPumps }, (_, i) =>
    `<circle cx="${32 + i * 12}" cy="${botY - 18}" r="3.4" fill="${syrupHex}" opacity="0.88"/>`
  ).join('');

  let topLayer = '';
  if (d.topping === 'strawberry_foam' || d.topping === 'vanilla_foam') {
    topLayer = `<rect x="19" y="${topY - 9}" width="50" height="16" rx="8" fill="${INGREDIENTS.toppings[d.topping].color}" stroke="#2E3E31" stroke-width="2.5"/>`;
  } else if (d.topping === 'whipped_cream' || d.topping === 'matcha_scoop') {
    const fc = d.topping === 'matcha_scoop' ? '#79B16C' : '#FFFFFF';
    topLayer = `<circle cx="32" cy="${topY - 3}" r="11" fill="${fc}" stroke="#2E3E31" stroke-width="2"/>
      <circle cx="56" cy="${topY - 3}" r="11" fill="${fc}" stroke="#2E3E31" stroke-width="2"/>
      <circle cx="44" cy="${topY - 11}" r="13" fill="${fc}" stroke="#2E3E31" stroke-width="2"/>`;
  } else if (d.topping === 'yuzu_drizzle') {
    topLayer = `<path d="M22,${topY + 2} Q33,${topY + 11} 44,${topY + 2} Q55,${topY + 11} 66,${topY + 2}" fill="none" stroke="#F4C740" stroke-width="4.5" stroke-linecap="round"/>`;
  } else if (['kinako', 'pistachio', 'white_choco', 'sakura_petals'].includes(d.topping)) {
    const dc = INGREDIENTS.toppings[d.topping].color;
    topLayer = `<circle cx="30" cy="${topY + 1}" r="3.5" fill="${dc}"/><circle cx="44" cy="${topY - 2}" r="3.8" fill="${dc}"/><circle cx="58" cy="${topY + 2}" r="3.5" fill="${dc}"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 96" width="70" height="76">
    ${strawOrHandle}
    <polygon points="18,${topY} 70,${topY} 64,${botY} 24,${botY}" fill="${isIced ? '#F5FBFD' : '#FFF9F0'}" stroke="#2E3E31" stroke-width="3" stroke-linejoin="round"/>
    ${milkLayer}${teaLayer}${iceLayer}${pearlLayer}${sweetDots}
    <polygon points="18,${topY} 70,${topY} 64,${botY} 24,${botY}" fill="none" stroke="#2E3E31" stroke-width="3" stroke-linejoin="round"/>
    <line x1="25" y1="${topY + 10}" x2="29" y2="${botY - 10}" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity="0.55"/>
    ${topLayer}
  </svg>`;
}

export class MobileGameUI {
  constructor(app, rootEl) {
    this.app = app;
    this.root = rootEl;
    this.mode = 'title';
    this.activeTab = 'cup';

    this.dayTimer = new DayTimer(GAME_CONFIG.DEFAULT_DAY_SECONDS);
    this.tickInterval = null;
    this.lastTickMs = 0;
    this.drink = createEmptyDrink();
    this.drinkSizeSelected = 'regular';
    this.activeCustomer = null;
    this.activeOrder = null;
    this.customerExpression = 'neutral';
    this.customerMaxPatience = 48;
    this.customerPatience = 48;
    this.customerDeck = [];
    this.servingLocked = false;
    this.isEndingDay = false;
    this.nextCustomerTimeout = null;
    this.toastTimeout = null;
    this.lastWhiskSoundAt = 0;
    this.lastWhiskPoint = null;
    this.whisking = false;
    this.animBusy = false;

    this.drinksServed = 0;
    this.lostCustomers = 0;
    this.drinksCoinsEarned = 0;
    this.tipsEarned = 0;
    this.secretBonusEarned = 0;
    this.streak = 0;
    this.coinsAtDayStart = 0;

    this.renderTitle();
  }

  getWallpaperStyle() {
    const eq = this.app.saveData?.decorEquipped || {};
    const wall = getDecorById(eq.wallpaper) || getDecorById('wall_cream');
    const floor = getDecorById(eq.flooring) || getDecorById('floor_oak');
    return { wallBg: wall.swatch, floorBg: floor.swatch };
  }

  refreshDecor() {
    if (this.mode === 'title') {
      this.renderTitle();
    } else if (this.mode === 'play') {
      const stage = this.root.querySelector('.m-stage');
      const style = this.getWallpaperStyle();
      if (stage) {
        stage.style.background = `linear-gradient(180deg, ${style.wallBg} 0%, ${style.wallBg} 78%, ${style.floorBg} 78%, ${style.floorBg} 100%)`;
      }
      this.boosts = calculateActiveBoosts(this.app.saveData);
      this.hasLargeCups = this.app.saveData.ownedUpgrades.includes('tool_large_cups');
      this.updateBoostLine();
      this.renderControls();
    }
  }

  setPaused(paused) {
    this.dayTimer.setPaused(paused);
    this.lastTickMs = performance.now();
  }

  stopTimers() {
    if (this.tickInterval) clearInterval(this.tickInterval);
    if (this.nextCustomerTimeout) clearTimeout(this.nextCustomerTimeout);
    this.tickInterval = null;
    this.nextCustomerTimeout = null;
  }

  renderTitle() {
    this.mode = 'title';
    this.stopTimers();
    const s = this.app.saveData;
    const style = this.getWallpaperStyle();
    const hasProgress = s.day > 1 || s.totalServed > 0;
    const previewChars = [CHARACTERS[0], CHARACTERS[1], CHARACTERS[4], CHARACTERS[9]];

    this.root.innerHTML = `
      <div class="m-shell m-title-shell" style="background: linear-gradient(180deg, ${style.wallBg} 0%, ${style.wallBg} 64%, ${style.floorBg} 64%, ${style.floorBg} 100%);">
        <div class="m-title-top">
          <img class="m-title-logo" src="./assets/logo.svg" alt="Komorebi Tea logo" />
          <p class="m-title-stats">Day ${s.day} · ${s.coins} Coins · ${s.discoveredSecrets.length}/10 Secrets</p>
        </div>
        <div class="m-title-parade">
          ${previewChars.map((ch) => `<img src="${svgToDataUrl(buildCharacterSvg(ch, 'happy'))}" alt="${ch.name}" />`).join('')}
        </div>
        <div class="m-title-actions">
          <button id="m-start-btn" class="m-btn m-btn-primary m-btn-hero" type="button">
            ${hasProgress ? `Continue Day ${s.day}` : 'Open the Tea Bar'}
          </button>
          <div class="m-title-grid">
            <button id="m-recipes-btn" class="m-btn" type="button">Recipe Book</button>
            <button id="m-shop-btn" class="m-btn m-btn-honey" type="button">Cafe &amp; Shop</button>
            <button id="m-chars-btn" class="m-btn" type="button">12 Regulars</button>
            <button id="m-new-btn" class="m-btn m-btn-blush" type="button">New Game</button>
          </div>
          <a class="m-btn m-btn-honey" href="https://buymeacoffee.com/sancodev" target="_blank" rel="noopener noreferrer" style="text-decoration:none; display:flex; align-items:center; justify-content:center;">Buy Me a Coffee</a>
          <button id="m-switch-desktop" class="m-mode-link" type="button">Switch to Desktop View (16:9 Canvas)</button>
        </div>
      </div>
    `;

    this.root.querySelector('#m-start-btn').onclick = () => { sound.unlock(); sound.playClick(); this.startDay(); };
    this.root.querySelector('#m-recipes-btn').onclick = () => { sound.unlock(); sound.playClick(); this.app.openRecipeBook(); };
    this.root.querySelector('#m-shop-btn').onclick = () => { sound.unlock(); sound.playClick(); this.app.openShop('decor'); };
    this.root.querySelector('#m-chars-btn').onclick = () => { sound.unlock(); sound.playClick(); this.app.openCharacters(); };
    this.root.querySelector('#m-new-btn').onclick = () => { sound.unlock(); sound.playClick(); this.app.confirmNewGame(); };
    this.root.querySelector('#m-switch-desktop').onclick = () => this.app.switchViewMode('desktop');
  }

  startDay() {
    this.mode = 'play';
    this.stopTimers();
    saveDaySnapshot(this.app.saveData);
    this.coinsAtDayStart = this.app.saveData.coins;
    this.boosts = calculateActiveBoosts(this.app.saveData);
    this.hasLargeCups = this.app.saveData.ownedUpgrades.includes('tool_large_cups');

    this.drinksServed = 0;
    this.lostCustomers = 0;
    this.drinksCoinsEarned = 0;
    this.tipsEarned = 0;
    this.secretBonusEarned = 0;
    this.streak = 0;
    this.customerDeck = [];
    this.drink = createEmptyDrink();
    this.drinkSizeSelected = 'regular';
    this.activeTab = 'cup';
    this.activeCustomer = null;
    this.activeOrder = null;
    this.servingLocked = false;
    this.isEndingDay = false;

    const dayLength =
      GAME_CONFIG.DEFAULT_DAY_SECONDS +
      this.boosts.extraTimeLevels * GAME_CONFIG.EXTRA_DAY_TIME_PER_LEVEL;
    this.dayTimer.reset(dayLength);

    const style = this.getWallpaperStyle();
    const eq = this.app.saveData.decorEquipped || {};

    this.root.innerHTML = `
      <div class="m-shell m-play-shell">
        <header class="m-hud">
          <div class="m-hud-row">
            <div class="m-hud-info">
              <strong id="m-day-label">Day ${this.app.saveData.day}</strong>
              <span class="m-sep">·</span>
              <span id="m-coins-label" class="m-coin-text">${this.app.saveData.coins} coins</span>
              <span class="m-sep">·</span>
              <span id="m-rent-label">Rent ${getDailyRent(this.app.saveData.day)}</span>
            </div>
            <div class="m-hud-btns">
              <button id="m-hud-recipes" class="m-icon-btn" type="button">Menu</button>
              <button id="m-hud-mute" class="m-icon-btn" type="button">${this.app.saveData.settings.musicMuted ? 'Muted' : 'Sound'}</button>
              <button id="m-hud-pause" class="m-icon-btn m-icon-pause" type="button">Pause</button>
            </div>
          </div>
          <div class="m-timer-row">
            <div class="m-timer-track"><div id="m-timer-fill" class="m-timer-fill" style="width:100%;"></div></div>
            <span id="m-timer-clock" class="m-timer-clock">${this.dayTimer.formatClock()}</span>
            <span id="m-served-label" class="m-served-label">Served 0</span>
          </div>
        </header>

        <!-- Customer Stage + Drop Target Ring -->
        <section id="m-stage" class="m-stage" style="background: linear-gradient(180deg, ${style.wallBg} 0%, ${style.wallBg} 78%, ${style.floorBg} 78%, ${style.floorBg} 100%);">
          <div class="m-stage-decor-line" id="m-boost-line"></div>
          <div class="m-stage-accents" aria-hidden="true">${(eq.furniture || []).includes('furn_lanterns') ? '🏮' : ''} ${(eq.plants || []).length > 0 ? '🌿' : ''}</div>
          <div id="m-customer-area" class="m-customer-area">
            <div class="m-waiting-msg">Opening the tea bar...</div>
          </div>
          <div id="m-prop-fx" class="m-prop-fx" aria-hidden="true"></div>
          <div id="m-toast" class="m-toast" role="status" aria-live="polite"></div>
          <div id="m-result-overlay" class="m-result-overlay hidden"></div>
        </section>

        <!-- Wooden Counter with Draggable Cup! -->
        <section class="m-counter-bar">
          <div id="m-cup-drag" class="m-cup-drag" aria-label="Drag cup up to customer to serve">
            <div id="m-cup-svg" class="m-cup-svg"></div>
            <div id="m-drag-hint" class="m-drag-hint hidden">Drag ↑</div>
          </div>
          <div class="m-preview-info">
            <div id="m-cup-summary" class="m-cup-summary">Place a cup below</div>
            <div id="m-cup-whisk-mini" class="m-cup-whisk-mini">Drag finished cup up to serve!</div>
          </div>
          <button id="m-trash-btn" class="m-btn m-btn-blush m-btn-sm" type="button">Clear</button>
        </section>

        <nav class="m-tabs" aria-label="Drink building steps">
          <button class="m-tab active" data-tab="cup" type="button">Cup &amp; Tea</button>
          <button class="m-tab" data-tab="whisk" type="button">Whisk</button>
          <button class="m-tab" data-tab="milk" type="button">Milk &amp; Syrup</button>
          <button class="m-tab" data-tab="top" type="button">Toppings</button>
        </nav>

        <section id="m-deck" class="m-deck"></section>
      </div>
    `;

    this.root.querySelector('#m-hud-recipes').onclick = () => { sound.playClick(); this.app.openRecipeBook(true); };
    this.root.querySelector('#m-hud-pause').onclick = () => { sound.playClick(); this.app.togglePause(); };
    this.root.querySelector('#m-hud-mute').onclick = (e) => {
      sound.unlock();
      const next = !this.app.saveData.settings.musicMuted;
      this.app.toggleMute(next);
      e.currentTarget.textContent = next ? 'Muted' : 'Sound';
    };
    this.root.querySelector('#m-trash-btn').onclick = () => {
      sound.playTrash();
      this.drink = createEmptyDrink();
      this.afterBuildAction();
      this.showToast('Cleared cup!');
    };

    this.root.querySelectorAll('.m-tab').forEach((tab) => {
      tab.onclick = () => {
        sound.playClick();
        this.activeTab = tab.dataset.tab;
        this.root.querySelectorAll('.m-tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === this.activeTab));
        this.renderControls();
      };
    });

    this.setupCupDragToServe();
    this.updateBoostLine();
    this.refreshPreview();
    this.renderControls();
    this.spawnNextCustomer();

    this.lastTickMs = performance.now();
    this.tickInterval = setInterval(() => this.onTick(), 100);
  }

  /**
   * Real physical drag-the-cup-up-to-the-customer gesture (touch AND mouse)!
   */
  setupCupDragToServe() {
    const cupEl = this.root.querySelector('#m-cup-drag');
    const stageEl = this.root.querySelector('#m-stage');
    if (!cupEl || !stageEl) return;

    let dragging = false;
    let startY = 0;
    let startX = 0;

    const startDrag = (x, y) => {
      if (!canServeDrink(this.drink) || !this.activeCustomer || this.servingLocked) {
        this.showToast('Add a cup, whisk & pour tea, and milk first!');
        return;
      }
      dragging = true;
      startX = x;
      startY = y;
      cupEl.classList.add('dragging');
      stageEl.classList.add('drop-ready');
    };

    const moveDrag = (x, y) => {
      if (!dragging) return;
      const dx = x - startX;
      const dy = y - startY;
      cupEl.style.transform = `translate(${dx}px, ${dy}px) scale(1.12)`;
      stageEl.classList.toggle('drop-hot', dy < -58);
    };

    const endDrag = (_x, y) => {
      if (!dragging) return;
      dragging = false;
      const dy = y - startY;
      cupEl.classList.remove('dragging');
      stageEl.classList.remove('drop-ready', 'drop-hot');
      cupEl.style.transform = '';
      if (dy < -58) {
        this.serveCurrentDrink();
      }
    };

    cupEl.addEventListener('touchstart', (e) => {
      const t = e.touches[0];
      startDrag(t.clientX, t.clientY);
    }, { passive: true });
    window.addEventListener('touchmove', (e) => {
      if (!dragging) return;
      e.preventDefault();
      const t = e.touches[0];
      moveDrag(t.clientX, t.clientY);
    }, { passive: false });
    window.addEventListener('touchend', (e) => {
      if (!dragging) return;
      const t = e.changedTouches[0];
      endDrag(t.clientX, t.clientY);
    });

    cupEl.addEventListener('mousedown', (e) => startDrag(e.clientX, e.clientY));
    window.addEventListener('mousemove', (e) => { if (dragging) moveDrag(e.clientX, e.clientY); });
    window.addEventListener('mouseup', (e) => { if (dragging) endDrag(e.clientX, e.clientY); });
  }

  /**
   * Triggers a vivid illustrated prop animation (loaded ice scoop, bamboo tea scoop,
   * tilted pouring milk bottle, syrup drops, or topping jar) over the stage!
   */
  playPropFx(svgMarkup, className, streamColor = null, durationMs = 680) {
    const fx = this.root.querySelector('#m-prop-fx');
    if (!fx) return;
    const node = document.createElement('div');
    node.className = `m-fx-item ${className}`;
    node.innerHTML = `${svgMarkup}${streamColor ? `<div class="m-fx-stream" style="background:${streamColor};"></div>` : ''}`;
    fx.appendChild(node);
    setTimeout(() => node.remove(), durationMs);
  }

  updateBoostLine() {
    const el = this.root.querySelector('#m-boost-line');
    if (!el) return;
    el.textContent = `Streak ${this.streak} · Patience +${Math.round(this.boosts.patienceBonus * 100)}% · Tips +${Math.round(this.boosts.tipBonus * 100)}%`;
  }

  onTick() {
    if (this.mode !== 'play' || this.isEndingDay || this.dayTimer.paused) {
      this.lastTickMs = performance.now();
      return;
    }
    const now = performance.now();
    const dt = Math.min(0.25, (now - this.lastTickMs) / 1000);
    this.lastTickMs = now;
    const { warningTick, justClosed } = this.dayTimer.update(dt);
    if (warningTick) sound.playWarningTick();
    this.refreshTimerHud();

    if (this.activeCustomer && this.activeOrder && !this.servingLocked) {
      this.customerPatience = Math.max(0, this.customerPatience - dt);
      this.updatePatienceBar();
      if (this.customerPatience <= 0) this.handleCustomerLost('Got tired of waiting!');
    }
    if (justClosed) this.finishDaySequence();
  }

  refreshTimerHud() {
    const clock = this.root.querySelector('#m-timer-clock');
    const fill = this.root.querySelector('#m-timer-fill');
    const coins = this.root.querySelector('#m-coins-label');
    const served = this.root.querySelector('#m-served-label');
    if (!clock || !fill) return;
    const ratio = this.dayTimer.getRatio();
    const warn = this.dayTimer.isWarning();
    clock.textContent = this.dayTimer.formatClock();
    clock.classList.toggle('warn', warn);
    fill.style.width = `${Math.max(0, Math.min(100, ratio * 100))}%`;
    fill.classList.toggle('warn', warn);
    fill.classList.toggle('mid', !warn && ratio < 0.35);
    if (coins) coins.textContent = `${this.app.saveData.coins} coins`;
    if (served) served.textContent = `Served ${this.drinksServed}`;
  }

  nextCharacterFromDeck() {
    if (this.customerDeck.length === 0) {
      this.customerDeck = [...CHARACTERS];
      for (let i = this.customerDeck.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.customerDeck[i], this.customerDeck[j]] = [this.customerDeck[j], this.customerDeck[i]];
      }
    }
    return this.customerDeck.pop();
  }

  spawnNextCustomer() {
    if (this.mode !== 'play' || this.dayTimer.closed || this.isEndingDay) return;
    const ch = this.nextCharacterFromDeck();
    this.activeCustomer = ch;
    this.customerExpression = 'neutral';
    this.servingLocked = false;
    this.activeOrder = generateOrder({
      day: this.app.saveData.day,
      character: ch,
      unlockedIngredients: this.app.saveData.unlockedIngredients,
      hasLargeCups: this.hasLargeCups,
    });
    this.customerMaxPatience = getCustomerPatienceSeconds({
      day: this.app.saveData.day,
      character: ch,
      patienceBonus: this.boosts.patienceBonus,
    });
    this.customerPatience = this.customerMaxPatience;
    sound.playCustomerEnter();
    this.renderOrderCard();
    this.refreshPreview();
  }

  renderOrderCard() {
    const area = this.root.querySelector('#m-customer-area');
    if (!area || !this.activeCustomer || !this.activeOrder) return;
    const ch = this.activeCustomer;
    const ord = this.activeOrder;
    const formatted = formatOrderTags(ord);
    const d = this.drink;
    const sweetId = getDrinkSweetnessId(d);

    const checks = [
      { label: `${ord.temp === 'iced' ? 'Iced+Ice' : 'Hot Mug'}${ord.cupSize === 'large' ? ' (L)' : ''}`, done: d.cupTemp === ord.temp && (ord.temp === 'hot' || d.hasIce) && (ord.cupSize !== 'large' || d.cupSize === 'large') },
      { label: `${ord.matchaScoops}x ${INGREDIENTS.bases[ord.base].shortLabel}`, done: d.matchaAdded && d.base === ord.base && d.matchaScoops === ord.matchaScoops },
      { label: INGREDIENTS.milks[ord.milk].label, done: d.milk === ord.milk },
      { label: ord.syrup === 'none' ? '0% Syrup' : `${INGREDIENTS.syrups[ord.syrup].shortLabel} ${INGREDIENTS.sweeteners[ord.sweetness].shortLabel}`, done: Boolean(d.cupTemp) && (ord.syrup === 'none' ? d.syrup === 'none' : d.syrup === ord.syrup && sweetId === ord.sweetness) },
      { label: ord.topping === 'none' ? 'No Top' : INGREDIENTS.toppings[ord.topping].label, done: Boolean(d.cupTemp) && d.topping === ord.topping },
    ];

    const ratio = Math.max(0, Math.min(1, this.customerPatience / Math.max(1, this.customerMaxPatience)));
    const pText = ratio < 0.3 ? 'Hurry!' : ratio < 0.6 ? 'Waiting' : 'Relaxed';
    const pClass = ratio < 0.3 ? 'urgent' : ratio < 0.6 ? 'mid' : 'calm';

    area.innerHTML = `
      <div class="m-char-col">
        <img class="m-char-img" src="${svgToDataUrl(buildCharacterSvg(ch, this.customerExpression))}" alt="${ch.name}" />
        <div class="m-char-name">${ch.name}</div>
        <div class="m-char-species">${ch.species}</div>
      </div>
      <div class="m-order-card">
        <div class="m-order-kicker">${ord.isFavorite ? '★ Favorite Order' : ch.personality}</div>
        <h3 class="m-order-title">${formatted.title}</h3>
        <div class="m-order-checks">
          ${checks.map((c) => `<div class="m-check-item ${c.done ? 'done' : ''}">${c.done ? '✓' : '○'} ${c.label}</div>`).join('')}
        </div>
        <div class="m-patience-row">
          <div class="m-patience-track"><div id="m-patience-fill" class="m-patience-fill ${pClass}" style="width:${ratio * 100}%;"></div></div>
          <span id="m-patience-label" class="m-patience-label ${pClass}">${pText}</span>
        </div>
      </div>
    `;
  }

  updatePatienceBar() {
    const fill = this.root.querySelector('#m-patience-fill');
    const lbl = this.root.querySelector('#m-patience-label');
    if (!fill || !lbl) return;
    const ratio = Math.max(0, Math.min(1, this.customerPatience / Math.max(1, this.customerMaxPatience)));
    const pText = ratio < 0.3 ? 'Hurry!' : ratio < 0.6 ? 'Waiting' : 'Relaxed';
    const pClass = ratio < 0.3 ? 'urgent' : ratio < 0.6 ? 'mid' : 'calm';
    fill.style.width = `${ratio * 100}%`;
    fill.className = `m-patience-fill ${pClass}`;
    lbl.textContent = pText;
    lbl.className = `m-patience-label ${pClass}`;
  }

  refreshPreview() {
    const cupSvg = this.root.querySelector('#m-cup-svg');
    const summary = this.root.querySelector('#m-cup-summary');
    const mini = this.root.querySelector('#m-cup-whisk-mini');
    const hint = this.root.querySelector('#m-drag-hint');
    const cupWrap = this.root.querySelector('#m-cup-drag');
    if (!cupSvg || !summary) return;

    cupSvg.innerHTML = buildLiveDrinkSvg(this.drink);
    const ready = canServeDrink(this.drink) && Boolean(this.activeCustomer) && !this.servingLocked;
    if (cupWrap) cupWrap.classList.toggle('ready', ready);
    if (hint) hint.classList.toggle('hidden', !ready);

    const d = this.drink;
    if (!d.cupTemp) {
      summary.textContent = 'Pick Iced or Hot cup below';
      if (mini) mini.textContent = 'Then scoop ice & tea, whisk, pour!';
      return;
    }

    const parts = [
      d.cupSize === 'large' ? 'L' : 'R',
      d.cupTemp === 'iced' ? 'Iced' : 'Hot',
      d.hasIce ? 'Ice' : '',
      d.matchaAdded ? `${d.matchaScoops}x ${INGREDIENTS.bases[d.base].shortLabel}` : '',
      d.milk ? INGREDIENTS.milks[d.milk].shortLabel : '',
      d.syrup !== 'none' ? `${INGREDIENTS.syrups[d.syrup].shortLabel} ${INGREDIENTS.sweeteners[getDrinkSweetnessId(d)].shortLabel}` : '',
      d.topping !== 'none' ? INGREDIENTS.toppings[d.topping].shortLabel : '',
    ].filter(Boolean);
    summary.textContent = parts.join(' · ');

    if (mini) {
      mini.textContent = ready
        ? 'Ready! Drag the cup UP to the customer!'
        : d.matchaAdded
          ? 'Add milk & optional syrup/topping'
          : d.matchaScoops === 0
            ? 'Tap a tea tin to scoop into bowl'
            : `Bowl: ${d.matchaScoops}x ${INGREDIENTS.bases[d.base].shortLabel} (${Math.round(d.whiskProgress)}%)`;
    }
  }

  renderControls() {
    const deck = this.root.querySelector('#m-deck');
    if (!deck) return;
    const d = this.drink;

    if (this.activeTab === 'cup') {
      deck.innerHTML = `
        <div class="m-grid-2" style="margin-bottom:8px;">
          <button id="m-cup-iced" class="m-tile m-tile-ice ${d.cupTemp === 'iced' ? 'selected' : ''}" type="button">
            <strong>Iced Glass</strong><span>Cold clear cup</span>
          </button>
          <button id="m-cup-hot" class="m-tile m-tile-hot ${d.cupTemp === 'hot' ? 'selected' : ''}" type="button">
            <strong>Hot Mug</strong><span>Ceramic mug</span>
          </button>
        </div>
        <div class="m-prop-strip">
          <button id="m-ice-bin-btn" class="m-prop-card" ${d.cupTemp === 'hot' ? 'disabled' : ''} type="button">
            ${buildIceBinSvg()}
            <span>${d.hasIce ? 'Ice In ✓' : 'Scoop Ice'}</span>
          </button>
          ${['matcha', 'hojicha', 'sakura_tea']
            .map(
              (baseId) => `
              <button class="m-prop-card ${d.matchaScoops > 0 && d.base === baseId ? 'selected' : ''}" data-tin="${baseId}" type="button">
                ${buildTeaTinSvg(baseId)}
                <span>${INGREDIENTS.bases[baseId].shortLabel}</span>
              </button>
            `
            )
            .join('')}
        </div>
      `;

      deck.querySelector('#m-cup-iced').onclick = () => { sound.playCupClink(); selectCup(this.drink, 'iced', this.drinkSizeSelected); this.afterBuildAction(); };
      deck.querySelector('#m-cup-hot').onclick = () => { sound.playCupClink(); selectCup(this.drink, 'hot', this.drinkSizeSelected); this.afterBuildAction(); };

      deck.querySelector('#m-ice-bin-btn').onclick = () => {
        if (!this.drink.cupTemp) return this.showToast('Pick an Iced Glass first!');
        if (this.drink.cupTemp === 'hot') return this.showToast('No ice in a hot mug!');
        if (this.drink.hasIce) return this.showToast('Ice is already in the glass!');
        if (this.animBusy) return;
        this.animBusy = true;
        sound.playScoop();
        // Loaded ice scoop physically swoops in carrying visible ice cubes!
        this.playPropFx(buildIceScoopSvg(true), 'm-fx-scoop', null, 680);
        setTimeout(() => {
          sound.playIce();
          this.drink.hasIce = true;
          this.drink.iceCount = 3;
          this.animBusy = false;
          this.afterBuildAction();
        }, 360);
      };

      deck.querySelectorAll('[data-tin]').forEach((btn) => {
        btn.onclick = () => {
          const baseId = btn.dataset.tin;
          const res = addTeaScoop(this.drink, baseId);
          if (!res.ok) return this.showToast(res.reason);
          sound.playScoop();
          this.playPropFx(buildTeaScoopSvg(baseId, true), 'm-fx-scoop', null, 620);
          this.showToast(`Scooped ${INGREDIENTS.bases[baseId].shortLabel} (${res.scoops}x)! Go whisk`);
          this.afterBuildAction();
        };
      });
    } else if (this.activeTab === 'whisk') {
      const pct = Math.round(d.matchaAdded ? 100 : d.whiskProgress);
      const circum = 2 * Math.PI * 52;
      const dashOffset = circum * (1 - pct / 100);
      const baseObj = INGREDIENTS.bases[d.base || 'matcha'];
      const canPour = d.cupTemp && d.matchaScoops > 0 && !d.matchaAdded && d.whiskProgress >= 25;

      deck.innerHTML = `
        <div class="m-whisk-layout">
          <div class="m-whisk-side">
            <div class="m-bowl-label">${d.matchaScoops > 0 ? `${d.matchaScoops}x ${baseObj.shortLabel}` : 'Bowl empty'}</div>
            <button id="m-pour-btn" class="m-tile m-tile-pour" ${canPour ? '' : 'disabled'} type="button">
              <strong>${d.matchaAdded ? 'Poured ✓' : 'Pour into Glass'}</strong>
              <span>${d.matchaAdded ? 'In your cup' : 'Needs 25%+ whisk'}</span>
            </button>
          </div>
          <button id="m-bowl-pad" class="m-bowl-pad" type="button" aria-label="Swirl or tap bowl to whisk">
            <svg viewBox="0 0 124 124" class="m-bowl-svg">
              <circle cx="62" cy="62" r="52" fill="#EFE2D0" stroke="#E0D0BC" stroke-width="10"/>
              <circle id="m-bowl-ring" cx="62" cy="62" r="52" fill="none" stroke="${pct >= 99 ? '#5C9B53' : '#E9B04A'}" stroke-width="10"
                stroke-dasharray="${circum.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}"
                stroke-linecap="round" transform="rotate(-90 62 62)"/>
              <circle cx="62" cy="62" r="40" fill="${d.matchaScoops > 0 && !d.matchaAdded ? (pct >= 80 ? baseObj.foamColor : baseObj.powderColor) : '#E5D3BC'}"/>
              <text x="62" y="58" text-anchor="middle" font-family="Fredoka, sans-serif" font-size="22" font-weight="700" fill="${d.matchaScoops > 0 && !d.matchaAdded ? '#FFFFFF' : '#6A584B'}">${d.matchaAdded ? '✓' : `${pct}%`}</text>
              <text x="62" y="76" text-anchor="middle" font-family="Nunito, sans-serif" font-size="11" font-weight="800" fill="${d.matchaScoops > 0 && !d.matchaAdded ? '#FFF' : '#7D6A5A'}">${d.matchaScoops === 0 ? 'Scoop first' : d.matchaAdded ? 'Done!' : 'Swirl / Tap'}</text>
            </svg>
          </button>
        </div>
      `;

      deck.querySelector('#m-pour-btn').onclick = () => {
        const res = pourMatchaIntoCup(this.drink);
        if (!res.ok) return this.showToast(res.reason);
        sound.playPour();
        this.afterBuildAction();
        this.activeTab = 'milk';
        this.root.querySelectorAll('.m-tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === 'milk'));
        this.renderControls();
      };

      const pad = deck.querySelector('#m-bowl-pad');
      const doWhisk = (amt) => {
        const res = whiskStep(this.drink, amt, this.boosts.whiskSpeedMult);
        if (!res.ok) return this.showToast('Scoop tea from Cup & Tea tab first!');
        const now = performance.now();
        if (now - this.lastWhiskSoundAt > 110) { sound.playWhisk(); this.lastWhiskSoundAt = now; }
        if (res.justCompleted) { sound.playWhiskComplete(); this.showToast('Velvety foam! Pour into glass'); }
        const ring = deck.querySelector('#m-bowl-ring');
        if (ring) {
          const newPct = Math.round(this.drink.whiskProgress);
          ring.setAttribute('stroke-dashoffset', (circum * (1 - newPct / 100)).toFixed(1));
          ring.setAttribute('stroke', newPct >= 99 ? '#5C9B53' : '#E9B04A');
          const texts = pad.querySelectorAll('text');
          if (texts[0]) texts[0].textContent = `${newPct}%`;
          if (texts[1]) texts[1].textContent = newPct >= 100 ? 'Ready!' : 'Whisking!';
        }
        const pourBtn = deck.querySelector('#m-pour-btn');
        if (pourBtn && this.drink.cupTemp && this.drink.whiskProgress >= 25 && !this.drink.matchaAdded) pourBtn.disabled = false;
        this.refreshPreview();
      };

      pad.onclick = (e) => { e.preventDefault(); doWhisk(22); };
      pad.ontouchstart = (e) => { this.whisking = true; this.lastWhiskPoint = { x: e.touches[0].clientX, y: e.touches[0].clientY }; };
      pad.ontouchmove = (e) => {
        if (!this.whisking) return;
        const t = e.touches[0];
        if (this.lastWhiskPoint) {
          const dist = Math.hypot(t.clientX - this.lastWhiskPoint.x, t.clientY - this.lastWhiskPoint.y);
          if (dist > 8) { e.preventDefault(); doWhisk(Math.min(18, dist * 0.45)); this.lastWhiskPoint = { x: t.clientX, y: t.clientY }; }
        }
      };
      pad.ontouchend = () => { this.whisking = false; this.lastWhiskPoint = null; };
    } else if (this.activeTab === 'milk') {
      const milkIds = Object.keys(INGREDIENTS.milks);
      const syrupIds = Object.keys(INGREDIENTS.syrups);

      deck.innerHTML = `
        <div class="m-sub-label">Milk Bottles (swipe horizontally &amp; tap to pour!)</div>
        <div class="m-prop-scroll">
          ${milkIds
            .map((id) => {
              const m = INGREDIENTS.milks[id];
              const unlocked = m.unlockedByDefault || this.app.saveData.unlockedIngredients.includes(`milk_${id}`);
              return `
                <button class="m-prop-card ${d.milk === id ? 'selected' : ''}" data-milk="${id}" ${unlocked ? '' : 'disabled'} type="button">
                  ${buildMilkBottleSvg(id)}
                  <span>${unlocked ? m.shortLabel : `🔒 ${m.shortLabel}`}</span>
                </button>
              `;
            })
            .join('')}
        </div>
        <div class="m-sub-label" style="margin-top:6px;">Syrup Bottles (tap repeatedly for 25% / 50% / 100%)</div>
        <div class="m-prop-scroll">
          ${syrupIds
            .map((id) => {
              const s = INGREDIENTS.syrups[id];
              const isSel = d.cupTemp && d.syrup === id && (id === 'none' || d.sweetnessPumps > 0);
              return `
                <button class="m-prop-card m-prop-sm ${isSel ? 'selected' : ''}" data-syrup="${id}" type="button">
                  ${buildSyrupBottleSvg(id)}
                  <span>${id === 'none' ? '0%' : `${s.shortLabel}${isSel ? ` (${INGREDIENTS.sweeteners[getDrinkSweetnessId(d)].shortLabel})` : ''}`}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      `;

      deck.querySelectorAll('[data-milk]').forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.milk;
          const res = pourMilk(this.drink, id);
          if (!res.ok) return this.showToast(res.reason);
          sound.playPour();
          // Tilting milk bottle pours liquid stream animation!
          this.playPropFx(buildMilkBottleSvg(id), 'm-fx-pour', INGREDIENTS.milks[id].color, 640);
          setTimeout(() => this.afterBuildAction(), 220);
        };
      });

      deck.querySelectorAll('[data-syrup]').forEach((btn) => {
        btn.onclick = () => {
          const res = addSyrupPump(this.drink, btn.dataset.syrup);
          if (!res.ok) return this.showToast(res.reason);
          sound.playPump();
          if (btn.dataset.syrup !== 'none') {
            this.playPropFx(buildSyrupBottleSvg(btn.dataset.syrup), 'm-fx-pour', INGREDIENTS.syrups[btn.dataset.syrup].color, 520);
          }
          this.afterBuildAction();
        };
      });
    } else if (this.activeTab === 'top') {
      const topIds = Object.keys(INGREDIENTS.toppings);
      deck.innerHTML = `
        <div class="m-sub-label">Toppings, Foam, Jars &amp; Shakers (swipe &amp; tap!)</div>
        <div class="m-prop-grid">
          ${topIds
            .map((id) => {
              const t = INGREDIENTS.toppings[id];
              const unlocked = t.unlockedByDefault || this.app.saveData.unlockedIngredients.includes(`topping_${id}`);
              return `
                <button class="m-prop-card m-prop-sm ${d.cupTemp && d.topping === id ? 'selected' : ''}" data-top="${id}" ${unlocked ? '' : 'disabled'} type="button">
                  ${buildToppingPropSvg(id)}
                  <span>${unlocked ? t.shortLabel : `🔒 ${t.shortLabel}`}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      `;

      deck.querySelectorAll('[data-top]').forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.top;
          const res = addTopping(this.drink, id);
          if (!res.ok) return this.showToast(res.reason);
          sound.playTopping();
          if (id !== 'none') {
            this.playPropFx(buildToppingPropSvg(id), 'm-fx-scoop', null, 560);
          }
          this.afterBuildAction();
        };
      });
    }
  }

  afterBuildAction() {
    this.refreshPreview();
    this.renderOrderCard();
    this.renderControls();
  }

  serveCurrentDrink() {
    if (this.servingLocked || !this.activeCustomer || !this.activeOrder) return;
    if (!canServeDrink(this.drink)) {
      this.showToast('Add a cup, whisk & pour tea, and milk first!');
      return;
    }

    this.servingLocked = true;
    const ch = this.activeCustomer;
    const ord = this.activeOrder;
    const patienceRatio = this.customerPatience / Math.max(1, this.customerMaxPatience);

    const secretFound = checkSecretDiscovery(this.drink, this.app.saveData.discoveredSecrets);
    if (secretFound) {
      this.app.saveData.discoveredSecrets.push(secretFound.id);
      this.app.persistSave();
    }

    const result = scoreDrink({
      order: ord,
      drink: this.drink,
      patienceRatio,
      character: ch,
      boosts: this.boosts,
      streak: this.streak,
      isSecretDiscovery: Boolean(secretFound),
      secretBonusCoins: secretFound?.bonusCoins || 0,
    });

    this.drinksServed += 1;
    this.drinksCoinsEarned += result.coinsEarned;
    this.tipsEarned += result.tipEarned;
    this.secretBonusEarned += result.discoveryCoins;
    this.streak = result.expression === 'happy' ? this.streak + 1 : 0;

    this.app.saveData.coins += result.totalCoins;
    this.app.saveData.totalServed += 1;
    this.app.persistSave();

    this.customerExpression = result.expression;
    this.renderOrderCard();

    if (secretFound) { sound.playDiscovery(); this.app.showSecretBanner(secretFound); }
    else if (result.expression === 'happy') { sound.playHappy(); sound.playCoin(); }
    else if (result.expression === 'neutral') { sound.playNeutral(); sound.playCoin(); }
    else sound.playUpset();

    this.showResultOverlay(result, secretFound);
    this.drink = createEmptyDrink();
    this.activeTab = 'cup';
    this.refreshPreview();
    this.refreshTimerHud();
    this.updateBoostLine();
    this.root.querySelectorAll('.m-tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === 'cup'));
    this.renderControls();

    this.nextCustomerTimeout = setTimeout(() => {
      this.hideResultOverlay();
      if (!this.dayTimer.closed) this.spawnNextCustomer();
      else this.finishDaySequence();
    }, 1400);
  }

  handleCustomerLost(reason) {
    if (!this.activeCustomer || this.servingLocked) return;
    this.servingLocked = true;
    const ch = this.activeCustomer;
    this.lostCustomers += 1;
    this.streak = 0;
    this.customerExpression = 'upset';
    this.renderOrderCard();
    sound.playUpset();
    this.showToast(`${ch.name} left — ${reason}`);
    this.updateBoostLine();

    this.nextCustomerTimeout = setTimeout(() => {
      if (!this.dayTimer.closed) this.spawnNextCustomer();
      else this.finishDaySequence();
    }, 1100);
  }

  showResultOverlay(result, secretFound) {
    const ov = this.root.querySelector('#m-result-overlay');
    if (!ov) return;
    const missed = result.checks.filter((c) => !c.ok).map((c) => c.label);
    ov.className = `m-result-overlay ${result.expression}`;
    ov.innerHTML = `
      <strong>${result.verdict} (${result.accuracyPct}%)</strong>
      <div>+${result.coinsEarned} base · +${result.tipEarned} tip${secretFound ? ` · +${result.discoveryCoins} secret!` : ''}</div>
      <small>${missed.length === 0 ? 'Every detail matched!' : `Missed: ${missed.slice(0, 2).join(', ')}`}</small>
    `;
  }

  hideResultOverlay() {
    const ov = this.root.querySelector('#m-result-overlay');
    if (ov) ov.classList.add('hidden');
  }

  showToast(msg) {
    const t = this.root.querySelector('#m-toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('visible');
    if (this.toastTimeout) clearTimeout(this.toastTimeout);
    this.toastTimeout = setTimeout(() => t.classList.remove('visible'), 2000);
  }

  finishDaySequence() {
    if (this.isEndingDay) return;
    this.isEndingDay = true;
    this.stopTimers();
    sound.playDayClose();
    if (this.activeCustomer && !this.servingLocked) this.lostCustomers += 1;

    const summary = settleEndOfDay({
      day: this.app.saveData.day,
      coinsBeforeDay: this.coinsAtDayStart,
      drinksCoinsEarned: this.drinksCoinsEarned,
      tipsEarned: this.tipsEarned,
      secretBonusEarned: this.secretBonusEarned,
      drinksServed: this.drinksServed,
      lostCustomers: this.lostCustomers,
      graceDaysUsed: this.app.saveData.graceDaysUsed,
      currentCoins: this.app.saveData.coins,
    });
    if (summary.outcome !== 'gameover') {
      this.app.saveData.coins = summary.finalBalance;
      this.app.saveData.graceDaysUsed = summary.nextGraceDaysUsed;
      this.app.saveData.day += 1;
      this.app.saveData.bestDay = Math.max(this.app.saveData.bestDay, this.app.saveData.day);
    } else {
      this.app.saveData.coins = Math.max(0, this.app.saveData.coins);
    }
    this.app.persistSave();
    this.app.openEndOfDay(summary);
  }
}

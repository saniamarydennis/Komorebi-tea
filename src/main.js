/**
 * main.js
 * Entry point for Komorebi Tea (Phaser 3 + DOM modal UI coordinator).
 * Zero build step required: loads cleanly via ES modules in modern browsers.
 */

import { GAME_CONFIG, INGREDIENTS } from './config.js';
import { sound } from './audio.js';
import { CHARACTERS, buildCharacterSvg, svgToDataUrl } from './characters.js';
import {
  UPGRADE_ITEMS,
  DECOR_ITEMS,
  getDecorById,
  calculateActiveBoosts,
} from './shop.js';
import {
  getClassicRecipesWithStatus,
  SECRET_RECIPES,
  describeRecipeCombo,
  buildRecipeDrinkSvg,
} from './recipes.js';
import { loadSave, writeSave, resetSave, loadDaySnapshot } from './save.js';
import { isMobileMode, setViewModeOverride } from './device.js';
import { MobileGameUI } from './mobileView.js';
import { TitleScene } from './scenes/TitleScene.js';
import { GameScene } from './scenes/GameScene.js';

class KomorebiApp {
  constructor() {
    this.saveData = loadSave();
    sound.setMusicMuted(this.saveData.settings.musicMuted);
    sound.setSfxMuted(this.saveData.settings.sfxMuted);

    // Modal DOM references
    this.backdrop = document.getElementById('modal-backdrop');
    this.card = document.getElementById('modal-card');
    this.titleEl = document.getElementById('modal-title');
    this.subtitleEl = document.getElementById('modal-subtitle');
    this.bodyEl = document.getElementById('modal-body');
    this.footerEl = document.getElementById('modal-footer');
    this.closeBtn = document.getElementById('modal-close-btn');
    this.banner = document.getElementById('secret-banner');
    this.bannerTitle = document.getElementById('secret-banner-title');
    this.bannerSub = document.getElementById('secret-banner-sub');

    this.pausedBeforeModal = false;
    this.modalResumeCallback = null;
    this.charExprMap = {}; // expression preview state in character almanac
    this.secretTimer = null;

    this.closeBtn.addEventListener('click', () => {
      sound.playClick();
      this.closeModal();
    });

    this.gameWrapper = document.getElementById('game-wrapper');
    this.mobileRoot = document.getElementById('mobile-root');
    this.isMobile = isMobileMode();
    this.game = null;
    this.mobileUI = null;

    if (this.isMobile) {
      // Dedicated Retina-sharp, large-text Mobile Edition
      this.gameWrapper.classList.add('hidden');
      this.mobileRoot.classList.remove('hidden');
      this.mobileUI = new MobileGameUI(this, this.mobileRoot);
    } else {
      // Full Desktop 16:9 Phaser 3 Canvas Edition
      this.mobileRoot.classList.add('hidden');
      this.gameWrapper.classList.remove('hidden');
      this.game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: 'game-container',
        width: GAME_CONFIG.WIDTH,
        height: GAME_CONFIG.HEIGHT,
        backgroundColor: '#FFF9F0',
        scale: {
          mode: Phaser.Scale.FIT,
          autoCenter: Phaser.Scale.CENTER_BOTH,
        },
        scene: [TitleScene, GameScene],
      });
      this.game.scene.start('TitleScene', { app: this });
    }

    // Keyboard shortcut: Escape / P pauses active gameplay or closes modals
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!this.backdrop.classList.contains('hidden')) {
          if (this.closeBtn.style.display !== 'none') {
            this.closeModal();
          }
        } else if (this.isGameSceneActive()) {
          this.togglePause();
        }
      } else if ((e.key === 'p' || e.key === 'P') && this.isGameSceneActive()) {
        if (this.backdrop.classList.contains('hidden')) {
          this.togglePause();
        }
      }
    });
  }

  switchViewMode(mode) {
    setViewModeOverride(mode);
    window.location.reload();
  }

  isGameSceneActive() {
    if (this.isMobile) {
      return Boolean(this.mobileUI && this.mobileUI.mode === 'play');
    }
    return Boolean(this.game && this.game.scene.isActive('GameScene'));
  }

  getActiveScene() {
    if (!this.game) return null;
    if (this.game.scene.isActive('GameScene')) return this.game.scene.getScene('GameScene');
    if (this.game.scene.isActive('TitleScene')) return this.game.scene.getScene('TitleScene');
    return null;
  }

  persistSave() {
    this.saveData = writeSave(this.saveData);
  }

  notifyDecorRefresh() {
    if (this.isMobile && this.mobileUI) {
      this.mobileUI.refreshDecor();
      return;
    }
    const active = this.getActiveScene();
    if (active) active.events.emit('refresh-decor');
  }

  startDay() {
    this.closeModal(true);
    if (this.isMobile && this.mobileUI) {
      this.mobileUI.startDay();
      return;
    }
    this.game.scene.stop('TitleScene');
    this.game.scene.stop('GameScene');
    this.game.scene.start('GameScene', { app: this });
  }

  goToTitle() {
    this.closeModal(true);
    if (this.isMobile && this.mobileUI) {
      this.mobileUI.renderTitle();
      return;
    }
    this.game.scene.stop('GameScene');
    this.game.scene.start('TitleScene', { app: this });
  }

  toggleMute(muted) {
    this.saveData.settings.musicMuted = muted;
    this.saveData.settings.sfxMuted = muted;
    sound.setMusicMuted(muted);
    sound.setSfxMuted(muted);
    this.persistSave();
  }

  showSecretBanner(recipe) {
    this.bannerTitle.textContent = recipe.name;
    this.bannerSub.textContent = `+${recipe.bonusCoins} discovery bonus · Added to Recipe Book!`;
    this.banner.classList.add('visible');
    if (this.secretTimer) clearTimeout(this.secretTimer);
    this.secretTimer = setTimeout(() => {
      this.banner.classList.remove('visible');
    }, 3800);
  }

  // ---- Generic Modal Shell ----

  getActiveTimer() {
    if (this.isMobile && this.mobileUI) return this.mobileUI.dayTimer;
    const gs = this.game ? this.game.scene.getScene('GameScene') : null;
    return gs?.dayTimer || null;
  }

  isEndingDayNow() {
    if (this.isMobile && this.mobileUI) return this.mobileUI.isEndingDay;
    const gs = this.game ? this.game.scene.getScene('GameScene') : null;
    return Boolean(gs?.isEndingDay);
  }

  setGamePaused(paused) {
    if (this.isMobile && this.mobileUI) {
      this.mobileUI.setPaused(paused);
    } else if (this.game && this.game.scene.isActive('GameScene')) {
      this.game.scene.getScene('GameScene').events.emit('set-paused', paused);
    }
  }

  openModal({ title, subtitle = '', compact = false, showClose = true, onClose = null }) {
    if (this.isGameSceneActive()) {
      const timer = this.getActiveTimer();
      this.pausedBeforeModal = timer?.paused || false;
      this.setGamePaused(true);
    }
    this.modalResumeCallback = onClose;
    this.card.classList.toggle('compact', compact);
    this.titleEl.textContent = title;
    this.subtitleEl.textContent = subtitle;
    this.closeBtn.style.display = showClose ? 'inline-flex' : 'none';
    this.bodyEl.innerHTML = '';
    this.footerEl.innerHTML = '';
    this.backdrop.classList.remove('hidden');
  }

  closeModal(silent = false) {
    this.backdrop.classList.add('hidden');
    if (!silent && this.isGameSceneActive() && !this.pausedBeforeModal && !this.isEndingDayNow()) {
      this.setGamePaused(false);
    }
    const cb = this.modalResumeCallback;
    this.modalResumeCallback = null;
    if (!silent && typeof cb === 'function') cb();
  }

  // ---- Pause Modal ----

  togglePause() {
    if (!this.isGameSceneActive() || this.isEndingDayNow()) return;
    const timer = this.getActiveTimer();
    const boosts = calculateActiveBoosts(this.saveData);
    this.openModal({
      title: 'Tea Bar Paused',
      subtitle: `Day ${this.saveData.day} · Timer frozen at ${timer ? timer.formatClock() : '0:00'}`,
      compact: true,
      showClose: true,
    });

    this.bodyEl.innerHTML = `
      <div class="boost-strip">
        <span>Patience +${Math.round(boosts.patienceBonus * 100)}%</span>
        <span>Tips +${Math.round(boosts.tipBonus * 100)}%</span>
        <span>Drink Value +${Math.round(boosts.drinkValueBonus * 100)}%</span>
      </div>
      <div style="display:flex; flex-direction:column; gap:10px;">
        <button id="pause-resume" class="btn btn-primary" type="button">Resume Service</button>
        <button id="pause-recipes" class="btn" type="button">Open Recipe Book</button>
        <button id="pause-chars" class="btn" type="button">View 12 Regulars</button>
        <button id="pause-mute" class="btn btn-blush" type="button">
          Audio: ${this.saveData.settings.musicMuted ? 'Muted (Tap to Unmute)' : 'On (Tap to Mute)'}
        </button>
        <button id="pause-switch-mode" class="btn" type="button">
          Switch to ${this.isMobile ? 'Desktop View' : 'Mobile View'}
        </button>
        <button id="pause-title" class="btn" type="button">Return to Title</button>
      </div>
    `;

    this.bodyEl.querySelector('#pause-resume').onclick = () => {
      sound.playClick();
      this.closeModal();
    };
    this.bodyEl.querySelector('#pause-recipes').onclick = () => {
      sound.playClick();
      this.openRecipeBook(true);
    };
    this.bodyEl.querySelector('#pause-chars').onclick = () => {
      sound.playClick();
      this.openCharacters();
    };
    this.bodyEl.querySelector('#pause-mute').onclick = (e) => {
      sound.unlock();
      const next = !this.saveData.settings.musicMuted;
      this.toggleMute(next);
      e.currentTarget.textContent = `Audio: ${next ? 'Muted (Tap to Unmute)' : 'On (Tap to Mute)'}`;
    };
    this.bodyEl.querySelector('#pause-switch-mode').onclick = () => {
      this.switchViewMode(this.isMobile ? 'desktop' : 'mobile');
    };
    this.bodyEl.querySelector('#pause-title').onclick = () => {
      sound.playClick();
      this.goToTitle();
    };
  }

  // ---- End-of-Day Summary & Game Over Modal ----

  openEndOfDay(summary) {
    const isGameOver = summary.outcome === 'gameover';
    this.openModal({
      title: isGameOver ? 'Shop Closed — Rent Unpaid' : `Day ${summary.day} Summary`,
      subtitle: isGameOver
        ? 'You ran short on rent after your grace day.'
        : summary.outcome === 'grace'
          ? 'Grace Day Used — Landlord gives you one extra chance!'
          : `Ready for Day ${summary.day + 1}`,
      compact: true,
      showClose: false,
    });

    const outcomeNote = isGameOver
      ? `<div class="summary-note warn">Rent was <strong>${summary.rentDue} coins</strong>, leaving you short by <strong>${Math.abs(summary.finalBalance)} coins</strong>. Retry Day ${summary.day} or start fresh!</div>`
      : summary.outcome === 'grace'
        ? `<div class="summary-note warn">Rent was <strong>${summary.rentDue} coins</strong>. Your landlord granted <strong>1 grace day</strong> and reset your balance to 0 coins. Earn enough tomorrow!</div>`
        : `<div class="summary-note good">Rent paid in full! Tomorrow's rent is <strong>${summary.nextDayRent} coins</strong>. Spend extra coins on upgrades or cozy cafe decor!</div>`;

    this.bodyEl.innerHTML = `
      <div class="summary-table">
        <div class="summary-row"><span>Drinks served</span><strong>${summary.drinksServed}</strong></div>
        <div class="summary-row"><span>Lost customers</span><strong>${summary.lostCustomers}</strong></div>
        <div class="summary-row"><span>Base drink sales</span><strong>+${summary.drinksCoinsEarned} coins</strong></div>
        <div class="summary-row"><span>Customer tips</span><strong>+${summary.tipsEarned} coins</strong></div>
        ${summary.secretBonusEarned > 0 ? `<div class="summary-row"><span>Secret recipe bonus</span><strong>+${summary.secretBonusEarned} coins</strong></div>` : ''}
        <div class="summary-row"><span>Total earned today</span><strong>+${summary.totalEarned} coins</strong></div>
        <div class="summary-row"><span>Daily rent charged</span><strong style="color:#b54547;">-${summary.rentDue} coins</strong></div>
        <div class="summary-row total"><span>Final balance</span><span>${summary.finalBalance} coins</span></div>
      </div>
      ${outcomeNote}
    `;

    if (isGameOver) {
      this.addFooterBtn('Restart Game', 'btn btn-blush', () => {
        sound.playClick();
        this.saveData = resetSave();
        this.startDay();
      });
      this.addFooterBtn(`Retry Day ${summary.day}`, 'btn btn-primary', () => {
        sound.playClick();
        const snap = loadDaySnapshot();
        if (snap) {
          this.saveData = snap;
          this.persistSave();
        }
        this.startDay();
      });
    } else {
      this.addFooterBtn('Recipe Book', 'btn', () => {
        sound.playClick();
        this.openRecipeBook(false, () => this.openEndOfDay(summary));
      });
      this.addFooterBtn('Shop & Cafe Decor', 'btn btn-honey', () => {
        sound.playClick();
        this.openShop('decor', () => this.openEndOfDay(summary));
      });
      this.addFooterBtn(`Start Day ${this.saveData.day}`, 'btn btn-primary', () => {
        sound.playClick();
        this.startDay();
      });
    }
  }

  addFooterBtn(label, cls, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = cls;
    btn.textContent = label;
    btn.onclick = onClick;
    this.footerEl.appendChild(btn);
    return btn;
  }

  // ---- Confirm New Game ----

  confirmNewGame() {
    this.openModal({
      title: 'Start a New Cafe?',
      subtitle: 'This resets your day, coins, upgrades, decor, and discovered recipes.',
      compact: true,
    });
    this.bodyEl.innerHTML = `<p style="margin:0; font-size:15px; line-height:1.5; color:#4f443a;">Are you sure you want to start over from Day 1 with 45 coins?</p>`;
    this.addFooterBtn('Cancel', 'btn', () => this.closeModal());
    this.addFooterBtn('Yes, Reset & Play', 'btn btn-blush', () => {
      sound.playClick();
      this.saveData = resetSave();
      this.startDay();
    });
  }

  // ---- Shop & Cafe Customization Modal ----

  openShop(initialTab = 'decor', onClose = null) {
    let mainTab = initialTab;
    let decorFilter = 'all';

    this.openModal({
      title: 'Cafe Shop & Customization',
      subtitle: `Balance: ${this.saveData.coins} coins · Decor items give passive gameplay boosts!`,
      onClose,
    });
    this.addFooterBtn('Done', 'btn btn-primary', () => {
      sound.playClick();
      this.closeModal();
    });

    const render = (resetScroll = false) => {
      const boosts = calculateActiveBoosts(this.saveData);
      this.subtitleEl.textContent = `Balance: ${this.saveData.coins} coins · Decor items give passive gameplay boosts!`;

      const tabHtml = `
        <div class="boost-strip">
          <span>Coins: ${this.saveData.coins}</span>
          <span>Patience +${Math.round(boosts.patienceBonus * 100)}%</span>
          <span>Tips +${Math.round(boosts.tipBonus * 100)}%</span>
          <span>Drink Value +${Math.round(boosts.drinkValueBonus * 100)}%</span>
        </div>
        <div class="tab-bar">
          <button class="tab-btn ${mainTab === 'decor' ? 'active' : ''}" data-main="decor" type="button">Cafe Decor</button>
          <button class="tab-btn ${mainTab === 'upgrades' ? 'active' : ''}" data-main="upgrades" type="button">Ingredients &amp; Tools</button>
        </div>
      `;

      let contentHtml = '';
      if (mainTab === 'decor') {
        const filters = [
          ['all', 'All Decor'],
          ['wallpaper', 'Wallpaper'],
          ['flooring', 'Flooring'],
          ['furniture', 'Furniture'],
          ['plants', 'Plants'],
        ];
        const filterHtml = `
          <div class="tab-bar" style="margin-top:-6px;">
            ${filters
              .map(
                ([k, lbl]) =>
                  `<button class="btn btn-sm ${decorFilter === k ? 'btn-primary' : ''}" data-filter="${k}" type="button">${lbl}</button>`
              )
              .join('')}
          </div>
        `;

        const visibleItems = DECOR_ITEMS.filter((d) => decorFilter === 'all' || d.slot === decorFilter);
        contentHtml = `${filterHtml}<div class="card-grid">
          ${visibleItems
            .map((item) => {
              const owned = item.defaultOwned || this.saveData.decorOwned.includes(item.id);
              const equipped = this.isDecorEquipped(item);
              const canAfford = this.saveData.coins >= item.price;
              const slotLabel = item.slot.charAt(0).toUpperCase() + item.slot.slice(1);
              return `
                <div class="item-card ${equipped ? 'owned' : ''}">
                  <div class="item-top">
                    <div class="swatch-box" style="background: linear-gradient(135deg, ${item.swatch} 55%, ${item.accent} 100%);"></div>
                    <div>
                      <h3 class="item-name">${item.name}</h3>
                      <div class="item-meta">${slotLabel}${equipped ? ' · Equipped' : owned ? ' · Owned' : ''}</div>
                    </div>
                  </div>
                  <p class="item-desc">${item.description}</p>
                  <div class="item-boost">${item.boostText}</div>
                  <div class="item-actions">
                    <span class="price-text">${owned ? (equipped ? 'Active' : 'Ready') : `${item.price} coins`}</span>
                    ${
                      owned
                        ? `<button class="btn btn-sm ${equipped ? '' : 'btn-primary'}" data-equip="${item.id}" type="button">${
                            item.slot === 'wallpaper' || item.slot === 'flooring'
                              ? equipped
                                ? 'Using'
                                : 'Apply'
                              : equipped
                                ? 'Remove'
                                : 'Place'
                          }</button>`
                        : `<button class="btn btn-sm btn-primary" data-buy-decor="${item.id}" ${canAfford ? '' : 'disabled'} type="button">Buy</button>`
                    }
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>`;
      } else {
        contentHtml = `<div class="card-grid">
          ${UPGRADE_ITEMS.map((item) => {
            const owned = this.saveData.ownedUpgrades.includes(item.id);
            const missingReq = item.requires && !this.saveData.ownedUpgrades.includes(item.requires);
            const canAfford = this.saveData.coins >= item.price;
            return `
              <div class="item-card ${owned ? 'owned' : ''}">
                <div class="item-top">
                  <div class="swatch-box" style="background:#f7efe1;">${item.icon}</div>
                  <div>
                    <h3 class="item-name">${item.name}</h3>
                    <div class="item-meta">${item.category === 'ingredients' ? 'Ingredient' : 'Equipment'}${owned ? ' · Owned' : ''}</div>
                  </div>
                </div>
                <p class="item-desc">${item.description}</p>
                <div class="item-boost">${item.effectText}</div>
                <div class="item-actions">
                  <span class="price-text">${owned ? 'Purchased' : `${item.price} coins`}</span>
                  ${
                    owned
                      ? `<button class="btn btn-sm" disabled type="button">Owned</button>`
                      : `<button class="btn btn-sm btn-primary" data-buy-upgrade="${item.id}" ${canAfford && !missingReq ? '' : 'disabled'} type="button">${
                          missingReq ? 'Need Tier 1' : 'Buy'
                        }</button>`
                  }
                </div>
              </div>
            `;
          }).join('')}
        </div>`;
      }

      this.bodyEl.innerHTML = tabHtml + contentHtml;
      if (resetScroll) this.bodyEl.scrollTop = 0;

      // Wire tab clicks
      this.bodyEl.querySelectorAll('[data-main]').forEach((btn) => {
        btn.onclick = () => {
          sound.playClick();
          mainTab = btn.dataset.main;
          render(true);
        };
      });
      this.bodyEl.querySelectorAll('[data-filter]').forEach((btn) => {
        btn.onclick = () => {
          sound.playClick();
          decorFilter = btn.dataset.filter;
          render(true);
        };
      });
      this.bodyEl.querySelectorAll('[data-buy-decor]').forEach((btn) => {
        btn.onclick = () => this.buyDecorItem(btn.dataset.buyDecor, render);
      });
      this.bodyEl.querySelectorAll('[data-equip]').forEach((btn) => {
        btn.onclick = () => this.toggleEquipDecor(btn.dataset.equip, render);
      });
      this.bodyEl.querySelectorAll('[data-buy-upgrade]').forEach((btn) => {
        btn.onclick = () => this.buyUpgradeItem(btn.dataset.buyUpgrade, render);
      });
    };

    render(true);
  }

  isDecorEquipped(item) {
    const eq = this.saveData.decorEquipped;
    if (item.slot === 'wallpaper') return eq.wallpaper === item.id;
    if (item.slot === 'flooring') return eq.flooring === item.id;
    if (item.slot === 'furniture') return (eq.furniture || []).includes(item.id);
    if (item.slot === 'plants') return (eq.plants || []).includes(item.id);
    return false;
  }

  buyDecorItem(id, rerender) {
    const item = getDecorById(id);
    if (!item || this.saveData.coins < item.price) return;
    this.saveData.coins -= item.price;
    if (!this.saveData.decorOwned.includes(id)) {
      this.saveData.decorOwned.push(id);
    }
    // Auto-equip newly bought decor for instant joyful visual feedback!
    const eq = this.saveData.decorEquipped;
    if (item.slot === 'wallpaper') eq.wallpaper = id;
    else if (item.slot === 'flooring') eq.flooring = id;
    else if (item.slot === 'furniture' && !eq.furniture.includes(id)) eq.furniture.push(id);
    else if (item.slot === 'plants' && !eq.plants.includes(id)) eq.plants.push(id);

    sound.playPurchase();
    this.persistSave();
    this.notifyDecorRefresh();
    rerender();
  }

  toggleEquipDecor(id, rerender) {
    const item = getDecorById(id);
    if (!item) return;
    const eq = this.saveData.decorEquipped;
    if (item.slot === 'wallpaper') {
      eq.wallpaper = id;
    } else if (item.slot === 'flooring') {
      eq.flooring = id;
    } else if (item.slot === 'furniture') {
      eq.furniture = eq.furniture.includes(id)
        ? eq.furniture.filter((x) => x !== id)
        : [...eq.furniture, id];
    } else if (item.slot === 'plants') {
      eq.plants = eq.plants.includes(id)
        ? eq.plants.filter((x) => x !== id)
        : [...eq.plants, id];
    }
    sound.playClick();
    this.persistSave();
    this.notifyDecorRefresh();
    rerender();
  }

  buyUpgradeItem(id, rerender) {
    const item = UPGRADE_ITEMS.find((u) => u.id === id);
    if (!item || this.saveData.ownedUpgrades.includes(id) || this.saveData.coins < item.price) return;
    this.saveData.coins -= item.price;
    this.saveData.ownedUpgrades.push(id);
    if (item.unlockKey && !this.saveData.unlockedIngredients.includes(item.unlockKey)) {
      this.saveData.unlockedIngredients.push(item.unlockKey);
    }
    sound.playPurchase();
    this.persistSave();
    this.notifyDecorRefresh();
    rerender();
  }

  // ---- Recipe Book Journal Modal ----

  openRecipeBook(_duringPlay = false, onClose = null) {
    let tab = 'classic';

    this.openModal({
      title: 'Matcha Recipe Journal',
      subtitle: '',
      onClose,
    });
    this.addFooterBtn('Close Journal', 'btn btn-primary', () => {
      sound.playClick();
      this.closeModal();
    });

    const render = (resetScroll = false) => {
      const classics = getClassicRecipesWithStatus(this.saveData.unlockedIngredients);
      const discovered = this.saveData.discoveredSecrets || [];

      this.subtitleEl.textContent = `Classic unlocked: ${classics.filter((c) => c.unlocked).length}/${classics.length} · Secret menu found: ${discovered.length}/${SECRET_RECIPES.length}`;

      const tabHtml = `
        <div class="tab-bar">
          <button class="tab-btn ${tab === 'classic' ? 'active' : ''}" data-rtab="classic" type="button">Classic Menu</button>
          <button class="tab-btn ${tab === 'secret' ? 'active' : ''}" data-rtab="secret" type="button">Secret Menu (${discovered.length}/${SECRET_RECIPES.length})</button>
          <button class="tab-btn ${tab === 'ingredients' ? 'active' : ''}" data-rtab="ingredients" type="button">Special Ingredients</button>
        </div>
      `;

      let html = '';
      if (tab === 'classic') {
        html = `<div class="card-grid">
          ${classics
            .map(
              (r) => `
              <div class="item-card ${r.unlocked ? 'owned' : 'secret-locked'}">
                <div class="item-top">
                  <div class="swatch-box" style="background:#f9f3e9;">
                    ${r.unlocked ? buildRecipeDrinkSvg(r.combo, r.color) : '🔒'}
                  </div>
                  <div>
                    <h3 class="item-name">${r.name}</h3>
                    <div class="item-meta">${r.unlocked ? 'Unlocked' : 'Unlock required ingredient in Shop'}</div>
                  </div>
                </div>
                <p class="item-desc">${r.unlocked ? describeRecipeCombo(r.combo) : 'Purchase the matching milk or topping in the Shop to add this drink to your regular orders.'}</p>
                <div class="item-meta">${r.note}</div>
              </div>
            `
            )
            .join('')}
        </div>`;
      } else if (tab === 'secret') {
        html = `
          <div class="summary-note" style="margin-top:0; margin-bottom:14px;">
            Experiment by crafting combinations at the bar! Serving a drink that matches a secret recipe unlocks it permanently and grants a bonus coin reward.
          </div>
          <div class="card-grid">
            ${SECRET_RECIPES.map((s) => {
              const found = discovered.includes(s.id);
              return `
                <div class="item-card ${found ? 'owned' : 'secret-locked'}">
                  <div class="item-top">
                    <div class="swatch-box" style="background:${found ? '#fff6dc' : '#ede4d8'};">
                      ${found ? buildRecipeDrinkSvg(s.combo, s.color) : '?'}
                    </div>
                    <div>
                      <h3 class="item-name">${found ? s.name : 'Undiscovered Secret'}</h3>
                      <div class="item-meta">${found ? `Discovered · +${s.bonusCoins} bonus coins` : `Discovery reward: +${s.bonusCoins} coins`}</div>
                    </div>
                  </div>
                  <p class="item-desc">${found ? `<strong>Formula:</strong> ${describeRecipeCombo(s.combo)}<br>${s.lore}` : `<em>Hint:</em> ${s.hint}`}</p>
                </div>
              `;
            }).join('')}
          </div>
        `;
      } else {
        const list = [
          ...Object.values(INGREDIENTS.bases).map((b) => ({
            kind: 'Tea Base',
            name: b.label,
            color: b.powderColor,
            note: b.note,
            bonus: b.bonus ? `+${b.bonus} coins` : 'Classic starter',
            unlocked: true,
          })),
          ...Object.values(INGREDIENTS.milks).map((m) => ({
            kind: 'Milk',
            name: m.label,
            color: m.color,
            note: m.note,
            bonus: m.bonus ? `+${m.bonus} coins` : 'Classic starter',
            unlocked: m.unlockedByDefault || this.saveData.unlockedIngredients.includes(`milk_${m.id}`),
          })),
          ...Object.values(INGREDIENTS.syrups)
            .filter((s) => s.id !== 'none')
            .map((s) => ({
              kind: 'Syrup',
              name: s.label,
              color: s.color,
              note: s.note,
              bonus: 'Included Day 1',
              unlocked: true,
            })),
          ...Object.values(INGREDIENTS.toppings)
            .filter((t) => t.id !== 'none')
            .map((t) => ({
              kind: 'Topping',
              name: t.label,
              color: t.color,
              note: t.note,
              bonus: `+${t.bonus} coins`,
              unlocked: t.unlockedByDefault || this.saveData.unlockedIngredients.includes(`topping_${t.id}`),
            })),
        ];
        html = `<div class="card-grid">
          ${list
            .map(
              (item) => `
              <div class="item-card ${item.unlocked ? 'owned' : 'secret-locked'}">
                <div class="item-top">
                  <div class="swatch-box" style="background:${item.color};">${item.unlocked ? '✦' : '🔒'}</div>
                  <div>
                    <h3 class="item-name">${item.name}</h3>
                    <div class="item-meta">${item.kind} · ${item.unlocked ? 'In Pantry' : 'Locked (Shop)'}</div>
                  </div>
                </div>
                <p class="item-desc">${item.note}</p>
                <div class="item-boost">${item.bonus}</div>
              </div>
            `
            )
            .join('')}
        </div>`;
      }

      this.bodyEl.innerHTML = tabHtml + html;
      if (resetScroll) this.bodyEl.scrollTop = 0;
      this.bodyEl.querySelectorAll('[data-rtab]').forEach((btn) => {
        btn.onclick = () => {
          sound.playClick();
          tab = btn.dataset.rtab;
          render(true);
        };
      });
    };

    render(true);
  }

  // ---- 12 Original Characters Almanac Modal ----

  openCharacters() {
    this.openModal({
      title: '12 Cafe Regulars',
      subtitle: 'Original characters who visit Komorebi Tea — tap expressions to preview!',
    });

    const render = () => {
      this.bodyEl.innerHTML = `<div class="card-grid">
        ${CHARACTERS.map((ch) => {
          const expr = this.charExprMap[ch.id] || 'happy';
          const imgUrl = svgToDataUrl(buildCharacterSvg(ch, expr));
          return `
            <div class="item-card">
              <div class="char-portrait-wrap">
                <img src="${imgUrl}" alt="${ch.name} the ${ch.species} (${expr})" />
              </div>
              <div style="text-align:center;">
                <h3 class="item-name">${ch.name}</h3>
                <div class="item-meta">${ch.species} · Patience ${Math.round(ch.patienceMult * 100)}% · Tips ${Math.round(ch.tipMult * 100)}%</div>
              </div>
              <p class="item-desc" style="text-align:center;">${ch.personality}</p>
              <div class="item-meta" style="text-align:center;"><strong>Favorite:</strong> ${ch.favoriteLabel}</div>
              <div style="display:flex; justify-content:center; gap:6px; margin-top:4px;">
                ${['happy', 'neutral', 'upset']
                  .map(
                    (e) =>
                      `<button class="btn btn-sm ${expr === e ? 'btn-primary' : ''}" data-char="${ch.id}" data-expr="${e}" type="button">${
                        e.charAt(0).toUpperCase() + e.slice(1)
                      }</button>`
                  )
                  .join('')}
              </div>
            </div>
          `;
        }).join('')}
      </div>`;

      this.bodyEl.querySelectorAll('[data-expr]').forEach((btn) => {
        btn.onclick = () => {
          sound.playClick();
          this.charExprMap[btn.dataset.char] = btn.dataset.expr;
          render();
        };
      });
    };

    render();
    this.addFooterBtn('Close', 'btn btn-primary', () => {
      sound.playClick();
      this.closeModal();
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  new KomorebiApp();
});

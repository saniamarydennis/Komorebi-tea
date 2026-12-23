/**
 * GameScene.js
 * Tactile, lively Desktop Phaser 3 Matcha Maker scene (1280×720 16:9).
 * Features illustrated textures (ice bucket, loaded ice scoop, tea tins, bamboo chashaku,
 * glass milk bottles & cartons, syrup pump bottles, topping jars/shakers/bowls),
 * choreographed scooping & pouring animations into the glass right on the counter,
 * and physical drag-the-cup-to-customer serving!
 */

import { GAME_CONFIG, INGREDIENTS, PALETTE } from '../config.js';
import { CHARACTERS, preloadCharacterTextures } from '../characters.js';
import { preloadPropTextures } from '../assetsSvg.js';
import { generateOrder, formatOrderTags } from '../orders.js';
import {
  createEmptyDrink,
  getDrinkSweetnessId,
  selectCup,
  addIce,
  addTeaScoop,
  whiskStep,
  pourMatchaIntoCup,
  pourMilk,
  addSyrupPump,
  addTopping,
  canServeDrink,
} from '../drinkBuilder.js';
import { scoreDrink } from '../scoring.js';
import { checkSecretDiscovery } from '../recipes.js';
import { DayTimer } from '../dayTimer.js';
import { getDailyRent, getCustomerPatienceSeconds, settleEndOfDay } from '../economy.js';
import { calculateActiveBoosts } from '../shop.js';
import { saveDaySnapshot } from '../save.js';
import { sound } from '../audio.js';
import { drawCafeBackdrop } from './TitleScene.js';

export class GameScene extends Phaser.Scene {
  constructor() {
    super('GameScene');
  }

  init(data) {
    this.app = data.app;
  }

  create() {
    const W = GAME_CONFIG.WIDTH;
    const H = GAME_CONFIG.HEIGHT;

    this.cameras.main.setBackgroundColor('#F5E6D3');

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

    this.activeCustomer = null;
    this.activeOrder = null;
    this.customerMaxPatience = 48;
    this.customerPatience = 48;
    this.waitingForNextCustomer = false;
    this.nextCustomerTimer = null;

    this.drink = createEmptyDrink();
    this.drinkSizeSelected = 'regular';
    this.isWhiskingPointer = false;
    this.lastWhiskPos = null;
    this.lastWhiskSoundAt = 0;
    this.servingLocked = false;
    this.isBusyAnimating = false;

    const dayLength =
      GAME_CONFIG.DEFAULT_DAY_SECONDS +
      this.boosts.extraTimeLevels * GAME_CONFIG.EXTRA_DAY_TIME_PER_LEVEL;
    this.dayTimer = new DayTimer(dayLength);
    this.isEndingDay = false;

    // Wait for character & illustrated prop textures before drawing the interactive counter
    let readyCount = 0;
    const markReady = () => {
      readyCount += 1;
      if (readyCount >= 2 && this.sys && this.sys.isActive()) {
        this.buildWorld();
      }
    };
    preloadCharacterTextures(this, markReady);
    preloadPropTextures(this, markReady);

    // Subtle loading backdrop while SVG textures rasterize (<50ms)
    this.bgContainer = this.add.container(0, 0);
    drawCafeBackdrop(this, this.bgContainer, this.app.saveData, 358);
  }

  buildWorld() {
    const W = GAME_CONFIG.WIDTH;
    const H = GAME_CONFIG.HEIGHT;

    // Floating sunlit dust motes
    this.motes = [];
    for (let i = 0; i < 10; i += 1) {
      const m = this.add.circle(470 + Math.random() * 380, 90 + Math.random() * 210, 2.2, 0xfffdf0, 0.52);
      m.speedX = (Math.random() - 0.5) * 0.2;
      m.speedY = -0.15 - Math.random() * 0.18;
      this.motes.push(m);
    }

    // Customer target glow ring (lights up when dragging finished drink toward customer!)
    this.serveDropRing = this.add.graphics().setVisible(false);
    this.serveDropRing.lineStyle(5, 0x6ba762, 0.9);
    this.serveDropRing.fillStyle(0xaed9a3, 0.22);
    this.serveDropRing.fillCircle(245, 272, 118);
    this.serveDropRing.strokeCircle(245, 272, 118);

    // Customer sprite behind the wooden counter
    this.customerSprite = this.add.image(-180, 266, 'char_mochi_neutral').setScale(0.95).setVisible(false);
    this.orderBubble = this.add.container(0, 0).setVisible(false);
    this.resultPopup = this.add.container(0, 0).setVisible(false);

    // Warm sunlit wooden counter surface (the active glass sits right ON TOP of this!)
    const counter = this.add.graphics();
    counter.fillStyle(PALETTE.WOOD_COUNTER, 1);
    counter.fillRect(0, 360, W, H - 360);
    // Warm sunlit wood plank top edge where the glass sits
    counter.fillStyle(0xf0dfc8, 1);
    counter.fillRect(0, 344, W, 62);
    counter.lineStyle(3, PALETTE.BEIGE_DARK, 0.72);
    counter.lineBetween(0, 344, W, 344);
    counter.lineBetween(0, 406, W, 406);
    // Soft wood grain lines across counter
    counter.lineStyle(1.5, 0xc39c73, 0.25);
    for (let y = 428; y < H; y += 34) {
      counter.lineBetween(0, y, W, y);
    }

    // Top HUD & side chalkboard
    this.buildTopHud();
    this.buildSideSign();

    // Soft shelf trays underneath props
    this.drawPrepShelves();

    // Interactive illustrated stations
    this.buildLeftPrepStation();     // Cups + Ice Bin + 3 Tea Tins
    this.buildWhiskStation();        // Ceramic Chawan Bowl + Whisk + Tilt Pour
    this.buildCounterGlass();        // Live draggable glass ON TOP of the counter!
    this.buildMilkShelf();           // 8 Illustrated Milk Bottles & Cartons
    this.buildSyrupShelf();          // 6 Illustrated Syrup Pump Bottles
    this.buildToppingShelf();        // 12 Illustrated Topping Jars / Shakers / Bowls

    // Floating choreographed animation layer above everything
    this.animLayer = this.add.container(0, 0).setDepth(45);

    // Helpful toast label
    this.toastText = this.add.text(640, 422, '', {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: '17px',
      fontStyle: 'bold',
      color: '#FFFFFF',
      backgroundColor: '#2E3E31',
      padding: { left: 14, right: 14, top: 6, bottom: 6 },
    }).setOrigin(0.5).setDepth(50).setAlpha(0);

    this.refreshHud();
    this.refreshCupVisuals();
    this.refreshWhiskVisuals();
    this.refreshControlHighlights();

    this.events.on('set-paused', (paused) => {
      this.dayTimer.setPaused(paused);
    });
    this.events.on('refresh-decor', () => {
      this.boosts = calculateActiveBoosts(this.app.saveData);
      this.hasLargeCups = this.app.saveData.ownedUpgrades.includes('tool_large_cups');
      drawCafeBackdrop(this, this.bgContainer, this.app.saveData, 358);
      this.updateSideSign();
    });

    this.input.on('pointerup', () => {
      this.isWhiskingPointer = false;
      this.lastWhiskPos = null;
    });

    this.spawnNextCustomer();
  }

  drawPrepShelves() {
    const g = this.add.graphics();
    // Shelf labels + soft cream mats
    const mats = [
      { x: 16, y: 416, w: 324, h: 290, label: 'Cups · Ice Bin · Tea Tins' },
      { x: 352, y: 416, w: 204, h: 290, label: 'Whisk Bowl' },
      { x: 568, y: 416, w: 696, h: 108, label: 'Milk Bottles & Cartons (tap to pour!)' },
      { x: 568, y: 534, w: 696, h: 80, label: 'Flavor Syrups' },
      { x: 568, y: 622, w: 696, h: 86, label: 'Topping Jars, Foam & Shakers' },
    ];
    mats.forEach((m) => {
      g.fillStyle(0x2e3e31, 0.08);
      g.fillRoundedRect(m.x, m.y + 3, m.w, m.h, 18);
      g.fillStyle(0xfff9f0, 0.9);
      g.fillRoundedRect(m.x, m.y, m.w, m.h, 18);
      g.lineStyle(2, PALETTE.BEIGE, 1);
      g.strokeRoundedRect(m.x, m.y, m.w, m.h, 18);

      this.add.text(m.x + 14, m.y + 9, m.label, {
        fontFamily: 'Fredoka, Nunito, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#735F4F',
      });
    });
  }

  buildTopHud() {
    const W = GAME_CONFIG.WIDTH;
    const bar = this.add.graphics();
    bar.fillStyle(0xfff9f0, 0.96);
    bar.fillRect(0, 0, W, 58);
    bar.lineStyle(2.5, PALETTE.BEIGE, 1);
    bar.lineBetween(0, 58, W, 58);

    this.dayText = this.add.text(22, 29, 'Day 1 · Rent 45', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '19px',
      fontStyle: 'bold',
      color: '#2E3E31',
    }).setOrigin(0, 0.5);

    this.timerBg = this.add.graphics();
    this.timerFill = this.add.graphics();
    this.timerBg.fillStyle(0xe8dac7, 1);
    this.timerBg.fillRoundedRect(330, 17, 240, 22, 11);
    this.timerText = this.add.text(584, 29, '3:00', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '19px',
      fontStyle: 'bold',
      color: '#2E3E31',
    }).setOrigin(0, 0.5);

    this.coinsText = this.add.text(676, 29, '65 coins', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '19px',
      fontStyle: 'bold',
      color: '#A96B16',
    }).setOrigin(0, 0.5);

    this.servedText = this.add.text(820, 29, 'Served: 0', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '17px',
      fontStyle: 'bold',
      color: '#465A48',
    }).setOrigin(0, 0.5);

    this.hudBtn(978, 29, 92, 36, 'Recipes', 0xddecd4, '#2E3E31', () => {
      sound.playClick();
      this.app.openRecipeBook(true);
    });
    this.hudBtn(1078, 29, 80, 36, 'Pause', 0xf6ecdc, '#2E3E31', () => {
      sound.playClick();
      this.app.togglePause();
    });
    this.hudMuteBtn = this.hudBtn(1168, 29, 88, 36, this.app.saveData.settings.musicMuted ? 'Muted' : 'Audio', 0xfce7ec, '#6D3A46', () => {
      sound.unlock();
      const next = !this.app.saveData.settings.musicMuted;
      this.app.toggleMute(next);
      this.hudMuteBtn.label.setText(next ? 'Muted' : 'Audio');
    });
  }

  hudBtn(x, y, w, h, text, fill, color, onClick) {
    const c = this.add.container(x, y);
    const bg = this.add.graphics();
    bg.fillStyle(fill, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 11);
    bg.lineStyle(2, PALETTE.BEIGE_DARK, 0.8);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 11);
    const label = this.add.text(0, 0, text, {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '14px',
      fontStyle: 'bold',
      color,
    }).setOrigin(0.5);
    c.add([bg, label]);
    c.setSize(w, h);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerdown', onClick);
    c.label = label;
    return c;
  }

  buildSideSign() {
    this.sideSign = this.add.container(1108, 178);
    const board = this.add.graphics();
    board.fillStyle(0x2e3e31, 0.14);
    board.fillRoundedRect(-118, -86, 236, 176, 16);
    board.fillStyle(0x3a5240, 1);
    board.fillRoundedRect(-118, -92, 236, 176, 16);
    board.lineStyle(5, 0xc7a37e, 1);
    board.strokeRoundedRect(-118, -92, 236, 176, 16);

    this.signRentLabel = this.add.text(0, -68, 'Rent Goal', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '17px',
      fontStyle: 'bold',
      color: '#F5E6C8',
    }).setOrigin(0.5);
    this.signRentBar = this.add.graphics();
    this.signStreakText = this.add.text(0, -10, 'Streak: 0', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#F4C977',
    }).setOrigin(0.5);
    this.signBoostText = this.add.text(0, 38, '', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '13px',
      color: '#D7E9D2',
      align: 'center',
      lineSpacing: 4,
    }).setOrigin(0.5);

    this.sideSign.add([board, this.signRentLabel, this.signRentBar, this.signStreakText, this.signBoostText]);
    this.updateSideSign();
  }

  updateSideSign() {
    const rent = getDailyRent(this.app.saveData.day);
    const coins = this.app.saveData.coins;
    const ratio = Math.min(1, coins / Math.max(1, rent));
    this.signRentLabel.setText(coins >= rent ? `Rent Met (${coins}/${rent})` : `Rent: ${coins} / ${rent}`);
    this.signRentBar.clear();
    this.signRentBar.fillStyle(0x233326, 1);
    this.signRentBar.fillRoundedRect(-90, -48, 180, 16, 8);
    this.signRentBar.fillStyle(coins >= rent ? 0x8fd086 : 0xf0be5c, 1);
    if (ratio > 0) this.signRentBar.fillRoundedRect(-90, -48, Math.max(16, 180 * ratio), 16, 8);
    this.signStreakText.setText(this.streak >= 2 ? `Streak ${this.streak}x (+${Math.min(10, this.streak * 2)} tip)` : `Streak: ${this.streak}`);
    this.signBoostText.setText(
      `Patience +${Math.round(this.boosts.patienceBonus * 100)}% · Tips +${Math.round(this.boosts.tipBonus * 100)}%\nSecrets Found: ${this.app.saveData.discoveredSecrets.length}/10`
    );
  }

  // ---- Active Live Glass Sitting Right ON TOP of the Counter! ----

  buildCounterGlass() {
    // Glass sits conspicuously on the wooden counter right beside the customer!
    this.cupHome = { x: 642, y: 312 };
    this.cupHalo = this.add.graphics().setDepth(18);
    this.cupContainer = this.add.container(this.cupHome.x, this.cupHome.y).setDepth(22);
    this.cupGraphics = this.add.graphics();
    this.cupContainer.add(this.cupGraphics);
    this.cupContainer.setSize(140, 175);
    this.cupContainer.setInteractive({ draggable: true, useHandCursor: true });

    this.dragCueText = this.add.text(this.cupHome.x, this.cupHome.y - 102, '', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#FFFFFF',
      backgroundColor: '#4E8248',
      padding: { left: 10, right: 10, top: 4, bottom: 4 },
    }).setOrigin(0.5).setDepth(25).setVisible(false);

    this.tweens.add({
      targets: this.dragCueText,
      y: this.dragCueText.y - 8,
      duration: 650,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.input.setDraggable(this.cupContainer);
    this.cupContainer.on('dragstart', () => {
      if (!canServeDrink(this.drink) || this.servingLocked) return;
      this.serveDropRing.setVisible(true);
      this.dragCueText.setVisible(false);
    });
    this.cupContainer.on('drag', (_p, dragX, dragY) => {
      if (!canServeDrink(this.drink) || this.servingLocked) return;
      this.cupContainer.x = dragX;
      this.cupContainer.y = dragY;
    });
    this.cupContainer.on('dragend', () => {
      this.serveDropRing.setVisible(false);
      if (!canServeDrink(this.drink) || this.servingLocked) {
        this.tweens.add({ targets: this.cupContainer, x: this.cupHome.x, y: this.cupHome.y, duration: 160, ease: 'Back.easeOut' });
        return;
      }
      const distToCustomer = Phaser.Math.Distance.Between(this.cupContainer.x, this.cupContainer.y, 245, 272);
      if (distToCustomer < 230 || this.cupContainer.x < 470) {
        // Land right in front of the customer smoothly!
        this.tweens.add({
          targets: this.cupContainer,
          x: 345,
          y: 312,
          scale: 0.9,
          duration: 140,
          onComplete: () => this.serveCurrentDrink(),
        });
      } else {
        this.tweens.add({
          targets: this.cupContainer,
          x: this.cupHome.x,
          y: this.cupHome.y,
          scale: 1,
          duration: 180,
          ease: 'Back.easeOut',
        });
        this.dragCueText.setVisible(true);
      }
    });

    this.cupCaption = this.add.text(this.cupHome.x, 392, 'Pick Iced or Hot cup', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#4F3D2F',
    }).setOrigin(0.5).setDepth(21);

    this.pourStreamG = this.add.graphics().setDepth(32);
  }

  bounceCup() {
    this.tweens.add({
      targets: this.cupContainer,
      scaleY: 0.92,
      scaleX: 1.08,
      duration: 85,
      yoyo: true,
      ease: 'Sine.easeOut',
    });
  }

  refreshCupVisuals() {
    const g = this.cupGraphics;
    g.clear();
    this.cupHalo.clear();
    const d = this.drink;

    if (!d.cupTemp) {
      g.lineStyle(2.5, PALETTE.BEIGE_DARK, 0.55);
      g.strokeRoundedRect(-38, -48, 76, 98, 16);
      this.cupCaption.setText('Place Iced Glass or Hot Mug');
      this.dragCueText.setVisible(false);
      return;
    }

    const ready = canServeDrink(d) && Boolean(this.activeCustomer) && !this.servingLocked;
    if (ready) {
      this.cupHalo.fillStyle(0x88c97e, 0.24);
      this.cupHalo.fillEllipse(this.cupHome.x, this.cupHome.y + 44, 130, 34);
      this.dragCueText.setText('Drag cup to customer ←').setVisible(true);
    } else {
      this.dragCueText.setVisible(false);
    }

    const isLarge = d.cupSize === 'large';
    const scale = isLarge ? 1.12 : 1.0;
    const h = 104 * scale;
    const wTop = 86 * scale;
    const wBot = (d.cupTemp === 'iced' ? 66 : 74) * scale;
    const topY = -h / 2 + 8;
    const botY = h / 2 + 8;

    // Counter coaster shadow
    g.fillStyle(PALETTE.INK, 0.16);
    g.fillEllipse(0, botY + 7, wBot + 24, 18);

    // Straw / Mug handle
    if (d.cupTemp === 'iced') {
      g.lineStyle(8, 0xe890a2, 1);
      g.lineBetween(16, topY - 34, 2, topY + 22);
      g.lineStyle(2.5, PALETTE.INK, 0.45);
      g.lineBetween(20, topY - 34, 6, topY + 22);
    } else {
      g.lineStyle(9, 0xfff9f0, 1);
      g.beginPath();
      g.arc(wTop / 2 - 4, topY + h * 0.45, 20, -Math.PI / 2, Math.PI / 2, false);
      g.strokePath();
      g.lineStyle(2.8, PALETTE.INK, 0.78);
      g.beginPath();
      g.arc(wTop / 2 - 4, topY + h * 0.45, 20, -Math.PI / 2, Math.PI / 2, false);
      g.strokePath();
    }

    // Cup glass fill
    g.fillStyle(d.cupTemp === 'iced' ? 0xf6fbfd : 0xfff9f0, 0.94);
    g.fillPoints([
      { x: -wTop / 2, y: topY },
      { x: wTop / 2, y: topY },
      { x: wBot / 2, y: botY },
      { x: -wBot / 2, y: botY },
    ], true);

    // Milk layer
    if (d.milk) {
      const mColor = Phaser.Display.Color.HexStringToColor(INGREDIENTS.milks[d.milk]?.color || '#FFFBF2').color;
      const mTop = topY + (d.matchaAdded ? 34 : 18);
      g.fillStyle(mColor, 1);
      g.fillPoints([
        { x: -wTop / 2 + 4, y: mTop },
        { x: wTop / 2 - 4, y: mTop },
        { x: wBot / 2 - 3, y: botY - 3 },
        { x: -wBot / 2 + 3, y: botY - 3 },
      ], true);
    }

    // Tea layer (green matcha, amber hojicha, or blush sakura!)
    if (d.matchaAdded) {
      const b = INGREDIENTS.bases[d.base] || INGREDIENTS.bases.matcha;
      const baseCol = Phaser.Display.Color.HexStringToColor(b.powderColor).color;
      const matchBot = d.milk ? topY + 46 : botY - 4;
      g.fillStyle(baseCol, 0.95);
      g.fillPoints([
        { x: -wTop / 2 + 4, y: topY + 5 },
        { x: wTop / 2 - 4, y: topY + 5 },
        { x: d.milk ? wTop / 2 - 5 : wBot / 2 - 3, y: matchBot },
        { x: -(d.milk ? wTop / 2 - 5 : wBot / 2 - 3), y: matchBot },
      ], true);
      if (d.milk) {
        g.fillEllipse(-15, matchBot, 20, 14);
        g.fillEllipse(8, matchBot + 4, 22, 16);
        g.fillEllipse(21, matchBot - 2, 16, 12);
      }
    }

    // Translucent floating ice cubes
    if (d.hasIce) {
      [
        { x: -15, y: topY + 34 },
        { x: 14, y: topY + 44 },
        { x: -1, y: topY + 22 },
      ].forEach((cb) => {
        g.fillStyle(0xd0f0fc, 0.88);
        g.fillRoundedRect(cb.x - 10, cb.y - 9, 20, 18, 4.5);
        g.lineStyle(1.8, 0xffffff, 0.95);
        g.strokeRoundedRect(cb.x - 10, cb.y - 9, 20, 18, 4.5);
      });
    }

    // Bottom pearls / crystal jelly
    if (d.topping === 'boba' || d.topping === 'crystal_jelly') {
      const col = Phaser.Display.Color.HexStringToColor(INGREDIENTS.toppings[d.topping].color).color;
      [
        [-20, botY - 10], [-8, botY - 9], [4, botY - 10], [16, botY - 11],
        [-14, botY - 20], [-2, botY - 21], [11, botY - 20],
      ].forEach(([px, py]) => {
        g.fillStyle(col, 0.96);
        g.fillCircle(px, py, 5.5);
        g.fillStyle(0xffffff, 0.35);
        g.fillCircle(px - 2, py - 2, 1.8);
      });
    }

    // Syrup shimmer dots matching syrup color
    if (d.sweetnessPumps > 0 && d.syrup !== 'none') {
      const sCol = Phaser.Display.Color.HexStringToColor(INGREDIENTS.syrups[d.syrup]?.color || '#F1BE54').color;
      g.fillStyle(sCol, 0.78);
      for (let i = 0; i < d.sweetnessPumps; i += 1) {
        g.fillCircle(-16 + i * 16, botY - 34, 4);
      }
    }

    // Glass outline + shine
    g.lineStyle(3.2, PALETTE.INK, 0.9);
    g.strokePoints([
      { x: -wTop / 2, y: topY },
      { x: wTop / 2, y: topY },
      { x: wBot / 2, y: botY },
      { x: -wBot / 2, y: botY },
    ], true, true);
    g.lineStyle(2.8, 0xffffff, 0.55);
    g.lineBetween(-wTop / 2 + 10, topY + 14, -wBot / 2 + 10, botY - 14);

    // Top layer toppings
    if (d.topping === 'strawberry_foam' || d.topping === 'vanilla_foam') {
      const fCol = Phaser.Display.Color.HexStringToColor(INGREDIENTS.toppings[d.topping].color).color;
      g.fillStyle(fCol, 1);
      g.fillRoundedRect(-wTop / 2 + 2, topY - 10, wTop - 4, 21, 10);
      g.lineStyle(2.2, PALETTE.INK, 0.75);
      g.strokeRoundedRect(-wTop / 2 + 2, topY - 10, wTop - 4, 21, 10);
    } else if (d.topping === 'whipped_cream' || d.topping === 'matcha_scoop') {
      const cCol = d.topping === 'matcha_scoop' ? 0x79b16c : 0xffffff;
      g.fillStyle(cCol, 1);
      g.fillCircle(-16, topY - 4, 14);
      g.fillCircle(16, topY - 4, 14);
      g.fillCircle(0, topY - 13, 18);
      g.lineStyle(2, PALETTE.INK, 0.72);
      g.strokeCircle(0, topY - 13, 18);
    } else if (d.topping === 'yuzu_drizzle') {
      g.lineStyle(5, 0xf4c740, 1);
      g.beginPath();
      g.moveTo(-wTop / 2 + 10, topY + 2);
      g.lineTo(-12, topY + 11);
      g.lineTo(0, topY + 2);
      g.lineTo(12, topY + 11);
      g.lineTo(wTop / 2 - 10, topY + 2);
      g.strokePath();
    } else if (['kinako', 'pistachio', 'white_choco', 'sakura_petals'].includes(d.topping)) {
      const dCol = Phaser.Display.Color.HexStringToColor(INGREDIENTS.toppings[d.topping].color).color;
      g.fillStyle(dCol, 1);
      [[-20, 0], [-9, -4], [0, 1], [11, -3], [20, 1], [-14, 5], [6, 5]].forEach(([dx, dy]) => {
        g.fillCircle(dx, topY + dy, 3.6);
      });
    }

    const parts = [
      d.cupSize === 'large' ? 'L' : 'R',
      d.cupTemp === 'iced' ? 'Iced' : 'Hot',
      d.hasIce ? 'Ice' : '',
      d.matchaAdded ? `${d.matchaScoops}x ${INGREDIENTS.bases[d.base].shortLabel}` : '',
      d.milk ? INGREDIENTS.milks[d.milk].shortLabel : '',
      d.syrup !== 'none' ? `${INGREDIENTS.syrups[d.syrup].shortLabel} (${INGREDIENTS.sweeteners[getDrinkSweetnessId(d)].shortLabel})` : '0%',
    ].filter(Boolean);
    this.cupCaption.setText(parts.join(' · '));
  }

  // ---- Choreographed Physical Animations! ----

  /**
   * Animated silver ice scoop dips into the ice bin, carries VISIBLE ice cubes
   * inside the scoop over to the glass, tilts, and tumbles cubes in!
   */
  animateIceScoop() {
    if (this.isBusyAnimating) return;
    this.isBusyAnimating = true;
    sound.playScoop();

    const scoop = this.add.image(150, 502, 'prop_ice_scoop_loaded').setScale(0.95);
    this.animLayer.add(scoop);

    this.tweens.add({
      targets: scoop,
      x: this.cupHome.x + 28,
      y: this.cupHome.y - 96,
      angle: -8,
      duration: 360,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        // Tilt scoop & drop 3 shimmering ice cubes into the glass!
        this.tweens.add({
          targets: scoop,
          angle: -52,
          duration: 180,
          onComplete: () => {
            scoop.setTexture('prop_ice_scoop_empty');
            sound.playIce();
            for (let i = 0; i < 3; i += 1) {
              const cube = this.add.rectangle(
                this.cupHome.x - 14 + i * 14,
                this.cupHome.y - 68,
                14,
                13,
                0xd0f0fc,
                0.95
              ).setStrokeStyle(1.8, 0xffffff);
              this.animLayer.add(cube);
              this.tweens.add({
                targets: cube,
                y: this.cupHome.y - 6 + i * 4,
                angle: (i - 1) * 45,
                duration: 210 + i * 45,
                ease: 'Bounce.easeOut',
                onComplete: () => cube.destroy(),
              });
            }
            this.time.delayedCall(180, () => {
              this.drink.hasIce = true;
              this.drink.iceCount = 3;
              this.bounceCup();
              this.refreshCupVisuals();
              this.refreshControlHighlights();
              this.tweens.add({
                targets: scoop,
                x: 150,
                y: 502,
                angle: 0,
                alpha: 0,
                duration: 240,
                onComplete: () => {
                  scoop.destroy();
                  this.isBusyAnimating = false;
                },
              });
            });
          },
        });
      },
    });
  }

  /**
   * Animated bamboo chashaku scoop dips into the chosen tea tin carrying a visible
   * mound of powder, arcs to the ceramic chawan bowl, and showers powder down!
   */
  animateTeaScoop(baseId, fromX, fromY) {
    if (this.isBusyAnimating) return;
    this.isBusyAnimating = true;
    sound.playScoop();

    const b = INGREDIENTS.bases[baseId] || INGREDIENTS.bases.matcha;
    const pCol = Phaser.Display.Color.HexStringToColor(b.powderColor).color;
    const scoop = this.add.image(fromX, fromY - 24, `prop_tea_scoop_${baseId}`).setScale(0.9);
    this.animLayer.add(scoop);

    this.tweens.add({
      targets: scoop,
      x: 454,
      y: 492,
      duration: 320,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        this.tweens.add({
          targets: scoop,
          angle: -38,
          duration: 160,
          onComplete: () => {
            // Show falling powder particles into the bowl!
            for (let i = 0; i < 12; i += 1) {
              const pt = this.add.circle(442 + (Math.random() - 0.5) * 32, 502 + Math.random() * 12, 3.8, pCol, 0.95);
              this.animLayer.add(pt);
              this.tweens.add({
                targets: pt,
                y: 556 + (Math.random() - 0.5) * 14,
                alpha: 0,
                duration: 280 + i * 18,
                onComplete: () => pt.destroy(),
              });
            }
            this.refreshWhiskVisuals();
            this.refreshControlHighlights();
            this.tweens.add({
              targets: scoop,
              alpha: 0,
              x: fromX,
              y: fromY - 20,
              duration: 220,
              onComplete: () => {
                scoop.destroy();
                this.isBusyAnimating = false;
              },
            });
          },
        });
      },
    });
  }

  /**
   * Lifts an illustrated milk bottle/carton right over the glass, tilts it,
   * and pours a silky colored stream into the drink!
   */
  animateMilkPour(milkId, fromX, fromY) {
    if (this.isBusyAnimating) return;
    this.isBusyAnimating = true;
    const m = INGREDIENTS.milks[milkId];
    const col = Phaser.Display.Color.HexStringToColor(m.color).color;
    const bottle = this.add.image(fromX, fromY, `prop_milk_${milkId}`).setScale(0.76);
    this.animLayer.add(bottle);

    this.tweens.add({
      targets: bottle,
      x: this.cupHome.x + 62,
      y: this.cupHome.y - 110,
      scale: 0.92,
      duration: 290,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        this.tweens.add({
          targets: bottle,
          angle: -62,
          duration: 160,
          onComplete: () => {
            sound.playPour();
            this.pourStreamG.clear();
            this.pourStreamG.fillStyle(col, 0.95);
            this.pourStreamG.fillRoundedRect(this.cupHome.x + 2, this.cupHome.y - 96, 12, 82, 6);
            this.pourStreamG.alpha = 1;
            this.time.delayedCall(260, () => {
              this.bounceCup();
              this.refreshCupVisuals();
              this.refreshControlHighlights();
              this.tweens.add({ targets: this.pourStreamG, alpha: 0, duration: 180 });
              this.tweens.add({
                targets: bottle,
                x: fromX,
                y: fromY,
                angle: 0,
                scale: 0.62,
                alpha: 0,
                duration: 250,
                onComplete: () => {
                  bottle.destroy();
                  this.isBusyAnimating = false;
                },
              });
            });
          },
        });
      },
    });
  }

  /**
   * Bounces a syrup pump bottle over to release glossy droplets into the glass.
   */
  animateSyrupDrops(syrupId) {
    const s = INGREDIENTS.syrups[syrupId];
    if (!s || syrupId === 'none') return;
    const col = Phaser.Display.Color.HexStringToColor(s.color).color;
    for (let i = 0; i < 4; i += 1) {
      const drop = this.add.circle(this.cupHome.x - 12 + i * 8, this.cupHome.y - 76, 5.5, col, 0.95);
      this.animLayer.add(drop);
      this.tweens.add({
        targets: drop,
        y: this.cupHome.y - 10,
        alpha: 0,
        duration: 260 + i * 55,
        onComplete: () => drop.destroy(),
      });
    }
  }

  /**
   * Animates a topping prop gliding near the glass and depositing foam/pearls/drizzle/dust.
   */
  animateToppingDrop(toppingId, fromX, fromY) {
    const t = INGREDIENTS.toppings[toppingId];
    if (!t || toppingId === 'none') return;
    const prop = this.add.image(fromX, fromY, `prop_top_${toppingId}`).setScale(0.68);
    this.animLayer.add(prop);

    const col = Phaser.Display.Color.HexStringToColor(t.color).color;
    this.tweens.add({
      targets: prop,
      x: this.cupHome.x + 20,
      y: this.cupHome.y - 106,
      angle: -28,
      duration: 240,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        for (let i = 0; i < 7; i += 1) {
          const dot = this.add.circle(this.cupHome.x + (Math.random() - 0.5) * 44, this.cupHome.y - 72, 4.5, col, 0.95);
          this.animLayer.add(dot);
          this.tweens.add({
            targets: dot,
            y: this.cupHome.y - 38 + Math.random() * 14,
            alpha: 0,
            duration: 280 + i * 25,
            onComplete: () => dot.destroy(),
          });
        }
        this.bounceCup();
        this.refreshCupVisuals();
        this.refreshControlHighlights();
        this.tweens.add({
          targets: prop,
          alpha: 0,
          scale: 0.4,
          duration: 180,
          onComplete: () => prop.destroy(),
        });
      },
    });
  }

  // ---- Zone 1: Cups, Ice Bin (textured!), and 3 Tea Tins ----

  buildLeftPrepStation() {
    // Iced / Hot cup selectors
    this.btnIced = this.makePillBtn(88, 468, 124, 48, 'Iced Glass', 0xe1f4fb, 0x6caac2, () => {
      sound.playCupClink();
      selectCup(this.drink, 'iced', this.drinkSizeSelected);
      this.bounceCup();
      this.refreshCupVisuals();
      this.refreshControlHighlights();
    });
    this.btnHot = this.makePillBtn(222, 468, 124, 48, 'Hot Mug', 0xfce7e1, 0xd88c7c, () => {
      sound.playCupClink();
      selectCup(this.drink, 'hot', this.drinkSizeSelected);
      this.bounceCup();
      this.refreshCupVisuals();
      this.refreshControlHighlights();
    });

    // Clear / Size row
    this.btnSizeToggle = this.makePillBtn(
      118,
      516,
      142,
      32,
      this.hasLargeCups ? `Size: ${this.drinkSizeSelected === 'large' ? 'Large' : 'Regular'}` : 'Large: Shop',
      0xf6ecdc,
      PALETTE.BEIGE_DARK,
      () => {
        if (!this.hasLargeCups) {
          this.showToast('Unlock Large Cups in the Shop!');
          return;
        }
        sound.playClick();
        this.drinkSizeSelected = this.drinkSizeSelected === 'regular' ? 'large' : 'regular';
        if (this.drink.cupTemp) this.drink.cupSize = this.drinkSizeSelected;
        this.btnSizeToggle.label.setText(`Size: ${this.drinkSizeSelected === 'large' ? 'Large' : 'Regular'}`);
        this.refreshCupVisuals();
        this.refreshControlHighlights();
      },
      12
    );

    this.makePillBtn(266, 516, 114, 32, 'Clear Cup', 0xfce7ec, 0xd48c9c, () => {
      sound.playTrash();
      this.drink = createEmptyDrink();
      this.refreshCupVisuals();
      this.refreshWhiskVisuals();
      this.refreshControlHighlights();
    }, 12);

    // Textured Stainless Ice Bin (click to trigger loaded ice-scoop animation!)
    const iceBin = this.add.image(76, 610, 'prop_ice_bin').setScale(0.95).setInteractive({ useHandCursor: true });
    this.add.text(76, 668, 'Scoop Ice', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#3B6378',
    }).setOrigin(0.5);
    iceBin.on('pointerdown', () => {
      if (!this.drink.cupTemp) {
        this.showToast('Place an Iced Glass on the counter first!');
        return;
      }
      if (this.drink.cupTemp === 'hot') {
        this.showToast('No ice in a hot ceramic mug!');
        return;
      }
      if (this.drink.hasIce) {
        this.showToast('Ice is already in the glass!');
        return;
      }
      this.tweens.add({ targets: iceBin, scale: 0.88, duration: 70, yoyo: true });
      this.animateIceScoop();
    });
    this.iceBinSprite = iceBin;

    // 3 Textured Ceremonial Tea Tins (Matcha, Hojicha, Sakura Blend!)
    this.teaTinSprites = {};
    ['matcha', 'hojicha', 'sakura_tea'].forEach((baseId, idx) => {
      const tx = 166 + idx * 66;
      const ty = 608;
      const b = INGREDIENTS.bases[baseId];
      const tin = this.add.image(tx, ty, `prop_tin_${baseId}`).setScale(0.72).setInteractive({ useHandCursor: true });
      this.add.text(tx, 668, b.shortLabel, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#2E3E31',
      }).setOrigin(0.5);
      tin.on('pointerdown', () => {
        const res = addTeaScoop(this.drink, baseId);
        if (!res.ok) {
          this.showToast(res.reason);
          return;
        }
        this.tweens.add({ targets: tin, scale: 0.64, duration: 65, yoyo: true });
        this.animateTeaScoop(baseId, tx, ty);
      });
      this.teaTinSprites[baseId] = tin;
    });
  }

  // ---- Zone 2: Ceramic Whisk Bowl & Bamboo Chasen ----

  buildWhiskStation() {
    const bx = 454;
    const by = 548;
    this.bowlG = this.add.graphics();
    this.whiskRingG = this.add.graphics();

    this.whiskTool = this.add.container(bx + 18, by - 26);
    const wg = this.add.graphics();
    wg.fillStyle(0xe8cf96, 1);
    wg.fillRoundedRect(-13, 2, 26, 28, 8);
    wg.lineStyle(2, 0x9b7941, 0.9);
    for (let x = -8; x <= 8; x += 5) wg.lineBetween(x, 4, x, 28);
    wg.fillStyle(0xd8b878, 1);
    wg.fillRoundedRect(-7, -28, 14, 34, 6);
    wg.lineStyle(2, 0x7e5f2e, 0.9);
    wg.strokeRoundedRect(-7, -28, 14, 34, 6);
    this.whiskTool.add(wg);

    const hitZone = this.add.zone(bx, by, 174, 150).setInteractive({ useHandCursor: true });
    hitZone.on('pointerdown', (p) => {
      this.isWhiskingPointer = true;
      this.lastWhiskPos = { x: p.x, y: p.y };
      this.performWhisk(18, p.x, p.y);
    });
    hitZone.on('pointermove', (p) => {
      if (!this.isWhiskingPointer && !p.isDown) return;
      if (this.lastWhiskPos) {
        const dist = Phaser.Math.Distance.Between(this.lastWhiskPos.x, this.lastWhiskPos.y, p.x, p.y);
        if (dist > 6) {
          this.performWhisk(Math.min(18, dist * 0.42), p.x, p.y);
          this.lastWhiskPos = { x: p.x, y: p.y };
        }
      } else {
        this.lastWhiskPos = { x: p.x, y: p.y };
      }
    });

    this.whiskStatusText = this.add.text(bx, 460, 'Scoop tea powder', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '13.5px',
      fontStyle: 'bold',
      color: '#5F4E43',
    }).setOrigin(0.5);

    this.btnPourMatcha = this.makePillBtn(bx, 668, 168, 44, 'Pour into Glass', 0xaed0a0, 0x3f6b39, () => {
      const res = pourMatchaIntoCup(this.drink);
      if (!res.ok) {
        this.showToast(res.reason);
        return;
      }
      sound.playPour();
      const col = Phaser.Display.Color.HexStringToColor(INGREDIENTS.bases[this.drink.base]?.powderColor || '#6DA464').color;
      this.pourStreamG.clear();
      this.pourStreamG.fillStyle(col, 0.92);
      this.pourStreamG.fillRoundedRect(this.cupHome.x - 6, this.cupHome.y - 84, 12, 74, 6);
      this.pourStreamG.alpha = 1;
      this.tweens.add({ targets: this.pourStreamG, alpha: 0, duration: 280 });
      this.bounceCup();
      this.refreshWhiskVisuals();
      this.refreshCupVisuals();
      this.refreshControlHighlights();
    }, 15);
  }

  performWhisk(rawAmount, px, py) {
    const res = whiskStep(this.drink, rawAmount, this.boosts.whiskSpeedMult);
    if (!res.ok) {
      if (this.drink.matchaScoops <= 0) this.showToast('Scoop a tea tin first!');
      return;
    }

    this.whiskTool.x = Phaser.Math.Clamp(px, 412, 496);
    this.whiskTool.y = Phaser.Math.Clamp(py - 26, 494, 542);
    this.whiskTool.angle = Math.sin(this.time.now * 0.03) * 14;

    if (this.time.now - this.lastWhiskSoundAt > 110) {
      sound.playWhisk();
      this.lastWhiskSoundAt = this.time.now;
      const foamCol = Phaser.Display.Color.HexStringToColor(INGREDIENTS.bases[this.drink.base]?.foamColor || '#D8F0CB').color;
      const b = this.add.circle(454 + (Math.random() - 0.5) * 62, 548 + (Math.random() - 0.5) * 24, 3 + Math.random() * 4, foamCol, 0.9);
      this.tweens.add({ targets: b, y: b.y - 24, alpha: 0, scale: 1.4, duration: 380, onComplete: () => b.destroy() });
    }
    if (res.justCompleted) {
      sound.playWhiskComplete();
      this.showToast('Velvety microfoam ready! Pour into glass');
    }
    this.refreshWhiskVisuals();
    this.refreshControlHighlights();
  }

  refreshWhiskVisuals() {
    const bx = 454;
    const by = 548;
    const g = this.bowlG;
    g.clear();

    g.fillStyle(PALETTE.INK, 0.12);
    g.fillEllipse(bx, by + 52, 118, 22);
    g.fillStyle(0xf6ecdc, 1);
    g.fillCircle(bx, by + 4, 58);
    g.lineStyle(3.2, PALETTE.INK, 0.85);
    g.strokeCircle(bx, by + 4, 58);
    g.fillStyle(0xe5d3bc, 1);
    g.fillEllipse(bx, by - 4, 106, 66);

    if (this.drink.matchaScoops > 0 && !this.drink.matchaAdded) {
      const b = INGREDIENTS.bases[this.drink.base] || INGREDIENTS.bases.matcha;
      const pCol = Phaser.Display.Color.HexStringToColor(b.powderColor).color;
      const fCol = Phaser.Display.Color.HexStringToColor(b.foamColor).color;
      const foamRatio = this.drink.whiskProgress / 100;
      g.fillStyle(foamRatio >= 0.85 ? fCol : pCol, 1);
      g.fillEllipse(bx, by - 2, 96, 54);
      if (foamRatio > 0.18) {
        g.fillStyle(0xffffff, Math.min(0.45, foamRatio * 0.5));
        for (let i = 0; i < 6; i += 1) {
          const ang = i * 1.05 + foamRatio * 4;
          g.fillCircle(bx + Math.cos(ang) * 24, by - 2 + Math.sin(ang) * 12, 5 + foamRatio * 6);
        }
      }
      this.whiskTool.setVisible(true);
    } else {
      g.fillStyle(0xefe2d0, 1);
      g.fillEllipse(bx, by - 2, 92, 52);
      this.whiskTool.setVisible(false);
    }

    const ring = this.whiskRingG;
    ring.clear();
    const prog = this.drink.matchaAdded ? 1 : this.drink.whiskProgress / 100;
    ring.lineStyle(7, 0xe7dac8, 1);
    ring.strokeCircle(bx, by + 2, 68);
    if (prog > 0) {
      ring.lineStyle(7, prog >= 0.99 ? 0x5d9d54 : 0xe9b04a, 1);
      ring.beginPath();
      ring.arc(bx, by + 2, 68, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * prog, false);
      ring.strokePath();
    }

    if (this.drink.matchaAdded) this.whiskStatusText.setText('Poured into glass!');
    else if (this.drink.matchaScoops <= 0) this.whiskStatusText.setText('Tap a tea tin first');
    else this.whiskStatusText.setText(`${INGREDIENTS.bases[this.drink.base].shortLabel} ${this.drink.matchaScoops}x · ${Math.round(this.drink.whiskProgress)}%`);
  }

  // ---- Zone 3: 8 Illustrated Milk Bottles & Cartons ----

  buildMilkShelf() {
    const milkIds = Object.keys(INGREDIENTS.milks);
    this.milkSprites = {};
    milkIds.forEach((id, i) => {
      const m = INGREDIENTS.milks[id];
      const unlocked = m.unlockedByDefault || this.app.saveData.unlockedIngredients.includes(`milk_${id}`);
      const x = 614 + i * 86;
      const y = 472;
      const img = this.add.image(x, y, `prop_milk_${id}`).setScale(0.66).setAlpha(unlocked ? 1 : 0.35).setInteractive({ useHandCursor: true });
      this.add.text(x, y + 40, unlocked ? m.shortLabel : `🔒${m.shortLabel}`, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: unlocked ? '#2E3E31' : '#8A7E73',
      }).setOrigin(0.5);

      img.on('pointerdown', () => {
        if (!unlocked) {
          this.showToast(`Unlock ${m.label} in the Cafe Shop!`);
          return;
        }
        if (!this.drink.cupTemp) {
          this.showToast('Place an Iced Glass or Hot Mug first!');
          return;
        }
        pourMilk(this.drink, id);
        this.animateMilkPour(id, x, y);
      });
      this.milkSprites[id] = img;
    });
  }

  // ---- Zone 4: 6 Illustrated Syrup Pump Bottles ----

  buildSyrupShelf() {
    const syrupIds = Object.keys(INGREDIENTS.syrups);
    this.syrupSprites = {};
    syrupIds.forEach((id, i) => {
      const s = INGREDIENTS.syrups[id];
      const x = 626 + i * 112;
      const y = 574;
      const img = this.add.image(x, y, `prop_syrup_${id}`).setScale(0.58).setInteractive({ useHandCursor: true });
      this.add.text(x + 26, y + 4, id === 'none' ? '0%' : s.shortLabel, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '11.5px',
        fontStyle: 'bold',
        color: '#2E3E31',
      }).setOrigin(0, 0.5);

      img.on('pointerdown', () => {
        const res = addSyrupPump(this.drink, id);
        if (!res.ok) {
          this.showToast(res.reason);
          return;
        }
        sound.playPump();
        this.tweens.add({ targets: img, y: y + 6, duration: 70, yoyo: true });
        this.animateSyrupDrops(id);
        this.bounceCup();
        this.refreshCupVisuals();
        this.refreshControlHighlights();
      });
      this.syrupSprites[id] = img;
    });
  }

  // ---- Zone 5: 12 Illustrated Topping Jars, Bowls & Shakers ----

  buildToppingShelf() {
    const topIds = Object.keys(INGREDIENTS.toppings);
    this.toppingSprites = {};
    topIds.forEach((id, i) => {
      const t = INGREDIENTS.toppings[id];
      const unlocked = t.unlockedByDefault || this.app.saveData.unlockedIngredients.includes(`topping_${id}`);
      const x = 598 + i * 57;
      const y = 666;
      const img = this.add.image(x, y, `prop_top_${id}`).setScale(0.58).setAlpha(unlocked ? 1 : 0.32).setInteractive({ useHandCursor: true });
      this.add.text(x, y + 29, unlocked ? t.shortLabel : `🔒`, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '9.5px',
        fontStyle: 'bold',
        color: unlocked ? '#2E3E31' : '#8A7E73',
      }).setOrigin(0.5);

      img.on('pointerdown', () => {
        if (!unlocked) {
          this.showToast(`Unlock ${t.label} in the Cafe Shop!`);
          return;
        }
        const res = addTopping(this.drink, id);
        if (!res.ok) {
          this.showToast(res.reason);
          return;
        }
        sound.playTopping();
        this.tweens.add({ targets: img, scale: 0.5, duration: 65, yoyo: true });
        this.animateToppingDrop(id, x, y);
        this.refreshCupVisuals();
        this.refreshControlHighlights();
      });
      this.toppingSprites[id] = img;
    });
  }

  makePillBtn(x, y, w, h, text, fill, stroke, onClick, fontSize = 14) {
    const c = this.add.container(x, y);
    const bg = this.add.graphics();
    const draw = (sel = false) => {
      bg.clear();
      bg.fillStyle(fill, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, Math.min(14, h / 2));
      bg.lineStyle(sel ? 3.5 : 2.2, sel ? 0x3b6f35 : stroke, 1);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, Math.min(14, h / 2));
    };
    draw(false);
    const label = this.add.text(0, 0, text, {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: `${fontSize}px`,
      fontStyle: 'bold',
      color: '#2E3E31',
    }).setOrigin(0.5);
    c.add([bg, label]);
    c.setSize(w, h);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerdown', () => {
      this.tweens.add({ targets: c, scale: 0.94, duration: 65, yoyo: true });
      onClick();
    });
    c.setSelected = draw;
    c.label = label;
    return c;
  }

  refreshControlHighlights() {
    this.btnIced.setSelected(this.drink.cupTemp === 'iced');
    this.btnHot.setSelected(this.drink.cupTemp === 'hot');
    this.btnPourMatcha.setAlpha(this.drink.cupTemp && this.drink.whiskProgress >= 25 && !this.drink.matchaAdded ? 1 : 0.45);
    this.iceBinSprite.setAlpha(this.drink.cupTemp === 'hot' ? 0.45 : 1);

    if (this.activeOrder && this.orderBubble.visible) {
      this.renderOrderBubble();
    }
  }

  // ---- Customer Deck Shuffle & Lifecycle (Zero Repetitive Visitors!) ----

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
    if (this.dayTimer.closed || this.isEndingDay) return;
    const ch = this.nextCharacterFromDeck();
    this.activeCustomer = ch;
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
    this.waitingForNextCustomer = false;
    this.servingLocked = false;

    this.customerSprite.setTexture(`char_${ch.id}_neutral`).setPosition(-120, 266).setVisible(true);
    sound.playCustomerEnter();

    this.tweens.add({
      targets: this.customerSprite,
      x: 245,
      y: 266,
      duration: 480,
      ease: 'Back.easeOut',
      onComplete: () => {
        if (this.activeCustomer?.id === ch.id) {
          this.renderOrderBubble();
          this.orderBubble.setVisible(true).setScale(0.88);
          this.tweens.add({ targets: this.orderBubble, scale: 1, duration: 220, ease: 'Back.easeOut' });
        }
      },
    });
  }

  renderOrderBubble() {
    this.orderBubble.removeAll(true);
    if (!this.activeCustomer || !this.activeOrder) return;

    const bx = 368;
    const by = 72;
    const bw = 594;
    const bh = 224;

    const bg = this.add.graphics();
    bg.fillStyle(0x2e3e31, 0.12);
    bg.fillRoundedRect(bx, by + 5, bw, bh, 24);
    bg.fillStyle(0xfffdf8, 0.97);
    bg.fillRoundedRect(bx, by, bw, bh, 24);
    bg.lineStyle(3, PALETTE.BEIGE_DARK, 0.85);
    bg.strokeRoundedRect(bx, by, bw, bh, 24);
    bg.fillStyle(0xfffdf8, 0.97);
    bg.fillTriangle(bx + 2, by + 104, bx - 22, by + 122, bx + 2, by + 138);

    const ch = this.activeCustomer;
    const ord = this.activeOrder;
    const formatted = formatOrderTags(ord);
    const d = this.drink;
    const sweetId = getDrinkSweetnessId(d);

    this.orderBubble.add([
      bg,
      this.add.text(bx + 22, by + 14, `${ch.name} · ${ch.species}${ord.isFavorite ? '  ★ Favorite!' : ''}`, {
        fontFamily: 'Nunito, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: ord.isFavorite ? '#C47F20' : '#6A584B',
      }),
      this.add.text(bx + 22, by + 35, formatted.title, {
        fontFamily: 'Fredoka, sans-serif',
        fontSize: '25px',
        fontStyle: 'bold',
        color: '#2E3E31',
      }),
    ]);

    const items = [
      { label: `${ord.temp === 'iced' ? 'Iced + Ice' : 'Hot Mug'}${ord.cupSize === 'large' ? ' (L)' : ''}`, done: d.cupTemp === ord.temp && (ord.temp === 'hot' || d.hasIce) && (ord.cupSize !== 'large' || d.cupSize === 'large') },
      { label: `${ord.matchaScoops}x ${INGREDIENTS.bases[ord.base].shortLabel} (whisk)`, done: d.matchaAdded && d.base === ord.base && d.matchaScoops === ord.matchaScoops },
      { label: INGREDIENTS.milks[ord.milk].label, done: d.milk === ord.milk },
      { label: ord.syrup === 'none' ? 'No Syrup (0%)' : `${INGREDIENTS.syrups[ord.syrup].label} (${INGREDIENTS.sweeteners[ord.sweetness].shortLabel})`, done: Boolean(d.cupTemp) && (ord.syrup === 'none' ? d.syrup === 'none' : d.syrup === ord.syrup && sweetId === ord.sweetness) },
      { label: ord.topping === 'none' ? 'No Topping' : INGREDIENTS.toppings[ord.topping].label, done: Boolean(d.cupTemp) && d.topping === ord.topping },
    ];

    items.forEach((it, idx) => {
      const col = idx < 3 ? 0 : 1;
      const row = idx < 3 ? idx : idx - 3;
      this.orderBubble.add(
        this.add.text(bx + 24 + col * 282, by + 78 + row * 28, `${it.done ? '✓' : '○'}  ${it.label}`, {
          fontFamily: 'Nunito, sans-serif',
          fontSize: '15px',
          fontStyle: it.done ? 'bold' : 'normal',
          color: it.done ? '#3B6F35' : '#4A4038',
        })
      );
    });

    const patBg = this.add.graphics();
    patBg.fillStyle(0xeaded0, 1);
    patBg.fillRoundedRect(bx + 22, by + bh - 32, bw - 140, 15, 8);
    this.patienceFill = this.add.graphics();
    this.patienceLabel = this.add.text(bx + bw - 22, by + bh - 24, 'Relaxed', {
      fontFamily: 'Nunito, sans-serif',
      fontSize: '14px',
      fontStyle: 'bold',
      color: '#4E7B48',
    }).setOrigin(1, 0.5);
    this.orderBubble.add([patBg, this.patienceFill, this.patienceLabel]);
    this.updatePatienceBar();
  }

  updatePatienceBar() {
    if (!this.patienceFill || !this.activeOrder || !this.orderBubble.visible) return;
    const bx = 368;
    const by = 72;
    const bw = 594;
    const bh = 224;
    const ratio = Math.max(0, Math.min(1, this.customerPatience / Math.max(1, this.customerMaxPatience)));
    const barW = bw - 140;
    const color = ratio < 0.3 ? 0xd96b6d : ratio < 0.6 ? 0xebb04e : 0x7ab06f;
    const text = ratio < 0.3 ? 'Hurry!' : ratio < 0.6 ? 'Waiting' : 'Relaxed';
    this.patienceFill.clear();
    if (ratio > 0) this.patienceFill.fillStyle(color, 1).fillRoundedRect(bx + 22, by + bh - 32, Math.max(12, barW * ratio), 15, 8);
    this.patienceLabel.setText(text).setColor(ratio < 0.3 ? '#B54547' : ratio < 0.6 ? '#A96B16' : '#4E7B48');
  }

  serveCurrentDrink() {
    if (this.servingLocked || !this.activeCustomer || !this.activeOrder) return;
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

    this.customerSprite.setTexture(`char_${ch.id}_${result.expression}`);
    if (secretFound) {
      sound.playDiscovery();
      this.app.showSecretBanner(secretFound);
    } else if (result.expression === 'happy') {
      sound.playHappy();
      sound.playCoin();
    } else if (result.expression === 'neutral') {
      sound.playNeutral();
      sound.playCoin();
    } else {
      sound.playUpset();
    }

    this.tweens.add({ targets: this.customerSprite, y: 244, duration: 150, yoyo: true, repeat: result.expression === 'happy' ? 1 : 0 });
    this.showServeResultPopup(result, secretFound);

    // Reset glass cleanly back to counter
    this.drink = createEmptyDrink();
    this.cupContainer.setPosition(this.cupHome.x, this.cupHome.y).setScale(1);
    this.refreshCupVisuals();
    this.refreshWhiskVisuals();
    this.refreshControlHighlights();
    this.refreshHud();
    this.updateSideSign();
    this.orderBubble.setVisible(false);

    this.time.delayedCall(1200, () => {
      if (!this.sys || !this.sys.isActive()) return;
      this.tweens.add({
        targets: this.customerSprite,
        x: -160,
        duration: 400,
        ease: 'Cubic.easeIn',
        onComplete: () => {
          this.activeCustomer = null;
          this.activeOrder = null;
          if (!this.dayTimer.closed) this.scheduleNextCustomer();
          else this.finishDaySequence();
        },
      });
    });
  }

  handleCustomerLost(reason) {
    if (!this.activeCustomer || this.servingLocked) return;
    this.servingLocked = true;
    this.lostCustomers += 1;
    this.streak = 0;
    this.customerSprite.setTexture(`char_${this.activeCustomer.id}_upset`);
    this.orderBubble.setVisible(false);
    sound.playUpset();
    this.showToast(`${this.activeCustomer.name} left — ${reason}`);

    this.tweens.add({
      targets: this.customerSprite,
      x: -160,
      duration: 400,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        this.activeCustomer = null;
        this.activeOrder = null;
        this.updateSideSign();
        if (!this.dayTimer.closed) this.scheduleNextCustomer();
        else this.finishDaySequence();
      },
    });
  }

  scheduleNextCustomer() {
    if (this.waitingForNextCustomer || this.dayTimer.closed) return;
    this.waitingForNextCustomer = true;
    this.nextCustomerTimer = this.time.delayedCall(GAME_CONFIG.CUSTOMER_ARRIVAL_DELAY_MS, () => {
      this.waitingForNextCustomer = false;
      if (!this.dayTimer.closed && !this.activeCustomer) this.spawnNextCustomer();
    });
  }

  showServeResultPopup(result, secretFound) {
    this.resultPopup.removeAll(true);
    const px = 640;
    const py = 180;
    const bg = this.add.graphics();
    const borderCol = result.expression === 'happy' ? 0x6ba762 : result.expression === 'neutral' ? 0xe9b04a : 0xd96b6d;
    bg.fillStyle(0xfffdf8, 0.98).fillRoundedRect(px - 150, py - 54, 300, 108, 22).lineStyle(3.5, borderCol, 1).strokeRoundedRect(px - 150, py - 54, 300, 108, 22);
    const missed = result.checks.filter((c) => !c.ok).map((c) => c.label);
    this.resultPopup.add([
      bg,
      this.add.text(px, py - 22, `${result.verdict} (${result.accuracyPct}%)`, { fontFamily: 'Fredoka, sans-serif', fontSize: '20px', fontStyle: 'bold', color: '#2E3E31' }).setOrigin(0.5),
      this.add.text(px, py + 10, `+${result.coinsEarned} base · +${result.tipEarned} tip${secretFound ? ` · +${result.discoveryCoins} secret!` : ''}`, { fontFamily: 'Nunito, sans-serif', fontSize: '14.5px', fontStyle: 'bold', color: '#A96B16' }).setOrigin(0.5),
      this.add.text(px, py + 32, missed.length === 0 ? 'Every detail matched!' : `Missed: ${missed.slice(0, 2).join(', ')}`, { fontFamily: 'Nunito, sans-serif', fontSize: '13px', color: missed.length === 0 ? '#4B7D44' : '#B54547' }).setOrigin(0.5),
    ]);
    this.resultPopup.setVisible(true).setAlpha(1).setY(0);
    this.tweens.add({ targets: this.resultPopup, y: -18, alpha: 0, duration: 1300, delay: 320, onComplete: () => this.resultPopup.setVisible(false) });
  }

  showToast(msg) {
    this.toastText.setText(msg).setAlpha(1);
    this.tweens.killTweensOf(this.toastText);
    this.tweens.add({ targets: this.toastText, alpha: 0, duration: 420, delay: 1850 });
  }

  refreshHud() {
    if (!this.dayText || !this.coinsText || !this.servedText || !this.timerFill || !this.timerText) return;
    const rent = getDailyRent(this.app.saveData.day);
    this.dayText.setText(`Day ${this.app.saveData.day} · Rent ${rent}`);
    this.coinsText.setText(`${this.app.saveData.coins} coins`);
    this.servedText.setText(`Served: ${this.drinksServed}`);
    const ratio = this.dayTimer.getRatio();
    const warn = this.dayTimer.isWarning();
    this.timerFill.clear();
    if (ratio > 0) this.timerFill.fillStyle(warn ? 0xd96b6d : ratio < 0.35 ? 0xebb04e : 0x7ab06f, 1).fillRoundedRect(330, 17, Math.max(12, 240 * ratio), 22, 11);
    this.timerText.setText(this.dayTimer.formatClock()).setColor(warn ? '#B54547' : '#2E3E31');
  }

  finishDaySequence() {
    if (this.isEndingDay) return;
    this.isEndingDay = true;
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
    this.time.delayedCall(450, () => this.app.openEndOfDay(summary));
  }

  update(_time, delta) {
    if (this.motes) {
      for (const m of this.motes) {
        m.x += m.speedX;
        m.y += m.speedY;
        if (m.y < 84) {
          m.y = 285;
          m.x = 470 + Math.random() * 380;
        }
      }
    }
    if (!this.dayTimer || !this.dayText || this.isEndingDay || this.dayTimer.paused) return;
    const dt = Math.min(0.1, delta / 1000);
    const { warningTick, justClosed } = this.dayTimer.update(dt);
    if (warningTick) sound.playWarningTick();
    this.refreshHud();

    if (this.activeCustomer && this.activeOrder && !this.servingLocked) {
      this.customerPatience = Math.max(0, this.customerPatience - dt);
      this.updatePatienceBar();
      if (this.customerPatience <= 0) this.handleCustomerLost('Got tired of waiting!');
    }
    if (justClosed) {
      if (this.nextCustomerTimer) this.nextCustomerTimer.remove();
      this.finishDaySequence();
    }
  }
}

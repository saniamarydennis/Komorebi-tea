/**
 * TitleScene.js
 * Cozy sunlit landing scene for Komorebi Tea featuring our original logo,
 * live cafe decor preview, drifting sakura petals, and bobbing kawaii regulars.
 */

import { GAME_CONFIG, PALETTE } from '../config.js';
import { CHARACTERS, preloadCharacterTextures } from '../characters.js';
import { getDecorById } from '../shop.js';
import { sound } from '../audio.js';

export function drawCafeBackdrop(scene, container, saveData, heightLimit = 360) {
  container.removeAll(true);
  const W = GAME_CONFIG.WIDTH;
  const equipped = saveData?.decorEquipped || {};
  const wallItem = getDecorById(equipped.wallpaper) || getDecorById('wall_cream');
  const floorItem = getDecorById(equipped.flooring) || getDecorById('floor_oak');

  const wallHex = Phaser.Display.Color.HexStringToColor(wallItem.swatch).color;
  const wallAccentHex = Phaser.Display.Color.HexStringToColor(wallItem.accent).color;
  const floorHex = Phaser.Display.Color.HexStringToColor(floorItem.swatch).color;
  const floorAccentHex = Phaser.Display.Color.HexStringToColor(floorItem.accent).color;

  // Base wall
  const g = scene.add.graphics();
  g.fillStyle(wallHex, 1);
  g.fillRect(0, 0, W, heightLimit);

  // Wallpaper patterns
  if (wallItem.id === 'wall_sage_stripe') {
    g.fillStyle(wallAccentHex, 0.35);
    for (let x = 0; x < W; x += 48) {
      g.fillRect(x, 0, 22, heightLimit);
    }
  } else if (wallItem.id === 'wall_sakura') {
    g.fillStyle(wallAccentHex, 0.45);
    for (let x = 40; x < W; x += 130) {
      for (let y = 70; y < heightLimit - 40; y += 110) {
        const ox = (y % 220 === 0 ? 45 : 0) + x;
        for (let a = 0; a < 5; a += 1) {
          const ang = (a / 5) * Math.PI * 2;
          g.fillCircle(ox + Math.cos(ang) * 7, y + Math.sin(ang) * 7, 5);
        }
        g.fillStyle(0xf8dc8d, 0.6);
        g.fillCircle(ox, y, 3);
        g.fillStyle(wallAccentHex, 0.45);
      }
    }
  } else if (wallItem.id === 'wall_lattice') {
    g.lineStyle(2, wallAccentHex, 0.45);
    for (let x = 0; x < W; x += 72) {
      g.lineBetween(x, 0, x, heightLimit);
    }
    for (let y = 60; y < heightLimit; y += 64) {
      g.lineBetween(0, y, W, y);
    }
  } else if (wallItem.id === 'wall_peach_sun') {
    g.fillStyle(wallAccentHex, 0.25);
    g.fillCircle(W * 0.5, 160, 260);
    g.fillCircle(W * 0.5, 160, 175);
  }

  // Soft wainscot / floor molding strip behind counter
  const stripY = heightLimit - 66;
  g.fillStyle(floorHex, 1);
  g.fillRect(0, stripY, W, 66);

  if (floorItem.id === 'floor_tatami') {
    g.lineStyle(3, floorAccentHex, 0.8);
    for (let x = 0; x < W; x += 120) {
      g.lineBetween(x, stripY, x, heightLimit);
    }
    g.lineBetween(0, stripY, W, stripY);
  } else if (floorItem.id === 'floor_checker') {
    g.fillStyle(floorAccentHex, 0.55);
    for (let x = 0; x < W; x += 36) {
      g.fillRect(x, stripY, 18, 18);
      g.fillRect(x + 18, stripY + 18, 18, 18);
      g.fillRect(x, stripY + 36, 18, 18);
    }
  } else if (floorItem.id === 'floor_herringbone') {
    g.lineStyle(2, floorAccentHex, 0.55);
    for (let x = -20; x < W + 40; x += 32) {
      g.lineBetween(x, stripY, x + 24, stripY + 34);
      g.lineBetween(x + 24, stripY + 34, x, heightLimit);
    }
  } else {
    g.lineStyle(2, floorAccentHex, 0.5);
    for (let y = stripY + 16; y < heightLimit; y += 18) {
      g.lineBetween(0, y, W, y);
    }
  }

  // Baseboard trim
  g.fillStyle(0xffffff, 0.65);
  g.fillRect(0, stripY - 5, W, 6);
  g.lineStyle(2, PALETTE.BEIGE_DARK, 0.45);
  g.lineBetween(0, stripY - 5, W, stripY - 5);

  // Large sunlit arched window centered-left
  const winX = 480;
  const winY = 82;
  const winW = 360;
  const winH = 196;
  g.fillStyle(0xeaf5ec, 1);
  g.fillRoundedRect(winX, winY, winW, winH, 28);
  // Outside soft hills & sun
  g.fillStyle(0xfff3cb, 0.95);
  g.fillCircle(winX + 275, winY + 52, 34);
  g.fillStyle(0xcce3c4, 1);
  g.fillEllipse(winX + 105, winY + 175, 220, 90);
  g.fillStyle(0xb5d3aa, 1);
  g.fillEllipse(winX + 265, winY + 185, 240, 100);
  // Window mullions
  g.lineStyle(8, 0xfff9f0, 1);
  g.strokeRoundedRect(winX, winY, winW, winH, 28);
  g.lineStyle(6, 0xfff9f0, 1);
  g.lineBetween(winX + winW / 2, winY, winX + winW / 2, winY + winH);
  g.lineBetween(winX, winY + winH * 0.58, winX + winW, winY + winH * 0.58);
  g.lineStyle(2.5, PALETTE.BEIGE_DARK, 0.55);
  g.strokeRoundedRect(winX, winY, winW, winH, 28);

  // Dappled komorebi sunlight beams across the cafe
  const rays = scene.add.graphics();
  rays.fillStyle(0xfff6d4, 0.17);
  rays.fillPoints([
    { x: winX + 40, y: winY },
    { x: winX + 150, y: winY },
    { x: winX + 40, y: heightLimit },
    { x: winX - 90, y: heightLimit },
  ], true);
  rays.fillPoints([
    { x: winX + 210, y: winY },
    { x: winX + 310, y: winY },
    { x: winX + 230, y: heightLimit },
    { x: winX + 100, y: heightLimit },
  ], true);
  container.add([g, rays]);

  // Equipped Furniture items
  const furniture = equipped.furniture || [];
  const plants = equipped.plants || [];
  const decorG = scene.add.graphics();

  // Hanging Pothos vines across top of window
  if (plants.includes('plant_pothos')) {
    const vineXs = [winX + 35, winX + 110, winX + 245, winX + 325];
    vineXs.forEach((vx, idx) => {
      const len = 48 + (idx % 2) * 32;
      decorG.lineStyle(3, 0x5c8b52, 1);
      decorG.lineBetween(vx, winY - 2, vx + 4, winY + len);
      for (let ly = 10; ly < len; ly += 16) {
        decorG.fillStyle(0x88bb79, 1);
        decorG.fillEllipse(vx + (ly % 32 === 0 ? -8 : 10), winY + ly, 16, 10);
        decorG.lineStyle(1.5, 0x3b6038, 0.65);
        decorG.strokeEllipse(vx + (ly % 32 === 0 ? -8 : 10), winY + ly, 16, 10);
      }
    });
  }

  // Rattan Bar Stools peeking in front of baseboard
  if (furniture.includes('furn_stools')) {
    [135, 392, 895].forEach((sx) => {
      decorG.fillStyle(0xb68a5c, 1);
      decorG.fillRect(sx - 18, stripY + 18, 6, 44);
      decorG.fillRect(sx + 12, stripY + 18, 6, 44);
      decorG.fillStyle(0xd8b184, 1);
      decorG.fillRoundedRect(sx - 28, stripY + 4, 56, 18, 9);
      decorG.fillStyle(0xfff6e8, 1);
      decorG.fillRoundedRect(sx - 24, stripY - 2, 48, 10, 5);
      decorG.lineStyle(2, PALETTE.INK, 0.55);
      decorG.strokeRoundedRect(sx - 28, stripY + 4, 56, 18, 9);
    });
  }

  // Ceramic Display Shelf on right wall
  if (furniture.includes('furn_shelf')) {
    const shX = 918;
    const shY = 122;
    decorG.fillStyle(0xc9a37b, 1);
    decorG.fillRoundedRect(shX, shY, 175, 14, 5);
    decorG.fillRoundedRect(shX, shY + 62, 175, 14, 5);
    decorG.lineStyle(2, PALETTE.INK, 0.45);
    decorG.strokeRoundedRect(shX, shY, 175, 14, 5);
    decorG.strokeRoundedRect(shX, shY + 62, 175, 14, 5);
    // Tiny matcha tins & ceramic bowls
    decorG.fillStyle(0x7ca873, 1);
    decorG.fillRoundedRect(shX + 18, shY - 30, 26, 30, 6);
    decorG.fillStyle(0xf4bcc8, 1);
    decorG.fillRoundedRect(shX + 54, shY - 24, 24, 24, 6);
    decorG.fillStyle(0xfff9f0, 1);
    decorG.fillEllipse(shX + 115, shY - 10, 38, 18);
    decorG.fillStyle(0xe8c480, 1);
    decorG.fillRoundedRect(shX + 26, shY + 34, 28, 28, 8);
    decorG.fillStyle(0x88b47e, 1);
    decorG.fillEllipse(shX + 95, shY + 50, 36, 18);
    decorG.fillStyle(0xfce7ec, 1);
    decorG.fillEllipse(shX + 142, shY + 50, 30, 16);
  }

  // Lo-Fi Vinyl Corner on far left
  if (furniture.includes('furn_vinyl')) {
    const vx = 42;
    const vy = stripY - 40;
    decorG.fillStyle(0x8d6c58, 1);
    decorG.fillRoundedRect(vx, vy + 24, 98, 42, 8);
    decorG.fillStyle(0xf2e4d2, 1);
    decorG.fillRoundedRect(vx + 6, vy + 8, 86, 20, 6);
    decorG.fillStyle(0x2e353d, 1);
    decorG.fillEllipse(vx + 49, vy + 12, 54, 14);
    decorG.fillStyle(0xf2b6c1, 1);
    decorG.fillEllipse(vx + 49, vy + 12, 18, 5);
    decorG.lineStyle(2, PALETTE.INK, 0.5);
    decorG.strokeRoundedRect(vx, vy + 24, 98, 42, 8);
    // Floating music note accents
    const note = scene.add.text(vx + 72, vy - 18, '♪', {
      fontFamily: 'Fredoka, sans-serif',
      fontSize: '22px',
      color: '#D88296',
    });
    container.add(note);
    scene.tweens.add({
      targets: note,
      y: note.y - 12,
      alpha: 0.35,
      duration: 1800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  // Paper Pendant Lanterns overhead
  if (furniture.includes('furn_lanterns')) {
    [220, 660, 1080].forEach((lx) => {
      decorG.lineStyle(2.5, PALETTE.INK_SOFT, 0.7);
      decorG.lineBetween(lx, 0, lx, 82);
      decorG.fillStyle(0xffe8a3, 0.25);
      decorG.fillCircle(lx, 104, 42);
      decorG.fillStyle(0xfdf2d0, 1);
      decorG.fillEllipse(lx, 102, 46, 36);
      decorG.lineStyle(2, 0xc79a56, 0.8);
      decorG.strokeEllipse(lx, 102, 46, 36);
      decorG.lineBetween(lx - 21, 102, lx + 21, 102);
      decorG.fillStyle(0xb69573, 1);
      decorG.fillRect(lx - 9, 82, 18, 5);
    });
  }

  // Potted Monstera far left
  if (plants.includes('plant_monstera')) {
    const px = 90;
    const py = heightLimit - 16;
    decorG.fillStyle(0xd59672, 1);
    decorG.fillRoundedRect(px - 26, py - 42, 52, 42, 10);
    decorG.fillStyle(0x63995b, 1);
    decorG.fillEllipse(px - 18, py - 68, 36, 26);
    decorG.fillStyle(0x78b06f, 1);
    decorG.fillEllipse(px + 18, py - 74, 34, 24);
    decorG.fillStyle(0x52824b, 1);
    decorG.fillEllipse(px, py - 92, 34, 28);
    decorG.lineStyle(2, PALETTE.INK, 0.55);
    decorG.strokeRoundedRect(px - 26, py - 42, 52, 42, 10);
  }

  // Mini Bonsai Pine on left counter corner
  if (plants.includes('plant_bonsai')) {
    const bx = 180;
    const by = heightLimit - 14;
    decorG.fillStyle(0x8d6951, 1);
    decorG.fillRoundedRect(bx - 24, by - 22, 48, 22, 8);
    decorG.lineStyle(7, 0x70513d, 1);
    decorG.lineBetween(bx, by - 22, bx + 6, by - 58);
    decorG.lineBetween(bx + 3, by - 42, bx - 16, by - 54);
    decorG.fillStyle(0x5d8d55, 1);
    decorG.fillEllipse(bx + 10, by - 64, 42, 22);
    decorG.fillStyle(0x78ab6f, 1);
    decorG.fillEllipse(bx - 16, by - 56, 30, 18);
  }

  // Blossom Branch Vase on right corner
  if (plants.includes('plant_sakura_vase')) {
    const sx = 1170;
    const sy = heightLimit - 14;
    decorG.fillStyle(0xfff9f0, 1);
    decorG.fillRoundedRect(sx - 18, sy - 54, 36, 54, 14);
    decorG.lineStyle(2, PALETTE.INK, 0.5);
    decorG.strokeRoundedRect(sx - 18, sy - 54, 36, 54, 14);
    decorG.lineStyle(4, 0x7f5b4a, 1);
    decorG.lineBetween(sx - 2, sy - 52, sx - 24, sy - 118);
    decorG.lineBetween(sx + 2, sy - 52, sx + 22, sy - 108);
    [
      [sx - 22, sy - 112],
      [sx - 6, sy - 92],
      [sx + 20, sy - 102],
      [sx + 8, sy - 78],
      [sx - 30, sy - 86],
    ].forEach(([bx, by]) => {
      decorG.fillStyle(0xf5bcc8, 1);
      decorG.fillCircle(bx, by, 10);
      decorG.fillStyle(0xfce7ec, 1);
      decorG.fillCircle(bx - 2, by - 2, 5);
    });
  }

  container.add(decorG);
}

export class TitleScene extends Phaser.Scene {
  constructor() {
    super('TitleScene');
  }

  init(data) {
    this.app = data.app;
  }

  create() {
    const W = GAME_CONFIG.WIDTH;
    const H = GAME_CONFIG.HEIGHT;

    // Warm cream background below counter
    this.cameras.main.setBackgroundColor('#FFF9F0');

    this.bgContainer = this.add.container(0, 0);
    drawCafeBackdrop(this, this.bgContainer, this.app.saveData, 470);

    // Cozy wooden counter shelf
    const counter = this.add.graphics();
    counter.fillStyle(PALETTE.WOOD_COUNTER, 1);
    counter.fillRect(0, 470, W, H - 470);
    counter.fillStyle(PALETTE.WOOD_TOP, 1);
    counter.fillRect(0, 460, W, 24);
    counter.lineStyle(3, PALETTE.BEIGE_DARK, 0.7);
    counter.lineBetween(0, 460, W, 460);
    counter.lineBetween(0, 484, W, 484);

    // Soft floating sakura petals / tea leaves
    this.petals = [];
    for (let i = 0; i < 16; i += 1) {
      const isLeaf = i % 3 === 0;
      const p = this.add.ellipse(
        Math.random() * W,
        Math.random() * H,
        isLeaf ? 14 : 11,
        isLeaf ? 7 : 8,
        isLeaf ? 0x9ec792 : 0xf6c1cd,
        0.72
      );
      p.speedY = 0.28 + Math.random() * 0.4;
      p.sway = Math.random() * Math.PI * 2;
      this.petals.push(p);
    }

    // Load all 12 kawaii character SVGs and render a charming peeking row!
    this.paradeContainer = this.add.container(0, 0);
    preloadCharacterTextures(this, () => {
      if (!this.sys || !this.sys.isActive()) return;
      const sample = [
        CHARACTERS[0], CHARACTERS[1], CHARACTERS[2], CHARACTERS[4],
        CHARACTERS[5], CHARACTERS[9], CHARACTERS[10],
      ];
      sample.forEach((ch, idx) => {
        const px = 140 + idx * 168;
        const img = this.add.image(px, 412, `char_${ch.id}_happy`).setScale(0.72);
        this.paradeContainer.add(img);
        this.tweens.add({
          targets: img,
          y: img.y - 8,
          duration: 1300 + idx * 120,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      });
    });

    // Logo SVG rendered crisp on top center
    const logoKey = 'komorebi_logo';
    if (!this.textures.exists(logoKey)) {
      const logoImg = new Image();
      logoImg.onload = () => {
        if (!this.textures.exists(logoKey)) {
          this.textures.addImage(logoKey, logoImg);
        }
        if (this.sys && this.sys.isActive()) {
          this.add.image(W / 2, 166, logoKey).setScale(1.04);
        }
      };
      logoImg.src = './assets/logo.svg';
    } else {
      this.add.image(W / 2, 166, logoKey).setScale(1.04);
    }

    // Subtitle line (clean unboxed text)
    this.add.text(
      W / 2,
      276,
      `Day ${this.app.saveData.day}  ·  ${this.app.saveData.coins} Coins  ·  ${this.app.saveData.discoveredSecrets.length}/10 Secret Drinks Found`,
      {
        fontFamily: 'Nunito, ui-rounded, sans-serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#465A48',
      }
    ).setOrigin(0.5);

    // Primary Start / Continue Button
    const hasProgress = this.app.saveData.day > 1 || this.app.saveData.totalServed > 0;
    this.makeButton(W / 2, 548, 280, 66, hasProgress ? `Continue Day ${this.app.saveData.day}` : 'Open the Tea Bar', 0x67945f, '#FFFFFF', () => {
      sound.unlock();
      sound.playClick();
      this.app.startDay();
    });

    // Secondary action row along the counter
    this.makeButton(W / 2 - 285, 636, 178, 48, 'Recipe Book', 0xfff9f0, '#2E3E31', () => {
      sound.unlock();
      sound.playClick();
      this.app.openRecipeBook();
    }, 0xd9c2a8);

    this.makeButton(W / 2 - 95, 636, 178, 48, 'Cafe & Shop', 0xfff9f0, '#2E3E31', () => {
      sound.unlock();
      sound.playClick();
      this.app.openShop('decor');
    }, 0xd9c2a8);

    this.makeButton(W / 2 + 95, 636, 178, 48, '12 Regulars', 0xfff9f0, '#2E3E31', () => {
      sound.unlock();
      sound.playClick();
      this.app.openCharacters();
    }, 0xd9c2a8);

    this.makeButton(W / 2 + 285, 636, 178, 48, 'New Game', 0xfce7ec, '#723B48', () => {
      sound.unlock();
      sound.playClick();
      this.app.confirmNewGame();
    }, 0xe5b2be);

    this.makeButton(W - 110, 42, 162, 38, 'Mobile View', 0xfff9f0, '#2E3E31', () => {
      sound.unlock();
      sound.playClick();
      this.app.switchViewMode('mobile');
    }, 0xd9c2a8);
    this.makeButton(W - 110, 42, 162, 38, 'Mobile View', 0xfff9f0, '#2E3E31', () => {
      sound.unlock();
      sound.playClick();
      this.app.switchViewMode('mobile');
    }, 0xd9c2a8);

    this.makeButton(120, 42, 198, 38, 'Buy Me a Coffee', 0xebb04e, '#2E3E31', () => {
      sound.unlock();
      sound.playClick();
      window.open('https://buymeacoffee.com/sancodev', '_blank', 'noopener,noreferrer');
    }, 0xc47f20);

    // Listen for decor updates from shop so the title backdrop refreshes live!
    this.events.on('refresh-decor', () => {
      if (this.bgContainer) {
        drawCafeBackdrop(this, this.bgContainer, this.app.saveData, 470);
      }
    });
  }

  makeButton(x, y, w, h, label, fillColor, textColor, onClick, strokeColor = 0x3b6038) {
    const container = this.add.container(x, y);
    const bg = this.add.graphics();
    const drawBg = (hover = false) => {
      bg.clear();
      bg.fillStyle(0x2e3e31, 0.14);
      bg.fillRoundedRect(-w / 2, -h / 2 + 5, w, h, 20);
      bg.fillStyle(fillColor, 1);
      bg.fillRoundedRect(-w / 2, -h / 2 + (hover ? 1 : 0), w, h, 20);
      bg.lineStyle(3, strokeColor, 1);
      bg.strokeRoundedRect(-w / 2, -h / 2 + (hover ? 1 : 0), w, h, 20);
    };
    drawBg(false);

    const text = this.add.text(0, 0, label, {
      fontFamily: 'Fredoka, Nunito, sans-serif',
      fontSize: h >= 60 ? '25px' : '19px',
      fontStyle: 'bold',
      color: textColor,
    }).setOrigin(0.5);

    container.add([bg, text]);
    container.setSize(w, h);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerover', () => {
      drawBg(true);
      this.tweens.add({ targets: container, scale: 1.03, duration: 110 });
    });
    container.on('pointerout', () => {
      drawBg(false);
      this.tweens.add({ targets: container, scale: 1, duration: 110 });
    });
    container.on('pointerdown', () => {
      this.tweens.add({ targets: container, scale: 0.96, duration: 70, yoyo: true });
      onClick();
    });
    return container;
  }

  update() {
    const W = GAME_CONFIG.WIDTH;
    const H = GAME_CONFIG.HEIGHT;
    for (const p of this.petals) {
      p.y += p.speedY;
      p.sway += 0.018;
      p.x += Math.sin(p.sway) * 0.45;
      p.rotation += 0.008;
      if (p.y > H + 16) {
        p.y = -16;
        p.x = Math.random() * W;
      }
    }
  }
}

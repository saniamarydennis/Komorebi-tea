# Komorebi Tea — Cozy Matcha Maker

**Komorebi Tea** is a cozy 2D HTML5 Matcha Maker game built with vanilla JavaScript and **Phaser 3** (zero build step required — pure static files ready for GitHub Pages and itch.io).

Serve 12 original kawaii regulars in a sunlit matcha bar, whisk ceremonial powder into velvety microfoam, unlock new ingredients and secret menu recipes, and customize your cafe with furniture, wallpaper, flooring, and decorative plants that boost customer patience and tips.

---

## Features

- **Hands-On Drink Crafting**: Pick an iced glass or ceramic hot mug (with optional Large upgrade), add ice cubes, scoop single or double matcha, **whisk** in the interactive bamboo chawan bowl mini-game, pour milk (Whole, Oat, Almond, Soy), pump sweetener (0% / 25% / 50% / 100%), and finish with toppings (Whipped Cream, Vanilla Foam, Strawberry Foam, Tapioca Boba, Yuzu Drizzle).
- **Day Timer & Daily Rent**: Run a 3-minute day (extendable with upgrades), with a visible progress bar, closing warnings, Pause button (`P` or `Esc`), end-of-day earnings summary, gradually rising rent, and 1 mercy grace day before Game Over.
- **12 Original Kawaii Characters**: Mochi (bamboo panda), Yuzu (sparky fox), Sora (cloud spirit), Hana (florist), Kuro (rainy frog), Boba (capybara baker), Lumi (lantern spirit), Piko (skater bunny), Taro (bookworm owl), Nori (onigiri mascot), Kiki (vinyl cat), and Ren (painter) — each generated as crisp SVG sprites with **happy**, **neutral**, and **upset** expressions, unique personalities, favorite drinks, patience levels, and tip generosity.
- **Cafe Customization Shop**: Buy and equip **wallpaper**, **flooring**, **furniture**, and **decorative plants** that visibly transform the cafe backdrop and grant passive boosts (+patience %, +tips %, +drink value %).
- **Recipe Book Journal & Secret Menu**: Inspect unlocked classic drinks, browse special ingredients, and discover 7 hidden **Secret Menu** recipes by experimenting with drink combinations for bonus coins.
- **Separate Mobile & Desktop Editions**: Automatically detects phones/narrow touch screens and loads a dedicated large-text, full-screen **Mobile Edition** (`src/mobileView.js`) with native Retina typography and step-tabbed thumb controls instead of shrinking the 16:9 canvas. Desktop players get the full **1280×720 Phaser 3 canvas**, and anyone can switch between views anytime from the Title Screen or Pause Menu while keeping their exact save.
- **Procedural Lo-Fi Music & SFX**: Original Web Audio API soft Rhodes/kalimba loop and tactile foley sounds (100% CC0 / commercial-use safe, works offline).
- **Auto-Save**: Saves current day, coins, upgrades, cafe decor, discovered secret recipes, and audio settings in `localStorage`.

---

## Controls

| Action | Desktop (Mouse / Keyboard) | Mobile (Touch) |
| --- | --- | --- |
| Pick cup, ice, matcha, milk, sweetness, topping | Click tiles | Tap tiles |
| Whisking mini-game | Click & swirl over the bowl (or tap repeatedly) | Drag & swirl over the bowl (or tap repeatedly) |
| Pour whisked matcha | Click **Pour Matcha** | Tap **Pour Matcha** |
| Serve drink | Click **Serve Drink** or drag the finished cup up to the customer | Tap **Serve Drink** or drag the cup upward |
| Pause / Resume | Click **Pause**, or press `P` / `Esc` | Tap **Pause** |
| Browse Recipes | Click **Recipes** (freezes timer while open) | Tap **Recipes** |

---

## Project Structure

```text
index.html                  # Game entry point & accessible modal UI shell
styles.css                  # Cozy pastel styling for canvas frame & overlays
assets/
  logo.svg                  # Original Komorebi Tea vector logo
  vendor/
    phaser.min.js           # Self-hosted Phaser 3.88.2 (no CDN required)
src/
  main.js                   # Device router, Phaser boot & modal UI controller
  device.js                 # Automatic mobile/desktop detection & manual override
  mobileView.js             # Dedicated large-text, thumb-friendly Mobile Edition
  config.js                 # Palette, canvas size, ingredient metadata
  audio.js                  # Procedural lo-fi music & foley SFX engine
  characters.js             # 12 original kawaii SVG character generators
  orders.js                 # Order generator & ticket formatting
  drinkBuilder.js           # Drink state machine & whisk/pour helpers
  scoring.js                # Accuracy, speed, coins, tips & streak logic
  dayTimer.js               # Day clock, pause & closing transitions
  economy.js                # Daily rent scaling & grace day settlement
  recipes.js                # Recipe book & secret menu discovery logic
  shop.js                   # Ingredients, tools & cafe decor shop catalog
  save.js                   # localStorage persistence & day-start snapshot
  scenes/
    TitleScene.js           # Animated cafe title screen & decor renderer
    GameScene.js            # Main drink-making gameplay scene
README.md
.gitignore
```

---

## Running Locally (Zero Build Step)

Because browsers block ES module imports from `file://`, serve the folder with any static HTTP server:

```bash
# Python 3
python3 -m http.server 8000

# or Node (if installed)
npx serve .
```

Then open `http://localhost:8000`.

---

## Push to GitHub & Enable GitHub Pages

1. Create a new empty repository on GitHub (e.g., `komorebi-tea`).
2. Initialize git locally (if not already) and push:
   ```bash
   git init
   git add index.html styles.css assets src README.md .gitignore
   git commit -m "Initial release of Komorebi Tea"
   git branch -M main
   git remote add origin https://github.com/<your-username>/komorebi-tea.git
   git push -u origin main
   ```
3. On GitHub, go to **Settings → Pages**.
4. Under **Build and deployment → Source**, choose **Deploy from a branch**.
5. Select branch **`main`** and folder **`/ (root)`**, then click **Save**.
6. Wait ~1–2 minutes. Your game will be live at:
   `https://<your-username>.github.io/komorebi-tea/`

*(All paths in `index.html` are relative `./...`, so it works cleanly in a GitHub Pages subfolder!)*

---

## Zip & Upload to itch.io (HTML5)

1. Make sure **`index.html` is at the root of the zip** (do NOT zip the outer parent folder!).
   From inside the project directory:
   ```bash
   zip -r komorebi-tea.zip index.html styles.css assets src README.md
   ```
   Verify with `unzip -l komorebi-tea.zip` that `index.html` appears at the top level (not `folder/index.html`).
2. On itch.io, click **Upload new project**.
3. Fill in Title (**Komorebi Tea**), Short Description, and Genre (**Simulation** / **Cozy**).
4. Set **Kind of project** to **HTML**.
5. Upload `komorebi-tea.zip` and check **"This file will be played in the browser"**.
6. Under **Embed options**:
   - **Viewport dimensions**: **`1280` × `720`** (16:9 landscape)
   - Check **"Mobile friendly"**
   - Check **"Fullscreen button"** (recommended)
   - Leave **"Auto-start on page load"** checked or unchecked (both work nicely; audio unlocks safely on first click/tap).
7. Save & publish!

---

## Suggested itch.io Pricing & Store Checklist

### Pricing Suggestion
- **Recommended Launch**: **Free / Pay-What-You-Want ($0 minimum, $3–$5 suggested)** to build ratings, cozy game community shares, and wishlist momentum.
- **Later Paid Edition (optional)**: Once you add seasonal events or more characters, **$2.99–$4.99** fits cozy coffee/tea sim browser games well (keep a free demo playable in-browser!).

### Cover Image Checklist (`630×500 px`, PNG or JPG)
- [ ] Show the **Komorebi Tea** logo cleanly in the upper third.
- [ ] Feature 3–4 of your cutest regulars (e.g., Mochi, Yuzu, Kuro, Nori) smiling brightly.
- [ ] Highlight a layered iced strawberry-foam matcha latte in the foreground.
- [ ] Use the warm sunlit matcha green, cream, blush pink, and beige palette.
- [ ] Keep text large enough to read at small thumbnail size on itch.io search results.

### Screenshot Checklist (`1280×720 px`, 4–5 shots)
- [ ] **Title Screen**: Sunlit cafe window, logo, drifting petals, and bobbing regulars.
- [ ] **Active Drink Crafting**: Mid-whisk moment with bamboo whisk, emerald foam, and live order bubble checklist.
- [ ] **Secret Recipe Discovery**: Golden toast banner + happy customer reaction with hearts/coins popup.
- [ ] **Cafe Customization Shop**: Decor tab showing unlocked wallpaper, plants, lanterns, and passive boost totals.
- [ ] **Recipe Journal & 12 Regulars**: Clean shot showcasing all distinct SVG characters and recipe cards.

---

## Credits & License

- **Game Code & Design**: Original work created for Komorebi Tea.
- **Characters & Logo**: Original procedural SVG vector art generated in code.
- **Audio**: Original procedural Web Audio API synthesizer (`src/audio.js`) — CC0 / commercial use allowed.
- **Engine**: [Phaser 3](https://phaser.io/) v3.88.2 (MIT License), vendored in `assets/vendor/phaser.min.js`.
- **Fonts**: [Fredoka](https://fonts.google.com/specimen/Fredoka) & [Nunito](https://fonts.google.com/specimen/Nunito) via Google Fonts (SIL Open Font License), with rounded system fallbacks offline.

### License
Released under the **MIT License** — you are free to modify, host, and publish this game (including commercially on itch.io).

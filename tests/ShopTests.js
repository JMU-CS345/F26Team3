// tests/ShopTests.js
const fs = require("fs");
const path = require("path");

// ---------- p5 / sketch.js stubs ----------
let now = 0;
let lastCursor = null;

function installGlobals() {
  globalThis.canvasWidth = 1000;
  globalThis.canvasHeight = 600;
  globalThis.width = 1000;
  globalThis.height = 600;
  globalThis.mouseX = 0;
  globalThis.mouseY = 0;
  globalThis.CENTER = "center";
  globalThis.HAND = "hand";

  const noop = () => {};
  [
    "push", "pop", "noStroke", "noFill", "fill", "stroke", "strokeWeight",
    "rect", "text", "textFont", "textAlign", "textSize", "background", "drawImg",
  ].forEach((fn) => (globalThis[fn] = noop));

  globalThis.cursor = (c) => { lastCursor = c; };
  globalThis.millis = () => now;

  // potion images are loaded in sketch.js; strings are enough here
  ["fireball", "ignite", "flamethrower", "traumatize", "daze",
   "brainBash", "iceStorm", "frostbite", "icicle"].forEach((n) => (globalThis[n] = n));
}

function loadShopClass() {
  const src = fs.readFileSync(path.resolve(__dirname, "../src/shop.js"), "utf8");
  return new Function(src + "\nreturn Shop;")();
}

// ---------- fake player (same contract as character) ----------
function makePlayer(coins = 0) {
  return {
    wallet: coins,
    inventory: [],
    getCoins() { return this.wallet; },
    removeCoins(v) { this.wallet -= v; },
    addSpell(id) {
      if (this.inventory.includes(id)) return false;
      this.inventory.push(id);
      return true;
    },
  };
}

// center point of a potion button
const center = (p) => ({ x: p.x + p.w / 2, y: p.y + p.h / 2 });

describe("Shop", () => {
  let Shop, shop, player;

  beforeAll(() => {
    installGlobals();
    Shop = loadShopClass();
  });

  beforeEach(() => {
    now = 0;
    lastCursor = null;
    globalThis.mouseX = 0;
    globalThis.mouseY = 0;
    shop = new Shop();
    player = makePlayer(100);
  });

  const potion = (name) => shop.potions.find((p) => p.name === name);

  // ---------- layout ----------
  describe("grid layout", () => {
    it("has 9 potions", () => {
      expect(shop.potions.length).toBe(9);
    });

    it("arranges potions in a 3x3 grid", () => {
      const xs = [...new Set(shop.potions.map((p) => p.x))];
      const ys = [...new Set(shop.potions.map((p) => p.y))];
      expect(xs.length).toBe(3);
      expect(ys.length).toBe(3);
    });

    it("centers the grid horizontally", () => {
      const left = Math.min(...shop.potions.map((p) => p.x));
      const right = Math.max(...shop.potions.map((p) => p.x + p.w));
      expect(left).toBe(canvasWidth - right);
    });

    it("fits inside the canvas", () => {
      shop.potions.forEach((p) => {
        expect(p.x).toBeGreaterThanOrEqual(0);
        expect(p.y).toBeGreaterThanOrEqual(0);
        expect(p.x + p.w).toBeLessThanOrEqual(canvasWidth);
        expect(p.y + p.h).toBeLessThanOrEqual(canvasHeight);
      });
    });

    it("has no overlapping buttons", () => {
      for (let i = 0; i < shop.potions.length; i++) {
        for (let j = i + 1; j < shop.potions.length; j++) {
          const a = shop.potions[i], b = shop.potions[j];
          const overlap =
            a.x < b.x + b.w && a.x + a.w > b.x &&
            a.y < b.y + b.h && a.y + a.h > b.y;
          expect(overlap).toBe(false);
        }
      }
    });

    it("does not overlap the exit button", () => {
      const e = shop.exitBtn;
      shop.potions.forEach((p) => {
        const overlap =
          p.x < e.x + e.w && p.x + p.w > e.x &&
          p.y < e.y + e.h && p.y + p.h > e.y;
        expect(overlap).toBe(false);
      });
    });
  });

  // ---------- data ----------
  describe("potion data", () => {
    it("gives each potion a unique spell id from 1 to 9", () => {
      const ids = shop.potions.map((p) => p.spell).sort((a, b) => a - b);
      expect(ids).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    });

    it("prices tier 1 at 5, tier 2 at 10, tier 3 at 15", () => {
      ["Fireball", "Traumatize", "Ice Storm"].forEach((n) => expect(potion(n).price).toBe(5));
      ["Ignite", "Daze", "Frostbite"].forEach((n) => expect(potion(n).price).toBe(10));
      ["Flamethrower", "Brain Bash", "Icicle"].forEach((n) => expect(potion(n).price).toBe(15));
    });

    it("gives every potion an image", () => {
      shop.potions.forEach((p) => expect(p.img).toBeTruthy());
    });
  });

  // ---------- hit testing ----------
  describe("hit testing", () => {
    it("finds the potion under the mouse", () => {
      shop.potions.forEach((p) => {
        const c = center(p);
        expect(shop.getPotionAt(c.x, c.y)).toBe(p);
      });
    });

    it("returns null in the gap between buttons", () => {
      const a = shop.potions[0];
      expect(shop.getPotionAt(a.x + a.w + shop.gap / 2, a.y + a.h / 2)).toBeNull();
    });

    it("returns null outside the grid", () => {
      expect(shop.getPotionAt(5, 5)).toBeNull();
    });

    it("detects the exit button", () => {
      const e = shop.exitBtn;
      expect(shop.isOverExit(e.x + 1, e.y + 1)).toBe(true);
      expect(shop.isOverExit(e.x - 5, e.y + 1)).toBe(false);
    });
  });

  // ---------- buying ----------
  describe("choosePotion", () => {
    it("adds the spell and charges the price on success", () => {
      shop.choosePotion(player, potion("Fireball"));
      expect(player.inventory).toEqual([1]);
      expect(player.getCoins()).toBe(95);
      expect(shop.message.success).toBe(true);
    });

    it("charges the correct price for every potion", () => {
      shop.potions.forEach((p) => {
        const buyer = makePlayer(100);
        shop.choosePotion(buyer, p);
        expect(buyer.getCoins()).toBe(100 - p.price);
        expect(buyer.inventory).toEqual([p.spell]);
      });
    });

    it("allows a purchase with exactly enough coins", () => {
      player.wallet = 5;
      shop.choosePotion(player, potion("Fireball"));
      expect(player.getCoins()).toBe(0);
      expect(player.inventory).toEqual([1]);
      expect(shop.message.success).toBe(true);
    });

    it("refuses when the player is one coin short", () => {
      player.wallet = 14;
      shop.choosePotion(player, potion("Icicle"));
      expect(player.inventory).toEqual([]);
      expect(player.getCoins()).toBe(14);
      expect(shop.message.success).toBe(false);
      expect(shop.message.failText).toBe("Not enough coins!");
    });

    it("refuses a spell the player already owns and does not charge", () => {
      shop.choosePotion(player, potion("Daze"));
      const coinsAfterFirst = player.getCoins();
      shop.message = null;

      shop.choosePotion(player, potion("Daze"));
      expect(player.inventory).toEqual([5]);
      expect(player.getCoins()).toBe(coinsAfterFirst);
      expect(shop.message.success).toBe(false);
      expect(shop.message.failText).toBe("You already own this spell!");
    });

    it("shows which potion the message is about", () => {
      shop.choosePotion(player, potion("Frostbite"));
      expect(shop.message.potion).toBe(potion("Frostbite"));
    });

    it("lets the player buy several different spells until coins run out", () => {
      player.wallet = 15;
      shop.choosePotion(player, potion("Fireball"));   // 5
      shop.message = null;
      shop.choosePotion(player, potion("Ignite"));     // 10
      shop.message = null;
      shop.choosePotion(player, potion("Traumatize")); // needs 5, has 0
      expect(player.inventory).toEqual([1, 2]);
      expect(player.getCoins()).toBe(0);
      expect(shop.message.success).toBe(false);
    });
  });

  // ---------- clicks ----------
  describe("handleClick", () => {
    it("buys the potion that was clicked", () => {
      const c = center(potion("Ice Storm"));
      shop.handleClick(c.x, c.y, player);
      expect(player.inventory).toEqual([7]);
      expect(player.getCoins()).toBe(95);
    });

    it("does nothing when clicking empty space", () => {
      shop.handleClick(5, 5, player);
      expect(player.inventory).toEqual([]);
      expect(player.getCoins()).toBe(100);
      expect(shop.message).toBeNull();
    });

    it("only dismisses the popup when clicked while it is showing", () => {
      shop.showMessage(potion("Fireball"), true);
      const c = center(potion("Icicle"));
      shop.handleClick(c.x, c.y, player);
      expect(shop.message).toBeNull();
      expect(player.inventory).toEqual([]);   // the click did not buy Icicle
      expect(player.getCoins()).toBe(100);
    });
  });

  // ---------- popup timing ----------
  describe("confirmation popup", () => {
    const duration = () => shop.message.duration ?? shop.messageDuration;

    it("stays visible before the duration has elapsed", () => {
      shop.showMessage(potion("Fireball"), true);
      now = duration() - 1;
      shop.drawMessage();
      expect(shop.message).not.toBeNull();
    });

    it("returns to the shop after the duration has elapsed", () => {
      shop.showMessage(potion("Fireball"), true);
      now = duration() + 1;
      shop.drawMessage();
      expect(shop.message).toBeNull();
    });

    it("measures the duration from when the popup appeared", () => {
      now = 5000;
      shop.showMessage(potion("Fireball"), true);
      expect(shop.message.start).toBe(5000);
    });
  });

  // ---------- drawing ----------
  describe("drawing", () => {
    it("draws the shop without errors", () => {
      expect(() => shop.drawShop(player)).not.toThrow();
    });

    it("draws the shop with a popup showing without errors", () => {
      shop.showMessage(potion("Fireball"), false);
      expect(() => shop.drawShop(player)).not.toThrow();
    });

    it("shows a hand cursor when hovering a potion", () => {
      const c = center(potion("Fireball"));
      globalThis.mouseX = c.x;
      globalThis.mouseY = c.y;
      shop.drawShop(player);
      expect(lastCursor).toBe("hand");
    });

    it("does not show a hand cursor while the popup is showing", () => {
      const c = center(potion("Fireball"));
      globalThis.mouseX = c.x;
      globalThis.mouseY = c.y;
      shop.showMessage(potion("Fireball"), true);
      shop.drawShop(player);
      expect(lastCursor).toBeNull();
    });
  });
});
class Shop {
  constructor(coin) {
    // exit button rectangle (canvas coordinates)
    this.exitBtn = { x: 880, y: 20, w: 100, h: 40 };

    // potion grid layout
    this.btnSize = 140;
    this.gap = 15;
    this.gridTop = 120;

    this.coin = coin;

    // 3x3 grid: row 1 = fire, row 2 = ice, row 3 = mind
    // (images are loaded in sketch.js before the Shop is created)
    // in the constructor: add prices + spell ids, and message state
  this.potions = [
    { name: "Ignite",       img: ignite,       price: 5, spell: 1 },
    { name: "Fireball",     img: fireball,     price: 10,  spell: 2 },
    { name: "Flamethrower", img: flamethrower, price: 15, spell: 3 },
    { name: "Traumatize",   img: traumatize,   price: 5,  spell: 4 },
    { name: "Brain Bash",   img: brainBash,    price: 10, spell: 5 },
    { name: "Daze",         img: daze,         price: 15, spell: 6 },
    { name: "Frostbite",    img: frostbite,    price: 5, spell: 7 },
    { name: "Icicle",       img: icicle,       price: 10, spell: 8 },
    { name: "Ice Storm",    img: iceStorm,     price: 15,  spell: 9 },
  ];

  this.message = null;          // { potion, success, start } while the screen is showing
  this.messageDuration = 10000;  // ms before it returns to the shop automatically

    // give each potion its button rectangle
    const gridW = 3 * this.btnSize + 2 * this.gap;
    const startX = (canvasWidth - gridW) / 2;
    this.potions.forEach((p, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      p.x = startX + col * (this.btnSize + this.gap);
      p.y = this.gridTop + row * (this.btnSize + this.gap);
      p.w = this.btnSize;
      p.h = this.btnSize;
    });
  }

drawShop(smiski) {
  background(149, 202, 114);

  push();
  textFont('Georgia');
  textAlign(CENTER, CENTER);
  fill(75, 1, 80);
  textSize(40);
  text('"Potions give you Power" - POP-Mart', width / 2, 40);

  textSize(20);
  text("          5 coins                  10 coins                  15 coins          ", width/2, 80)

  textSize(30);
  fill(255, 255, 255);
  text(": " + smiski.getCoins(), 100, 80);

  drawImg(this.coin, 0, 30, 100, 100);

  // exit button
  const b = this.exitBtn;
  const hovering = !this.message && this.isOverExit(mouseX, mouseY);
  fill(hovering ? 200 : 150, 40, 40);
  rect(b.x, b.y, b.w, b.h, 8);
  fill(255);
  textSize(22);
  text("Exit", b.x + b.w / 2, b.y + b.h / 2);
  pop();

  this.drawPotionButtons();

  // confirmation screen on top of the shop
  if (this.message) this.drawMessage();
}

drawPotionButtons() {
  let anyHover = false;

  for (const p of this.potions) {
    // no hover effects while the confirmation screen is up
    const hover = !this.message && this.isOverPotion(p, mouseX, mouseY);
    if (hover) anyHover = true;

      // grow the button slightly when hovered
      const grow = hover ? 8 : 0;
      const x = p.x - grow / 2;
      const y = p.y - grow / 2;
      const w = p.w + grow;
      const h = p.h + grow;

      push();
      // button background / border
      noStroke();
      fill(hover ? 235 : 245);
      rect(x - 4, y - 4, w + 8, h + 8, 12);
      pop();

      // potion image
      drawImg(p.img, x, y, w, h);

      // highlight outline on hover
      if (hover) {
        push();
        noFill();
        stroke(75, 1, 80);
        strokeWeight(3);
        rect(x - 4, y - 4, w + 8, h + 8, 12);
        pop();
      }
    }

    if (anyHover) cursor(HAND);
  }

  isOverExit(mx, my) {
    const b = this.exitBtn;
    return mx > b.x && mx < b.x + b.w && my > b.y && my < b.y + b.h;
  }

  isOverPotion(p, mx, my) {
    return mx > p.x && mx < p.x + p.w && my > p.y && my < p.y + p.h;
  }

  // returns the potion under the mouse (or null)
  getPotionAt(mx, my) {
    return this.potions.find(p => this.isOverPotion(p, mx, my)) || null;
  }

  handleClick(mx, my, smiski) {
  // a click while the confirmation screen is showing just dismisses it
  if (this.message) {
    this.message = null;
    return;
  }
  const potion = this.getPotionAt(mx, my);
  if (potion) this.choosePotion(smiski, potion);
}

choosePotion(smiski, potion) {
  // already owned -> can't buy twice
  if (smiski.hasSpell(potion.spell)) {
    this.showMessage(potion, false, "Already owned!");
    return;
  }
  if (smiski.getCoins() < potion.price) {
    this.showMessage(potion, false, "Not enough coins!");
    return;
  }
  smiski.addSpell(potion.spell);
  smiski.removeCoins(potion.price);
  this.showMessage(potion, true);
}

showMessage(potion, success, failText = "Not enough coins!") {
  this.message = { potion, success, failText, start: millis() };
}

drawMessage() {
  const m = this.message;
  if (millis() - m.start > this.messageDuration) {
    this.message = null;
    return;
  }

  const cw = 420, ch = 340;
  const cx = (width - cw) / 2, cy = (height - ch) / 2;

  push();
  // dim the shop behind
  noStroke();
  fill(0, 0, 0, 150);
  rect(0, 0, width, height);

  // card
  fill(255);
  rect(cx, cy, cw, ch, 16);

  textFont('Georgia');
  textAlign(CENTER, CENTER);
  fill(75, 1, 80);
  textSize(32);
  text(m.success ? "Spell added!" : m.failText, width / 2, cy + 45);

  textSize(22);
  text(m.potion.name + " (" + m.potion.price + " coins)", width / 2, cy + 85);
  pop();

  drawImg(m.potion.img, width / 2 - 75, cy + 110, 150, 150);

  push();
  textFont('Georgia');
  textAlign(CENTER, CENTER);
  fill(120);
  textSize(18);
  text("Click anywhere to continue", width / 2, cy + ch - 30);
  pop();
}
}
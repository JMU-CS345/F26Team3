class OverWorld {
  constructor(img, cave, shop, coin) {
    this.img = img;
    this.cave = cave;
    this.shop = shop;
    this.coin = coin;
  }

  drawOverWorld() {
    if (!this.img) return;

    // 200px squares: 5 columns x 3 rows = exactly 1000x600
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 5; col++) {
        drawImg(this.img, col * 200, row * 200, 200, 200);

      }
    }

    push();
    noStroke();
    fill(53, 6, 62);
    rect(350, 25, 300, 30);

    fill(149, 202, 114);
    textSize(20);
    textFont('Georgia');
    textAlign(CENTER, CENTER);
    text("Welcome to the Over World!", 500, 40);

    drawImg(this.cave, 675, 210, 175, 175);
    drawImg(this.shop, 400, 100, 200, 200);

    drawImg(this.cave, 200, 350, 175, 175);

    let label = ": " + smis.getCoins();
let w = 100 + textWidth(label) + 10; // image width + text width + padding

  fill(149, 202, 114);
  noStroke();
  rect(0, 30, w, 100);

  fill(255);
  text(label, 100, 80);
  drawImg(this.coin, 0, 30, 100, 100);

    // Path drawing 
    pop();
  }

  // if smiski is  in the right place, return true.
  inCave(smiski) {
    if (smiski.getPos().x > 250 && smiski.getPos().x < 325 && smiski.getPos().y < 450 && smiski.getPos().y > 400) {
      return true;
    }
    return false;
  }

  shopping(smiski) {
    const pos = smiski.getPos();
    const cx = pos.x + characterSize / 2;  // center of the sprite
    const cy = pos.y + characterSize / 2;

    // door area in canvas coordinates
    return cx > 465 && cx < 510 && cy > 250 && cy < 310;
}

  foundSecret(smiski) {
    if (smiski.getPos().x > 900 && smiski.getPos().x < 1000 && smiski.getPos().y > 0 && smiski.getPos().y < 100) {
      return true;
    }
    return false;
  }
}
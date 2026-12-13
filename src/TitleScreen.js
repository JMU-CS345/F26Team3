class TitleScreen {
  constructor(fire, ice, mind) {
  this.title = true;
  this.btn = { x: 500, y: 400, w: 200, h: 60 };
  this.fire = fire;
  this.ice = ice;
  this.mind = mind;

    window.addEventListener('mousedown', () => {
    if (this.title && this.isHovering()) this.title = false;
    });
  }

  // True when the mouse is over the button
  isHovering() {
    return (
      mouseX > this.btn.x - this.btn.w / 2 &&
      mouseX < this.btn.x + this.btn.w / 2 &&
      mouseY > this.btn.y - this.btn.h / 2 &&
      mouseY < this.btn.y + this.btn.h / 2
    );
  }

  drawTitleScreen() {
    background(149, 202, 114);

    push();
    textFont('Georgia');
    textAlign(CENTER, CENTER);

    fill(75, 1, 80);
    textSize(40);
    text("Smiski's MageQuest", 500, 80);

    textSize(25);
    text("Hello Traveler! ", 500, 150);
    text("This game will allow you to become Smiski Mage on a quest to defeat the evil Iksims", 500, 200);
    text("Once you defeat an Iksims, you can open treasure chests full of coins (and sometimes health!)", 500, 230);
    text("Use coins to buy potions to level up your Smiski Mage and have fun!", 500, 260);

    this.drawPlayButton();
    this.drawFlowers();
    pop();
  }

  drawPlayButton() {
    const hover = this.isHovering();

    // Button body: lighter when hovered
    rectMode(CENTER);
    stroke(75, 1, 80);
    strokeWeight(3);
    fill(hover ? color(150, 40, 160) : color(75, 1, 80));
    rect(this.btn.x, this.btn.y, this.btn.w, this.btn.h, 12);

    // Button label
    noStroke();
    fill(255);
    textSize(28);
    text("Start Quest!", this.btn.x, this.btn.y);

    cursor(hover ? HAND : ARROW);
  }

  mousePressed() {
    if (this.title && this.isHovering()) {
      this.title = false;
    }
  }

  drawFlowers() {
    // fire flowers 
    drawImg(this.fire, 40, 300, 40, 40);
    drawImg(this.fire, 800, 450, 40, 40);
    drawImg(this.fire, 280, 50, 40, 40);
    drawImg(this.fire, 550, 320, 40, 40);

    //ice flowers
    drawImg(this.ice, 150, 500, 40, 40);
    drawImg(this.ice, 650, 150, 40, 40);
    drawImg(this.ice, 875, 300, 40, 40);
    drawImg(this.ice, 5, 30, 40, 40);

    //mind flowers
    drawImg(this.mind, 500, 550, 40, 40);
    drawImg(this.mind, 850, 20, 40, 40);
    drawImg(this.mind, 145, 100, 40, 40);
    drawImg(this.mind, 260, 400, 40, 40);
    drawImg(this.mind, 945, 490, 40, 40);
  }
}
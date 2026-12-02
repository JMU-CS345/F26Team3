class shop {
  constructor() {
    // exit button rectangle (canvas coordinates)
    this.exitBtn = { x: 880, y: 20, w: 100, h: 40 };
  }

  drawShop() {
    background(149, 202, 114);

    push();
    textFont('Georgia');
    textAlign(CENTER, CENTER);
    fill(75, 1, 80);
    textSize(40);
    text("Click around!", width / 2, 80);
    text("(only the exit button works right now)", 500, 130);
    text("Smiski stays here too as emotional support", 500, 180);

    // exit button
    const b = this.exitBtn;
    const hovering = this.isOverExit(mouseX, mouseY);
    fill(hovering ? 200 : 150, 40, 40);
    rect(b.x, b.y, b.w, b.h, 8);
    fill(255);
    textSize(22);
    text("Exit", b.x + b.w / 2, b.y + b.h / 2);
    pop();
  }

  isOverExit(mx, my) {
    const b = this.exitBtn;
    return mx > b.x && mx < b.x + b.w && my > b.y && my < b.y + b.h;
  }
}
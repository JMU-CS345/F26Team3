class Secret {
    constructor(fire, ice, mind) {
        this.message;
        this.fire = fire;
        this.ice = ice;
        this.mind = mind;
        this.canAdd = true;
    }

    drawSecretMessage() {
        background(149, 202, 114);
        textFont('Georgia');
        textAlign(CENTER, CENTER);
        fill(75, 1, 80);
        textSize(25);

        text("The smiski flower gives me smiski power", 500, 150)
        text("So I dowsed myself in a smiski shower", 500, 175)
        text("I brought myself to the smiski tower", 500, 200)
        text("And sat right down for the smiski hour", 500, 225)
        text("The smiskis glowed and the smiskis showed", 500, 250)
        text("Other smiskis their smiski woes", 500, 275)
        text("The smiski highs and the smiski lows", 500, 300)
        text("And other things a smiski knows", 500, 325)
        text("I glanced upon my smiski flower", 500, 350)
        text("Suddenly feeling smiski sour", 500, 375)
        text("The big world makes a smiski cower", 500, 400)
        text("But a little smiski in this smiski hour", 500, 425)
        text("Still has a bit of smiski power", 500, 450)
        text("-Smiski Sam (The SmisSquad 2026)", 700, 500)
    }

    drawFlowers() {
    // fire flowers 
    drawImg(this.fire, 40, 300, 40, 40);
    drawImg(this.fire, 800, 420, 40, 40);
    drawImg(this.fire, 300, 50, 40, 40);
    drawImg(this.fire, 950, 200, 40, 40);
    

    //ice flowers
    drawImg(this.ice, 150, 500, 40, 40);
    drawImg(this.ice, 650, 50, 40, 40);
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
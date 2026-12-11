class EncounterScreen {
  constructor(fightBackground, width, height, images) {
    this.fightBackground = fightBackground;
    this.width = width;
    this.height = height;
    this.kind = null;
    this.encounter = null;
    this.images = images;
  }

  get isOpen() {
    return this.kind !== null;
  }

  open(kind, encounter) {
    this.kind = kind;
    this.encounter = encounter;
  }

  close() {
    const encounter = this.encounter;
    this.kind = null;
    this.encounter = null;
    return encounter;
  }

  draw() {
    if (!this.isOpen) {
      return;
    }

    drawImg(this.fightBackground, 0, 0, this.width, this.height);
    push();
    noStroke();
    fill(18, 14, 30, 225);
    rect(120, 55, this.width - 240, this.height - 110, 20);
    fill(255, 242, 210);
    textAlign(CENTER, CENTER);
    textSize(34);
    text(
      this.kind === "enemy" ? "Enemy Encounter" : "Chest Encounter",
      this.width / 2,
      110
    );
    drawImg(
      this.encounter.image,
      this.width / 2 - 64,
      155,
      128,
      128
    );
    textSize(20);
    text(
      this.kind === "enemy"
        ? "Fight screen placeholder"
        : "You found a chest!",
      this.width / 2,
      330
    );
    textSize(16);
    text("Press E to return to the dungeon", this.width / 2, 390);
    pop();
  }
}

if (typeof window !== "undefined") {
  window.EncounterScreen = EncounterScreen;
}

class Enemy {
  constructor(image = null, width = 1000) {
    this.image = image;
    this.poison = false;
    this.poisonStacks = 0;
    this.poisonTickDamage = 0;
    this.poisonSpellName = "";
    this.poisonedAtTurn = 0;
    this.subsequentEffects = [];
    const healthBarWidth = 200;
    this.HealthBar = new HealthBar(
      100,
      width - 100 - healthBarWidth,
      50,
      healthBarWidth,
      20
    );
  }

  reset() {
    this.HealthBar.heal(this.HealthBar.maxHealth);
    this.poison = false;
    this.poisonStacks = 0;
    this.poisonTickDamage = 0;
    this.poisonSpellName = "";
    this.poisonedAtTurn = 0;
    this.subsequentEffects = [];
  }
}

if (typeof window !== "undefined") {
  window.Enemy = Enemy;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = Enemy;
}

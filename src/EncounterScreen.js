class EncounterScreen {
  constructor(
    fightBackground,
    width,
    height,
    spellImages = {},
    random = Math.random,
    miniBossImage = null
  ) {
    this.fightBackground = fightBackground;
    this.width = width;
    this.height = height;
    this.spellImages = spellImages;
    this.random = random;
    this.miniBossImage = miniBossImage;
    this.kind = null;
    this.encounter = null;
    this.player = null;
    this.enemy = null;
    this.spells = [];
    this.result = null;
    this.message = "";
    this.phase = "ready";
    this.phaseFrames = 0;
    this.turnNumber = 1;
    this.pendingPlayerSpell = null;
    this.playerShakeFrames = 0;
    this.enemyShakeFrames = 0;
    this.lastEnemySpell = null;
    this.coinsLost = 0;
    this.chestReward = null;
    this.chestLocked = false;
  }

  get isOpen() {
    return this.kind !== null;
  }

  open(kind, encounter, player, enemy) {
    this.kind = kind;
    this.encounter = encounter;
    this.result = null;
    this.message = "";
    this.phase = "ready";
    this.phaseFrames = 0;
    this.turnNumber = 1;
    this.pendingPlayerSpell = null;
    this.coinsLost = 0;
    this.chestReward = null;
    this.chestLocked = false;

    if (kind === "enemy") {
      if (!player || !enemy) {
        throw new Error("Enemy encounters require a player and an enemy.");
      }
      this.player = player;
      this.enemy = enemy;
      this.enemy.setMiniBoss(Boolean(encounter.miniBoss));
      this.enemy.reset();
      this.player.poison = false;
      this.player.poisonStacks = 0;
      this.player.poisonTickDamage = 0;
      this.player.poisonSpellName = "";
      this.player.poisonedAtTurn = 0;
      this.player.subsequentEffects = [];
      this.player.poisonStackEffects = [];
      this.playerShakeFrames = 0;
      this.enemyShakeFrames = 0;
      this.lastEnemySpell = null;
      this.player.HealthBar.x = 70;
      this.player.HealthBar.y = 91;
      this.enemy.HealthBar.x = this.width - 270;
      this.enemy.HealthBar.y = 91;
      this.spells = this.getSpellChoices(player);
    }
  }

  close() {
    const encounter = this.encounter;
    if (this.player) {
      this.player.poison = false;
      this.player.poisonStacks = 0;
      this.player.poisonTickDamage = 0;
      this.player.poisonSpellName = "";
      this.player.poisonedAtTurn = 0;
      this.player.subsequentEffects = [];
      this.player.poisonStackEffects = [];
    }
    if (this.enemy) {
      this.enemy.poison = false;
      this.enemy.poisonStacks = 0;
      this.enemy.poisonTickDamage = 0;
      this.enemy.poisonSpellName = "";
      this.enemy.poisonedAtTurn = 0;
      this.enemy.subsequentEffects = [];
      this.enemy.poisonStackEffects = [];
    }
    this.kind = null;
    this.encounter = null;
    this.player = null;
    this.enemy = null;
    this.spells = [];
    this.result = null;
    this.message = "";
    this.phase = "ready";
    this.phaseFrames = 0;
    this.pendingPlayerSpell = null;
    this.coinsLost = 0;
    this.chestReward = null;
    this.chestLocked = false;
    this.lastEnemySpell = null;
    return encounter;
  }

  getSpellChoices(player) {
    const availableSpells = Array.from(new Set(player.inventory || []))
      .filter((id) => Number.isInteger(id) && id >= 1 && id <= 9);

    for (let index = availableSpells.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(this.random() * (index + 1));
      [availableSpells[index], availableSpells[swapIndex]] = [
        availableSpells[swapIndex],
        availableSpells[index],
      ];
    }

    return availableSpells
      .slice(0, 3)
      .map((id) => EncounterScreen.spellBook[id - 1]);
  }

  castSpell(spellId) {
    if (this.kind !== "enemy" || this.result !== null || this.phase !== "ready") {
      return false;
    }

    const spell = this.spells.find((option) => option.id === spellId);
    if (!spell) {
      return false;
    }

    this.pendingPlayerSpell = spell;
    // poison lasts the whole fight, so reload every stack's tick at the start of each round
    this.refillPoisonTicks(this.enemy);
    this.refillPoisonTicks(this.player);
    // Turn order is always: poison on the enemy ticks, you cast, poison on you ticks
    // (that part is handled in prepareEnemyTurn), then the enemy casts.
    if (this.hasPendingSubsequentDamage(this.enemy)) {
      this.phase = "enemy-poison-impact";
      this.phaseFrames = 0;
    } else {
      this.performPlayerSpell();
    }
    return true;
  }

  castSpellAt(index) {
    const spell = this.spells[index];
    return spell ? this.castSpell(spell.id) : false;
  }

  performPlayerSpell() {
    const spell = this.pendingPlayerSpell;
    this.pendingPlayerSpell = null;
    const damage = this.applySpell(spell, this.enemy, "enemy");
    this.message = `You cast ${spell.name}: ${damage} damage.`;
    if (this.enemy.HealthBar.isDepleted()) {
      this.finish("won");
      return;
    }

    this.phase = "player-impact";
    this.phaseFrames = 0;
  }

  advanceCombat() {
    if (
      this.result !== null ||
      (this.phase !== "player-poison-impact" &&
        this.phase !== "player-impact" &&
        this.phase !== "enemy-poison-impact" &&
        this.phase !== "enemy-impact" &&
        this.phase !== "pending-player-spell")
    ) {
      return;
    }

    if (this.phase === "pending-player-spell") {
      this.phaseFrames++;
      if (this.phaseFrames < EncounterScreen.SHAKE_DURATION_FRAMES) {
        return;
      }
      this.phaseFrames = 0;
      this.performPlayerSpell();
      return;
    }

    this.phaseFrames++;
    const phaseDelay = this.phase.endsWith("poison-impact")
      ? EncounterScreen.DOT_TICK_DELAY_FRAMES
      : EncounterScreen.IMPACT_DELAY_FRAMES;
    if (this.phaseFrames < phaseDelay) {
      return;
    }
    this.phaseFrames = 0;

    if (this.phase === "player-poison-impact") {
      this.tickOngoingDamage(this.player, "player");
      if (this.player.HealthBar.isDepleted()) {
        this.finish("lost");
      } else if (this.hasPendingSubsequentDamage(this.player)) {
        this.phaseFrames = 0;
      } else {
        this.player.poison = false;
        if (this.pendingPlayerSpell) {
          if (this.hasPendingSubsequentDamage(this.enemy)) {
            this.phase = "enemy-poison-impact";
            this.phaseFrames = 0;
          } else {
            this.phase = "pending-player-spell";
            this.phaseFrames = 0;
          }
        } else {
          this.performEnemySpell();
        }
      }
    } else if (this.phase === "player-impact") {
      this.prepareEnemyTurn();
    } else if (this.phase === "enemy-poison-impact") {
      this.tickOngoingDamage(this.enemy, "enemy");
      if (this.enemy.HealthBar.isDepleted()) {
        this.finish("won");
      } else if (this.hasPendingSubsequentDamage(this.enemy)) {
        this.phaseFrames = 0;
      } else {
        this.enemy.poison = false;
        if (this.pendingPlayerSpell) {
          this.phase = "pending-player-spell";
          this.phaseFrames = 0;
        } else {
          this.performEnemySpell();
        }
      }
    } else {
      this.turnNumber++;
      this.phase = "ready";
      this.message = "";
    }
  }

  prepareEnemyTurn() {
    if (this.hasPendingSubsequentDamage(this.player)) {
      this.phase = "player-poison-impact";
      this.phaseFrames = 0;
      return;
    }

    this.performEnemySpell();
  }

  performEnemySpell() {
    this.lastEnemySpell = this.getEnemySpell();
    const damage = this.applySpell(
      this.lastEnemySpell,
      this.player,
      "player",
      this.getEnemyDamageMultiplier()
    );
    this.message = `Enemy cast ${this.lastEnemySpell.name}: ${damage} damage.`;
    if (this.player.HealthBar.isDepleted()) {
      this.finish("lost");
      return;
    }

    this.phase = "enemy-impact";
    this.phaseFrames = 0;
  }

  getEnemyDamageMultiplier() {
    const ownedSpells = Array.from(new Set(this.player.inventory || []));
    const spellCount = ownedSpells.length;
    const additionalSpells = Math.max(0, spellCount - 1);
    const highestTier = ownedSpells.reduce((tier, spellId) => {
      const spellTier = spellId % 3 === 0 ? 3 : spellId % 3;
      return Math.max(tier, spellTier);
    }, 1);
    const tierMultiplier =
      EncounterScreen.ENEMY_TIER_DAMAGE_MULTIPLIERS[highestTier];
    const damageMultiplier =
      tierMultiplier +
      additionalSpells *
        EncounterScreen.ENEMY_DAMAGE_MULTIPLIER_PER_SPELL;
    return Math.ceil(damageMultiplier);
  }

  applySpell(spell, target, targetSide, damageMultiplier = 1) {
    if (spell.damageOverTime) {
      const currentStacks = target.poisonStacks || 0;
      target.poisonStacks = currentStacks + 1;
      target.poisonSpellName = spell.name;
      target.poisonedAtTurn = this.turnNumber;
      const stackEffects = target.poisonStackEffects || [];
      const effect = {
        id: spell.id,
        name: spell.name,
        damagePerTick: Math.ceil(1 * damageMultiplier),
      };
      stackEffects.push(effect);
      target.poisonStackEffects = stackEffects;
      target.subsequentEffects = stackEffects.slice();
      target.poisonTickDamage = stackEffects.length;
      target.poison = true;
      return this.damageTarget(
        target,
        Math.ceil(spell.damage * damageMultiplier),
        targetSide
      );
    }
    return this.damageTarget(
      target,
      Math.ceil(spell.damage * damageMultiplier),
      targetSide
    );
  }

  tickOngoingDamage(target, targetSide) {
    const effects = target.subsequentEffects || [];
    const effect = effects.shift();
    if (!effect) {
      target.poisonTickDamage = 0;
      target.poison = false;
      return 0;
    }

    const actualDamage = this.damageTarget(
      target,
      effect.damagePerTick || 1,
      targetSide
    );
    target.subsequentEffects = effects;
    target.poisonTickDamage = effects.length;
    target.poisonSpellName = effect.name;
    target.poison = this.hasPendingSubsequentDamage(target);
    const targetName = targetSide === "enemy" ? "enemy" : "you";
    this.message =
      `${effect.name || "Ongoing damage"} tick: ` +
      `${actualDamage} damage to ${targetName}.`;
    return actualDamage;
  }

  // Reloads the tick queue from every active poison stack. Ticking consumes the queue,
  // so without this a stack would only ever deal damage once.
  refillPoisonTicks(target) {
    const stacks = target.poisonStackEffects || [];
    target.subsequentEffects = stacks.slice();
    target.poisonTickDamage = stacks.length;
    target.poison = stacks.length > 0;
  }

  hasPendingSubsequentDamage(target) {
    return (target.subsequentEffects || []).length > 0;
  }

  damageTarget(target, amount, targetSide) {
    const healthBefore = target.HealthBar.currentHealth;
    target.HealthBar.damage(amount);
    if (target.HealthBar.currentHealth < healthBefore) {
      this.triggerShake(targetSide);
    }
    return healthBefore - target.HealthBar.currentHealth;
  }

  // Turns a 0-1 roll into a spell tier (1 = low, 2 = mid, 3 = high) using
  // EncounterScreen.ENEMY_TIER_WEIGHTS. The weights don't have to add up to 100.
  pickEnemyTier(roll) {
    const weights = EncounterScreen.ENEMY_TIER_WEIGHTS;
    const total = weights[1] + weights[2] + weights[3];
    const target = roll * total;
    if (target < weights[1]) {
      return 1;
    }
    if (target < weights[1] + weights[2]) {
      return 2;
    }
    return 3;
  }

  getEnemySpell(tierRoll = this.random(), withinTierRoll = this.random()) {
    const tier = this.pickEnemyTier(tierRoll);

    const tierSpells = EncounterScreen.spellBook.filter(
      (spell) => (spell.id % 3 === 0 ? 3 : spell.id % 3) === tier
    );
    const spellIndex = Math.floor(withinTierRoll * tierSpells.length);
    return tierSpells[spellIndex];
  }

  triggerShake(targetSide) {
    this[`${targetSide}ShakeFrames`] = EncounterScreen.SHAKE_DURATION_FRAMES;
  }

  getShakeOffset(targetSide) {
    const framesKey = `${targetSide}ShakeFrames`;
    const framesRemaining = this[framesKey];
    if (framesRemaining <= 0) {
      return { x: 0, y: 0 };
    }

    const framesElapsed = EncounterScreen.SHAKE_DURATION_FRAMES - framesRemaining;
    const fade = framesRemaining / EncounterScreen.SHAKE_DURATION_FRAMES;
    const phase = framesElapsed * Math.PI / 2;
    this[framesKey]--;
    return {
      x: Math.sin(phase) * 2 * fade,
      y: Math.cos(phase) * fade,
    };
  }

  finish(result) {
    this.result = result;
    this.phase = "finished";
    this.pendingPlayerSpell = null;
    if (result === "won") {
      this.player.addKey();
      // health potions now come from chests (see Chests.HEALTH_POTION_DROP_CHANCE)
      this.message = "Victory! The enemy dropped a key.";
    } else {
      this.coinsLost = Math.ceil(this.player.getCoins() * 0.75);
      this.player.removeCoins(this.coinsLost);
      const coinWord = this.coinsLost === 1 ? "coin" : "coins";
      this.message = `You have been defeated. You lost ${this.coinsLost} ${coinWord}.`;
    }
  }

  showChestReward(coins, totalCoins, coinImage, healed = false) {
    this.chestReward = { coins, totalCoins, coinImage, healed };
  }

  showChestLocked() {
    this.chestLocked = true;
  }

  handleClick(x, y) {
    if (this.kind !== "enemy" || this.result !== null) {
      return false;
    }
    const button = this.getSpellButtonAt(x, y);
    return button ? this.castSpell(button.spell.id) : false;
  }

  getSpellButtonAt(x, y) {
    const layout = this.getSpellButtonLayout();
    return layout.find((button) =>
      x >= button.x &&
      x <= button.x + button.width &&
      y >= button.y &&
      y <= button.y + button.height
    ) || null;
  }

  getSpellButtonLayout() {
    const width = 280;
    const height = 145;
    const gap = 20;
    const totalWidth = width * this.spells.length + gap * (this.spells.length - 1);
    const startX = (this.width - totalWidth) / 2;
    const y = this.height - height - 20;
    return this.spells.map((spell, index) => ({
      spell,
      x: startX + index * (width + gap),
      y,
      width,
      height,
    }));
  }

  draw() {
    if (!this.isOpen) {
      return;
    }
    this.advanceCombat();

    drawImg(this.fightBackground, 0, 0, this.width, this.height);
    push();
    noStroke();
    // fill(18, 14, 30, 200);
    // rect(35, 25, this.width - 70, this.height - 50, 20);
    textAlign(CENTER, CENTER);
    fill(255, 242, 210);
    textSize(30);
    text(
      this.kind === "enemy" ? "Enemy Encounter" : "Chest Encounter",
      this.width / 2,
      53
    );

    if (this.kind === "enemy") {
      this.drawBattle();
    } else {
      this.drawChest();
    }
    pop();
  }

  drawBattle() {
    this.drawHealthBars();
    this.drawCombatants();
    if (this.result === null) {
      fill(255, 242, 210);
      textSize(15);
      if (this.spells.length > 0) {
        this.drawSpellButtons();
        if (this.phase === "ready") {
          this.drawCenteredCombatMessage(
            "Choose a spell: click a card or press 1, 2, or 3"
          );
        } else if (this.message) {
          this.drawCenteredCombatMessage(this.message);
        }
      } else {
        if (this.phase === "ready") {
          this.drawCenteredCombatMessage(
            "You have no spells. Find spells in the shop."
          );
        } else if (this.message) {
          this.drawCenteredCombatMessage(this.message);
        }
      }
    } else {
      fill(255, 242, 210);
      textSize(25);
      this.drawCenteredCombatMessage(this.message, 25);
      textSize(18);
      text(
        this.result === "won"
          ? "Press E to return to the dungeon"
          : "Press E to return to the overworld",
        this.width / 2,
        this.height / 2 + 35
      );
    }
  }

  drawCenteredCombatMessage(message, fontSize = 15) {
    const boxWidth = Math.min(this.width - 100, 800);
    const boxHeight = 60;
    const left = (this.width - boxWidth) / 2 - 200;
    const top = this.height / 2 - boxHeight / 2 + 55 - 200;
    push();
    rectMode(CORNER);
    noStroke();
    // fill(18, 14, 30, 220);
    // rect(left, top, boxWidth, boxHeight, 10);
    fill(255, 242, 210);
    textAlign(CENTER, CENTER);
    textSize(fontSize);
    text(message, left + 10, top + 5, boxWidth - 20, boxHeight - 10);
    pop();
  }

  drawHealthBars() {
    push();
    fill(255, 242, 210);
    textSize(18);
    text("You", 170, 78);
    text("Enemy", this.width - 170, 78);
    if (this.enemy.isMiniBoss) {
      text("Mini Boss", this.width - 170, 58);
    }
    this.player.HealthBar.drawHealth();
    this.enemy.HealthBar.drawHealth();
    pop();
  }

  drawCombatants() {
    const playerShake = this.getShakeOffset("player");
    const enemyShake = this.getShakeOffset("enemy");

    // Newer art: one combined image that already shows both fighters
    if (this.player.fightImg) {
      drawImg(this.player.fightImg, 100, 120, 800, 480);
      return;
    }

    // Fallback: draw the player and enemy sprites separately
    const playerSprite = this.player.imgMap.right || this.player.currentImg;
    if (playerSprite) {
      const frameWidth = typeof playerSprite.width === "number"
        ? playerSprite.width / this.player.frameCount
        : this.player.w;
      const frameHeight = typeof playerSprite.height === "number"
        ? playerSprite.height
        : this.player.h;
      drawImg(
        playerSprite,
        0,
        0,
        frameWidth,
        frameHeight,
        160 + playerShake.x,
        130 + playerShake.y,
        150,
        165
      );
    }

    const enemySprite = this.getEnemyCombatSprite();
    if (enemySprite) {
      drawImg(
        enemySprite,
        this.width - 310 + enemyShake.x,
        135 + enemyShake.y,
        150,
        150
      );
    } else if (this.encounter.image) {
      drawImg(
        this.encounter.image,
        this.width - 310 + enemyShake.x,
        135 + enemyShake.y,
        150,
        150
      );
    }
  }

  getEnemyCombatSprite() {
    return this.enemy.isMiniBoss
      ? this.miniBossImage
      : this.enemy.image;
  }

  drawSpellButtons() {
    this.getSpellButtonLayout().forEach((button, index) => {
      push();
      fill(45, 37, 61, 245);
      stroke(224, 185, 131);
      strokeWeight(2);
      rect(button.x, button.y, button.width, button.height, 12);
      noStroke();
      fill(255, 242, 210);
      textAlign(LEFT, CENTER);
      textSize(18);
      text(`${index + 1}. ${button.spell.name}`, button.x + 70, button.y + 24);
      textSize(14);
      text(
        button.spell.effect,
        button.x + 70,
        button.y + 48,
        button.width - 84,
        30
      );
      textSize(12);
      text(
        button.spell.description,
        button.x + 14,
        button.y + 84,
        button.width - 28,
        54
      );
      pop();
      const image = this.spellImages[button.spell.id];
      if (image) {
        drawImg(image, button.x + 14, button.y + 30, 44, 44);
      }
    });
  }

  drawChest() {
    if (this.chestLocked) {
      fill(255, 242, 210);
      textSize(22);
      text("Unable to open without a key", this.width / 2, 330);
      textSize(16);
      text("Press E to continue", this.width / 2, 390);
      return;
    }

    if (this.chestReward) {
      drawImg(this.chestReward.coinImage, this.width / 2 - 300, -55, 600, 600);
      fill(255, 242, 210);
      textSize(22);
      const coinWord = this.chestReward.coins === 1 ? "coin" : "coins";
      text(`You found ${this.chestReward.coins} ${coinWord}!`, this.width / 2, 420);
      textSize(18);
      text(`Total coins: ${this.chestReward.totalCoins}`, this.width / 2, 460);
      if (this.chestReward.healed) {
        text("You found a health potion and healed up!", this.width / 2, 490);
      }
      text("Press E to continue", this.width / 2, this.chestReward.healed ? 525 : 500);
      return;
    }

    drawImg(this.encounter.image, this.width / 2 - 64, 145, 128, 128);
    fill(255, 242, 210);
    textSize(20);
    text("You found a chest!", this.width / 2, 330);
    textSize(16);
    text("Press E to open the chest", this.width / 2, 390);
  }
}

EncounterScreen.spellBook = [
  { id: 1, name: "Ignite", damage: 1, damageOverTime: true, effect: "Does 1 damage every subsequent turn", description: "After being lit up, your opponent takes 1 damage from this turn on" },
  { id: 2, name: "Fireball", damage: 5, effect: "Does 5 damage once", description: "A fireball hits your opponent and takes 5 damage" },
  { id: 3, name: "Flamethrower", damage: 7, effect: "Does 7 damage once", description: "A constant steam of fire engulfs your opponent, they take 7 damage" },
  { id: 4, name: "Traumatize", damage: 1, damageOverTime: true, effect: "Does 1 damage every subsequent turn", description: "Your opponent is traumatized from this turn on, taking 1 damage." },
  { id: 5, name: "Brain Bash", damage: 5, effect: "Does 5 damage once", description: "Your opponent's brain bashes against its skull and takes 5 damage" },
  { id: 6, name: "Daze", damage: 7, effect: "Does 7 damage once", description: "Your opponent is dazed and it takes a while to come back, they take 7 damage" },
  { id: 7, name: "Frostbite", damage: 1, damageOverTime: true, effect: "Does 1 damage every subsequent turn", description: "Your opponent acquires frostbite and takes 1 damage from this turn on" },
  { id: 8, name: "Icicle", damage: 5, effect: "Does 5 damage once", description: "An icicle impales your opponent and takes 5 damage" },
  { id: 9, name: "Ice Storm", damage: 7, effect: "Does 7 damage once", description: "Your opponent is struck by an ice storm and takes 7 damage" },
];

EncounterScreen.IMPACT_DELAY_FRAMES = 90;
EncounterScreen.SHAKE_DURATION_FRAMES = 14;
EncounterScreen.DOT_TICK_DELAY_FRAMES = 10;
EncounterScreen.ENEMY_TIER_DAMAGE_MULTIPLIERS = {
  1: 1.5,
  2: 2,
  3: 2.5,
};
EncounterScreen.ENEMY_DAMAGE_MULTIPLIER_PER_SPELL = 0.25;
// Chance (out of the total) that the enemy casts a low, mid or high tier spell.
// Low = the 5 coin spells, mid = the 10 coin spells, high = the 15 coin spells.
EncounterScreen.ENEMY_TIER_WEIGHTS = { 1: 50, 2: 30, 3: 20 };

if (typeof window !== "undefined") {
  window.EncounterScreen = EncounterScreen;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = EncounterScreen;
}
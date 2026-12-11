class EncounterScreen {
  constructor(fightBackground, width, height, spellImages = {}, random = Math.random) {
    this.fightBackground = fightBackground;
    this.width = width;
    this.height = height;
    this.spellImages = spellImages;
    this.random = random;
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

    if (kind === "enemy") {
      if (!player || !enemy) {
        throw new Error("Enemy encounters require a player and an enemy.");
      }
      this.player = player;
      this.enemy = enemy;
      this.enemy.reset();
      this.player.poison = false;
      this.player.poisonStacks = 0;
      this.player.poisonTickDamage = 0;
      this.player.poisonSpellName = "";
      this.player.poisonedAtTurn = 0;
      this.player.subsequentEffects = [];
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
    }
    if (this.enemy) {
      this.enemy.poison = false;
      this.enemy.poisonStacks = 0;
      this.enemy.poisonTickDamage = 0;
      this.enemy.poisonSpellName = "";
      this.enemy.poisonedAtTurn = 0;
      this.enemy.subsequentEffects = [];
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
    if (this.hasPendingSubsequentDamage(this.enemy)) {
      this.phase = "enemy-poison-impact";
      this.phaseFrames = 0;
    } else if (this.hasPendingSubsequentDamage(this.player)) {
      this.phase = "player-poison-impact";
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
        this.phase !== "enemy-impact")
    ) {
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
            this.performPlayerSpell();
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
          this.performPlayerSpell();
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
    const damage = this.applySpell(this.lastEnemySpell, this.player, "player");
    this.message = `Enemy cast ${this.lastEnemySpell.name}: ${damage} damage.`;
    if (this.player.HealthBar.isDepleted()) {
      this.finish("lost");
      return;
    }

    this.phase = "enemy-impact";
    this.phaseFrames = 0;
  }

  applySpell(spell, target, targetSide) {
    if (spell.damageOverTime) {
      const currentStacks = target.poisonStacks || 0;
      target.poisonStacks = currentStacks + 1;
      target.poisonSpellName = spell.name;
      target.poisonedAtTurn = this.turnNumber;
      target.poison = true;
      const effects = target.subsequentEffects || [];
      let effect = effects.find((entry) => entry.id === spell.id);
      if (!effect) {
        effect = { id: spell.id, name: spell.name, stacks: 1, remaining: 1 };
        effects.push(effect);
      } else {
        effect.stacks++;
        effect.remaining = effect.stacks;
      }
      target.subsequentEffects = effects;
      target.poisonTickDamage = effect.remaining;
      return this.damageTarget(target, spell.damage, targetSide);
    }
    return this.damageTarget(target, spell.damage, targetSide);
  }

  tickOngoingDamage(target, targetSide) {
    const effect = (target.subsequentEffects || [])
      .find((entry) => entry.remaining > 0);
    if (!effect) {
      target.poisonTickDamage = 0;
      target.poison = false;
      return 0;
    }
    const actualDamage = this.damageTarget(target, 1, targetSide);
    effect.remaining--;
    target.poisonTickDamage = effect.remaining;
    target.poisonSpellName = effect.name;
    target.poison = this.hasPendingSubsequentDamage(target);
    const targetName = targetSide === "enemy" ? "enemy" : "you";
    this.message =
      `${effect.name || "Ongoing damage"} tick: ` +
      `${actualDamage} damage to ${targetName}.`;
    return actualDamage;
  }

  hasPendingSubsequentDamage(target) {
    return (target.subsequentEffects || [])
      .some((effect) => effect.remaining > 0);
  }

  damageTarget(target, amount, targetSide) {
    const healthBefore = target.HealthBar.currentHealth;
    target.HealthBar.damage(amount);
    if (target.HealthBar.currentHealth < healthBefore) {
      this.triggerShake(targetSide);
    }
    return healthBefore - target.HealthBar.currentHealth;
  }

  getEnemySpell() {
    const spellIndex = Math.floor(this.random() * EncounterScreen.spellBook.length);
    return EncounterScreen.spellBook[spellIndex];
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
      this.message = "Victory! The enemy has been defeated.";
    } else {
      this.coinsLost = Math.ceil(this.player.getCoins() * 0.75);
      this.player.removeCoins(this.coinsLost);
      const coinWord = this.coinsLost === 1 ? "coin" : "coins";
      this.message = `You have been defeated. You lost ${this.coinsLost} ${coinWord}.`;
    }
  }

  showChestReward(coins, totalCoins, coinImage) {
    this.chestReward = { coins, totalCoins, coinImage };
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
    const left = ((this.width - boxWidth) / 2) - 200;
    const top = (this.height / 2 - boxHeight / 2 + 55) - 200;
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
    this.player.HealthBar.drawHealth();
    this.enemy.HealthBar.drawHealth();
    pop();
  }

  drawCombatants() {
    // const playerSprite = this.player.imgMap.right || this.player.currentImg;
    const playerSprite = this.player.fightImg;
    const playerShake = this.getShakeOffset("player");
    const enemyShake = this.getShakeOffset("enemy");
    if (playerSprite) {
      const frameWidth = typeof playerSprite.width === "number"
        ? playerSprite.width / this.player.frameCount
        : this.player.w;
      const frameHeight = typeof playerSprite.height === "number"
        ? playerSprite.height
        : this.player.h;
      drawImg(
        playerSprite,
        100,
        120,
        800,
        480
        // 160 + playerShake.x,
        // 130 + playerShake.y,
        // 1000,
        // 600
      );
    }

    // if (this.enemy.image) {
    //   drawImg(
    //     this.enemy.image,
    //     this.width - 310 + enemyShake.x,
    //     135 + enemyShake.y,
    //     150,
    //     150
    //   );
    // } else if (this.encounter.image) {
    //   drawImg(
    //     this.encounter.image,
    //     this.width - 310 + enemyShake.x,
    //     135 + enemyShake.y,
    //     150,
    //     150
    //   );
    // }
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
    if (this.chestReward) {
      drawImg(this.chestReward.coinImage, this.width / 2 - 300, -55, 600, 600);
      fill(255, 242, 210);
      textSize(22);
      const coinWord = this.chestReward.coins === 1 ? "coin" : "coins";
      text(`You found ${this.chestReward.coins} ${coinWord}!`, this.width / 2, 420);
      textSize(18);
      text(`Total coins: ${this.chestReward.totalCoins}`, this.width / 2, 460);
      text("Press E to continue", this.width / 2, 500);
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

if (typeof window !== "undefined") {
  window.EncounterScreen = EncounterScreen;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = EncounterScreen;
}

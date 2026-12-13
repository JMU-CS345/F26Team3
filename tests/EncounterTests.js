describe("Dungeon encounters", function () {
  const dungeon = {
    width: 50,
    height: 30,
    isWall: function () {
      return false;
    },
  };
  const safeStart = { x: 25, y: 15 };

  it("spawns enemies away from the start and resolves an enemy encounter once", function () {
    const enemies = new DungeonEnemies({ name: "enemy" }, function () {
      return 0;
    });

    const spawned = enemies.spawn(dungeon, 20, safeStart, 2);

    expect(spawned.length).toBe(2);
    spawned.forEach(function (enemy) {
      expect(
        Math.abs(enemy.tileX - safeStart.x) +
        Math.abs(enemy.tileY - safeStart.y)
      ).toBeGreaterThanOrEqual(6);
    });
    expect(
      Math.abs(spawned[0].tileX - spawned[1].tileX) >= 5 ||
      Math.abs(spawned[0].tileY - spawned[1].tileY) >= 5
    ).toBeTrue();

    const player = {
      w: 50,
      h: 50,
      getPos: function () {
        return { x: spawned[0].x, y: spawned[0].y };
      },
    };
    expect(enemies.checkEncounter(player)).toBe(spawned[0]);
    enemies.resolve(spawned[0]);
    expect(enemies.checkEncounter(player)).toBeNull();
  });

  it("spawns at most one mini boss per dungeon with a guaranteed fifth dungeon", function () {
    let isFirstRoll = true;
    const enemies = new DungeonEnemies({ name: "enemy" }, function () {
      if (isFirstRoll) {
        isFirstRoll = false;
        return 0.1;
      }
      return 0.9;
    });

    const firstDungeon = enemies.spawn(dungeon, 20, safeStart, 4);
    expect(firstDungeon.filter((enemy) => enemy.miniBoss).length).toBe(1);

    const secondDungeon = enemies.spawn(dungeon, 20, safeStart, 4);
    expect(secondDungeon.filter((enemy) => enemy.miniBoss).length).toBe(0);

    for (let dungeonNumber = 2; dungeonNumber <= 4; dungeonNumber++) {
      expect(enemies.shouldSpawnMiniBoss(dungeonNumber, 0.15)).toBeFalse();
    }
    expect(enemies.shouldSpawnMiniBoss(5, 0.99)).toBeTrue();
    expect(enemies.shouldSpawnMiniBoss(10, 0.99)).toBeTrue();
  });

  it("keeps chest spawns apart from occupied tiles and opens a chest once", function () {
    const chests = new Chests({ name: "chest" }, function () {
      return 0;
    });
    const occupied = [{ tileX: 3, tileY: 3 }];
    const spawned = chests.spawn(dungeon, 20, safeStart, 2, occupied);

    expect(spawned.length).toBe(2);
    spawned.forEach(function (chest) {
      expect(
        Math.abs(chest.tileX - occupied[0].tileX) >= 5 ||
        Math.abs(chest.tileY - occupied[0].tileY) >= 5
      ).toBeTrue();
    });

    const player = {
      w: 50,
      h: 50,
      coins: 0,
      keys: 0,
      addCoins: function (amount) {
        this.coins += amount;
      },
      getPos: function () {
        return { x: spawned[0].x, y: spawned[0].y };
      },
      hasKey: function () {
        return this.keys > 0;
      },
      useKey: function () {
        if (!this.hasKey()) return false;
        this.keys--;
        return true;
      },
    };
    expect(chests.checkEncounter(player)).toBe(spawned[0]);
    expect(chests.open(spawned[0], player)).toBe(0);
    player.keys = 1;
    expect(chests.open(spawned[0], player)).toBe(2);
    expect(player.coins).toBe(2);
    expect(chests.open(spawned[0], player)).toBe(0);
    expect(player.coins).toBe(2);
    expect(chests.checkEncounter(player)).toBeNull();
  });

  it("drops between two and four coins when a chest is opened", function () {
    const rewards = [0, 0.5, 0.99].map(function (randomValue) {
      const chests = new Chests({}, function () {
        return randomValue;
      });
      const chest = { opened: false };
      const player = {
        coins: 0,
        keys: 1,
        addCoins: function (amount) {
          this.coins += amount;
        },
        hasKey: function () {
          return this.keys > 0;
        },
        useKey: function () {
          if (!this.hasKey()) return false;
          this.keys--;
          return true;
        },
      };
      chests.chests.push(chest);

      const reward = chests.open(chest, player);
      return { reward, coins: player.coins };
    });

    expect(rewards.map(function (entry) { return entry.reward; })).toEqual([2, 3, 4]);
    expect(rewards.map(function (entry) { return entry.coins; })).toEqual([2, 3, 4]);
  });

  it("keeps the full enemy and chest sprites on floor tiles", function () {
    const walls = new Set(["6,6", "7,6", "6,7", "18,12"]);
    const walledDungeon = {
      width: 50,
      height: 30,
      isWall: function (tileX, tileY) {
        return (
          tileX < 0 ||
          tileY < 0 ||
          tileX >= this.width ||
          tileY >= this.height ||
          walls.has(tileX + "," + tileY)
        );
      },
    };
    const enemies = new DungeonEnemies({ name: "enemy" }, function () {
      return 0;
    }).spawn(walledDungeon, 20, safeStart, 4);
    const chests = new Chests({ name: "chest" }, function () {
      return 0;
    }).spawn(walledDungeon, 20, safeStart, 3, enemies);

    expect(enemies.length).toBeGreaterThan(0);
    expect(chests.length).toBeGreaterThan(0);
    enemies.concat(chests).forEach(function (encounter) {
      const firstTileX = Math.floor(encounter.x / 20);
      const lastTileX = Math.floor((encounter.x + 31) / 20);
      const firstTileY = Math.floor(encounter.y / 20);
      const lastTileY = Math.floor((encounter.y + 31) / 20);
      for (let tileY = firstTileY; tileY <= lastTileY; tileY++) {
        for (let tileX = firstTileX; tileX <= lastTileX; tileX++) {
          expect(walledDungeon.isWall(tileX, tileY)).toBeFalse();
        }
      }
    });
  });
});

describe("Enemy combat encounters", function () {
  let screen;
  let player;
  let enemy;
  let startHealth; // the enemy's full health this fight, so tests don't depend on balance
  let miniBossImage;
  let previousMageSelectScreen;

  function advanceCombatFrames(frameCount) {
    for (let frame = 0; frame < frameCount; frame++) {
      screen.advanceCombat();
      screen.getShakeOffset("player");
      screen.getShakeOffset("enemy");
    }
  }

  beforeEach(function () {
    previousMageSelectScreen = globalThis.mageSelectScreen;
    globalThis.mageSelectScreen = { fChoice: 2 };
    player = {
      inventory: [2, 1, 3],
      coins: 5,
      getCoins: function () {
        return this.coins;
      },
      removeCoins: function (amount) {
        this.coins -= amount;
      },
      HealthBar: new HealthBar(100, 100, 50, 200, 20),
      keys: 0,
      healthPotions: 0,
      imgMap: {},
      currentImg: null,
      addKey: function () {
        this.keys++;
      },
      hasKey: function () {
        return this.keys > 0;
      },
      useKey: function () {
        if (!this.hasKey()) return false;
        this.keys--;
        return true;
      },
      addHealthPotion: function () {
        this.healthPotions++;
      },
      useHealthPotion: function () {
        if (this.healthPotions <= 0) return 0;
        this.healthPotions--;
        const healAmount = Math.ceil(this.HealthBar.maxHealth * 0.8);
        this.HealthBar.heal(healAmount);
        return healAmount;
      },
    };
    enemy = new Enemy(null, 1000);
    miniBossImage = { name: "mini-boss-placeholder" };
    screen = new EncounterScreen(null, 1000, 600, {}, function () {
      return 0;
    }, miniBossImage);
    screen.open("enemy", { image: null }, player, enemy);
    startHealth = enemy.HealthBar.maxHealth;
  });

  afterEach(function () {
    if (previousMageSelectScreen === undefined) {
      delete globalThis.mageSelectScreen;
    } else {
      globalThis.mageSelectScreen = previousMageSelectScreen;
    }
  });

  it("draws combat messages in a centered text box", function () {
    const globalNames = [
      "CENTER",
      "CORNER",
      "fill",
      "noStroke",
      "pop",
      "push",
      "rect",
      "rectMode",
      "text",
      "textAlign",
      "textSize",
    ];
    const originalGlobals = {};
    globalNames.forEach(function (name) {
      originalGlobals[name] = globalThis[name];
    });
    const textCalls = [];
    globalThis.CENTER = 1;
    globalThis.CORNER = 0;
    ["fill", "noStroke", "pop", "push", "rectMode", "textAlign", "textSize"].forEach(
      function (name) {
        globalThis[name] = function () {};
      }
    );
    globalThis.rect = function () {};
    globalThis.text = function () {
      textCalls.push(Array.from(arguments));
    };

    try {
      screen.drawCenteredCombatMessage("Ignite tick: 2 damage to enemy.");
    } finally {
      globalNames.forEach(function (name) {
        if (originalGlobals[name] === undefined) {
          delete globalThis[name];
        } else {
          globalThis[name] = originalGlobals[name];
        }
      });
    }

    // The message box was moved 200px up and left to fit the newer fight art
    expect(textCalls[0]).toEqual([
      "Ignite tick: 2 damage to enemy.",
      -90,
      130,
      780,
      50,
    ]);
  });

  it("offers three spells and lets the player cast one from the spell book", function () {
    expect(screen.spells.length).toBe(3);
    expect(screen.spells.map(function (spell) { return spell.id; }).sort()).toEqual([1, 2, 3]);
    expect(enemy.HealthBar.currentHealth).toBe(startHealth);

    expect(screen.castSpell(2)).toBeTrue();
    expect(enemy.HealthBar.currentHealth).toBe(startHealth - 5);
    expect(screen.message).toBe("You cast Fireball: 5 damage.");
    expect(player.HealthBar.currentHealth).toBe(100);
    expect(screen.phase).toBe("player-impact");
    expect(screen.enemyShakeFrames).toBe(EncounterScreen.SHAKE_DURATION_FRAMES);
    expect(screen.playerShakeFrames).toBe(0);
    expect(screen.castSpell(1)).toBeFalse();

    advanceCombatFrames(EncounterScreen.IMPACT_DELAY_FRAMES - 1);
    expect(player.HealthBar.currentHealth).toBe(100);
    expect(screen.phase).toBe("player-impact");
    advanceCombatFrames(1);

    expect(screen.lastEnemySpell.id).toBe(1);
    expect(player.HealthBar.currentHealth).toBe(99);
    expect(screen.message).toBe("Iksims casts Ignite: 1 damage.");
    expect(player.poison).toBeTrue();
    expect(screen.enemyShakeFrames).toBe(0);
    expect(screen.playerShakeFrames).toBe(
      EncounterScreen.SHAKE_DURATION_FRAMES - 1
    );
  });

  it("opens a mini boss encounter with more health than a normal enemy", function () {
    screen.open("enemy", { image: null, miniBoss: true }, player, enemy);

    expect(enemy.isMiniBoss).toBeTrue();
    expect(enemy.HealthBar.maxHealth).toBeGreaterThan(startHealth);
    expect(enemy.HealthBar.currentHealth).toBe(enemy.HealthBar.maxHealth);
  });

  it("keeps every spell effect short enough to fit on one line of its card", function () {
    // The effect text sits in a 196px by 30px box. If it wraps to two lines, p5 drops
    // BOTH lines and the card shows a blank gap, so long effect text silently vanishes.
    const MAX_EFFECT_LENGTH = 26;

    EncounterScreen.spellBook.forEach(function (spell) {
      expect(spell.effect.length)
        .withContext(spell.name + ": " + spell.effect)
        .toBeLessThanOrEqual(MAX_EFFECT_LENGTH);
    });
  });

  it("draws each spell's effect line without a size-limited text box", function () {
    const globalNames = [
      "CENTER", "LEFT", "fill", "noStroke", "pop", "push", "rect",
      "stroke", "strokeWeight", "text", "textAlign", "textSize",
    ];
    const originalGlobals = {};
    globalNames.forEach(function (name) {
      originalGlobals[name] = globalThis[name];
    });
    const textCalls = [];
    globalThis.CENTER = 3;
    globalThis.LEFT = 37;
    ["fill", "noStroke", "pop", "push", "rect", "stroke", "strokeWeight",
      "textAlign", "textSize"].forEach(function (name) {
      globalThis[name] = function () {};
    });
    globalThis.text = function () {
      textCalls.push(Array.from(arguments));
    };

    try {
      screen.drawSpellButtons();
    } finally {
      globalNames.forEach(function (name) {
        if (originalGlobals[name] === undefined) {
          delete globalThis[name];
        } else {
          globalThis[name] = originalGlobals[name];
        }
      });
    }

    expect(screen.spells.length).toBeGreaterThan(0);
    screen.spells.forEach(function (spell) {
      const call = textCalls.find(function (args) { return args[0] === spell.effect; });
      expect(call).withContext(spell.name + " effect line").toBeDefined();
      // p5 silently drops wrapped lines that don't fit a (width, height) box, so the
      // effect is drawn with only x and y to make sure it can never disappear
      expect(call.length).withContext(spell.name + " effect args").toBe(3);
    });
  });

  it("describes every tick spell as doing 1 damage", function () {
    EncounterScreen.spellBook
      .filter(function (spell) { return spell.damageOverTime; })
      .forEach(function (spell) {
        expect(spell.effect).toBe("Does 1 damage");
      });
  });

  it("shows a locked chest message when no key is available", function () {
    screen.open("chest", { image: null }, player, enemy);
    screen.showChestLocked();

    expect(screen.chestLocked).toBeTrue();
    expect(screen.chestReward).toBeNull();
  });

  it("uses the placeholder only for the mini boss encounter sprite", function () {
    const normalEnemyImage = { name: "normal-enemy" };
    enemy.image = normalEnemyImage;
    screen.open("enemy", { image: null, miniBoss: false }, player, enemy);
    expect(screen.getEnemyCombatSprite()).toBe(normalEnemyImage);

    screen.open("enemy", { image: null, miniBoss: true }, player, enemy);
    expect(screen.getEnemyCombatSprite()).toBe(miniBossImage);
  });

  it("limits random spell choices to unique spells in the inventory", function () {
    player.inventory = [2, 2, 1, 1];
    screen.open("enemy", { image: null }, player, enemy);

    expect(screen.spells.map(function (spell) { return spell.id; }).sort()).toEqual([1, 2]);
    expect(screen.getSpellButtonLayout().length).toBe(2);
    expect(screen.castSpell(3)).toBeFalse();
  });

  it("randomly offers no more than three unique spells from a larger inventory", function () {
    player.inventory = [1, 2, 3, 4, 5];
    screen.open("enemy", { image: null }, player, enemy);
    const spellIds = screen.spells.map(function (spell) { return spell.id; });

    expect(spellIds.length).toBe(3);
    expect(new Set(spellIds).size).toBe(3);
    spellIds.forEach(function (spellId) {
      expect(player.inventory).toContain(spellId);
    });
  });

  it("applies damage-over-time spells on each turn and lets the enemy retaliate", function () {
    screen.castSpell(1);
    expect(enemy.poison).toBeTrue();
    expect(enemy.poisonStacks).toBe(1);
    expect(enemy.HealthBar.currentHealth).toBe(startHealth - 1);
    expect(player.HealthBar.currentHealth).toBe(100);

    advanceCombatFrames(EncounterScreen.IMPACT_DELAY_FRAMES * 2);
    expect(player.HealthBar.currentHealth).toBe(99);
    screen.castSpell(3);
    expect(player.HealthBar.currentHealth).toBe(99);

    advanceCombatFrames(EncounterScreen.IMPACT_DELAY_FRAMES);
    expect(enemy.HealthBar.currentHealth).toBe(startHealth - 9);
    expect(player.HealthBar.currentHealth).toBe(99);
    advanceCombatFrames(EncounterScreen.IMPACT_DELAY_FRAMES * 2);
    expect(enemy.HealthBar.currentHealth).toBe(startHealth - 9);
    // one poison tick (1) plus the enemy's next Ignite (1)
    expect(player.HealthBar.currentHealth).toBe(97);
  });

  it("stacks repeated casts through complete combat turns", function () {
    screen.random = function () {
      return 0.2;
    };

    screen.castSpell(1);
    advanceCombatFrames(EncounterScreen.IMPACT_DELAY_FRAMES * 2);
    expect(screen.turnNumber).toBe(2);
    expect(enemy.poisonStacks).toBe(1);

    screen.castSpell(1);
    advanceCombatFrames(
      EncounterScreen.IMPACT_DELAY_FRAMES * 2 +
        EncounterScreen.DOT_TICK_DELAY_FRAMES * 2 +
        EncounterScreen.SHAKE_DURATION_FRAMES
    );
    expect(screen.turnNumber).toBe(3);
    expect(enemy.HealthBar.currentHealth).toBe(startHealth - 3);
    expect(enemy.poisonStacks).toBe(2);
    expect(enemy.poisonTickDamage).toBe(2);

    screen.castSpell(1);
    advanceCombatFrames(
      EncounterScreen.IMPACT_DELAY_FRAMES * 2 +
        EncounterScreen.DOT_TICK_DELAY_FRAMES * 4 +
        EncounterScreen.SHAKE_DURATION_FRAMES
    );
    expect(screen.turnNumber).toBe(4);
    expect(enemy.poisonStacks).toBe(3);
    expect(enemy.HealthBar.currentHealth).toBe(startHealth - 6);

    screen.castSpell(1);
    advanceCombatFrames(
      EncounterScreen.IMPACT_DELAY_FRAMES * 2 +
        EncounterScreen.DOT_TICK_DELAY_FRAMES * 6 +
        EncounterScreen.SHAKE_DURATION_FRAMES
    );
    expect(screen.turnNumber).toBe(5);
    expect(enemy.HealthBar.currentHealth).toBe(startHealth - 10);
    expect(enemy.poisonStacks).toBe(4);
    expect(enemy.poisonTickDamage).toBe(4);
  });

  it("keeps a fight-long counter and schedules stacked ticks", function () {
    const ignite = EncounterScreen.spellBook[0];
    screen.applySpell(ignite, enemy, "enemy");
    expect(enemy.HealthBar.currentHealth).toBe(startHealth - 1);
    expect(enemy.poisonStacks).toBe(1);

    screen.turnNumber = 2;
    screen.applySpell(ignite, enemy, "enemy");
    expect(enemy.HealthBar.currentHealth).toBe(startHealth - 2);
    expect(enemy.poisonStacks).toBe(2);
    expect(enemy.poisonTickDamage).toBe(2);

    screen.turnNumber = 3;
    screen.applySpell(ignite, enemy, "enemy");
    expect(enemy.HealthBar.currentHealth).toBe(startHealth - 3);
    expect(enemy.poisonStacks).toBe(3);
    expect(enemy.poisonTickDamage).toBe(3);

    screen.turnNumber = 4;
    screen.applySpell(ignite, enemy, "enemy");
    expect(enemy.HealthBar.currentHealth).toBe(startHealth - 4);
    expect(enemy.poisonStacks).toBe(4);
    expect(enemy.poisonTickDamage).toBe(4);
  });

  it("adds one immediate damage for each subsequent spell application", function () {
    const ignite = EncounterScreen.spellBook[0];
    const damageSpy = spyOn(screen, "damageTarget").and.callThrough();
    screen.applySpell(ignite, enemy, "enemy");
    screen.applySpell(ignite, enemy, "enemy");
    screen.applySpell(ignite, enemy, "enemy");

    expect(damageSpy.calls.count()).toBe(3);
    expect(damageSpy.calls.allArgs().map(function (args) { return args[1]; }))
      .toEqual([1, 1, 1]);
    expect(enemy.poisonStacks).toBe(3);
    expect(enemy.poisonTickDamage).toBe(3);
  });

  it("ticks poison stacks down across non-tick spells", function () {
    const ignite = EncounterScreen.spellBook[0];
    const fireball = EncounterScreen.spellBook[1];
    screen.applySpell(ignite, enemy, "enemy");
    screen.applySpell(fireball, enemy, "enemy");
    expect(screen.tickOngoingDamage(enemy, "enemy")).toBe(1);
    expect(enemy.poison).toBeFalse();

    screen.applySpell(fireball, enemy, "enemy");
    expect(screen.tickOngoingDamage(enemy, "enemy")).toBe(0);
    expect(enemy.poisonStacks).toBe(1);
    expect(enemy.poisonTickDamage).toBe(0);
    expect(enemy.poison).toBeFalse();
  });

  it("uses one universal subsequent-damage pool across all tick spells", function () {
    const ignite = EncounterScreen.spellBook[0];
    const traumatize = EncounterScreen.spellBook[3];
    const frostbite = EncounterScreen.spellBook[6];
    screen.applySpell(ignite, enemy, "enemy");
    screen.applySpell(traumatize, enemy, "enemy");
    screen.applySpell(frostbite, enemy, "enemy");

    expect(enemy.poisonStacks).toBe(3);
    expect(enemy.subsequentEffects.length).toBe(3);
    expect(screen.tickOngoingDamage(enemy, "enemy")).toBe(1);
    expect(enemy.poisonTickDamage).toBe(2);
    expect(screen.message).toBe("Ignite tick: 1 damage to enemy.");
    expect(screen.tickOngoingDamage(enemy, "enemy")).toBe(1);
    expect(enemy.poisonTickDamage).toBe(1);
    expect(screen.message).toBe("Traumatize tick: 1 damage to enemy.");
    expect(screen.tickOngoingDamage(enemy, "enemy")).toBe(1);
    expect(enemy.poisonTickDamage).toBe(0);
    expect(screen.message).toBe("Frostbite tick: 1 damage to enemy.");
    expect(enemy.poison).toBeFalse();
  });

  it("applies enemy tick damage accurately to the player", function () {
    const frostbite = EncounterScreen.spellBook[6];
    screen.applySpell(frostbite, player, "player");
    expect(player.HealthBar.currentHealth).toBe(99);

    expect(screen.tickOngoingDamage(player, "player")).toBe(1);
    expect(player.HealthBar.currentHealth).toBe(98);
    expect(player.poisonTickDamage).toBe(0);
    expect(player.poison).toBeFalse();
    expect(screen.message).toBe("Frostbite tick: 1 damage to you.");
  });

  it("applies every enemy spell's damage accurately to the player", function () {
    const expectedDamage = [1, 5, 7, 1, 5, 7, 1, 5, 7];

    EncounterScreen.spellBook.forEach(function (spell, index) {
      player.HealthBar.heal(player.HealthBar.maxHealth);
      player.poison = false;
      player.poisonStacks = 0;
      player.poisonTickDamage = 0;
      player.subsequentEffects = [];
      player.poisonStackEffects = [];
      const tier = spell.id % 3 === 0 ? 3 : spell.id % 3;
      const tierRoll = tier === 1 ? 0.25 : tier === 2 ? 0.65 : 0.9;
      const withinTierRoll = Math.floor((spell.id - 1) / 3) / 3;
      const rolls = [tierRoll, withinTierRoll];
      screen.random = function () {
        return rolls.shift();
      };

      screen.performEnemySpell();

      expect(screen.lastEnemySpell.id).toBe(spell.id);
      expect(player.HealthBar.currentHealth)
        .toBe(100 - expectedDamage[index]);
      expect(screen.message)
        .toBe(`Iksims casts ${spell.name}: ${expectedDamage[index]} damage.`);

      if (spell.damageOverTime) {
        expect(screen.tickOngoingDamage(player, "player")).toBe(1);
        expect(player.HealthBar.currentHealth)
          .toBe(100 - expectedDamage[index] - 1);
      }
    });
  });

  it("deals the same spell damage no matter how many spells the player owns", function () {
    const fireball = EncounterScreen.spellBook[1];
    const inventories = [[1], [1, 2], [1, 2, 3], [1, 2, 3, 4, 5, 6, 7, 8, 9]];

    inventories.forEach(function (inventory) {
      player.inventory = inventory;
      player.HealthBar.heal(player.HealthBar.maxHealth);
      expect(screen.applySpell(fireball, player, "player")).toBe(5);
    });
  });

  it("weights enemy spell tiers toward low spells", function () {
    expect(screen.getEnemySpell(0.49, 0).id).toBe(1);
    expect(screen.getEnemySpell(0.5, 0).id).toBe(2);
    expect(screen.getEnemySpell(0.79, 0).id).toBe(2);
    expect(screen.getEnemySpell(0.8, 0).id).toBe(3);
  });

  it("picks low, mid and high tier spells 50%, 30% and 20% of the time", function () {
    const counts = { 1: 0, 2: 0, 3: 0 };
    for (let step = 0; step < 200; step++) {
      // sample the middle of 200 equal slices so no roll lands exactly on a boundary
      counts[screen.pickEnemyTier((step + 0.5) / 200)]++;
    }
    expect(counts).toEqual({ 1: 100, 2: 60, 3: 40 });
  });

  it("follows whatever tier weights are configured", function () {
    const original = EncounterScreen.ENEMY_TIER_WEIGHTS;
    EncounterScreen.ENEMY_TIER_WEIGHTS = { 1: 40, 2: 30, 3: 20 }; // adds up to 90, not 100
    try {
      expect(screen.pickEnemyTier(0.44)).toBe(1); // 40 of 90 is about 0.444
      expect(screen.pickEnemyTier(0.45)).toBe(2);
      expect(screen.pickEnemyTier(0.77)).toBe(2); // 70 of 90 is about 0.778
      expect(screen.pickEnemyTier(0.78)).toBe(3);
    } finally {
      EncounterScreen.ENEMY_TIER_WEIGHTS = original;
    }
  });

  it("hits once with an enemy tick spell and then ticks for 1", function () {
    player.inventory = [1];
    screen.performEnemySpell();

    expect(screen.lastEnemySpell.id).toBe(1);
    expect(player.HealthBar.currentHealth).toBe(99);
    expect(screen.tickOngoingDamage(player, "player")).toBe(1);
    expect(player.HealthBar.currentHealth).toBe(98);
  });

  it("finishes an enemy tick to the player before applying a queued spell", function () {
    screen.applySpell(EncounterScreen.spellBook[6], player, "player");
    screen.pendingPlayerSpell = EncounterScreen.spellBook[1];
    screen.phase = "player-poison-impact";
    screen.phaseFrames = EncounterScreen.DOT_TICK_DELAY_FRAMES - 1;

    screen.advanceCombat();
    expect(screen.phase).toBe("pending-player-spell");
    expect(screen.message).toBe("Frostbite tick: 1 damage to you.");
    expect(player.HealthBar.currentHealth).toBe(98);

    advanceCombatFrames(EncounterScreen.SHAKE_DURATION_FRAMES - 1);
    expect(screen.phase).toBe("pending-player-spell");
    expect(screen.pendingPlayerSpell).not.toBeNull();
    expect(enemy.HealthBar.currentHealth).toBe(startHealth);

    screen.advanceCombat();

    expect(screen.pendingPlayerSpell).toBeNull();
    expect(screen.phase).toBe("player-impact");
    expect(enemy.HealthBar.currentHealth).toBe(startHealth - 5);
    expect(screen.message).toBe("You cast Fireball: 5 damage.");
  });

  it("stacks subsequent-damage spells independently on each target", function () {
    const frostbite = EncounterScreen.spellBook[6];
    screen.applySpell(frostbite, player, "player");
    screen.turnNumber = 2;
    screen.applySpell(frostbite, player, "player");

    expect(player.HealthBar.currentHealth).toBe(98);
    expect(player.poisonStacks).toBe(2);
    expect(player.poisonTickDamage).toBe(2);
    expect(enemy.poisonStacks).toBe(0);
  });

  it("lets the enemy choose any spell from the full spell book", function () {
    screen.random = function () {
      return 0.99;
    };

    screen.castSpell(2);
    expect(player.HealthBar.currentHealth).toBe(100);
    advanceCombatFrames(EncounterScreen.IMPACT_DELAY_FRAMES);

    expect(screen.lastEnemySpell.id).toBe(9);
    expect(player.HealthBar.currentHealth).toBe(93);
  });

  it("marks the Smiski defeated when an enemy spell depletes its health", function () {
    player.HealthBar.damage(99);
    screen.random = function () {
      return 0.99;
    };

    screen.castSpell(2);
    expect(screen.result).toBeNull();
    advanceCombatFrames(EncounterScreen.IMPACT_DELAY_FRAMES);

    expect(screen.result).toBe("lost");
    expect(player.HealthBar.isDepleted()).toBeTrue();
    expect(screen.coinsLost).toBe(4);
    expect(player.coins).toBe(1);
  });

  it("ends the fight immediately when a spell defeats the enemy", function () {
    // leave the enemy with exactly 7 health, which Flamethrower finishes
    enemy.HealthBar.damage(enemy.HealthBar.currentHealth - 7);

    expect(screen.castSpell(3)).toBeTrue();
    expect(screen.result).toBe("won");
    expect(player.HealthBar.currentHealth).toBe(100);
    expect(screen.castSpell(2)).toBeFalse();
  });

  it("drops a key but never a health potion on victory", function () {
    player.HealthBar.currentHealth = 20;
    screen.random = function () {
      return 0; // the lowest roll, which would have been a potion drop before
    };

    screen.finish("won");

    expect(player.keys).toBe(1);
    expect(player.healthPotions).toBe(0);
    expect(player.HealthBar.currentHealth).toBe(20);
    expect(screen.message).toBe("Victory! The Iksims dropped a key.");
  });

  it("remembers whether a chest also gave a health potion", function () {
    screen.open("chest", { image: null }, player, enemy);

    screen.showChestReward(3, 8, null);
    expect(screen.chestReward.healed).toBeFalse();

    screen.showChestReward(3, 8, null, true);
    expect(screen.chestReward.healed).toBeTrue();
    expect(screen.chestReward.coins).toBe(3);
  });
});
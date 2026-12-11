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
      addCoins: function (amount) {
        this.coins += amount;
      },
      getPos: function () {
        return { x: spawned[0].x, y: spawned[0].y };
      },
    };
    expect(chests.checkEncounter(player)).toBe(spawned[0]);
    expect(chests.open(spawned[0], player)).toBe(1);
    expect(player.coins).toBe(1);
    expect(chests.open(spawned[0], player)).toBe(0);
    expect(player.coins).toBe(1);
    expect(chests.checkEncounter(player)).toBeNull();
  });

  it("drops between one and three coins when a chest is opened", function () {
    const rewards = [0, 0.5, 0.99].map(function (randomValue) {
      const chests = new Chests({}, function () {
        return randomValue;
      });
      const chest = { opened: false };
      const player = {
        coins: 0,
        addCoins: function (amount) {
          this.coins += amount;
        },
      };
      chests.chests.push(chest);

      const reward = chests.open(chest, player);
      return { reward, coins: player.coins };
    });

    expect(rewards.map(function (entry) { return entry.reward; })).toEqual([1, 2, 3]);
    expect(rewards.map(function (entry) { return entry.coins; })).toEqual([1, 2, 3]);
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
      imgMap: {},
      currentImg: null,
    };
    enemy = new Enemy(null, 1000);
    screen = new EncounterScreen(null, 1000, 600, {}, function () {
      return 0;
    });
    screen.open("enemy", { image: null }, player, enemy);
  });

  afterEach(function () {
    if (previousMageSelectScreen === undefined) {
      delete globalThis.mageSelectScreen;
    } else {
      globalThis.mageSelectScreen = previousMageSelectScreen;
    }
  });

  // it("draws combat messages in a centered text box", function () {
  //   const globalNames = [
  //     "CENTER",
  //     "CORNER",
  //     "fill",
  //     "noStroke",
  //     "pop",
  //     "push",
  //     "rect",
  //     "rectMode",
  //     "text",
  //     "textAlign",
  //     "textSize",
  //   ];
  //   const originalGlobals = {};
  //   globalNames.forEach(function (name) {
  //     originalGlobals[name] = globalThis[name];
  //   });
  //   const textCalls = [];
  //   globalThis.CENTER = 1;
  //   globalThis.CORNER = 0;
  //   ["fill", "noStroke", "pop", "push", "rectMode", "textAlign", "textSize"].forEach(
  //     function (name) {
  //       globalThis[name] = function () { };
  //     }
  //   );
  //   globalThis.rect = function () { };
  //   globalThis.text = function () {
  //     textCalls.push(Array.from(arguments));
  //   };

  //   try {
  //     screen.drawCenteredCombatMessage("Ignite tick: 2 damage to enemy.");
  //   } finally {
  //     globalNames.forEach(function (name) {
  //       if (originalGlobals[name] === undefined) {
  //         delete globalThis[name];
  //       } else {
  //         globalThis[name] = originalGlobals[name];
  //       }
  //     });
  //   }

  //   expect(textCalls[0]).toEqual([
  //     "Ignite tick: 2 damage to enemy.",
  //     110,
  //     330,
  //     780,
  //     50,
  //   ]);
  // });

  it("offers three spells and lets the player cast one from the spell book", function () {
    expect(screen.spells.length).toBe(3);
    expect(screen.spells.map(function (spell) { return spell.id; }).sort()).toEqual([1, 2, 3]);
    expect(enemy.HealthBar.currentHealth).toBe(100);
    expect(enemy.HealthBar.maxHealth).toBe(100);

    expect(screen.castSpell(2)).toBeTrue();
    expect(enemy.HealthBar.currentHealth).toBe(95);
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
    expect(screen.message).toBe("Enemy cast Ignite: 1 damage.");
    expect(player.poison).toBeTrue();
    expect(screen.enemyShakeFrames).toBe(0);
    expect(screen.playerShakeFrames).toBe(
      EncounterScreen.SHAKE_DURATION_FRAMES - 1
    );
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
    expect(enemy.HealthBar.currentHealth).toBe(99);
    expect(player.HealthBar.currentHealth).toBe(100);

    advanceCombatFrames(EncounterScreen.IMPACT_DELAY_FRAMES * 2);
    expect(player.HealthBar.currentHealth).toBe(99);
    screen.castSpell(3);
    expect(player.HealthBar.currentHealth).toBe(99);

    advanceCombatFrames(EncounterScreen.IMPACT_DELAY_FRAMES);
    expect(enemy.HealthBar.currentHealth).toBe(91);
    expect(player.HealthBar.currentHealth).toBe(99);
    advanceCombatFrames(EncounterScreen.IMPACT_DELAY_FRAMES * 2);
    expect(enemy.HealthBar.currentHealth).toBe(91);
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
      EncounterScreen.DOT_TICK_DELAY_FRAMES * 2
    );
    expect(screen.turnNumber).toBe(3);
    expect(enemy.HealthBar.currentHealth).toBe(97);
    expect(enemy.poisonStacks).toBe(2);
    expect(enemy.poisonTickDamage).toBe(2);

    screen.castSpell(1);
    advanceCombatFrames(
      EncounterScreen.IMPACT_DELAY_FRAMES * 2 +
      EncounterScreen.DOT_TICK_DELAY_FRAMES * 3
    );
    expect(screen.turnNumber).toBe(4);
    expect(enemy.poisonStacks).toBe(3);
    expect(enemy.HealthBar.currentHealth).toBe(94);

    screen.castSpell(1);
    advanceCombatFrames(
      EncounterScreen.IMPACT_DELAY_FRAMES * 2 +
      EncounterScreen.DOT_TICK_DELAY_FRAMES * 4
    );
    expect(screen.turnNumber).toBe(5);
    expect(enemy.HealthBar.currentHealth).toBe(90);
    expect(enemy.poisonStacks).toBe(4);
    expect(enemy.poisonTickDamage).toBe(4);
  });

  it("keeps a fight-long counter and schedules stacked ticks", function () {
    const ignite = EncounterScreen.spellBook[0];
    screen.applySpell(ignite, enemy, "enemy");
    expect(enemy.HealthBar.currentHealth).toBe(99);
    expect(enemy.poisonStacks).toBe(1);

    screen.turnNumber = 2;
    screen.applySpell(ignite, enemy, "enemy");
    expect(enemy.HealthBar.currentHealth).toBe(98);
    expect(enemy.poisonStacks).toBe(2);
    expect(enemy.poisonTickDamage).toBe(2);

    screen.turnNumber = 3;
    screen.applySpell(ignite, enemy, "enemy");
    expect(enemy.HealthBar.currentHealth).toBe(97);
    expect(enemy.poisonStacks).toBe(3);
    expect(enemy.poisonTickDamage).toBe(3);

    screen.turnNumber = 4;
    screen.applySpell(ignite, enemy, "enemy");
    expect(enemy.HealthBar.currentHealth).toBe(96);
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

  it("ticks stacked damage down by one and staggers separate effects", function () {
    const ignite = EncounterScreen.spellBook[0];
    const frostbite = EncounterScreen.spellBook[6];
    screen.applySpell(ignite, enemy, "enemy");
    screen.applySpell(ignite, enemy, "enemy");
    screen.applySpell(frostbite, enemy, "enemy");

    expect(enemy.poisonStacks).toBe(3);
    expect(screen.tickOngoingDamage(enemy, "enemy")).toBe(1);
    expect(enemy.poisonTickDamage).toBe(1);
    expect(screen.message).toBe("Ignite tick: 1 damage to enemy.");
    expect(screen.tickOngoingDamage(enemy, "enemy")).toBe(1);
    expect(enemy.poisonTickDamage).toBe(0);
    expect(screen.message).toBe("Ignite tick: 1 damage to enemy.");
    expect(screen.tickOngoingDamage(enemy, "enemy")).toBe(1);
    expect(enemy.poisonTickDamage).toBe(0);
    expect(screen.message).toBe("Frostbite tick: 1 damage to enemy.");
    expect(enemy.poison).toBeFalse();
  });

  it("stacks subsequent-damage spells independently on each target", function () {
    const frostbite = EncounterScreen.spellBook[6];
    screen.applySpell(frostbite, player, "player");
    screen.turnNumber = 2;
    screen.applySpell(frostbite, player, "player");

    expect(player.poisonStacks).toBe(2);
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
    enemy.HealthBar.damage(93);

    expect(screen.castSpell(3)).toBeTrue();
    expect(screen.result).toBe("won");
    expect(player.HealthBar.currentHealth).toBe(100);
    expect(screen.castSpell(2)).toBeFalse();
  });
});

describe("EncounterScreen poison stacks", () => {
  let screen;
  let player;
  let enemy;

  // Plays one full round (player spell, enemy reply) and returns how many times
  // the enemy's poison ticked during it.
  function playRound(spellId) {
    screen.tickOngoingDamage.calls.reset();
    screen.castSpell(spellId);
    let guard = 0;
    while (screen.phase !== "ready" && guard++ < 10000) {
      screen.advanceCombat();
    }
    return screen.tickOngoingDamage.calls
      .allArgs()
      .filter((args) => args[1] === "enemy").length;
  }

  beforeEach(() => {
    player = {
      inventory: [1, 2], // Ignite (poison) and Fireball (no poison)
      HealthBar: new HealthBar(10000, 0, 0, 10, 10),
      poison: false,
      poisonStacks: 0,
      poisonTickDamage: 0,
      poisonSpellName: "",
      poisonedAtTurn: 0,
      subsequentEffects: [],
      poisonStackEffects: [],
      getCoins() { return 0; },
      removeCoins() {},
      addKey() {},
      addHealthPotion() {},
      useHealthPotion() {},
    };
    enemy = new Enemy(null, 1000);
    // random() = 0.9 makes the enemy always cast Ice Storm, which has no poison
    screen = new EncounterScreen(null, 1000, 600, {}, () => 0.9, null);
    screen.open("enemy", { miniBoss: false }, player, enemy);
    enemy.HealthBar.maxHealth = 10000;
    enemy.HealthBar.currentHealth = 10000;
    spyOn(screen, "tickOngoingDamage").and.callThrough();
  });

  it("does not tick on the round poison is first applied", () => {
    expect(playRound(1)).toBe(0);
  });

  it("keeps ticking on every later round, not just the first", () => {
    playRound(1);
    expect(playRound(2)).toBe(1);
    expect(playRound(2)).toBe(1);
    expect(playRound(2)).toBe(1);
  });

  it("ticks every stack each round after poison is cast again", () => {
    playRound(1);
    playRound(2);
    expect(playRound(1)).toBe(1); // second stack is applied after this round's tick
    expect(playRound(2)).toBe(2);
    expect(playRound(2)).toBe(2);
  });

  it("deals damage to the enemy on each tick", () => {
    playRound(1);
    playRound(2);
    const before = enemy.HealthBar.currentHealth;
    playRound(2);
    // Fireball does 5, plus 1 poison tick
    expect(before - enemy.HealthBar.currentHealth).toBe(6);
  });

  it("always lets the player cast before poison on the player ticks", () => {
    // The enemy always casts Ignite (poison) on the player; the player spams Fireball
    // (no poison), so the enemy is never poisoned. Poison on the player used to tick
    // BEFORE the player's spell in that case, which looked like the enemy going first.
    screen.random = () => 0.1;
    player.HealthBar.maxHealth = 100000;
    player.HealthBar.currentHealth = 100000;

    const events = [];
    const castPlayer = screen.performPlayerSpell.bind(screen);
    const castEnemy = screen.performEnemySpell.bind(screen);
    screen.performPlayerSpell = () => { events.push("player-spell"); castPlayer(); };
    screen.performEnemySpell = () => { events.push("enemy-spell"); castEnemy(); };
    const originalTick = screen.tickOngoingDamage.bind(screen);
    screen.tickOngoingDamage = (target, side) => {
      events.push(side === "player" ? "tick-on-you" : "tick-on-enemy");
      return originalTick(target, side);
    };

    // spam the spell: try to cast on every single frame
    for (let frame = 0; frame < 3000; frame++) {
      screen.castSpell(2);
      screen.advanceCombat();
    }

    expect(events.filter((e) => e === "enemy-spell").length).toBeGreaterThan(3);
    expect(events.filter((e) => e === "tick-on-you").length).toBeGreaterThan(0);
    expect(events[0]).toBe("player-spell");
    events.forEach((event, index) => {
      if (event === "tick-on-you") {
        // a tick on you may only follow your own spell or another tick, never the enemy's cast
        expect(["player-spell", "tick-on-you"]).toContain(events[index - 1]);
      }
    });
  });

  it("clears all poison when the encounter closes", () => {
    playRound(1);
    screen.close();
    expect(enemy.poisonStackEffects.length).toBe(0);
    expect(enemy.subsequentEffects.length).toBe(0);
  });
});
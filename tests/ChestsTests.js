describe("Chests dismissal", () => {
  let chests;
  let chest;
  let player;

  beforeEach(() => {
    chests = new Chests(null);
    chest = { x: 100, y: 100, opened: false, coinsDropped: 0 };
    chests.chests = [chest];
    player = {
      w: 25,
      h: 30,
      pos: { x: 100, y: 100 },
      getPos() { return this.pos; },
      hasKey() { return false; },
      useKey() { return false; },
      addCoins() {},
    };
  });

  it("finds a chest the player is touching", () => {
    expect(chests.checkEncounter(player)).toBe(chest);
  });

  it("does not re-trigger a dismissed chest while the player still overlaps it", () => {
    chests.dismiss(chest);
    expect(chests.checkEncounter(player)).toBeNull();
    expect(chests.checkEncounter(player)).toBeNull();
  });

  it("triggers again after the player walks away and comes back", () => {
    chests.dismiss(chest);
    player.pos = { x: 500, y: 500 };
    expect(chests.checkEncounter(player)).toBeNull();
    player.pos = { x: 100, y: 100 };
    expect(chests.checkEncounter(player)).toBe(chest);
  });

  it("ignores dismiss for a chest that is not in the list", () => {
    chests.dismiss({ x: 0, y: 0, opened: false });
    expect(chests.checkEncounter(player)).toBe(chest);
  });
});

describe("Chest health potions", () => {
  let chest;
  let player;

  // Opens one chest with a fixed random value and returns the chests object
  function openWithRoll(roll) {
    const chests = new Chests(null, () => roll);
    chest = { opened: false, coinsDropped: 0, droppedPotion: false };
    chests.chests = [chest];
    chests.open(chest, player);
    return chests;
  }

  beforeEach(() => {
    player = {
      keys: 1,
      coins: 0,
      potionsFound: 0,
      potionsDrunk: 0,
      hasKey() { return this.keys > 0; },
      useKey() { this.keys--; return true; },
      addCoins(n) { this.coins += n; },
      addHealthPotion() { this.potionsFound++; },
      useHealthPotion() { this.potionsDrunk++; },
    };
  });

  it("gives a health potion on a roll below the drop chance", () => {
    openWithRoll(Chests.HEALTH_POTION_DROP_CHANCE - 0.01);
    expect(player.potionsFound).toBe(1);
    expect(player.potionsDrunk).toBe(1);
    expect(chest.droppedPotion).toBeTrue();
  });

  it("gives no health potion on a roll at or above the drop chance", () => {
    openWithRoll(Chests.HEALTH_POTION_DROP_CHANCE);
    expect(player.potionsFound).toBe(0);
    expect(chest.droppedPotion).toBeFalse();
  });

  it("drops a health potion 50% of the time", () => {
    expect(Chests.HEALTH_POTION_DROP_CHANCE).toBe(0.5);
    let drops = 0;
    for (let step = 0; step < 100; step++) {
      player.keys = 1;
      player.potionsFound = 0;
      // sample the middle of 100 equal slices so no roll lands on the boundary
      openWithRoll((step + 0.5) / 100);
      drops += player.potionsFound;
    }
    expect(drops).toBe(50);
  });

  it("never gives a potion from a chest that stays shut", () => {
    player.keys = 0;
    openWithRoll(0);
    expect(player.potionsFound).toBe(0);
    expect(chest.opened).toBeFalse();
  });

  it("still pays coins when it gives a potion", () => {
    openWithRoll(0);
    expect(player.coins).toBeGreaterThanOrEqual(Chests.MIN_COINS);
    expect(player.coins).toBeLessThanOrEqual(Chests.MAX_COINS);
  });
});
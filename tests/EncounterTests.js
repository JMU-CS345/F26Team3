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
      getPos: function () {
        return { x: spawned[0].x, y: spawned[0].y };
      },
    };
    expect(chests.checkEncounter(player)).toBe(spawned[0]);
    chests.open(spawned[0]);
    expect(chests.checkEncounter(player)).toBeNull();
  });
});

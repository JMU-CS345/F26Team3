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

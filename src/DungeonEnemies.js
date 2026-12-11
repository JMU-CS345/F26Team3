class DungeonEnemies {
  constructor(image, random = Math.random) {
    this.image = image;
    this.random = random;
    this.spriteSize = 32;
    this.enemies = [];
    this.dungeonCount = 0;
  }

  spawn(dungeon, tileSize, safeStart, count = 4, occupiedPositions = []) {
    this.dungeonCount++;
    const miniBossRoll = this.random();
    this.enemies = this._spawnPositions(
      dungeon,
      tileSize,
      safeStart,
      count,
      occupiedPositions
    ).map((position) => ({
      ...position,
      image: this.image,
      resolved: false,
      miniBoss: false,
    }));
    if (
      this.enemies.length > 0 &&
      this.shouldSpawnMiniBoss(this.dungeonCount, miniBossRoll)
    ) {
      const miniBossIndex = Math.floor(this.random() * this.enemies.length);
      this.enemies[miniBossIndex].miniBoss = true;
    }
    return this.enemies;
  }

  shouldSpawnMiniBoss(dungeonNumber, randomRoll) {
    return dungeonNumber % 5 === 0 || randomRoll < 0.15;
  }

  _spawnPositions(dungeon, tileSize, safeStart, count, occupiedPositions) {
    const candidates = [];
    for (let tileY = 2; tileY < dungeon.height - 2; tileY++) {
      for (let tileX = 2; tileX < dungeon.width - 2; tileX++) {
        if (dungeon.isWall(tileX, tileY)) {
          continue;
        }
        const x =
          tileX * tileSize - (this.spriteSize - tileSize) / 2;
        const y =
          tileY * tileSize - (this.spriteSize - tileSize) / 2;
        if (!this._hasOpenFootprint(dungeon, tileSize, x, y)) {
          continue;
        }
        if (
          safeStart &&
          Math.abs(tileX - safeStart.x) + Math.abs(tileY - safeStart.y) < 6
        ) {
          continue;
        }
        candidates.push({ tileX, tileY });
      }
    }

    for (let index = candidates.length - 1; index > 0; index--) {
      const swapIndex = Math.floor(this.random() * (index + 1));
      [candidates[index], candidates[swapIndex]] = [
        candidates[swapIndex],
        candidates[index],
      ];
    }

    const selected = [];
    candidates.forEach(({ tileX, tileY }) => {
      if (selected.length >= count) {
        return;
      }
      const tooClose = occupiedPositions.concat(selected).some(
        (position) =>
          Math.abs(tileX - position.tileX) < 5 &&
          Math.abs(tileY - position.tileY) < 5
      );
      if (!tooClose) {
        selected.push({
          tileX,
          tileY,
          x:
            tileX * tileSize - (this.spriteSize - tileSize) / 2,
          y:
            tileY * tileSize - (this.spriteSize - tileSize) / 2,
        });
      }
    });
    return selected;
  }

  _hasOpenFootprint(dungeon, tileSize, x, y) {
    const firstTileX = Math.floor(x / tileSize);
    const lastTileX = Math.floor((x + this.spriteSize - 1) / tileSize);
    const firstTileY = Math.floor(y / tileSize);
    const lastTileY = Math.floor((y + this.spriteSize - 1) / tileSize);

    for (let tileY = firstTileY; tileY <= lastTileY; tileY++) {
      for (let tileX = firstTileX; tileX <= lastTileX; tileX++) {
        if (dungeon.isWall(tileX, tileY)) {
          return false;
        }
      }
    }
    return true;
  }

  checkEncounter(player) {
    const position = player.getPos();
    return (
      this.enemies.find(
        (enemy) =>
          !enemy.resolved &&
          position.x < enemy.x + this.spriteSize &&
          position.x + player.w > enemy.x &&
          position.y + player.h > enemy.y &&
          position.y < enemy.y + this.spriteSize
      ) || null
    );
  }

  resolve(enemy) {
    if (this.enemies.includes(enemy)) {
      enemy.resolved = true;
    }
  }

  draw() {
    this.enemies.forEach((enemy) => {
      if (!enemy.resolved) {
        drawImg(enemy.image, enemy.x, enemy.y, this.spriteSize, this.spriteSize);
      }
    });
  }
}

if (typeof window !== "undefined") {
  window.DungeonEnemies = DungeonEnemies;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = DungeonEnemies;
}
class Chests {
  constructor(image, random = Math.random) {
    this.image = image;
    this.random = random;
    this.chests = [];
  }

  spawn(dungeon, tileSize, safeStart, count = 3, occupiedPositions = []) {
    this.chests = this._spawnPositions(
      dungeon,
      tileSize,
      safeStart,
      count,
      occupiedPositions
    ).map((position) => ({ ...position, image: this.image, opened: false }));
    return this.chests;
  }

  _spawnPositions(dungeon, tileSize, safeStart, count, occupiedPositions) {
    const candidates = [];
    for (let tileY = 2; tileY < dungeon.height - 2; tileY++) {
      for (let tileX = 2; tileX < dungeon.width - 2; tileX++) {
        if (dungeon.isWall(tileX, tileY)) {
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
          x: tileX * tileSize - 6,
          y: tileY * tileSize - 6,
        });
      }
    });
    return selected;
  }

  checkEncounter(player) {
    const position = player.getPos();
    return (
      this.chests.find(
        (chest) =>
          !chest.opened &&
          position.x < chest.x + 32 &&
          position.x + player.w > chest.x &&
          position.y < chest.y + 32 &&
          position.y + player.h > chest.y
      ) || null
    );
  }

  open(chest) {
    if (this.chests.includes(chest)) {
      chest.opened = true;
    }
  }

  draw() {
    this.chests.forEach((chest) => {
      if (!chest.opened) {
        drawImg(chest.image, chest.x, chest.y, 32, 32);
      }
    });
  }
}

if (typeof window !== "undefined") {
  window.Chests = Chests;
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = Chests;
}
class Chests {
  constructor(image, random = Math.random) {
    this.image = image;
    this.random = random;
    this.spriteSize = 32;
    this.chests = [];
  }

  spawn(dungeon, tileSize, safeStart, count = 3, occupiedPositions = []) {
    this.chests = this._spawnPositions(
      dungeon,
      tileSize,
      safeStart,
      count,
      occupiedPositions
    ).map((position) => ({
      ...position,
      image: this.image,
      opened: false,
      coinsDropped: 0,
    }));
    return this.chests;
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
      this.chests.find(
        (chest) =>
          !chest.opened &&
          position.x < chest.x + this.spriteSize &&
          position.x + player.w > chest.x &&
          position.y < chest.y + this.spriteSize &&
          position.y + player.h > chest.y
      ) || null
    );
  }

  open(chest, player) {
    if (!this.chests.includes(chest) || chest.opened) {
      return 0;
    }

    const coinReward = Math.min(2, Math.floor(this.random() * 3)) + 1;
    chest.opened = true;
    chest.coinsDropped = coinReward;
    if (player) {
      player.addCoins(coinReward);
    }
    return coinReward;
  }

  draw() {
    this.chests.forEach((chest) => {
      if (!chest.opened) {
        drawImg(chest.image, chest.x, chest.y, this.spriteSize, this.spriteSize);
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
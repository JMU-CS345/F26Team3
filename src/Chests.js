class Chests {
  constructor(image, random = Math.random) {
    this.image = image;
    this.random = random;
    this.spriteSize = 32;
    this.chests = [];
    this.dismissedChest = null;
  }

  spawn(dungeon, tileSize, safeStart, count = 3, occupiedPositions = []) {
    this.dismissedChest = null;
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

  // Returns the chest the player is touching, or null. A dismissed chest is ignored
  // until the player stops overlapping it.
  checkEncounter(player) {
    const position = player.getPos();
    const overlaps = (chest) =>
      !chest.opened &&
      position.x < chest.x + this.spriteSize &&
      position.x + player.w > chest.x &&
      position.y < chest.y + this.spriteSize &&
      position.y + player.h > chest.y;

    if (this.dismissedChest && !overlaps(this.dismissedChest)) {
      this.dismissedChest = null;
    }
    return (
      this.chests.find((chest) => chest !== this.dismissedChest && overlaps(chest)) || null
    );
  }

  // Stops a chest from re-triggering until the player walks away from it.
  dismiss(chest) {
    if (this.chests.includes(chest)) {
      this.dismissedChest = chest;
    }
  }

  // Opens a chest if the player has a key. Returns the coins found, or 0 if it stayed shut.
  open(chest, player) {
    if (
      !this.chests.includes(chest) ||
      chest.opened ||
      !player ||
      !player.hasKey() ||
      !player.useKey()
    ) {
      return 0;
    }

    const coinReward = Math.min(2, Math.floor(this.random() * 3)) + 1;
    chest.opened = true;
    chest.coinsDropped = coinReward;
    player.addCoins(coinReward);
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
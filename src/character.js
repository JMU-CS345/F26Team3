class character {
  static #instance = null;

  constructor(startX, startY, width, height, speed, imgMap, animConfig = {}) {
    if (character.#instance) {
      return character.#instance;
    }
    character.#instance = this;

    // Position vector
    this.pos = createVector(startX, startY);
    this.speed = speed;
    this.imgMap = imgMap;
    this.w = width;
    this.h = height;
    this.currentImg = imgMap.front;

    // Sprite sheet animation state (0-indexed frames: 0 = idle, 1 & 2 = walk)
    this.frameCount = animConfig.frameCount ?? 3;
    this.frameDelay = animConfig.frameDelay ?? 8;
    this.idleFrame = animConfig.idleFrame ?? 0;
    this.walkFrames = animConfig.walkFrames ?? this.#defaultWalkFrames(this.frameCount, this.idleFrame);

    this.walkStep = 0;
    this.frameIndex = this.idleFrame;
    this.frameTimer = 0;
    this.isMoving = false;
  }

  #defaultWalkFrames(frameCount, idleFrame) {
    const frames = [];
    for (let i = 0; i < frameCount; i++) {
      if (i !== idleFrame) {
        frames.push(i);
      }
    }
    return frames.length > 0 ? frames : [idleFrame];
  }

  update() {
    // Create a velocity vector starting at (0,0) every frame
    let vel = createVector(0, 0);

    if (keyIsDown(LEFT_ARROW) || keyIsDown(65)) {
      vel.x -= 1;
    }
    if (keyIsDown(RIGHT_ARROW) || keyIsDown(68)) {
      vel.x += 1;
    }
    if (keyIsDown(UP_ARROW) || keyIsDown(87)) {
      vel.y -= 1;
    }
    if (keyIsDown(DOWN_ARROW) || keyIsDown(83)) {
      vel.y += 1;
    }

    this.isMoving = vel.mag() > 0;

    if (this.isMoving) {
      vel.normalize();

      // Change the current sprite sheet based on dominant movement direction
      if (abs(vel.y) >= abs(vel.x)) {
        this.currentImg = vel.y < 0 ? this.imgMap.back : this.imgMap.front;
      } else {
        this.currentImg = vel.x < 0 ? this.imgMap.left : this.imgMap.right;
      }

      vel.mult(this.speed);

      // Immediately enter the walk cycle on the first step if coming from idle
      if (this.frameIndex === this.idleFrame) {
        this.walkStep = 0;
        this.frameIndex = this.walkFrames[this.walkStep];
        this.frameTimer = 0;
      } else {
        this.frameTimer++;
        if (this.frameTimer >= this.frameDelay) {
          this.frameTimer = 0;
          this.walkStep = (this.walkStep + 1) % this.walkFrames.length;
          this.frameIndex = this.walkFrames[this.walkStep];
        }
      }
    } else {
      // Reset to idle frame (index 0) when standing still
      this.frameIndex = this.idleFrame;
      this.walkStep = 0;
      this.frameTimer = 0;
    }

    // Test if X is inbounds
    let nextX = this.pos.x + vel.x;
    if (!this.checkCollision(nextX, this.pos.y)) {
      this.pos.x = nextX;
    }

    // Test if Y is inbounds
    let nextY = this.pos.y + vel.y;
    if (!this.checkCollision(this.pos.x, nextY)) {
      this.pos.y = nextY;
    }
  }

  setDungeon(dungeon, tileSize) {
    this.dungeon = dungeon;
    this.tileSize = tileSize;
  }

  setSpriteSheet(imgMap) {
    this.imgMap = imgMap;
  }

  checkCollision(px, py) {
    if (!this.dungeon) return false;

    const left = Math.floor(px / this.tileSize);
    const right = Math.floor((px + this.w - 1) / this.tileSize);
    const top = Math.floor(py / this.tileSize);
    const bottom = Math.floor((py + this.h - 1) / this.tileSize);

    for (let ty = top; ty <= bottom; ty++) {
      for (let tx = left; tx <= right; tx++) {
        if (this.dungeon.isWall(tx, ty)) return true;
      }
    }
    return false;
  }

  getPos() {
    return { x: this.pos.x, y: this.pos.y };
  }

  setPos(x, y) {
    this.pos.x = x;
    this.pos.y = y;
  }

  setSize(height, width) {
    this.h = height;
    this.w = width;
  }

  drawCharacter(frameIndex = this.frameIndex, frameCount = this.frameCount) {
    const img = this.currentImg;
    if (!img) return;

    // Assumes a horizontal strip of `frameCount` frames across the image width
    const safeCount = Math.max(1, frameCount);
    const safeIndex = ((frameIndex % safeCount) + safeCount) % safeCount;
    const frameW = img.width / safeCount;
    const frameH = img.height;
    const sx = safeIndex * frameW;
    const sy = 0;

    drawImg(img, sx, sy, frameW, frameH, this.pos.x, this.pos.y, this.w, this.h);
  }

  // True if any part of the character overlaps the outermost ring of dungeon tiles.
  isTouchingDungeonEdge() {
    if (!this.dungeon) return false;

    const left = Math.floor(this.pos.x / this.tileSize);
    const right = Math.floor((this.pos.x + this.w - 1) / this.tileSize);
    const top = Math.floor(this.pos.y / this.tileSize);
    const bottom = Math.floor((this.pos.y + this.h - 1) / this.tileSize);

    return (
      left <= 0 ||
      top <= 0 ||
      right >= this.dungeon.width - 1 ||
      bottom >= this.dungeon.height - 1
    );
  }
}

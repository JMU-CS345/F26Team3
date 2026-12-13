class character {
  static #instance = null;

  constructor(startX, startY, width, height, speed, spriteSheet, animConfig = {}, fightImg, mBimg) {
    if (character.#instance) return character.#instance;
    character.#instance = this;

    this.pos = createVector(startX, startY);
    this.speed = speed;
    this.w = width;
    this.h = height;

    this.sheetRows = animConfig.rows ?? 4;
    this.sheetCols = animConfig.cols ?? 3;
    this.directionOrder = animConfig.directionOrder ?? ["front", "right", "back", "left"];

    this.fightImg = fightImg;
    this.mBimg = mBimg;

    this.frameCount = animConfig.frameCount ?? 3;
    this.frameDelay = animConfig.frameDelay ?? 8;
    this.idleFrame = animConfig.idleFrame ?? 0;
    this.walkFrames = animConfig.walkFrames ?? this.#defaultWalkFrames();

    this.walkStep = 0;
    this.frameIndex = this.idleFrame;
    this.frameTimer = 0;
    this.isMoving = false;

    // spellbook
    this.inventory = [];
    this.wallet = 0;
    this.keys = 0;
    this.healthPotions = 0;

    this.HealthBar = new HealthBar(100, 100, 50, 200, 20);
    this.poison = false; // if player casts a spell that does dmg over time this flag is true;
    this.poisonStacks = 0;
    this.poisonTickDamage = 0;
    this.poisonSpellName = "";
    this.poisonedAtTurn = 0;
    this.subsequentEffects = [];
    this.poisonStackEffects = [];
    this.setSpriteSheet(spriteSheet);
  }

  #defaultWalkFrames() {
    const frames = [];
    for (let i = 0; i < this.frameCount; i++) {
      if (i !== this.idleFrame) frames.push(i);
    }
    return frames.length > 0 ? frames : [this.idleFrame];
  }

  #buildDirectionalMap(sheetImg) {
    if (!sheetImg) return {};

    // Support mock imgMap objects in black-box tests when no real image dimensions exist
    if (typeof sheetImg.width !== "number" || typeof sheetImg.height !== "number") {
      return sheetImg;
    }

    const map = {};
    const cellW = Math.floor(sheetImg.width / this.sheetCols);
    const cellH = Math.floor(sheetImg.height / this.sheetRows);

    for (let r = 0; r < this.sheetRows; r++) {
      const dir = this.directionOrder[r] ?? `strip_${r}`;
      const stripCanvas = document.createElement("canvas");
      stripCanvas.width = cellW * this.sheetCols;
      stripCanvas.height = cellH;
      const ctx = stripCanvas.getContext("2d");

      for (let c = 0; c < this.sheetCols; c++) {
        ctx.drawImage(sheetImg, c * cellW, r * cellH, cellW, cellH, c * cellW, 0, cellW, cellH);
      }
      map[dir] = stripCanvas;
    }

    return map;
  }

  #tileBounds(px = this.pos.x, py = this.pos.y) {
    return {
      left: Math.floor(px / this.tileSize),
      right: Math.floor((px + this.w - 1) / this.tileSize),
      top: Math.floor(py / this.tileSize),
      bottom: Math.floor((py + this.h - 1) / this.tileSize),
    };
  }

  update() {
    const vel = createVector(0, 0);
    if (keyIsDown(LEFT_ARROW) || keyIsDown(65)) vel.x -= 1;
    if (keyIsDown(RIGHT_ARROW) || keyIsDown(68)) vel.x += 1;
    if (keyIsDown(UP_ARROW) || keyIsDown(87)) vel.y -= 1;
    if (keyIsDown(DOWN_ARROW) || keyIsDown(83)) vel.y += 1;

    this.isMoving = vel.mag() > 0;

    if (this.isMoving) {
      vel.normalize();
      this.currentImg =
        abs(vel.y) >= abs(vel.x)
          ? vel.y < 0 ? this.imgMap.back : this.imgMap.front
          : vel.x < 0 ? this.imgMap.left : this.imgMap.right;

      vel.mult(this.speed);

      if (this.frameIndex === this.idleFrame) {
        this.walkStep = 0;
        this.frameIndex = this.walkFrames[this.walkStep];
        this.frameTimer = 0;
      } else if (++this.frameTimer >= this.frameDelay) {
        this.frameTimer = 0;
        this.walkStep = (this.walkStep + 1) % this.walkFrames.length;
        this.frameIndex = this.walkFrames[this.walkStep];
      }
    } else {
      this.frameIndex = this.idleFrame;
      this.walkStep = 0;
      this.frameTimer = 0;
    }

    const nextX = this.pos.x + vel.x;
    if (!this.checkCollision(nextX, this.pos.y)) this.pos.x = nextX;

    const nextY = this.pos.y + vel.y;
    if (!this.checkCollision(this.pos.x, nextY)) this.pos.y = nextY;
  }

  setDungeon(dungeon, tileSize) {
    this.dungeon = dungeon;
    this.tileSize = tileSize;
  }

  setSpriteSheet(spriteSheet) {
    this.imgMap = this.#buildDirectionalMap(spriteSheet);
    this.currentImg = this.imgMap.front ?? Object.values(this.imgMap)[0] ?? null;
  }

  setPoison(bool) {
    this.poison = bool; // type safe?
  }

  checkCollision(px, py) {
    if (!this.dungeon) return false;
    const { left, right, top, bottom } = this.#tileBounds(px, py);

    for (let ty = top; ty <= bottom; ty++) {
      for (let tx = left; tx <= right; tx++) {
        if (this.dungeon.isWall(tx, ty)) return true;
      }
    }
    return false;
  }

  getPos() { return { x: this.pos.x, y: this.pos.y }; }
  setPos(x, y) { this.pos.x = x; this.pos.y = y; }
  setSize(height, width) { this.h = height; this.w = width; }

  // ---Spell utils---
  // returns true if the spell was added, false if the player already owns it
  addSpell(spellID) {
    if (!this.isValidId(spellID)) {
      throw new Error("addSpell expects an int between 1 and 9");
    }
    if (this.inventory.includes(spellID)) return false;
    this.inventory.push(spellID);
    return true;
  }

  hasSpell(spellID) {
    if (!this.isValidId(spellID)) {
      throw new Error("hasSpell expects an int between 1 and 9");
    }
    return this.inventory.includes(spellID);
  }
  // resets player spells to only have the first spell
  clearSpells() { this.inventory = [this.inventory.slice()]; }
  // completely wipes player spells (for death)
  wipeSpells() { this.inventory = []; }

  // helper method for utils
  isValidId(spellID) { return Number.isInteger(spellID) && spellID <= 9 && spellID > 0; }

  // ---COINS---
  addCoins(val) { this.wallet += val; }
  removeCoins(val) { this.wallet -= val; }
  setCoins(val) { this.wallet = val; } // is this type safe?
  getCoins() { return this.wallet; }
  addKey() { this.keys++; }
  hasKey() { return this.keys > 0; }
  useKey() {
    if (!this.hasKey()) return false;
    this.keys--;
    return true;
  }
  addHealthPotion() { this.healthPotions++; }
  useHealthPotion() {
    if (this.healthPotions <= 0) return 0;
    this.healthPotions--;
    const healAmount = Math.ceil(this.HealthBar.maxHealth * 0.8);
    this.HealthBar.heal(healAmount);
    return healAmount;
  }

  drawCharacter(frameIndex = this.frameIndex, frameCount = this.frameCount) {
    const img = this.currentImg;
    if (!img) return;

    const safeCount = Math.max(1, frameCount);
    const safeIndex = ((frameIndex % safeCount) + safeCount) % safeCount;
    const width = typeof img.width === "number" ? img.width : this.w * safeCount;
    const height = typeof img.height === "number" ? img.height : this.h;
    const frameW = width / safeCount;

    drawImg(img, safeIndex * frameW, 0, frameW, height, this.pos.x, this.pos.y, this.w, this.h);
  }

  isTouchingDungeonEdge() {
    if (!this.dungeon) return false;
    const { left, right, top, bottom } = this.#tileBounds();
    return (
      left <= 0 ||
      top <= 0 ||
      right >= this.dungeon.width - 1 ||
      bottom >= this.dungeon.height - 1
    );
  }

  setFightImg(flower) {
    if (flower === 1) {
      this.fightImg = mindFight;
      this.mBimg = mindMB;
    } else if (flower === 2) {
      this.fightImg = fireFight;
      this.mBimg = fireMB;
    } else {
      this.fightImg = iceFight;
      this.mBimg = iceMB;
    }
  }
}

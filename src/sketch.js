let backgroundImage;
let overWorld;
let playerHealth;
let smis;
let popMart;
let secretMessage;
let inShop = false; // SHOP
let ready = false;  // set true at the end of setup()
let dungeon;
let dungeonFloorImage;
let dungeonWallImage;
let dungeonImageCache;
let enemyImage;
let enemyPlaceholderImage;
let chestImage;
let brainBash;
let daze;
let fireball;
let flamethrower;
let frostbite;
let iceStorm;
let icicle;
let ignite;
let traumatize;
let fightScreenImage;
let coinImage;
let coin;
let mindFight;
let fireFight;
let iceFight;
let MindEncounter;
let FireEncounter;
let IceEncounter;
let mindMB;
let iceMB;
let fireMB;
let showDungeon = true;
const canvasWidth = 1000;
const canvasHeight = 600;
const dungeonTileSize = 20;
const characterSize = 30;
const smisSpeed = 4;
const dungeonCorridorWidth = Math.ceil(characterSize / dungeonTileSize) + 1;
const dungeonExitCount = 1;
let titleScreen;
let mageSelectScreen;
let smiskiGarden;
let smiskiGardenFire;
let smiskiGardenFrost;
let smiskiGardenMind;
let whichSmiski;
let dungeonEnemies;
let chests;
let encounterScreen;
let evilSmis;
// variable for checking if smiski has spawned in the dungeon
let hasSpawned;

// Native browser image loading: resolves only once the pixels are really there
function loadImg(path) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not load ' + path));
    img.src = path;
  });
}

// Draws a native image onto the p5 canvas (respects push/pop and transforms)
function drawImg(img, ...args) {
  if (!img) return;

  if (args.length === 4) {
    const [dx, dy, dw, dh] = args;
    drawingContext.drawImage(img, dx, dy, dw, dh);
  } else if (args.length === 8) {
    const [sx, sy, sw, sh, dx, dy, dw, dh] = args;
    drawingContext.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
  } else {
    throw new Error(
      `drawImg expects 5 or 9 arguments, but received ${args.length + 1}.`
    );
  }
}

function cacheDungeonImage(dungeon) {
  const cachedCanvas = document.createElement("canvas");
  cachedCanvas.width = canvasWidth;
  cachedCanvas.height = canvasHeight;
  const context = cachedCanvas.getContext("2d");

  drawDungeon(
    dungeon,
    (tile, x, y, size) => {
      context.drawImage(
        tile === 1 ? dungeonWallImage : dungeonFloorImage,
        x,
        y,
        size,
        size
      );
    },
    dungeonTileSize
  );

  return cachedCanvas;
}

// CAVE: rebuilds the whole dungeon when the player walks into the cave
function enterCave() {
  dungeon.generate();
  dungeonImageCache = cacheDungeonImage(dungeon);
  const safeStart = dungeon.getSafeStartPosition();
  const enemySpawns = dungeonEnemies.spawn(dungeon, dungeonTileSize, safeStart);
  chests.spawn(dungeon, dungeonTileSize, safeStart, 3, enemySpawns);
  showDungeon = true; // dungeon branch repositions him because hasSpawned is false
}

async function setup() {
  try {
    createCanvas(canvasWidth, canvasHeight);

    backgroundImage = await loadImg('./src/assets/environment/GrassyPlain.png');
    dungeonFloorImage = await loadImg('./src/assets/DunegonWallsAndFloors/Cave-Floor.png');
    dungeonWallImage = await loadImg('./src/assets/DunegonWallsAndFloors/Cave-Walls.png');

    dungeon = new RandomDungeon(
      canvasWidth / dungeonTileSize,
      canvasHeight / dungeonTileSize
    );
    dungeon.corridorWidth = dungeonCorridorWidth;
    dungeon.exitCount = dungeonExitCount;
    dungeon.generate();
    dungeonImageCache = cacheDungeonImage(dungeon);
    const safeStart = dungeon.getSafeStartPosition();

    caveImage = await loadImg('./src/assets/environment/Cave.png');
    shopImage = await loadImg('./src/assets/environment/Shop.png');

    smiskiGarden = await loadImg('./src/assets/environment/Smiski-Garden.png');
    smiskiGardenFire = await loadImg('./src/assets/environment/Smiski-Garden-Fire.png');
    smiskiGardenFrost = await loadImg('./src/assets/environment/Smiski-Garden-Ice.png');
    smiskiGardenMind = await loadImg('./src/assets/environment/Smiski-Garden-Mind.png');
    enemyImage = await loadImg('./src/assets/sprites/Iksims-Sprite.png');
    enemyPlaceholderImage = await loadImg('./src/assets/placeholders/enemy.svg');
    chestImage = await loadImg('./src/assets/sprites/Chest.png');
    coinImage = await loadImg('./src/assets/sprites/Smiski-Coin.png');
    fightScreenImage = await loadImg('./src/assets/environment/Encounter_Background.png');

    // SMISKI SPRITES
    greySmisSheet = await loadImg('./src/assets/sprites/Grey-Smiski-Walk.png');
    GreenSmisSheet = await loadImg('./src/assets/sprites/Green-Smiski-Walk.png');
    FireSmisSheet = await loadImg('./src/assets/sprites/Fire-Smiski-Walk.png');
    FrostSmisSheet = await loadImg('./src/assets/sprites/Frost-Smiski-Walk.png');
    MindSmisSheet = await loadImg('./src/assets/sprites/Mind-Smiski-Walk.png');
    flowerMap = { 1: MindSmisSheet, 2: FireSmisSheet, 3: FrostSmisSheet };
    // the fight image is set later by smis.setFightImg(), once a mage is chosen
    smis = new character(450, 550, characterSize * 0.85, characterSize, smisSpeed, greySmisSheet);

    // ENEMY
    evilSmis = new Enemy(enemyImage, canvasWidth);

    // FLOWERS
    fireFlower = await loadImg('./src/assets/sprites/Smiski-Flower-Fire.png');
    iceFlower = await loadImg('./src/assets/sprites/Smiski-Flower-Ice.png');
    mindFlower = await loadImg('./src/assets/sprites/Smiski-Flower-Mind.png');

    // POTIONS
    brainBash = await loadImg('./src/assets/shop_sprites/brain_bash.PNG');
    daze = await loadImg('./src/assets/shop_sprites/daze.PNG');
    fireball = await loadImg('./src/assets/shop_sprites/fireball.PNG');
    flamethrower = await loadImg('./src/assets/shop_sprites/flamethrower.PNG');
    frostbite = await loadImg('./src/assets/shop_sprites/frostbite.PNG');
    iceStorm = await loadImg('./src/assets/shop_sprites/ice_storm.PNG');
    icicle = await loadImg('./src/assets/shop_sprites/icicle.PNG');
    ignite = await loadImg('./src/assets/shop_sprites/ignite.PNG');
    traumatize = await loadImg('./src/assets/shop_sprites/traumatize.PNG');

    // FIGHT SCREEN ART (one combined image per mage)
    iceFight = await loadImg('./src/assets/sprites/Frost-Iksims.png');
    mindFight = await loadImg('./src/assets/sprites/Mind-Iksims.png');
    fireFight = await loadImg('./src/assets/sprites/Fire-Iksims.png');

    mindMB = await loadImg('./src/assets/sprites/Mind-MB.png');
    iceMB = await loadImg('./src/assets/sprites/Ice-MB.png');
    fireMB = await loadImg('./src/assets/sprites/Fire-MB.png');

    dungeonEnemies = new DungeonEnemies(enemyImage);
    const enemySpawns = dungeonEnemies.spawn(dungeon, dungeonTileSize, safeStart);
    chests = new Chests(chestImage);
    chests.spawn(dungeon, dungeonTileSize, safeStart, 3, enemySpawns);
    encounterScreen = new EncounterScreen(
      fightScreenImage,
      canvasWidth,
      canvasHeight,
      {
        1: ignite,
        2: fireball,
        3: flamethrower,
        4: traumatize,
        5: brainBash,
        6: daze,
        7: frostbite,
        8: icicle,
        9: iceStorm,
      },
      Math.random,
      enemyPlaceholderImage
    );

    overWorld = new OverWorld(backgroundImage, caveImage, shopImage, coinImage);
    titleScreen = new TitleScreen(fireFlower, iceFlower, mindFlower);
    mageSelectScreen = new MageSelectScreen(smiskiGarden, smis);
    whichSmiski = new WhichSmiski(traumatize, ignite, frostbite);
    popMart = new Shop(coinImage);
    secretMessage = new Secret(fireFlower, iceFlower, mindFlower);

    ready = true;
  } catch (e) {
    console.error('setup failed:', e);
  }
}

function draw() {
  if (!ready) return; // setup() is async, so wait for it to finish

  if (titleScreen.title) { // Title Screen
    titleScreen.drawTitleScreen();
  } else if (mageSelectScreen.gardenBoolean) { // Garden
    // reset smiski spawn params
    hasSpawned = false;
    mageSelectScreen.drawSmiskiGarden();
    smis.update();
    smis.drawCharacter();
  } else if (whichSmiski.selectedSmiski) { // Smiski selection
    whichSmiski.setFlower(mageSelectScreen.fChoice);
    whichSmiski.drawWhichSmiski();
    whichSmiski.setPotion(smis);
    smis.setSpriteSheet(flowerMap[mageSelectScreen.fChoice]);
    smis.setFightImg(mageSelectScreen.fChoice);
  } else {
    cursor(ARROW);

    if (showDungeon && dungeon && dungeonFloorImage && dungeonWallImage) { // Dungeon
      // updates smiski upon entering the dungeon
      if (!hasSpawned) {
        const start = dungeon.getSafeStartPosition();
        smis.setPos(start.x * dungeonTileSize, start.y * dungeonTileSize);
        smis.setDungeon(dungeon, dungeonTileSize);
        hasSpawned = true;
      }
      // draws dungeon
      drawImg(dungeonImageCache, 0, 0, canvasWidth, canvasHeight);

      if (!encounterScreen.isOpen) {
        smis.update();
        const enemy = dungeonEnemies.checkEncounter(smis);
        if (enemy) {
          encounterScreen.open("enemy", enemy, smis, evilSmis);
        } else {
          const chest = chests.checkEncounter(smis);
          if (chest) {
            encounterScreen.open("chest", chest);
          }
        }
      }

      if (!encounterScreen.isOpen && smis.isTouchingDungeonEdge()) {
        smis.HealthBar.heal(smis.HealthBar.maxHealth);
        showDungeon = false;
        smis.setDungeon(null, dungeonTileSize); // checkCollision already returns false when dungeon is null
        smis.setPos(750, 300);                  // wherever you want them to appear in the overworld
      }

      if (!encounterScreen.isOpen) {
        dungeonEnemies.draw();
        chests.draw();
      }
    } else {
      // SHOP: the shop is its own scene, so the overworld and movement are skipped
      if (inShop) {
        popMart.drawShop(smis);
      } else {
        overWorld.drawOverWorld();
        // reset smiski spawn params
        hasSpawned = false;
        smis.update();
        // CAVE, SHOP and SECRET triggers
        if (overWorld.inCave(smis)) {
          enterCave();
        } else if (overWorld.shopping(smis)) {
          inShop = true;
        } else if (overWorld.foundSecret(smis)) {
          secretMessage.drawSecretMessage();
          secretMessage.drawFlowers();
          if (secretMessage.canAdd) {
            smis.addCoins(5);
            secretMessage.canAdd = false;
          }
        }
      }
    }

    if (encounterScreen.isOpen) {
      encounterScreen.draw();
    } else {
      if (!inShop) {          // SHOP: hide the smiski inside the shop
        smis.drawCharacter();
      }
    }
  }
}

function leaveShop() {
  inShop = false;
  popMart.message = null;
  smis.setPos(465, 330);
}

function mousePressed() {
  if (encounterScreen && encounterScreen.isOpen) {
    encounterScreen.handleClick(mouseX, mouseY);
    return;
  }
  if (titleScreen) titleScreen.mousePressed();
  if (inShop) {
    if (!popMart.message && popMart.isOverExit(mouseX, mouseY)) {
      leaveShop();
    } else {
      popMart.handleClick(mouseX, mouseY, smis);
    }
  }
}

function keyPressed() {
  // SHOP
  if (inShop && keyCode === ESCAPE) {
    leaveShop();
    return;
  }

  // CHEST: E opens it, shows "no key", or closes the result screen
  if (
    encounterScreen &&
    encounterScreen.isOpen &&
    encounterScreen.kind === "chest" &&
    (keyCode === 69 || key === "e" || key === "E")
  ) {
    if (encounterScreen.chestLocked || encounterScreen.chestReward) {
      const chest = encounterScreen.encounter;
      encounterScreen.close();
      chests.dismiss(chest); // don't re-trigger until the player walks off it
      showDungeon = true;
      smis.setDungeon(dungeon, dungeonTileSize);
    } else if (!smis.hasKey()) {
      encounterScreen.showChestLocked();
    } else {
      const chest = encounterScreen.encounter;
      const coins = chests.open(chest, smis);
      encounterScreen.showChestReward(coins, smis.getCoins(), coinImage, chest.droppedPotion);
    }
    return;
  }

  // ENEMY: 1-3 cast a spell, E leaves once the fight is over
  if (encounterScreen && encounterScreen.isOpen && encounterScreen.kind === "enemy") {
    if (key === "1" || key === "2" || key === "3") {
      encounterScreen.castSpellAt(Number(key) - 1);
      return;
    }
    if ((key === "e" || key === "E") && encounterScreen.result !== null) {
      const result = encounterScreen.result;
      const encounter = encounterScreen.close();
      if (result === "won") {
        dungeonEnemies.resolve(encounter);
      } else {
        smis.HealthBar.heal(smis.HealthBar.maxHealth);
        smis.setDungeon(null, dungeonTileSize);
        smis.setPos(750, 300);
        showDungeon = false;
      }
      return;
    }
  }
}
let backgroundImage;
let overWorld;
let playerHealth;
let smis;
let popMart;
let inShop = false; // SHOP
let ready = false;  // set true at the end of setup()
let dungeon;
let dungeonFloorImage;
let dungeonWallImage;
let dungeonImageCache;
let enemyImage;
let chestImage;
let fightScreenImage;
let showDungeon = true;
const canvasWidth = 1000;
const canvasHeight = 600;
const dungeonTileSize = 20;
const characterSize = 50;
const smisSpeed = 4;
const dungeonCorridorWidth = Math.ceil(characterSize / dungeonTileSize);
const dungeonExitCount = 1;
let titleScreen;
let mageSelectScreen;
let smiskiGarden;
let whichSmiski;
let dungeonEnemies;
let chests;
let encounterScreen;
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
<<<<<<< HEAD

  // Load sprite sheet
  fireSmiSheet = await loadImg('./src/assets/sprites/Fire-Smiski-Walk.png');
  frostSmiSheet = await loadImg('./src/assets/sprites/Frost-Smiski-Walk.png');
  MindSmiSheet = await loadImg('./src/assets/sprites/Mind-Smiski-Walk.png');
  GreenSmiSheet = await loadImg('./src/assets/sprites/Green-Smiski-Walk.png');
  greySmiSheet = await loadImg('./src/assets/sprites/Grey-Smiski-Walk.png');
  smis = new character(450, 550, characterSize, characterSize, smisSpeed, greySmiSheet, {
    frameDelay: 8, // higher = slower animation
  });

  fireFlower = await loadImg('./src/assets/sprites/Smiski-Flower-Fire.png');
  iceFlower = await loadImg('./src/assets/sprites/Smiski-Flower-Ice.png');
  mindFlower = await loadImg('./src/assets/sprites/Smiski-Flower-Mind.png');

  smiskiGarden = await loadImg('./src/assets/environment/Smiski-Garden.png');
  enemyImage = await loadImg('./src/assets/placeholders/enemy.svg');
  chestImage = await loadImg('./src/assets/placeholders/chest.svg');
  fightScreenImage = await loadImg('./src/assets/placeholders/fight-screen.svg');

  dungeonEnemies = new DungeonEnemies(enemyImage);
=======
>>>>>>> origin
  const enemySpawns = dungeonEnemies.spawn(dungeon, dungeonTileSize, safeStart);
  chests.spawn(dungeon, dungeonTileSize, safeStart, 3, enemySpawns);
  showDungeon = true; // dungeon branch repositions him because hasSpawned is false
}

async function setup() {
  try {
    createCanvas(canvasWidth, canvasHeight);

    backgroundImage = await loadImg('./src/assets/environment/GrassyPlain.png');
    dungeonFloorImage = await loadImg('./src/assets/DunegonWallsAndFloors/dungeon-floor.svg');
    dungeonWallImage = await loadImg('./src/assets/DunegonWallsAndFloors/dungeon-wall.svg');

    dungeon = new RandomDungeon(
      canvasWidth / dungeonTileSize,
      canvasHeight / dungeonTileSize
    );
    dungeon.corridorWidth = dungeonCorridorWidth;
    dungeon.exitCount = dungeonExitCount;
    dungeon.generate();
    dungeonImageCache = cacheDungeonImage(dungeon);
    const safeStart = dungeon.getSafeStartPosition();
    smisFront = await loadImg('./src/assets/sprites/SmiskiFront.png');
    smisBack = await loadImg('./src/assets/sprites/SmiskiBack.png');
    smisLeft = await loadImg('./src/assets/sprites/SmiskiLeft.png');
    smisRight = await loadImg('./src/assets/sprites/SmiskiRight.png');

    caveImage = await loadImg('./src/assets/environment/Cave.png');
    shopImage = await loadImg('./src/assets/environment/Shop.png');

    SmisMap = {
      front: smisFront,
      back: smisBack,
      left: smisLeft,
      right: smisRight
    };

    smis = new character(450, 550, characterSize, characterSize, smisSpeed, SmisMap);

    fireFlower = await loadImg('./src/assets/sprites/Smiski-Flower-Fire.png');
    iceFlower = await loadImg('./src/assets/sprites/Smiski-Flower-Ice.png');
    mindFlower = await loadImg('./src/assets/sprites/Smiski-Flower-Mind.png');

    smiskiGarden = await loadImg('./src/assets/environment/Smiski-Garden.png');
    enemyImage = await loadImg('./src/assets/placeholders/enemy.svg');
    chestImage = await loadImg('./src/assets/placeholders/chest.svg');
    fightScreenImage = await loadImg('./src/assets/placeholders/fight-screen.svg');

    dungeonEnemies = new DungeonEnemies(enemyImage);
    const enemySpawns = dungeonEnemies.spawn(dungeon, dungeonTileSize, safeStart);
    chests = new Chests(chestImage);
    chests.spawn(dungeon, dungeonTileSize, safeStart, 3, enemySpawns);
    encounterScreen = new EncounterScreen(
      fightScreenImage,
      canvasWidth,
      canvasHeight
    );

    playerHealth = new HealthBar(100, 50, 50, 200, 20);
    overWorld = new OverWorld(backgroundImage, caveImage, shopImage);
    titleScreen = new TitleScreen(fireFlower, iceFlower, mindFlower);
    mageSelectScreen = new MageSelectScreen(smiskiGarden, smis);
    whichSmiski = new WhichSmiski();
    popMart = new Shop(); // SHOP: class in shop.js must be named Shop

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
          encounterScreen.open("enemy", enemy);
        } else {
          const chest = chests.checkEncounter(smis);
          if (chest) {
            encounterScreen.open("chest", chest);
          }
        }
      }

      if (!encounterScreen.isOpen && smis.isTouchingDungeonEdge()) {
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
        popMart.drawShop();
      } else {
        overWorld.drawOverWorld();
        // reset smiski spawn params
        hasSpawned = false;
        smis.update();
        // CAVE and SHOP triggers
        if (overWorld.inCave(smis)) {
          enterCave();
        } else if (overWorld.shopping(smis)) {
          inShop = true;
        }
      }
    }

    if (encounterScreen.isOpen) {
      encounterScreen.draw();
    } else {
      playerHealth.draw();
      if (!inShop) {          // SHOP: hide the smiski inside the shop
        smis.drawCharacter();
      }
    }
  }
}

// SHOP
function leaveShop() {
  inShop = false;
  smis.setPos(465, 330); // just below the door, so it doesn't instantly re-trigger
}

function mousePressed() {
  if (titleScreen) titleScreen.mousePressed();
  if (inShop && popMart.isOverExit(mouseX, mouseY)) leaveShop(); // SHOP
}

function keyPressed() {
  // SHOP
  if (inShop && keyCode === ESCAPE) {
    leaveShop();
    return;
  }

  if (
    encounterScreen &&
    encounterScreen.isOpen &&
    (key === "e" || key === "E")
  ) {
    const encounterKind = encounterScreen.kind;
    const encounter = encounterScreen.close();
    if (encounterKind === "enemy") {
      dungeonEnemies.resolve(encounter);
    } else {
      chests.open(encounter);
    }
  }
}
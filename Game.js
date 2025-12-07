import * as THREE from 'three';
import { OrbitControls } from 'https://unpkg.com/three@0.157.0/examples/jsm/controls/OrbitControls.js';
import Stats from 'https://unpkg.com/three@0.169.0/examples/jsm/libs/stats.module.js';

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();

  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------------------------
// 1. Basic setup
// ---------------------------
const scene = new THREE.Scene();
//scene.background = new THREE.Color(0x93E7FB); // soft sky blue

const camera = new THREE.PerspectiveCamera(
  60,
  window.innerWidth / window.innerHeight,
  0.1,
  1000
);
camera.position.set(55, 40, 55);
camera.lookAt(0, 10, 0);

const renderer = new THREE.WebGLRenderer();//{ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x93E7FB);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.update();

const stats = new Stats();
document.body.appendChild(stats.dom);

//----Snowflakes----
const snowflakes = [];
const SNOW_COUT = 100;

//--------------------
//  Balance board
//--------------------
let meter = 50; // player starting balance
let maxMeter = 100; // cap on meter
let minMeter = 0;

function updateMeter() // funtion that will control the meter value changes and updatre the UI
{
  if (meter > maxMeter) meter = maxMeter;
  if (meter < minMeter) meter = minMeter;

  //UI update
  document.getElementById("bb-value-text").textContent = meter;

  let fill = (meter / maxMeter) * 100;
  document.getElementById("bb-fill").style.width = fill + "%";

  //Debug
  console.log("Loki's Balance Meter:", meter);
}

//initialise when page loads
updateMeter();

//Choice Box No.1
const choiceBox = document.getElementById("choiceBox");
const btnServe = document.getElementById("btnServe");
const btnIgnore = document.getElementById("btnIgnore");

//Choice Box No.2
const choiceBox2 = document.getElementById("choiceBox2");
const btnChat = document.getElementById("btnChat");
const btnRude = document.getElementById("btnRude");

//choice Box No.3
const godTaskBox = document.getElementById("godTaskBox");
const btnSpecialAction = document.getElementById("btnSpecialAction");


function showChoice(whichBox)
{
  hideChoice();
  whichBox.style.display = "block";
}

function hideChoice(whichBox)
{
  choiceBox.style.display = "none";
  choiceBox2.style.display = "none";
  //godTaskBox.style.display = "none";
}

// start hidden – only show when Loki reaches an NPC
hideChoice();

//Event listeners
btnServe.addEventListener("click", () =>
{
  ServeCustomer();
  hideChoice();
  canShowChoice = true; // allow next interaction
});

btnIgnore.addEventListener("click", () =>
{
  IgnoreCustomer();
  hideChoice();
  canShowChoice = true;
});

btnChat.addEventListener("click", () =>
{
  ChatToCustomer(); //define
  hideChoice();
  canShowChoice = true;
});

btnRude.addEventListener("click", () =>
{
  RudeToCustomer(); // define
  hideChoice();
  canShowChoice = true;
});

btnSpecialAction.addEventListener("click", () =>
{
  SpecialAction(); //define
  hideChoice();
  canShowChoice = true;
})

//controls
let serving = +5;
let ignore = -5;
let Chat = +2;
let Rude = -8;
let SpecialAction = +10;
    
window.ServeCustomer = function() // now a public function 
{
  meter = meter + 5;
  console.log("Served", meter);
  updateMeter();
}

window.IgnoreCustomer = function()
{
  meter = meter - 5;
  console.log("Ignored", meter);
  updateMeter();

  if (activeCustomer)
  {
    console.log("Customer walks away!");

    // remember where this customer was standing
    const spawnX = activeCustomer.position.x;
    const spawnY = activeCustomer.position.y;
    const spawnZ = activeCustomer.position.z;

    // move old customer off screen
    activeCustomer.position.set(999, 999, 999);

    // 50% chance a new customer appears at same spot
    const chance = Math.random();
    console.log("Chance value:", chance);

    if (chance < 0.5) // 50% prob
    {
      console.log("A new customer appears!");

      const newColour = Math.floor(Math.random() * 0xffffff);

      // use global helper so we can spawn from here <<< NEW
      const newCustomer = window.addCustomerNPCGlobal(spawnX, spawnY, spawnZ, newColour);

      // put newCustomer in the correct slot
      if (activeCustomer === tableCustomer1) 
      {
        tableCustomer1 = newCustomer;
      }
      else if (activeCustomer === tableCustomer2) 
      {
        tableCustomer2 = newCustomer;
      }
      else if (activeCustomer === upstairsCustomer1) 
      {
        upstairsCustomer1 = newCustomer;
      }
      else if (activeCustomer === upstairsCustomer2) 
      {
        upstairsCustomer2 = newCustomer;
      }
    }

    // clear our reference so we know nobody is active
    activeCustomer = null;
  }

  // allow another popup next time Loki bumps into someone
  canShowChoice = true;
}



// ---------------------------
// 3. Lights
// ---------------------------
const light = new THREE.DirectionalLight(0xffffff, 1);
light.position.set(30, 50, 30);
scene.add(light);

const ambient = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambient);

const spot = new THREE.SpotLight(0xffffff, 1.1);
spot.position.set(40, 70, 30);
spot.castShadow = true;
scene.add(spot);
// const helper = new THREE.CameraHelper(light.shadow.camera);
// scene.add(helper);

// ---------------------------
// Helper function: make a box
// ---------------------------
function makeBox(w, h, d, color) {
  const geo = new THREE.BoxGeometry(w, h, d);
  const mat = new THREE.MeshStandardMaterial({ color });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// ---------------------------
// Fade to black functions
// ---------------------------
function fadeIn() {
  document.getElementById("fadeScreen").style.opacity = 1;
}

function fadeOut() {
  document.getElementById("fadeScreen").style.opacity = 0;
}

//------------------------------------------------
//  4. WASD + barista 
//------------------------------------------------
let lokiBarista;   // player controlled
let sebBarista;    // upstairs barista

// 4 NPCs (2 downstairs, 2 upstairs)
let tableCustomer1;
let tableCustomer2;
let upstairsCustomer1;
let upstairsCustomer2;

// group for spiral staircase so we can use a bounding box
let stairsGroup;  

//spawn for stairs interaction
let downstairsSpawn;
let upstairsSpawn;
let isUpstairs = false;

const keys = { w: false, a: false, s: false, d: false };

document.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  if (keys[key] !== undefined) keys[key] = true;
});

document.addEventListener("keyup", (e) => {
  const key = e.key.toLowerCase();
  if (keys[key] !== undefined) keys[key] = false;
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'e' || event.key === 'E') {
    if (canUseStairs) {
      console.log("Using the stairs!");
    }
  }
});

const fadeCornerText = document.getElementById("fadeCornerText");

// Interact key: E to use stairs
window.addEventListener('keydown', (event) => {
  if (event.key === 'e' || event.key === 'E') {

    if (canUseStairs && lokiBarista && downstairsSpawn && upstairsSpawn) {

      // Set corner text based on direction
      if (fadeCornerText) {
        if (isUpstairs) {
          fadeCornerText.textContent = "Descending...";
        } else {
          fadeCornerText.textContent = "Ascending...";
        }
        fadeCornerText.style.opacity = 1; // show text
      }

      // Start sound here
      if (stairsSound) {
        stairsSound.currentTime = 0; // restart from beginning
        stairsSound.play();
      }

      // Start fade
      fadeIn();

      // wait while fading to black
      setTimeout(() => {

        // teleport Loki
        if (isUpstairs) {
          lokiBarista.position.copy(downstairsSpawn);
          isUpstairs = false;
          console.log("Loki goes downstairs");
        } else {
          lokiBarista.position.copy(upstairsSpawn);
          isUpstairs = true;
          console.log("Loki goes upstairs");
        }

        // Small pause while fully black
        setTimeout(() => {
          fadeOut();

          // hide corner text again
          if (fadeCornerText) {
            fadeCornerText.style.opacity = 0;
          }

          // Stop sound when fade is done
          if (stairsSound) {
            stairsSound.pause();
            stairsSound.currentTime = 0;
          }

        }, 3000); // time fully black

      }, 3000);   // time for fade to black
    }
  }
});

const stairsSound = document.getElementById("stairsSound");
if (stairsSound) {
  stairsSound.volume = 1; // volume
}

// ---------------------------
// 5. Book Nook Café
// ---------------------------
function createBookNookCafe() {

  const cafe = new THREE.Group();

  //Street
  const STREET_W = 80;
  const STREET_D = 50;
  const PLATE_THICK = 1;

  const street = makeBox(STREET_W, PLATE_THICK, STREET_D, 0x6f7071);
  street.position.y = PLATE_THICK / 2 - 0.5;
  cafe.add(street);

  //Wood Platforms
  const FLOOR_THICK = 1; // Height Y
  const DECK_W = 22; // Width X
  const DECK_D = 18; // Depth Z

  const leftDeck = makeBox(DECK_W, FLOOR_THICK, DECK_D, 0x8b5a2b);
  leftDeck.position.set(-STREET_W / 2 + DECK_W / 2 + 3, FLOOR_THICK / 2, STREET_D/ 2 - DECK_D / 2 - 1);
  cafe.add(leftDeck);

  const rightDeck = makeBox(DECK_W, FLOOR_THICK, DECK_D, 0x8b5a2b);
  rightDeck.position.set(STREET_W / 2 - DECK_W / 2 - 3, FLOOR_THICK / 2, STREET_D / 2 - DECK_D / 2 - 3);
  cafe.add(rightDeck);  

  //--------------------------------------
  //Interior wooden floor + tiled floor.
  //--------------------------------------
  const INNER_WOODEN_FLOOR_THICK = 2;
  const INNER_WOODEN_FLOOR_W = 22;
  const INNER_WOODEN_FLOOR_D = 30.9;

  const left_INNER_FLOOR = makeBox(INNER_WOODEN_FLOOR_W, INNER_WOODEN_FLOOR_THICK, INNER_WOODEN_FLOOR_D, 0x8b5a2b);
  const innerX = -STREET_W / 2 + DECK_W / 2 + 3;
  const innerY = FLOOR_THICK + INNER_WOODEN_FLOOR_THICK / 2 - 1;
  const deckZ = STREET_D / 2 - DECK_D / 2 - 1;
  const innerZ = deckZ - (DECK_D / 2 + INNER_WOODEN_FLOOR_D / 2);
  left_INNER_FLOOR.position.set(innerX, innerY, innerZ);
  cafe.add(left_INNER_FLOOR);

  // TILED FLOOR 
  const TILED_FLOOR_THICK = 2;  
  const TILED_FLOOR_W = 55;     
  const TILED_FLOOR_D = 30.9;   

  const TILED_FLOOR = makeBox(TILED_FLOOR_W, TILED_FLOOR_THICK, TILED_FLOOR_D, 0xFFFFFF);

  const tileX = innerX + INNER_WOODEN_FLOOR_W / 2  + TILED_FLOOR_W / 2; 
  const tileY = innerY;
  const tileZ = innerZ + (TILED_FLOOR_D / 2 + INNER_WOODEN_FLOOR_D / 2 - 30.9);

  TILED_FLOOR.position.set(tileX, tileY, tileZ);
  cafe.add(TILED_FLOOR);                                                                                                                                               

  //-------------------------------------
  // Upper floor + Balcony
  //-------------------------------------
  const UPPER_THICK = 2;
  const UPPER_W = 55;
  const UPPER_D = 30.9;

  const UPPER_FLOOR = makeBox(UPPER_W, UPPER_THICK, UPPER_D, 0xFFFFFF);

  const upperX = tileX;
  const upperY = tileY + TILED_FLOOR_THICK / 2 + 18;
  const upperZ = tileZ;         

  UPPER_FLOOR.position.set(upperX, upperY, upperZ);
  //  Simple upstairs spawn point near the counter
  upstairsSpawn = new THREE.Vector3(
    UPPER_FLOOR.position.x, 
    UPPER_FLOOR.position.y + 1, 
    UPPER_FLOOR.position.z + 8
  );

  cafe.add(UPPER_FLOOR);

  // Balcony
  const BAL_THICK = 2;
  const BAL_W = 22;
  const BAL_D = UPPER_D;

  const BALCONY = makeBox(BAL_W, BAL_THICK, BAL_D, 0x8b5a2b);
  const balx = upperX - (UPPER_W / 2) + (BAL_W / 2) - 22;
  const balz = upperZ;
  const baly = upperY;

  BALCONY.position.set(balx, baly, balz);
  cafe.add(BALCONY);

  //Wall – back wall + right-hand wall (L shape)
  const ROOM_W = 50;       
  const WALL_H = 35;       

  // back wall
  const backWall = makeBox(ROOM_W, WALL_H, 1, 0xFFFFFF);
  const wallX = 15;
  const wallY = FLOOR_THICK + WALL_H / 2;
  const wallZ = -UPPER_W / 2 + 2;
  backWall.position.set(wallX, wallY, wallZ);
  cafe.add(backWall);

  // right-hand wall to make the corner
  const rightWall_W = 1;
  const rightWall_H = WALL_H;
  const rightWall_D = UPPER_D;

  const rightWall = makeBox(rightWall_W, rightWall_H, rightWall_D, 0xFFFFFF);
  const rightWallX = wallX + ROOM_W / 2 - rightWall_W / 2;
  const rightWallY = wallY;
  const rightWallZ = upperZ;
  rightWall.position.set(rightWallX, rightWallY, rightWallZ);
  cafe.add(rightWall);

  //---------------
  // Staircase 
  //---------------
  const STEPS = 16;         
  const STEP_WIDTH = 4;     
  const STEP_DEPTH = 2;     
  const COLOR = 0x4e3625;

  const RADIUS = 8;        
  const centerX = -3;
  const centerZ = 15;

  const lowerWalkY = left_INNER_FLOOR.position.y + 1;
  const upperWalkY = UPPER_FLOOR.position.y + 1;
  const totalRise  = upperWalkY - lowerWalkY;

  const STEP_HEIGHT = totalRise / STEPS;
  const baseY = lowerWalkY + STEP_HEIGHT / 2;

  stairsGroup = new THREE.Group();

  for (let i = 0; i < STEPS; i++) {
    const step = makeBox(STEP_WIDTH, STEP_HEIGHT, STEP_DEPTH, COLOR);

    const angle = i * 0.35;  // turns around in a spiral

    const x = centerX + Math.cos(angle) * RADIUS;
    const z = centerZ + Math.sin(angle) * RADIUS;
    const y = baseY + i * STEP_HEIGHT;  // climbs evenly from bottom to top

    step.position.set(x, y, z);
    step.rotation.y = angle + Math.PI / 1;

    stairsGroup.add(step);
  }

  cafe.add(stairsGroup);

  // ---------------------------------
  // SIMPLE ADD-ONS (counter, bookcase, table, plants)
  // ---------------------------------

  // Simple Counter (Upstairs)
  {
    const counter = makeBox(20, 3, 5, 0x8b5a2b);
    counter.position.set(
      UPPER_FLOOR.position.x, 
      UPPER_FLOOR.position.y + 1.5, 
      UPPER_FLOOR.position.z - 10
    );
    cafe.add(counter);
  }

  // Simple Bookcase (Upstairs)
  {
    const bookcase = makeBox(5, 12, 2, 0x6b4520);
    bookcase.position.set(
      UPPER_FLOOR.position.x + 20, 
      UPPER_FLOOR.position.y + 6, 
      UPPER_FLOOR.position.z - 8
    );
    cafe.add(bookcase);
  }

  // Simple Round Table (Downstairs, Left Deck)
  {
    const tableTop = new THREE.Mesh(
      new THREE.CylinderGeometry(3, 3, 0.4, 12),
      new THREE.MeshStandardMaterial({ color: 0xd8b07b })
    );
    const tableLeg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.5, 0.5, 3, 10),
      new THREE.MeshStandardMaterial({ color: 0x4e3625 })
    );

    const tX = leftDeck.position.x + 2;
    const tZ = leftDeck.position.z - 1;
    const tY = leftDeck.position.y + 2;

    tableTop.position.set(tX, tY + 1.5, tZ);
    tableLeg.position.set(tX, tY, tZ);

    cafe.add(tableTop);
    cafe.add(tableLeg);
  }

  // Simple Plant Helper
  function addPlantSimple(x, y, z) {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.8, 1, 1.2, 8),
      new THREE.MeshStandardMaterial({ color: 0x8b5a2b })
    );
    const leaves = new THREE.Mesh(
      new THREE.SphereGeometry(1.2, 10, 10),
      new THREE.MeshStandardMaterial({ color: 0x2d6b3f })
    );
    pot.position.set(x, y + 0.6, z);
    leaves.position.set(x, y + 1.8, z);
    cafe.add(pot);
    cafe.add(leaves);
  }

  // Plants downstairs
  {
    const deckY = leftDeck.position.y + 1;

    addPlantSimple(
      leftDeck.position.x - 8,
      deckY,
      leftDeck.position.z + 7
    );

    addPlantSimple(
      rightDeck.position.x + 8,
      rightDeck.position.y + 1,
      rightDeck.position.z + 7
    );
  }

  // ---------------------------------
  // SIMPLE LOWER FLOOR INTERIOR
  // ---------------------------------
  function addBench(x, y, z) {
    const seat = makeBox(8, 1, 2, 0x8b5a2b);
    seat.position.set(x, y + 0.5, z);
    cafe.add(seat);

    const leg1 = makeBox(1, 2, 1, 0x4e3625);
    leg1.position.set(x - 3, y, z);
    cafe.add(leg1);

    const leg2 = makeBox(1, 2, 1, 0x4e3625);
    leg2.position.set(x + 3, y, z);
    cafe.add(leg2);
  }

  function addLowTable(x, y, z) {
    const top = makeBox(5, 0.8, 3, 0xd8b07b);
    top.position.set(x, y + 1, z);
    cafe.add(top);

    cafe.add(makeBox(0.5, 2, 0.5, 0x4e3625)).position.set(x - 2, y, z - 1);
    cafe.add(makeBox(0.5, 2, 0.5, 0x4e3625)).position.set(x + 2, y, z - 1);
    cafe.add(makeBox(0.5, 2, 0.5, 0x4e3625)).position.set(x - 2, y, z + 1);
    cafe.add(makeBox(0.5, 2, 0.5, 0x4e3625)).position.set(x + 2, y, z + 1);
  }

  function addWallShelf(x, y, z) {
    const shelf = makeBox(10, 1.2, 2, 0x6b4520);
    shelf.position.set(x, y, z);
    cafe.add(shelf);
  }

  function addLantern(x, y, z) {
    // Intentionally empty for now
  }

  // === Loki barista (green-ish) ===
  function addLokiBarista(x, y, z) {
    const person = new THREE.Group();

    const body = makeBox(1.5, 2, 1, 0x1f3b2f); // dark green / teal
    body.position.set(0, 1, 0);
    person.add(body);

    const head = makeBox(1.2, 1.2, 1.2, 0xffe0bd);
    head.position.set(0, 2.3, 0);
    person.add(head);

    person.position.set(x, y, z);
    cafe.add(person);
    return person;
  }
  
  // === Sebastian barista  ===
  function addSebBarista(x, y, z) {
    const person = new THREE.Group();

    const body = makeBox(1.5, 2, 1, 0xc0c0c0); // silver
    body.position.set(0, 1, 0);
    person.add(body);

    const head = makeBox(1.2, 1.2, 1.2, 0xffe0bd);
    head.position.set(0, 2.3, 0);
    person.add(head);

    person.position.set(x, y, z);
    cafe.add(person);
    return person;
  }

  // Simple customer NPC (NOT Loki or Seb)
  function addCustomerNPC(x, y, z, colour) {
    const person = new THREE.Group();

    const body = makeBox(1.5, 2, 1, colour); // shirt / body colour
    body.position.set(0, 1, 0);
    person.add(body);

    const head = makeBox(1.2, 1.2, 1.2, 0xffe0bd);
    head.position.set(0, 2.3, 0);
    person.add(head);

    person.position.set(x, y, z);
    cafe.add(person);
    return person;
  }

  // expose simple helper so IgnoreCustomer can spawn new NPCs <<< NEW
  window.addCustomerNPCGlobal = function(x, y, z, colour)
  {
    return addCustomerNPC(x, y, z, colour);
  }

// === PLACEMENT ON LOWER FLOOR ===
{
  const floorY = left_INNER_FLOOR.position.y + 1;

  addBench(innerX - 5, floorY, innerZ + 10);
  addBench(innerX + 5, floorY, innerZ + 10);

  addLowTable(innerX, floorY, innerZ + 10);

  addWallShelf(innerX, floorY + 6, innerZ + 5);

  // Loki downstairs (player)
  lokiBarista = addLokiBarista(innerX + 10, floorY, innerZ);

  // downstairs spawn position
  downstairsSpawn = lokiBarista.position.clone();

  // 2 customers downstairs, sitting near the low table (separate NPCs)
  tableCustomer1 = addCustomerNPC(innerX - 4, floorY, innerZ + 10, 0xff6666); // red
  tableCustomer2 = addCustomerNPC(innerX + 4, floorY, innerZ + 10, 0x66aaff); // blue
}

// === Sebastian upstairs behind the counter ===
{
  sebBarista = addSebBarista(
    0,    // middle of world
    21,   // a bit above floor
    -20   // closer to camera
  );

  const upperCustomerY = sebBarista.position.y;
  const upperZ = sebBarista.position.z +8;

  // 2 customers upstairs
  upstairsCustomer1 = addCustomerNPC(sebBarista.position.x -8, upperCustomerY, upperZ +10, 0x99ff99);
  upstairsCustomer2 = addCustomerNPC(sebBarista.position.x +8, upperCustomerY, upperZ, 0xff99ff);
}

  return cafe;
}

// Add café to scene
const cafe = createBookNookCafe();
scene.add(cafe);

//-----------------------
// 6. Snow
//-----------------------
function createSnow() {
  const snowSize = 0.3;

  for (let i = 0; i < SNOW_COUT; i++) {
    const flake = makeBox(snowSize, snowSize, snowSize, 0xe6e6e6);

    const x = Math.random() * 80 - 60;
    const y = Math.random() * 40 + 10;
    const z = Math.random() * 80 - 40;

    flake.position.set(x, y, z);

    snowflakes.push(flake);
    scene.add(flake);
  }
}

//------------------
// 7. Bounding Box
//------------------
const lokiBaristaBB   = new THREE.Box3();
const stairsBB        = new THREE.Box3();

// one bounding box for each NPC
const customerBB1     = new THREE.Box3();
const customerBB2     = new THREE.Box3();
const customerBB3     = new THREE.Box3();
const customerBB4     = new THREE.Box3();

let canUseStairs = false;
let canShowChoice = true;
let activeCustomer = null;

const cafeBB = new THREE.Box3().setFromObject(cafe);



// ---------------------------
// 8. Animation Loop
// ---------------------------
function animate() {
  requestAnimationFrame(animate);

  // simple falling snow
  for (let i = 0; i < snowflakes.length; i++) 
  {
    const flake = snowflakes[i];
    flake.position.y -= 0.05;   // fall speed

    if (flake.position.y < 0) 
    {
      flake.position.y = 40;
    }
  }

  if (lokiBarista) {
    // remember old position before movement
    const oldX = lokiBarista.position.x;
    const oldZ = lokiBarista.position.z;

    const speed = 0.05;

    // WASD movement
    if (keys.w) lokiBarista.position.z -= speed;
    if (keys.s) lokiBarista.position.z += speed;
    if (keys.a) lokiBarista.position.x -= speed;
    if (keys.d) lokiBarista.position.x += speed;

    // update bounding boxes
    lokiBaristaBB.setFromObject(lokiBarista);
    stairsBB.setFromObject(stairsGroup);

    const touchingStairs = lokiBaristaBB.intersectsBox(stairsBB);

    // keep Loki inside café, BUT allow him to be at the stairs
    if (!touchingStairs && !cafeBB.containsBox(lokiBaristaBB)) {
      // outside café and not on stairs → push back
      lokiBarista.position.x = oldX;
      lokiBarista.position.z = oldZ;

      // re-update box after snapping back
      lokiBaristaBB.setFromObject(lokiBarista);
    }

    // stair interaction flag
    if (touchingStairs) 
    {
      canUseStairs = true;
    } 
    else 
    {
      canUseStairs = false;
    }

    // collision with 4 NPCs
    if (canShowChoice) {
      let hit = false;

      if (tableCustomer1) {
        customerBB1.setFromObject(tableCustomer1);
        if (lokiBaristaBB.intersectsBox(customerBB1)) 
        {
          hit = true;
          activeCustomer = tableCustomer1;
        }
      }

      if (!hit && tableCustomer2) {
        customerBB2.setFromObject(tableCustomer2);
        if (lokiBaristaBB.intersectsBox(customerBB2)) 
        {
          hit = true;
          activeCustomer = tableCustomer2;
        }
      }

      if (!hit && upstairsCustomer1) {
        customerBB3.setFromObject(upstairsCustomer1);
        if (lokiBaristaBB.intersectsBox(customerBB3)) 
        {
          hit = true;
          activeCustomer = upstairsCustomer1;
        }
      }

      if (!hit && upstairsCustomer2) {
        customerBB4.setFromObject(upstairsCustomer2);
        if (lokiBaristaBB.intersectsBox(customerBB4)) 
        {
          hit = true;
          activeCustomer = upstairsCustomer2;
        }
      }

      if (hit) 
      {
        console.log("Loki reached a customer.");
        showChoice(choiceBox);
        canShowChoice = false; // wait until player clicks serve/ignore
      }
    }
  }

  controls.update();
  renderer.render(scene, camera);
  stats.update();
}

createSnow();
animate();






// import * as THREE from 'three';
// import { OrbitControls } from 'https://unpkg.com/three@0.157.0/examples/jsm/controls/OrbitControls.js';
// import Stats from 'https://unpkg.com/three@0.169.0/examples/jsm/libs/stats.module.js';

// // ---------------------------
// // 1. Basic setup
// // ---------------------------
// const scene = new THREE.Scene();
// scene.background = new THREE.Color(0x93E7FB); // soft sky blue

// const camera = new THREE.PerspectiveCamera(
//   60,
//   window.innerWidth / window.innerHeight,
//   0.1,
//   1000
// );
// camera.position.set(55, 40, 55);
// camera.lookAt(0, 10, 0);

// const renderer = new THREE.WebGLRenderer({ antialias: true });
// renderer.setSize(window.innerWidth, window.innerHeight);
// renderer.shadowMap.enabled = true;
// document.body.appendChild(renderer.domElement);

// // ---------------------------
// // Orbit controls + stats
// // ---------------------------
// const controls = new OrbitControls(camera, renderer.domElement);
// controls.enableDamping = true;

// const stats = new Stats();
// document.body.appendChild(stats.dom);

// // // ---------------------------
// // // Test objects (cube)
// // // ---------------------------
// // const geo = new THREE.BoxGeometry(10, 10, 10);
// // const mat = new THREE.MeshStandardMaterial({ color: 0xff5555 });
// // const cube = new THREE.Mesh(geo, mat);
// // cube.position.set(0, 5, 0);
// // scene.add(cube);

// //-------------------------
// // 2. Lights
// //-------------------------

// const light = new THREE.DirectionalLight(0xffffff, 1);
// light.position.set(30, 50, 30);
// scene.add(light);

// const ambient = new THREE.AmbientLight(0xffffff, 0.5);
// scene.add(ambient);

// const spot = new THREE.SpotLight(0xffffff, 1.1);
// spot.position.set(40, 70, 30);
// spot.castShadow = true;
// scene.add(spot);


// //-------------------------
// // 3. Book nook Cafe 
// //-------------------------

// function createBookNookCafe()
// {

//   const cafe = new THREE.Group();


// const ROOM_W = 50;
// const ROOM_D = 35;
// const WALL_H = 22;
// const FLOOR_THICK = 1;

// const ground = makeBox(ROOM_W, FLOOR_THICK, ROOM_D + 10, 0xc9b49a);
// ground.position.y = FLOOR_THICK / 2;
// ground.position.z = 5;
// cafe.add(ground);

// const innerFloor = makeBox(ROOM_W, FLOOR_THICK, ROOM_D, 0x7a5030);
// innerFloor.position.y = FLOOR_THICK / 2;
// innerFloor.position.z = 0;
// cafe.add(innerFloor);

// return cafe;

// }
// // Create and Add to scene
// const cafe = createBookNookCafe();
// scene.add(cafe);

// // ---------------------------
// // Animation loop
// // ---------------------------
//    function animate() 
//   {
//     controls.update();
//     renderer.render(scene, camera);
//     stats.update();

//     requestAnimationFrame(animate);
//   }
// animate();
// import * as THREE from 'three';
// import { OrbitControls } from 'https://unpkg.com/three@0.157.0/examples/jsm/controls/OrbitControls.js';
// import Stats from 'https://unpkg.com/three@0.169.0/examples/jsm/libs/stats.module.js';


// //-----------------------------
// // Basic setup
// //-----------------------------

// const scene = new THREE.Scene();
// scene.background = new THREE.color(0x93E7FB);
// const camera = new THREE.PerspectiveCamera( 60, window.innerWidth / window.innerHeight, 0.1, 1000 );
// camera.position.set(55, 40, 55);
// camera.lookAt(0, 10, 0);

// const renderer = new THREE.WebGLRenderer();
// renderer.setSize( window.innerWidth, window.innerHeight );
// render.shadowMap.enabled = true;
// //renderer.setAnimationLoop( animate );
// document.body.appendChild( renderer.domElement );

// //------------------
// // Orbit Controls
// //------------------
// const controls = new OrbitControls(camera, renderer.domElement);
// controls.enableDamping = true;

// const stats = new Stats();
// document.body.appendChild(stats.dom);




// let controls;

// const geometry = new THREE.BoxGeometry( 1, 1, 1 );
// const material = new THREE.MeshBasicMaterial( { color: 0xff66cc } );
// const cube = new THREE.Mesh( geometry, material );
// //scene.add( cube );

// //second cube
// //create geomtry
// const geometry2 = new THREE.BoxGeometry(3,1,1);
// //create material
// const material2 = new THREE.MeshBasicMaterial({color: 0xff6666});
// //create another cube
// const cube2 = new THREE.Mesh (geometry2, material2);
// // set cube position
// cube2.position.x = -5;
// //add cube to scene
// //scene.add(cube2);

// //let cube6 = cube2.clone();

// const group = new THREE.Group();
// group.add( cube );
// group.add( cube2 );

// scene.add( group );

// let group2 = group.clone();
// group2.position.y = 3;
// scene.add( group2 );





// //create cylinder
// const geometry3 = new THREE.CylinderGeometry(2,5,10,32);
// const material3 = new THREE.MeshBasicMaterial({color: 0xffff00});
// const cylinder = new THREE.Mesh(geometry3, material); scene.add(cylinder);

 
// camera.position.z = 10; // Z brings the camera further away from the screen.
// cylinder.position.x  = 10;

// function animate() { // update per frame

//   cube.rotation.x += 0.01; // x will add value 
//   cube.rotation.y += 0.01;
//   cube2.rotation.x += 0.01;
//   cube2.rotation.y += 0.01;
//   cylinder.rotation.x  += 0.01;
//   cylinder.rotation.y += 0.01;
//   group.rotation.x += 0.01;
//   group.rotation.y +=0.01;
//   renderer.render( scene, camera );

// }

// function onWindiowResize()
// {
//   camera.aspect = window.innerWidth / window.innerHeight;

//   camera.updateProjectionMatrix();

//   renderer.setSize( window.innerWidth, window.innerHeight);
// }

// window.addEventListener('resize' , onWindiowResize);

//  //create skybox function
//       const createskybox = ()=>{
 
//         let bgMesh;
 
//         const loader  = new THREE.TextureLoader();
//         loader.load('./Web Module/Resources/Images/galaxy.jpg',function(texture)
//         {
//              //create a sphere
//         let sphereGeometry =new THREE.SphereGeometry(100, 60, 40);
//          //set up the sphere texture and make sure it is double sided
//         let sphereMaterial  =new THREE.MeshBasicMaterial({
//           map: texture,
//           side: THREE.DoubleSide
 
//         })
 
//         //scale the sphere
//         sphereGeometry.scale(-1, 1, 1);
 
//         bgMesh = new THREE.Mesh(sphereGeometry,sphereMaterial );
//         scene.add(bgMesh);
//         bgMesh.position.set(0,0,0);
       
 
//         })
 
       
//       }
 
//       //call the skybox fuction
//       createskybox();

//       /*Orbit controls*/


//       const createControls = ()=>
//       {
//         controls = new OrbitControls( camera, renderer.domElement);

//         controls.update();
//       }

//       //create orbit controls

//       createControls();

//       render();


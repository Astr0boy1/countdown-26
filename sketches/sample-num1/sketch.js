import {createEngine, littleStar} from 'countdown-engine';

const {renderer, input, math, run, finish} = createEngine ();
const {ctx, canvas} = renderer;
canvas.style.position = 'fixed';
canvas.style.inset = '0';
canvas.style.zIndex = '1';
canvas.style.pointerEvents = 'none';

const files = [
  'Frame2.svg',
  'Frame7.svg',
  'Frame4.svg',
  'Frame8.svg',
  'Frame3.svg',
  'Frame6.svg',
  'Frame5.svg',
  'Frame1.svg',
  'Center.svg',
];

const GRAVITY = 0.2;
let falling = [];
const movablePetals = [];
let current = null, offsetX = 0, offsetY = 0;
let starsElapsed = 0;
let starsFinished = false;

const positions = [
  {x: 635, y: 110, movable: false}, // haut
  {x: 635, y: 357, movable: false}, // bas
  {x: 383, y: 357}, // gauche
  {x: 640, y: 357}, // droite
  {x: 455, y: 180}, // haut gauche
  {x: 635, y: 357}, // bas droite
  {x: 457, y: 357}, // bas gauche
  {x: 635, y: 177}, // haut droite
  {x: 635, y: 357, movable: false}, // centre
];

files.forEach ((file, i) => {
  const img = document.createElement ('img');
  img.src = './petals/' + file;
  img.draggable = false;
  img.style.position = 'fixed';
  img.style.zIndex = '0';
  const position = positions[i];
  const petal = {
    element: img,
    x: position.x,
    y: position.y,
    vy: 0,
    rotation: 0,
    rotationSpeed: i % 2 === 0 ? 0.4 : -0.4,
    movable: position.movable !== false,
  };
  if (petal.movable) movablePetals.push (petal);
  update (petal);
  document.body.appendChild (img);

  img.addEventListener ('mousedown', e => {
    if (!petal.movable) return;
    falling = falling.filter (fallingPetal => fallingPetal !== petal);
    petal.vy = 0;
    current = petal;
    offsetX = e.clientX - petal.x;
    offsetY = e.clientY - petal.y;
  });
});

document.addEventListener ('mousemove', e => {
  if (!current) return;
  current.x = e.clientX - offsetX;
  current.y = e.clientY - offsetY;
  update (current);
});

document.addEventListener ('mouseup', () => {
  if (current) falling.push (current);
  current = null;
});

function update (petal) {
  petal.element.style.left = petal.x + 'px';
  petal.element.style.top = petal.y + 'px';
  petal.element.style.transform = `rotate(${petal.rotation}deg)`;
}

// fait tomber le petal
function loop (dt) {
  for (const petal of falling) {
    petal.vy += GRAVITY;
    petal.y += petal.vy;
    petal.rotation += petal.rotationSpeed;
    update (petal);
    // sort de l'écran -> sa dégage de la liste
    if (petal.y > window.innerHeight) petal.element.remove ();
  }

  falling = falling.filter (petal => petal.element.isConnected);

  if (
    !starsFinished &&
    movablePetals.every (petal => !petal.element.isConnected)
  ) {
    starsElapsed += dt;
    ctx.clearRect (0, 0, canvas.width, canvas.height);
    starsFinished = !littleStar (ctx, starsElapsed);
  }
}

run (loop);

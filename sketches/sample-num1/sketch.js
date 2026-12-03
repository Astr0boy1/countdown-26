import {createEngine} from 'countdown-engine';

const {renderer, input, math, run, finish} = createEngine ();
const {ctx, canvas} = renderer;
canvas.style.position = 'fixed';
canvas.style.inset = '0';
canvas.style.zIndex = '1';
canvas.style.pointerEvents = 'none';

const files = [
  'Frame1.svg',
  'Frame2.svg',
  'Frame3.svg',
  'Frame4.svg',
  'Frame5.svg',
  'Frame6.svg',
  'Frame7.svg',
  'Frame8.svg',
];

const GRAVITY = 0.15;
let falling = [];
let current = null, offsetX = 0, offsetY = 0;

const positions = [
  {x: 686, y: 190}, // haut droite
  {x: 653, y: 117, movable: false}, // haut
  {x: 472, y: 193}, // haut gauche
  {x: 400, y: 370}, // gauche
  {x: 477, y: 404}, // bas gauche
  {x: 688, y: 404}, // bas droite
  {x: 653, y: 487, movable: false}, // bas
  {x: 770, y: 370}, // droite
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
    movable: position.movable !== false,
  };
  update (petal);
  document.body.appendChild (img);

  img.addEventListener ('mousedown', e => {
    if (!petal.movable) return;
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
}

// fait tomber le petal
function loop () {
  ctx.beginPath ();
  ctx.arc (1539, 974, 234, 0, 2 * Math.PI);
  ctx.fillStyle = 'rgb(255, 255, 255)';
  ctx.fill ();

  for (const petal of falling) {
    petal.vy += GRAVITY;
    petal.y += petal.vy;
    update (petal);
    // sort de l'écran -> sa dégage de la liste
    if (petal.y > window.innerHeight) petal.element.remove ();
  }

  falling = falling.filter (petal => petal.element.isConnected);
}

run (loop);

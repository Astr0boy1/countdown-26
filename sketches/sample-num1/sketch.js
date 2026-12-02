import {createEngine} from 'countdown-engine';

const {renderer, input, math, run, finish} = createEngine ();
const {ctx, canvas} = renderer;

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

const GRAVITY = 0.5;

let falling = [];
let current = null, offsetX = 0, offsetY = 0;
const petalSize = 300;
const spacing = 20;
const columns = Math.max (1, Math.floor ((window.innerWidth - 40) / (petalSize + spacing)));

files.forEach ((file, i) => {
  const img = document.createElement ('img');
  img.src = './petals/' + file;
  img.draggable = false;
  img.style.position = 'fixed';
  img.style.width = petalSize + 'px';
  const petal = {
    element: img,
    x: 20 + i % columns * (petalSize + spacing),
    y: 20 + Math.floor (i / columns) * (petalSize + spacing),
    vy: 0,
  };
  update (petal);
  document.body.appendChild (img);

  img.addEventListener ('mousedown', e => {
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
  for (const petal of falling) {
    petal.vy += GRAVITY;
    petal.y += petal.vy;
    update (petal);
    if (petal.y > window.innerHeight) petal.element.remove (); // sort de l'écran sa dégage de la liste
  }

  falling = falling.filter (petal => petal.element.isConnected);
}

run (loop);

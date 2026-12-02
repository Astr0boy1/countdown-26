import {createEngine} from 'countdown-engine';

const {renderer, input, math, run, finish} = createEngine ();
const {ctx, canvas} = renderer;
const files = [
  '/Frame1.svg',
  '/Frame2.svg',
  '/Frame3.svg',
  '/Frame4.svg',
  '/Frame5.svg',
  '/Frame6.svg',
  '/Frame7.svg',
  '/Frame8.svg',
];
const GRAVITY = 0.6;

let falling = [];
let current = null, offsetX = 0, offsetY = 0;

files.forEach ((file, i) => {
  const img = document.createElement ('img');
  img.src = 'petals/' + file;
  img.draggable = false;
  img.x = 100 + i * 120;
  img.y = 100;
  img.vy = 0;
  update (img);
  document.body.appendChild (img);

  img.addEventListener ('mousedown', e => {
    current = img;
    offsetX = e.clientX - img.x;
    offsetY = e.clientY - img.y;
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

function update (img) {
  img.style.left = img.x + 'px';
  img.style.top = img.y + 'px';
}

// fait le petal tomber
function loop () {
  for (const img of falling) {
    img.vy += GRAVITY;
    img.y += img.vy;
    update (img);
    if (img.y > window.innerHeight) img.remove (); // sort de l'écran sa dégage de la liste
  }

  falling = falling.filter (img => img.isConnected);
  requestAnimationFrame (loop);
}
loop ();

run (draw);

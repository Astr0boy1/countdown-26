import {createEngine} from 'countdown-engine';
import {Spring} from 'countdown-utils';

const {renderer, input, math, run, finish} = createEngine ();
const {ctx, canvas} = renderer;

function draw () {
  const numberOfcercles = 15;
  for (let i = 0; i < numberOfcercles; i++) {
    
    ctx.beginPath ();
    ctx.arc (100, 100 * i, 50, 0, 2 * Math.PI);
    ctx.fillStyle = 'blue';
    ctx.fill ();
  }
}
function bezier () {
  // courbe quadratique de Bézier
  ctx.beginPath ();
  ctx.strokeStyle = 'red';
  ctx.lineWidth = 350;
  ctx.lineCap = 'round';
  ctx.moveTo (window.innerWidth - 200, window.innerHeight - 450);
  ctx.quadraticCurveTo (
    window.innerWidth + 800,
    window.innerHeight - 550,
    window.innerWidth,
    window.innerHeight
  );
  ctx.moveTo (window.innerWidth, window.innerHeight);
  ctx.quadraticCurveTo (
    window.innerWidth + 800,
    window.innerHeight + 550,
    window.innerWidth - 200,
    window.innerHeight + 450
  );
  ctx.stroke ();

  ctx.beginPath ();
  ctx.lineWidth = 30;
  ctx.strokeStyle = 'blue';
  ctx.moveTo (window.innerWidth - 200, window.innerHeight - 450);
  ctx.bezierCurveTo (
    window.innerWidth + 400,
    window.innerHeight - 750,
    window.innerWidth + 500,
    window.innerHeight - 250,
    window.innerWidth,
    window.innerHeight
  );
  ctx.stroke ();
}

run (draw);

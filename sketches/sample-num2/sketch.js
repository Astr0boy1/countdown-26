import {createEngine} from 'countdown-engine';
//import {getFullColor} from 'countdown-engine';

const {renderer, input, math, run, finish} = createEngine ();
const {ctx, canvas} = renderer;

function getFullColor (value) {
  var fromH = 200;
  var toH = 200;

  var fromS = 10;
  var toS = 50;

  var fromL = 20;
  var toL = 50;

  var percent = value / 255;

  var hue = fromH + percent * (toH - fromH);
  var saturation = fromS + percent * (toS - fromS);
  var lightness = fromL + percent * (toL - fromL);

  return 'hsl(H, S%, L%)'
    .replace (/H/, hue)
    .replace (/S/, saturation)
    .replace (/L/, lightness);
}

function draw () {
  const numberOfcercles = 120;
  for (let i = 0; i < numberOfcercles; i++) {
    var PosX = numberOfcercles / 10;
    var PosY = numberOfcercles / 10;
  

    ctx.beginPath ();
    ctx.arc (PosX * i + x, PosY * i + y, 200, 0, 2 * Math.PI);
    // incrementation de 4 par 4 pour changer la hue
    ctx.fillStyle = 'hsl(' + 20 + i * 1 + ', 100%, 50%)';
    ctx.fill ();
  }
}

function bezier () {
  ctx.beginPath ();
  ctx.lineCap = 'round';
  ctx.lineWidth = 300;
  ctx.strokeStyle = 'rgb(238, 238, 238)';
  ctx.moveTo (window.innerWidth - 350, window.innerHeight - 250);
  ctx.bezierCurveTo (
    window.innerWidth + 150,
    window.innerHeight - 850,
    window.innerWidth + 700,
    window.innerHeight + 50,
    window.innerWidth - 300,
    window.innerHeight + 450
  );
  ctx.moveTo (window.innerWidth - 300, window.innerHeight + 450);
  ctx.lineTo (window.innerWidth + 400, window.innerHeight + 450);
  ctx.stroke ();

  //red ball
  ctx.beginPath ();
  ctx.arc (
    window.innerWidth - 350,
    window.innerHeight - 250,
    150,
    0,
    2 * Math.PI
  );
  ctx.fillStyle = 'rgb(255,0,0)';
  ctx.fill ();
}

run (draw);

import {createEngine, littleStar} from 'countdown-engine';
import {cubicPoint} from './bezier';
import {
  computeDistances,
  pointAtDistance,
  closestPointOnLine,
} from './polyline';
import blop1Url from '../son_countdown_FIlipe/Blop1.mp4?url';
import blop2Url from '../son_countdown_FIlipe/Blop2.mp4?url';
import blop3Url from '../son_countdown_FIlipe/Blop3.mp4?url';
import zeldaSoundUrl from '../son_countdown_FIlipe/ZeldaSound.mp3?url';
import starSoundUrl from '../son_countdown_FIlipe/starSound.wav?url';

const {renderer, input, math, run, finish, audio} = createEngine ();
const {ctx, canvas} = renderer;
const grayPathFadeDuration = 0.5;
const circleReturnDuration = 1;

const [blop1, blop2, blop3, zeldaSound, starSound] = await Promise.all ([
  audio.load (blop1Url),
  audio.load (blop2Url),
  audio.load (blop3Url),
  audio.load (zeldaSoundUrl),
  audio.load (starSoundUrl),
]);
const blopSounds = [blop1, blop2, blop3];

let points = [];
let distances = [];
let currentPos = 0;
let isDragging = false;
let starsStarted = false;
let starsFinished = false;
let starsElapsed = 0;
let cleanupPhase = 'idle';
let grayPathFadeElapsed = 0;
let grayPathOpacity = 1;
let circleReturnElapsed = 0;
let circleReturnStartPosition = 0;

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

function draw (dt) {
  ctx.clearRect (0, 0, canvas.width, canvas.height);
  if (cleanupPhase === 'done') {
    finish ();
    return;
  }

  ctx.save ();
  ctx.globalAlpha = grayPathOpacity;
  ctx.beginPath ();
  ctx.lineCap = 'round';
  ctx.lineWidth = 400;
  ctx.strokeStyle = 'rgb(246, 246, 249)';
  ctx.moveTo (window.innerWidth - 345, window.innerHeight - 255);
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
  ctx.restore ();

  points = [
    {x: window.innerWidth + 400, y: window.innerHeight + 450},
    {x: window.innerWidth - 300, y: window.innerHeight + 450},
  ];

  const bezierCurve = {
    p0: {x: window.innerWidth - 300, y: window.innerHeight + 450},
    c0: {x: window.innerWidth + 700, y: window.innerHeight + 50},
    c1: {x: window.innerWidth + 150, y: window.innerHeight - 850},
    p1: {x: window.innerWidth - 350, y: window.innerHeight - 250},
  };

  const numBezierPoints = 100;
  for (let i = 0; i <= numBezierPoints; i++) {
    const t = i / numBezierPoints;
    //t est calculé entre 0 et 1 pour le debut et la fin
    const point = cubicPoint (bezierCurve, t);
    points.push (point);
  }

  distances = computeDistances (points);
  const endDistance = distances[distances.length - 1];

  if (cleanupPhase !== 'done') {
    const numPoints = Math.floor (currentPos / 10);
    for (let i = 0; i <= numPoints; i++) {
      const pointOnLine = i * 10;
      const pos = pointAtDistance (points, distances, pointOnLine);
      ctx.beginPath ();
      ctx.arc (pos.x, pos.y, 200, 0, 2 * Math.PI);
      // incrementation de 4 par 4 pour changer la hue
      ctx.fillStyle = 'hsl(' + 16 + i * 0.75 + ', 100%, 50%)';
      ctx.fill ();
    }

    const circlePoint = pointAtDistance (points, distances, currentPos);
    ctx.beginPath ();
    ctx.arc (circlePoint.x, circlePoint.y, 200, 0, 2 * Math.PI);
    ctx.fillStyle = 'rgb(255,0,0)';
    ctx.fill ();
  }

  if (!starsStarted && currentPos >= endDistance - 10) {
    starsStarted = true;
    zeldaSound.play ();
    starSound.play ();
  }

  if (starsStarted && !starsFinished) {
    starsElapsed += dt;
    starsFinished = !littleStar (ctx, starsElapsed);
  }

  if (starsFinished && cleanupPhase === 'idle') {
    cleanupPhase = 'fade-gray-path';
    circleReturnStartPosition = currentPos;
  }
  if (cleanupPhase === 'fade-gray-path') {
    grayPathFadeElapsed += dt;
    grayPathOpacity = Math.max (
      0,
      1 - grayPathFadeElapsed / grayPathFadeDuration
    );
    if (grayPathFadeElapsed >= grayPathFadeDuration) {
      cleanupPhase = 'return-circle';
    }
  } else if (cleanupPhase === 'return-circle') {
    circleReturnElapsed += dt;
    const progress = Math.min (1, circleReturnElapsed / circleReturnDuration);
    currentPos = circleReturnStartPosition * (1 - progress);
    if (progress >= 1) {
      currentPos = 0;
      cleanupPhase = 'done';
    }
  }
}

function updateCurrentPos (x, y) {
  const closest = closestPointOnLine (points, x, y);
  const segmentLength = distances[closest.index + 1] - distances[closest.index];
  currentPos = distances[closest.index] + closest.t * segmentLength;
}

function getCanvasPosition (event) {
  const rect = canvas.getBoundingClientRect ();
  return {
    x: (event.clientX - rect.left) * canvas.width / rect.width,
    y: (event.clientY - rect.top) * canvas.height / rect.height,
  };
}

document.addEventListener ('mousedown', event => {
  if (cleanupPhase !== 'idle') return;
  if (!distances.length) return;
  const mouse = getCanvasPosition (event);
  const circlePoint = pointAtDistance (points, distances, currentPos);
  isDragging =
    Math.hypot (mouse.x - circlePoint.x, mouse.y - circlePoint.y) <= 200;
  if (isDragging) {
    blopSounds[Math.floor (Math.random () * blopSounds.length)].play ();
  }
});

document.addEventListener ('mousemove', event => {
  if (!isDragging) return;
  const mouse = getCanvasPosition (event);
  updateCurrentPos (mouse.x, mouse.y);
});

document.addEventListener ('mouseup', () => {
  isDragging = false;
});

run (draw);

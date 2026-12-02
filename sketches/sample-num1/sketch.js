import {createEngine} from 'countdown-engine';
import {cubicPoint} from './bezier';
import {
  computeDistances,
  pointAtDistance,
  closestPointOnLine,
} from './polyline';

const {renderer, input, math, run, finish} = createEngine ();
const {ctx, canvas} = renderer;

let currentPos = 0;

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
  const points = [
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
  for (let i = 0; i < numBezierPoints; i++) {
    const t = i / numBezierPoints;
    const point = cubicPoint (bezierCurve, t);
    points.push (point);
  }

  const distances = computeDistances (points);
  const totalDistance = distances[distances.length - 1];
  const numPoints = totalDistance / 10;

  for (let i = 0; i < numPoints; i++) {
    const pointOnLine = i / numPoints * totalDistance;
    const pos = pointAtDistance (points, distances, pointOnLine);
    ctx.beginPath ();
    ctx.arc (pos.x, pos.y, 200, 0, 2 * Math.PI);
    // incrementation de 4 par 4 pour changer la hue
    ctx.fillStyle = 'hsl(' + 16 + i * 0.6 + ', 100%, 50%)';
    ctx.fill ();
  }

  currentPos += 3;

  const circlePoint = pointAtDistance (points, distances, currentPos);
  ctx.beginPath ();
  ctx.arc (circlePoint.x, circlePoint.y, 200, 0, 2 * Math.PI);
  ctx.fillStyle = 'rgb(255,0,0)';
  ctx.fill ();
}

function calculPoints () {}

function bezier () {
  ctx.beginPath ();
  ctx.lineCap = 'round';
  ctx.lineWidth = 300;
  ctx.strokeStyle = 'rgb(242, 244, 245)';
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

function MouseDrag () {}

run (draw);

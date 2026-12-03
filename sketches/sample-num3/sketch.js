import {createEngine} from 'countdown-engine';
import {cubicPoint} from '../sample-num2/bezier';

const {renderer, run, finish} = createEngine ();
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
  const points = [
    {x: window.innerWidth - 450, y: window.innerHeight - 400},
    {x: window.innerWidth, y: window.innerHeight},
    {x: window.innerWidth + 360, y: window.innerHeight + 460},
    {x: window.innerWidth - 500, y: window.innerHeight + 450},
  ];
  const curvePoints = [];
  const numBezierPoints = 100;

  for (let i = 0; i < points.length - 1; i++) {
    const start = points[i];
    const end = points[i + 1];
    const previous = points[Math.max (i - 1, 0)];
    const next = points[Math.min (i + 2, points.length - 1)];
    const bezierCurve = {
      p0: start,
      c0: {
        x: start.x + (end.x - previous.x) / 6,
        y: start.y + (end.y - previous.y) / 6,
      },
      c1: {
        x: end.x - (next.x - start.x) / 6,
        y: end.y - (next.y - start.y) / 6,
      },
      p1: end,
    };

    for (let j = 0; j <= numBezierPoints; j++) {
      if (i > 0 && j === 0) continue;
      curvePoints.push (cubicPoint (bezierCurve, j / numBezierPoints));
    }
  }

  ctx.beginPath ();
  ctx.moveTo (curvePoints[0].x, curvePoints[0].y);
  for (let i = 1; i < curvePoints.length; i++) {
    ctx.lineTo (curvePoints[i].x, curvePoints[i].y);

    // incrementation de 4 par 4 pour changer la hue
    ctx.fillStyle = 'hsl(' + 4 + i * 1 + ', 100%, 50%)';
    ctx.lineWidth = 300;
    ctx.lineCap = 'round';
  }
  ctx.stroke ();

  ctx.fillStyle = 'rgb(217, 227, 232)';
  for (const point of points) {
    ctx.beginPath ();
    ctx.arc (point.x, point.y, 150, 0, 2 * Math.PI);
    ctx.fill ();
  }
}

run (draw);

import {createEngine} from 'countdown-engine';
import {cubicPoint} from '../sample-num2/bezier';

const {renderer, run, finish} = createEngine ();
const {ctx, canvas} = renderer;
const pointRadius = 200;
const circleRadius = 200;
const curveAnimationDuration = 1.8;

const circles = Array.from ({length: 3}, (_, i) => ({
  x: circleRadius +
    Math.random () * Math.max (canvas.width - circleRadius * 2, 0),
  y: circleRadius +
    Math.random () * Math.max (canvas.height - circleRadius * 2, 0),
  targetIndex: null,
}));

let draggableCircleColor = 'hsl(200, 100%, 50%)';
let dropTargets = [];
let draggingCircle = null;
let dragOffsetX = 0;
let dragOffsetY = 0;
let curveAnimationProgress = 0;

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

function drawBezierCurve (curve, startHue, progress) {
  if (progress <= 0) return;
  const samplesPerCurve = 100;
  const samplesToDraw = progress * samplesPerCurve;
  let previous = cubicPoint (curve, 0);

  for (let i = 1; i <= Math.ceil (samplesToDraw); i++) {
    const t = Math.min (i, samplesToDraw) / samplesPerCurve;
    const current = cubicPoint (curve, t);
    ctx.beginPath ();
    ctx.moveTo (previous.x, previous.y);
    ctx.lineTo (current.x, current.y);
    ctx.strokeStyle = 'hsl(' + (startHue + t * 80) + ', 100%, 50%)';
    ctx.stroke ();
    previous = current;
  }
}

function drawPoint (point) {
  ctx.beginPath ();
  ctx.arc (point.x, point.y, 200, 0, 2 * Math.PI);
  ctx.fillStyle = 'rgb(234, 242, 246)';
  ctx.fill ();
}

function draw (deltaTime) {
  ctx.clearRect (0, 0, canvas.width, canvas.height);

  const sharedPoint = {x: window.innerWidth, y: window.innerHeight};
  const bezierCurve1 = {
    p0: {x: window.innerWidth - 450, y: window.innerHeight - 400},
    c0: {x: window.innerWidth + 50, y: window.innerHeight - 750},
    c1: {x: window.innerWidth + 600, y: window.innerHeight - 350},
    p1: sharedPoint,
  };
  const bezierCurve2 = {
    p0: sharedPoint,
    c0: {x: window.innerWidth + 802, y: window.innerHeight + 603},
    c1: {x: window.innerWidth + 53, y: window.innerHeight + 805},
    p1: {x: window.innerWidth - 510, y: window.innerHeight + 460},
  };

  dropTargets = [bezierCurve1.p0, sharedPoint, bezierCurve2.p1];
  drawPoint (bezierCurve1.p0);
  drawPoint (sharedPoint);
  drawPoint (bezierCurve2.p1);

  for (const circle of circles) {
    ctx.beginPath ();
    ctx.arc (circle.x, circle.y, circleRadius, 0, 2 * Math.PI);
    ctx.fillStyle = draggableCircleColor;
    ctx.fill ();
  }

  const allTargetsFilled = dropTargets.every ((_, i) =>
    circles.some (circle => circle.targetIndex === i)
  );
  if (allTargetsFilled) {
    curveAnimationProgress = Math.min (
      1,
      curveAnimationProgress + deltaTime / curveAnimationDuration
    );
    ctx.lineWidth = 400;
    ctx.lineCap = 'round';
    const firstCurveProgress = Math.min (curveAnimationProgress * 2, 1);
    const secondCurveProgress = Math.max (curveAnimationProgress * 2 - 1, 0);
    drawBezierCurve (bezierCurve1, 0, firstCurveProgress);
    drawBezierCurve (bezierCurve2, 180, secondCurveProgress);
  } else {
    curveAnimationProgress = 0;
  }
}

function getCanvasPosition (event) {
  const rect = canvas.getBoundingClientRect ();
  return {
    x: (event.clientX - rect.left) * canvas.width / rect.width,
    y: (event.clientY - rect.top) * canvas.height / rect.height,
  };
}

document.addEventListener ('mousedown', event => {
  const mouse = getCanvasPosition (event);
  draggingCircle =
    [...circles]
      .reverse ()
      .find (
        circle =>
          Math.hypot (mouse.x - circle.x, mouse.y - circle.y) <= circleRadius
      ) || null;
  if (!draggingCircle) return;
  if (draggingCircle.targetIndex !== null) draggingCircle.targetIndex = null;
  dragOffsetX = mouse.x - draggingCircle.x;
  dragOffsetY = mouse.y - draggingCircle.y;
});

document.addEventListener ('mousemove', event => {
  if (!draggingCircle) return;
  const mouse = getCanvasPosition (event);
  draggingCircle.x = mouse.x - dragOffsetX;
  draggingCircle.y = mouse.y - dragOffsetY;
});

document.addEventListener ('mouseup', () => {
  if (!draggingCircle) return;
  const targetIndex = dropTargets.findIndex (
    (point, i) =>
      !circles.some (
        circle => circle !== draggingCircle && circle.targetIndex === i
      ) &&
      Math.hypot (draggingCircle.x - point.x, draggingCircle.y - point.y) <=
        pointRadius
  );
  if (targetIndex !== -1) {
    draggingCircle.x = dropTargets[targetIndex].x;
    draggingCircle.y = dropTargets[targetIndex].y;
    draggingCircle.targetIndex = targetIndex;
  }
  draggingCircle = null;
});

run (draw);

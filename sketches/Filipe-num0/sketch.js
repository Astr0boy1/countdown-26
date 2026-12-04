import {createEngine, littleStar} from 'countdown-engine';

const {renderer, run, pixelRatio} = createEngine ();
const {ctx, canvas} = renderer;

const circleCount = 256;
const mouseDistancePerCircle = 24 * pixelRatio;
const arrivalDuration = 0.7;

let circles = [];
let visibleCount = 0;
let spawnProgress = 0;
let mousePosition = null;
let previousMousePosition = null;
let geometryWidth = 0;
let geometryHeight = 0;
let circleRadius = 0;
let starsStarted = false;
let starsFinished = false;
let starsElapsed = 0;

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

function getEllipsePoint (angle, centerX, centerY, radiusX, radiusY) {
  return {
    x: centerX + Math.cos (angle) * radiusX,
    y: centerY + Math.sin (angle) * radiusY,
  };
}

function getOffscreenStart (target, centerX, centerY, width, height) {
  const dx = target.x - centerX;
  const dy = target.y - centerY;
  const distance = Math.hypot (dx, dy);
  const directionX = dx / distance;
  const directionY = dy / distance;

  const distanceToHorizontalEdge = directionX > 0
    ? (width + circleRadius - target.x) / directionX
    : directionX < 0 ? (-circleRadius - target.x) / directionX : Infinity;
  const distanceToVerticalEdge = directionY > 0
    ? (height + circleRadius - target.y) / directionY
    : directionY < 0 ? (-circleRadius - target.y) / directionY : Infinity;
  const distancePastEdge =
    Math.min (distanceToHorizontalEdge, distanceToVerticalEdge) +
    circleRadius +
    pixelRatio;

  return {
    x: target.x + directionX * distancePastEdge,
    y: target.y + directionY * distancePastEdge,
  };
}

function getEllipseTargets (width, height) {
  const centerX = width / 2;
  const centerY = height / 2;
  // taille du zero 
  const radiusX = Math.min (width * 0.25, height * 0.20);
  const radiusY = Math.min (height * 0.3, width * 0.3);
  const sampleCount = 2048;
  const samples = [];
  const distances = [0];
  let perimeter = 0;

  for (let i = 0; i <= sampleCount; i++) {
    const angle = -Math.PI / 2 + i / sampleCount * Math.PI * 2;
    const point = getEllipsePoint (angle, centerX, centerY, radiusX, radiusY);
    samples.push (point);

    if (i > 0) {
      perimeter += Math.hypot (
        point.x - samples[i - 1].x,
        point.y - samples[i - 1].y
      );
      distances.push (perimeter);
    }
  }

  circleRadius = Math.min (100 * pixelRatio, perimeter / circleCount * 25);

  const targets = [];
  let sampleIndex = 0;

  for (let i = 0; i < circleCount; i++) {
    const targetDistance = i / circleCount * perimeter;
    while (
      sampleIndex < sampleCount - 1 &&
      distances[sampleIndex + 1] < targetDistance
    ) {
      sampleIndex++;
    }

    const segmentLength = distances[sampleIndex + 1] - distances[sampleIndex];
    const segmentProgress = segmentLength === 0
      ? 0
      : (targetDistance - distances[sampleIndex]) / segmentLength;
    const start = samples[sampleIndex];
    const end = samples[sampleIndex + 1];
    targets.push ({
      x: start.x + (end.x - start.x) * segmentProgress,
      y: start.y + (end.y - start.y) * segmentProgress,
    });
  }

  return targets;
}

function updateGeometry () {
  geometryWidth = canvas.width;
  geometryHeight = canvas.height;

  const targets = getEllipseTargets (geometryWidth, geometryHeight);
  circles = targets.map (target => ({
    target,
    start: getOffscreenStart (
      target,
      geometryWidth / 2,
      geometryHeight / 2,
      geometryWidth,
      geometryHeight
    ),
    progress: 0,
  }));
}

function draw (deltaTime) {
  if (canvas.width !== geometryWidth || canvas.height !== geometryHeight) {
    updateGeometry ();
  }

  ctx.clearRect (0, 0, canvas.width, canvas.height);

  // La distance parcourue entre deux frames détermine combien de cercles apparaissent.
  if (mousePosition) {
    if (previousMousePosition) {
      const distance = Math.hypot (
        mousePosition.x - previousMousePosition.x,
        mousePosition.y - previousMousePosition.y
      );
      spawnProgress += distance / mouseDistancePerCircle;

      while (spawnProgress >= 1 && visibleCount < circleCount) {
        visibleCount++;
        spawnProgress--;
      }

      if (visibleCount === circleCount) spawnProgress = 0;
    }
    previousMousePosition = {...mousePosition};
  }

  const frameTime = Math.min (deltaTime, 0.05);
  for (let i = 0; i < visibleCount; i++) {
    const circle = circles[i];
    circle.progress = Math.min (
      1,
      circle.progress + frameTime / arrivalDuration
    );
    const easedProgress = 1 - Math.pow (1 - circle.progress, 3);
    const x =
      circle.start.x + (circle.target.x - circle.start.x) * easedProgress;
    const y =
      circle.start.y + (circle.target.y - circle.start.y) * easedProgress;

    ctx.beginPath ();
    ctx.arc (x, y, circleRadius, 0, Math.PI * 2);
    ctx.fillStyle = 'hsl(' + 20 + (circleCount + i * 0.95) + ', 100%, 50%)';
    ctx.fill ();
  }

  if (
    !starsStarted &&
    visibleCount === circleCount &&
    circles.every (circle => circle.progress >= 1)
  ) {
    starsStarted = true;
  }

  if (starsStarted && !starsFinished) {
    starsElapsed += deltaTime;
    starsFinished = !littleStar (ctx, starsElapsed);
  }
}

document.addEventListener ('mousemove', event => {
  mousePosition = {
    x: event.clientX * pixelRatio,
    y: event.clientY * pixelRatio,
  };
});

run (draw);

/**
 * ARCADE-PHYSIK, DIE UEBERALL GLEICH RECHNET.
 *
 * Phaser trennt zwei Koerper, von denen einer ein Kreis ist (die Baelle,
 * `setCircle`), in `World.separateCircle` - und rechnet dort mit
 * `Math.atan2`, `Math.cos` und `Math.sin`. Deren letztes Bit legt ECMAScript
 * nicht fest (src/logik/gleich-rechnen.ts). Darum steht die Funktion hier
 * noch einmal, Zeile fuer Zeile aus Phaser 4.3.0 (src/physics/arcade/World.js,
 * MIT-Lizenz), nur mit den Winkelfunktionen aus gleich-rechnen. Sie ersetzt die
 * eingebaute beim Laden dieses Moduls.
 *
 * Sonst rechnet die Arcade-Physik im festen Takt nur mit Grundrechenarten und
 * Math.sqrt (Bestandsaufnahme: wissen/2026-12-24-gleiches-rechnen.md). Wer Phaser
 * aktualisiert, vergleicht die Funktion dort mit dieser - `npm run level:pruefen`
 * tut es (werkzeug/gleich-rechnen-pruefen.mjs --phaser) und meldet, wenn sie sich
 * geaendert hat.
 */
import Phaser from "phaser";
import * as G from "../logik/gleich-rechnen.js";

type Koerper = Phaser.Physics.Arcade.Body & {
  overlapR: number; customSeparateX: boolean; isCircle: boolean;
};
const A = Phaser.Physics.Arcade as unknown as {
  GetOverlapX: (a: Koerper, b: Koerper, nurUeberlappen: boolean, bias: number) => number;
  GetOverlapY: (a: Koerper, b: Koerper, nurUeberlappen: boolean, bias: number) => number;
};
const abstand = (x1: number, y1: number, x2: number, y2: number) => {
  const dx = x1 - x2, dy = y1 - y2;
  return Math.sqrt(dx * dx + dy * dy);
};

function separateCircle(this: Phaser.Physics.Arcade.World, body1: Koerper, body2: Koerper, overlapOnly: boolean) {
  G.zaehler.kreis++;
  A.GetOverlapX(body1, body2, false, 0);
  A.GetOverlapY(body1, body2, false, 0);

  const body1IsCircle = body1.isCircle, body2IsCircle = body2.isCircle;
  const body1Center = body1.center, body2Center = body2.center;
  const body1Immovable = body1.immovable, body2Immovable = body2.immovable;
  const body1Velocity = body1.velocity, body2Velocity = body2.velocity;

  let overlap = 0;
  let twoCircles = true;

  if (body1IsCircle !== body2IsCircle) {
    twoCircles = false;
    let circleX = body1Center.x, circleY = body1Center.y, circleRadius = body1.halfWidth;
    let rectX = body2.position.x, rectY = body2.position.y, rectRight = body2.right, rectBottom = body2.bottom;
    if (body2IsCircle) {
      circleX = body2Center.x; circleY = body2Center.y; circleRadius = body2.halfWidth;
      rectX = body1.position.x; rectY = body1.position.y; rectRight = body1.right; rectBottom = body1.bottom;
    }
    if (circleY < rectY) {
      if (circleX < rectX) overlap = abstand(circleX, circleY, rectX, rectY) - circleRadius;
      else if (circleX > rectRight) overlap = abstand(circleX, circleY, rectRight, rectY) - circleRadius;
    } else if (circleY > rectBottom) {
      if (circleX < rectX) overlap = abstand(circleX, circleY, rectX, rectBottom) - circleRadius;
      else if (circleX > rectRight) overlap = abstand(circleX, circleY, rectRight, rectBottom) - circleRadius;
    }
    overlap *= -1;
  } else {
    overlap = (body1.halfWidth + body2.halfWidth) - abstand(body1Center.x, body1Center.y, body2Center.x, body2Center.y);
  }

  body1.overlapR = overlap;
  body2.overlapR = overlap;

  // Hier der Grund fuer diese Datei: AngleBetweenPoints, cos, sin.
  const angle = G.atan2(body2Center.y - body1Center.y, body2Center.x - body1Center.x);
  let overlapX = (overlap + Phaser.Math.EPSILON) * G.cos(angle);
  let overlapY = (overlap + Phaser.Math.EPSILON) * G.sin(angle);

  const results: { overlap: number; result: boolean; x: number | undefined; y: number | undefined } =
    { overlap, result: false, x: overlapX, y: overlapY };

  if (overlapOnly && (!twoCircles || (twoCircles && overlap !== 0))) {
    results.result = true;
    return results;
  }

  if ((!twoCircles && overlap === 0) || (body1Immovable && body2Immovable) || body1.customSeparateX || body2.customSeparateX) {
    results.x = undefined;
    results.y = undefined;
    return results;
  }

  const deadlock = (!body1.pushable && !body2.pushable);

  if (twoCircles) {
    const dx = body1Center.x - body2Center.x;
    const dy = body1Center.y - body2Center.y;
    // Math.pow(d, 2) in Phaser: korrekt gerundet ist das d * d (und fdlibm rechnet es auch so).
    const d = Math.sqrt(dx * dx + dy * dy);
    const nx = ((body2Center.x - body1Center.x) / d) || 0;
    const ny = ((body2Center.y - body1Center.y) / d) || 0;
    let p = 2 * (body1Velocity.x * nx + body1Velocity.y * ny - body2Velocity.x * nx - body2Velocity.y * ny) / (body1.mass + body2.mass);

    if (body1Immovable || body2Immovable || !body1.pushable || !body2.pushable) p *= 2;

    if (!body1Immovable && body1.pushable) {
      body1Velocity.x = (body1Velocity.x - p / body1.mass * nx);
      body1Velocity.y = (body1Velocity.y - p / body1.mass * ny);
      body1Velocity.multiply(body1.bounce);
    }
    if (!body2Immovable && body2.pushable) {
      body2Velocity.x = (body2Velocity.x + p / body2.mass * nx);
      body2Velocity.y = (body2Velocity.y + p / body2.mass * ny);
      body2Velocity.multiply(body2.bounce);
    }
    if (!body1Immovable && !body2Immovable) {
      overlapX *= 0.5;
      overlapY *= 0.5;
    }
    if (!body1Immovable || body1.pushable || deadlock) {
      body1.x -= overlapX;
      body1.y -= overlapY;
      body1.updateCenter();
    }
    if (!body2Immovable || body2.pushable || deadlock) {
      body2.x += overlapX;
      body2.y += overlapY;
      body2.updateCenter();
    }
    results.result = true;
  } else {
    if (!body1Immovable && (body1.pushable || deadlock)) {
      body1.x -= overlapX;
      body1.y -= overlapY;
      body1.updateCenter();
    }
    if (!body2Immovable || body2.pushable || deadlock) {
      body2.x += overlapX;
      body2.y += overlapY;
      body2.updateCenter();
    }
    results.x = undefined;
    results.y = undefined;
  }

  return results;
}

(Phaser.Physics.Arcade.World.prototype as unknown as { separateCircle: typeof separateCircle }).separateCircle = separateCircle;

// Fuer werkzeug/gleichlauf-browser.mjs: GENAU das Modul, mit dem das Spiel
// rechnet (ein import() aus der Konsole bekaeme nach HMR ein zweites).
if (import.meta.env.DEV) (globalThis as unknown as { gleichRechnen: typeof G }).gleichRechnen = G;

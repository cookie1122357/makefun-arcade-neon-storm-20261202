// Neon Storm — entities. Plain factory functions: each one builds a small
// object with the fields its update step needs, nothing more.
import { CONFIG } from './config.js';

// A seeded generator (mulberry32) so the screenshot states are identical
// every run. Live play seeds it from the clock instead.
export function makeSeededRandom(seed) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createPlayer() {
  return {
    kind: 'player',
    x: CONFIG.width / 2,
    y: CONFIG.height - 90,
    radius: CONFIG.playerRadius,
    fireCooldown: 0,
    // Seconds of flashing grace after a hit; 0 means vulnerable.
    invulnerable: 0,
  };
}

export function createBullet(x, y) {
  return { kind: 'bullet', x, y, radius: CONFIG.bulletRadius, speed: CONFIG.bulletSpeed };
}

export function createEnemyBullet(x, y) {
  return { kind: 'enemyBullet', x, y, radius: 6, speed: CONFIG.enemyBulletSpeed };
}

// kind is 'drone', 'rock' or 'heavy'. Drones drift sideways as they fall;
// rocks tumble; heavies fall straight and take three hits.
export function createEnemy(kind, x, y, random) {
  const spec = CONFIG.enemies[kind];
  const enemy = {
    kind,
    x,
    y,
    radius: spec.radius,
    hp: spec.hp,
    speed: spec.speed * (0.9 + random() * 0.2),
    drift: (random() - 0.5) * 90,
    spin: (random() - 0.5) * 2.4,
    angle: random() * Math.PI * 2,
    shootTimer: 1.5 + random() * 2,
    // Pre-rolled rock outline so each asteroid keeps its own shape.
    outline: [],
  };
  if (kind !== 'drone') {
    for (let i = 0; i < 9; i++) {
      enemy.outline.push(0.72 + random() * 0.4);
    }
  }
  return enemy;
}

// One spark of an explosion: a short-lived dot with a velocity and a fade.
export function createParticle(x, y, random) {
  const angle = random() * Math.PI * 2;
  const speed = 60 + random() * 260;
  return {
    kind: 'particle',
    x,
    y,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    radius: 2 + random() * 3,
    life: CONFIG.particleLifetime * (0.6 + random() * 0.4),
    maxLife: CONFIG.particleLifetime,
  };
}

export function burstParticles(x, y, random, count = CONFIG.particleCount) {
  const sparks = [];
  for (let i = 0; i < count; i++) sparks.push(createParticle(x, y, random));
  return sparks;
}

// Background stars, placed once per game so the sky does not flicker.
export function createStarfield(random) {
  const stars = [];
  for (let i = 0; i < CONFIG.starCount; i++) {
    stars.push({
      x: random() * CONFIG.width,
      y: random() * CONFIG.height,
      size: 0.6 + random() * 1.8,
      speed: 12 + random() * 42,
      twinkle: random() * Math.PI * 2,
    });
  }
  return stars;
}

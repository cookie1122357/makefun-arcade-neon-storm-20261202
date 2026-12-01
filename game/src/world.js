// Neon Storm — world. The whole game state in one object, plus the rules
// that move it: spawning, shooting, collisions, waves, lives and game over.
// Nothing here touches the canvas; render.js draws what this builds.
import { CONFIG } from './config.js';
import {
  burstParticles,
  createBullet,
  createEnemy,
  createEnemyBullet,
  createPlayer,
  createStarfield,
  makeSeededRandom,
} from './entities.js';

export function createWorld(random) {
  return {
    phase: 'title', // 'title' | 'playing' | 'over'
    random,
    player: createPlayer(),
    stars: createStarfield(random),
    bullets: [],
    enemyBullets: [],
    enemies: [],
    particles: [],
    score: 0,
    kills: 0,
    wave: 1,
    lives: CONFIG.startLives,
    spawnTimer: 0.6,
    shake: 0,
    flash: 0,
    elapsed: 0,
    finalScore: 0,
  };
}

function spawnIntervalForWave(wave) {
  return Math.max(
    CONFIG.spawnIntervalMin,
    CONFIG.spawnIntervalStart - (wave - 1) * CONFIG.spawnIntervalPerWave,
  );
}

function pickEnemyKind(random, wave) {
  const roll = random();
  if (wave >= 3 && roll < 0.16) return 'heavy';
  if (roll < 0.55) return 'drone';
  return 'rock';
}

function spawnEnemy(world) {
  const kind = pickEnemyKind(world.random, world.wave);
  const margin = 50;
  const x = margin + world.random() * (CONFIG.width - margin * 2);
  world.enemies.push(createEnemy(kind, x, -50, world.random));
}

function firePlayerBullet(world) {
  const ship = world.player;
  world.bullets.push(createBullet(ship.x - 12, ship.y - 14));
  world.bullets.push(createBullet(ship.x + 12, ship.y - 14));
  ship.fireCooldown = CONFIG.playerFireCooldown;
}

function movePlayer(world, input, dt) {
  const ship = world.player;
  if (input.left) ship.x -= CONFIG.playerSpeed * dt;
  if (input.right) ship.x += CONFIG.playerSpeed * dt;
  // The mouse steers directly: the ship chases the pointer's x.
  if (input.mouseX !== null && !input.left && !input.right) {
    const delta = input.mouseX - ship.x;
    const step = CONFIG.playerSpeed * 1.4 * dt;
    ship.x += Math.max(-step, Math.min(step, delta));
  }
  ship.x = Math.max(ship.radius, Math.min(CONFIG.width - ship.radius, ship.x));
  if (ship.invulnerable > 0) ship.invulnerable -= dt;
  if (ship.fireCooldown > 0) ship.fireCooldown -= dt;
  if (input.firing && ship.fireCooldown <= 0) firePlayerBullet(world);
}

function updateBullets(world, dt) {
  for (const bullet of world.bullets) bullet.y -= bullet.speed * dt;
  world.bullets = world.bullets.filter((b) => b.y > -20);
  for (const bullet of world.enemyBullets) bullet.y += bullet.speed * dt;
  world.enemyBullets = world.enemyBullets.filter((b) => b.y < CONFIG.height + 20);
}

function updateEnemies(world, dt) {
  for (const enemy of world.enemies) {
    enemy.y += enemy.speed * dt;
    enemy.x += enemy.drift * dt;
    enemy.angle += enemy.spin * dt;
    if (enemy.x < enemy.radius) enemy.x = enemy.radius;
    if (enemy.x > CONFIG.width - enemy.radius) enemy.x = CONFIG.width - enemy.radius;
    // Drones past wave 1 lob a slow shot at the player now and then.
    if (enemy.kind === 'drone' && world.wave > 1) {
      enemy.shootTimer -= dt;
      if (enemy.shootTimer <= 0) {
        enemy.shootTimer = 2.5 + world.random() * 2.5;
        if (world.random() < CONFIG.enemyShootChancePerSecond * 2.5) {
          world.enemyBullets.push(createEnemyBullet(enemy.x, enemy.y + enemy.radius));
        }
      }
    }
  }
  world.enemies = world.enemies.filter((e) => e.y < CONFIG.height + 80);
}

function distance(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}

function killEnemy(world, enemy) {
  world.particles.push(...burstParticles(enemy.x, enemy.y, world.random));
  world.score += CONFIG.enemies[enemy.kind].points;
  world.kills += 1;
  world.shake = Math.max(world.shake, CONFIG.shakeOnKill);
  const nextWave = Math.floor(world.kills / CONFIG.killsPerWave) + 1;
  if (nextWave !== world.wave) world.wave = nextWave;
}

function hitPlayer(world) {
  const ship = world.player;
  if (ship.invulnerable > 0) return;
  world.lives -= 1;
  world.particles.push(...burstParticles(ship.x, ship.y, world.random, 40));
  world.shake = CONFIG.shakeOnHit;
  world.flash = 0.35;
  if (world.lives <= 0) {
    world.phase = 'over';
    world.finalScore = world.score;
  } else {
    ship.invulnerable = CONFIG.invulnerableSeconds;
  }
}

function resolveCollisions(world) {
  const ship = world.player;
  // Player bullets against enemies.
  for (const bullet of world.bullets) {
    for (const enemy of world.enemies) {
      if (enemy.hp > 0 && distance(bullet, enemy) < bullet.radius + enemy.radius) {
        bullet.y = -9999; // spent
        enemy.hp -= 1;
        if (enemy.hp <= 0) killEnemy(world, enemy);
        break;
      }
    }
  }
  world.bullets = world.bullets.filter((b) => b.y > -20);
  world.enemies = world.enemies.filter((e) => e.hp > 0);
  if (world.phase !== 'playing') return;
  // Enemies against the ship: every death has a visible cause.
  for (const enemy of world.enemies) {
    if (distance(enemy, ship) < enemy.radius + ship.radius - 6) {
      enemy.hp = 0;
      world.particles.push(...burstParticles(enemy.x, enemy.y, world.random));
      hitPlayer(world);
      if (world.phase !== 'playing') break;
    }
  }
  world.enemies = world.enemies.filter((e) => e.hp > 0);
  // Enemy bullets against the ship.
  for (const bullet of world.enemyBullets) {
    if (distance(bullet, ship) < bullet.radius + ship.radius - 4) {
      bullet.y = CONFIG.height + 9999;
      hitPlayer(world);
      if (world.phase !== 'playing') break;
    }
  }
  world.enemyBullets = world.enemyBullets.filter((b) => b.y < CONFIG.height + 20);
}

function updateParticles(world, dt) {
  for (const spark of world.particles) {
    spark.x += spark.vx * dt;
    spark.y += spark.vy * dt;
    spark.life -= dt;
  }
  world.particles = world.particles.filter((s) => s.life > 0);
  if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 40);
  if (world.flash > 0) world.flash -= dt;
}

function updateStars(world, dt) {
  for (const star of world.stars) {
    star.y += star.speed * dt;
    star.twinkle += dt * 3;
    if (star.y > CONFIG.height) {
      star.y = -4;
      star.x = world.random() * CONFIG.width;
    }
  }
}

export function updateWorld(world, input, dt) {
  world.elapsed += dt;
  updateStars(world, dt);
  if (world.phase !== 'playing') {
    updateParticles(world, dt);
    return;
  }
  movePlayer(world, input, dt);
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0 && world.enemies.length < CONFIG.maxEnemiesOnScreen) {
    spawnEnemy(world);
    world.spawnTimer = spawnIntervalForWave(world.wave);
  }
  updateBullets(world, dt);
  updateEnemies(world, dt);
  resolveCollisions(world);
  updateParticles(world, dt);
}

export function startGame(world) {
  const fresh = createWorld(world.random);
  fresh.phase = 'playing';
  return fresh;
}

// ---- Deterministic screenshot states -------------------------------------
// ?shot=start|play|danger|end&seed=1 builds a fixed scene with the same
// seeded starfield every run, so the screenshots are reproducible.

export function buildShotWorld(shot, seed) {
  const random = makeSeededRandom(seed);
  const world = createWorld(random);
  const ship = world.player;

  if (shot === 'start') {
    world.phase = 'title';
    world.enemies.push(createEnemy('drone', 300, 150, random));
    world.enemies.push(createEnemy('rock', 760, 110, random));
    world.enemies.push(createEnemy('drone', 1020, 210, random));
    return world;
  }

  if (shot === 'play') {
    world.phase = 'playing';
    world.score = 1250;
    world.kills = 14;
    world.wave = 2;
    world.lives = 3;
    ship.x = 640;
    world.bullets.push(createBullet(628, 520), createBullet(652, 520));
    world.bullets.push(createBullet(628, 380), createBullet(652, 380));
    world.bullets.push(createBullet(400, 300), createBullet(424, 300));
    world.enemies.push(createEnemy('drone', 640, 260, random));
    world.enemies.push(createEnemy('rock', 400, 210, random));
    world.enemies.push(createEnemy('drone', 900, 180, random));
    world.enemies.push(createEnemy('heavy', 180, 130, random));
    world.enemies.push(createEnemy('rock', 1080, 320, random));
    world.particles.push(...burstParticles(640, 320, random, 22));
    world.particles.push(...burstParticles(400, 260, random, 14));
    return world;
  }

  if (shot === 'danger') {
    world.phase = 'playing';
    world.score = 3480;
    world.kills = 27;
    world.wave = 3;
    world.lives = 1;
    ship.x = 640;
    ship.invulnerable = 0.6;
    // elapsed picked so the blinking ship is on its visible frame.
    world.elapsed = 0.1;
    world.bullets.push(createBullet(628, 560), createBullet(652, 560));
    world.enemies.push(createEnemy('drone', 640, 500, random));
    world.enemies.push(createEnemy('drone', 520, 380, random));
    world.enemies.push(createEnemy('rock', 780, 350, random));
    world.enemies.push(createEnemy('heavy', 340, 300, random));
    world.enemies.push(createEnemy('drone', 940, 250, random));
    world.enemies.push(createEnemy('rock', 150, 420, random));
    world.enemyBullets.push(createEnemyBullet(640, 520));
    world.enemyBullets.push(createEnemyBullet(520, 440));
    world.particles.push(...burstParticles(760, 600, random, 16));
    return world;
  }

  // shot === 'end'
  world.phase = 'over';
  world.score = 4210;
  world.kills = 33;
  world.wave = 4;
  world.lives = 0;
  world.finalScore = 4210;
  world.enemies.push(createEnemy('drone', 300, 180, random));
  world.enemies.push(createEnemy('rock', 980, 140, random));
  world.particles.push(...burstParticles(640, 620, random, 30));
  return world;
}

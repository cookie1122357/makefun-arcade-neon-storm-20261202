// Neon Storm — tuning constants. One place for every number that shapes
// how the game feels, so balancing never means hunting through logic.
export const CONFIG = {
  // Logical playfield. The canvas is scaled by CSS to fit the window.
  width: 1280,
  height: 800,

  // The player ship.
  playerSpeed: 560, // px per second, keyboard
  playerRadius: 18,
  playerFireCooldown: 0.16, // seconds between shots
  bulletSpeed: 780,
  bulletRadius: 4,

  // Lives and waves.
  startLives: 3,
  killsPerWave: 10, // every 10 kills the wave number climbs
  invulnerableSeconds: 2.0, // flashing grace period after a hit

  // Spawning. The interval shrinks as waves climb, so pressure ramps up.
  spawnIntervalStart: 1.05, // seconds between spawns at wave 1
  spawnIntervalMin: 0.34,
  spawnIntervalPerWave: 0.07, // seconds shaved off per wave
  maxEnemiesOnScreen: 14,

  // Enemy kinds. Points pay for risk: the fast drone is worth more than
  // the slow rock, and the heavy rock takes three hits.
  enemies: {
    drone: { radius: 20, speed: 150, hp: 1, points: 100, shoots: true },
    rock: { radius: 26, speed: 95, hp: 1, points: 50, shoots: false },
    heavy: { radius: 38, speed: 62, hp: 3, points: 200, shoots: false },
  },
  enemyBulletSpeed: 260,
  enemyShootChancePerSecond: 0.25, // per drone, once past wave 1

  // Feel: explosions, stars, shake.
  particleCount: 26,
  particleLifetime: 0.7,
  starCount: 110,
  shakeOnHit: 14,
  shakeOnKill: 4,
};

// Palette: one neon family per side, so the eye finds the threat first.
export const COLORS = {
  background: '#05060f',
  star: '#8fa3ff',
  player: '#37f5d6',
  playerGlow: 'rgba(55, 245, 214, 0.35)',
  bullet: '#7df9ff',
  enemyBullet: '#ff5d8f',
  drone: '#ff4fd8',
  rock: '#ffb347',
  heavy: '#ff7847',
  particle: '#ffe66d',
  hud: '#e8f6ff',
  hudDim: '#7d8db3',
  danger: '#ff3b5c',
};

// Neon Storm — render. Every pixel the game shows, drawn from the world
// state. Nothing here changes the state; it only reads it.
import { CONFIG, COLORS } from './config.js';

function drawStarfield(ctx, world) {
  ctx.fillStyle = COLORS.background;
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  for (const star of world.stars) {
    const alpha = 0.35 + 0.45 * Math.abs(Math.sin(star.twinkle));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = COLORS.star;
    ctx.fillRect(star.x, star.y, star.size, star.size * 3);
  }
  ctx.globalAlpha = 1;
}

function drawPlayerShip(ctx, world) {
  const ship = world.player;
  // Flashing grace period: blink so the player can see they are safe.
  if (ship.invulnerable > 0 && Math.floor(world.elapsed * 12) % 2 === 0) return;
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.shadowColor = COLORS.player;
  ctx.shadowBlur = 18;
  ctx.fillStyle = COLORS.player;
  ctx.beginPath();
  ctx.moveTo(0, -24);
  ctx.lineTo(16, 14);
  ctx.lineTo(7, 8);
  ctx.lineTo(0, 14);
  ctx.lineTo(-7, 8);
  ctx.lineTo(-16, 14);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, -6, 4, 0, Math.PI * 2);
  ctx.fill();
  // Engine flame, flickering with time.
  const flame = 10 + Math.sin(world.elapsed * 30) * 4;
  ctx.fillStyle = '#ffb347';
  ctx.beginPath();
  ctx.moveTo(-6, 14);
  ctx.lineTo(0, 14 + flame);
  ctx.lineTo(6, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawDrone(ctx, enemy) {
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  ctx.rotate(Math.sin(enemy.angle * 0.5) * 0.25);
  ctx.shadowColor = COLORS.drone;
  ctx.shadowBlur = 14;
  ctx.fillStyle = COLORS.drone;
  ctx.beginPath();
  ctx.moveTo(0, -enemy.radius);
  ctx.lineTo(enemy.radius * 0.8, 0);
  ctx.lineTo(0, enemy.radius);
  ctx.lineTo(-enemy.radius * 0.8, 0);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawRock(ctx, enemy) {
  const color = enemy.kind === 'heavy' ? COLORS.heavy : COLORS.rock;
  ctx.save();
  ctx.translate(enemy.x, enemy.y);
  ctx.rotate(enemy.angle);
  ctx.shadowColor = color;
  ctx.shadowBlur = 12;
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < enemy.outline.length; i++) {
    const a = (i / enemy.outline.length) * Math.PI * 2;
    const r = enemy.radius * enemy.outline[i];
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.arc(-enemy.radius * 0.25, -enemy.radius * 0.2, enemy.radius * 0.28, 0, Math.PI * 2);
  ctx.fill();
  if (enemy.kind === 'heavy') {
    // Three-hit rocks show their remaining hull as pips.
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < enemy.hp; i++) {
      ctx.fillRect(-12 + i * 12, -4, 8, 8);
    }
  }
  ctx.restore();
}

function drawBullets(ctx, world) {
  ctx.save();
  ctx.shadowColor = COLORS.bullet;
  ctx.shadowBlur = 10;
  ctx.fillStyle = COLORS.bullet;
  for (const bullet of world.bullets) {
    ctx.fillRect(bullet.x - 3, bullet.y - 14, 6, 22);
  }
  ctx.shadowColor = COLORS.enemyBullet;
  ctx.fillStyle = COLORS.enemyBullet;
  for (const bullet of world.enemyBullets) {
    ctx.beginPath();
    ctx.arc(bullet.x, bullet.y, bullet.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawParticles(ctx, world) {
  ctx.save();
  for (const spark of world.particles) {
    ctx.globalAlpha = Math.max(0, spark.life / spark.maxLife);
    ctx.fillStyle = COLORS.particle;
    ctx.beginPath();
    ctx.arc(spark.x, spark.y, spark.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHud(ctx, world) {
  ctx.save();
  ctx.textBaseline = 'top';
  // Wave, top left.
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 20px "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.fillText('WAVE', 28, 22);
  ctx.fillStyle = COLORS.hud;
  ctx.font = 'bold 40px "Courier New", monospace';
  ctx.fillText(String(world.wave), 28, 46);
  // Score, top center.
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 20px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('SCORE', CONFIG.width / 2, 22);
  ctx.fillStyle = COLORS.hud;
  ctx.font = 'bold 44px "Courier New", monospace';
  ctx.fillText(String(world.score).padStart(6, '0'), CONFIG.width / 2, 46);
  // Lives, top right, as hearts.
  ctx.textAlign = 'right';
  ctx.fillStyle = COLORS.hudDim;
  ctx.font = 'bold 20px "Courier New", monospace';
  ctx.fillText('LIVES', CONFIG.width - 28, 22);
  ctx.font = '44px "Courier New", monospace';
  const hearts = '♥'.repeat(Math.max(0, world.lives)) + '♡'.repeat(Math.max(0, CONFIG.startLives - world.lives));
  ctx.fillStyle = world.lives === 1 ? COLORS.danger : '#ff5d8f';
  ctx.fillText(hearts, CONFIG.width - 28, 42);
  ctx.restore();
}

function drawCentered(ctx, text, y, font, color) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, CONFIG.width / 2, y);
  ctx.restore();
}

function drawTitleScreen(ctx, world) {
  ctx.fillStyle = 'rgba(5, 6, 15, 0.55)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  drawCentered(ctx, 'NEON STORM', 300, 'bold 96px "Courier New", monospace', COLORS.player);
  drawCentered(ctx, 'A tiny arcade space shooter', 380, '28px "Courier New", monospace', COLORS.hudDim);
  drawCentered(ctx, '← → / MOUSE — STEER      SPACE / CLICK — FIRE', 470, '24px "Courier New", monospace', COLORS.hud);
  drawCentered(ctx, 'Drones are worth 100. Rocks 50. Heavy rocks 200.', 510, '24px "Courier New", monospace', COLORS.hud);
  drawCentered(ctx, 'Every 10 kills, the next wave comes faster.', 545, '24px "Courier New", monospace', COLORS.hud);
  const blink = Math.floor(world.elapsed * 2) % 2 === 0;
  if (blink) drawCentered(ctx, 'PRESS SPACE OR CLICK TO START', 640, 'bold 30px "Courier New", monospace', COLORS.particle);
}

function drawGameOverScreen(ctx, world) {
  ctx.fillStyle = 'rgba(5, 6, 15, 0.6)';
  ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  drawCentered(ctx, 'GAME OVER', 300, 'bold 96px "Courier New", monospace', COLORS.danger);
  drawCentered(ctx, 'FINAL SCORE', 410, '28px "Courier New", monospace', COLORS.hudDim);
  drawCentered(ctx, String(world.finalScore).padStart(6, '0'), 470, 'bold 72px "Courier New", monospace', COLORS.hud);
  drawCentered(ctx, `WAVE ${world.wave}  ·  ${world.kills} KILLS`, 550, '26px "Courier New", monospace', COLORS.hudDim);
  const blink = Math.floor(world.elapsed * 2) % 2 === 0;
  if (blink) drawCentered(ctx, 'PRESS SPACE TO RESTART', 640, 'bold 30px "Courier New", monospace', COLORS.particle);
}

export function renderWorld(ctx, world) {
  ctx.save();
  if (world.shake > 0) {
    ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
  }
  drawStarfield(ctx, world);
  for (const enemy of world.enemies) {
    if (enemy.kind === 'drone') drawDrone(ctx, enemy);
    else drawRock(ctx, enemy);
  }
  drawBullets(ctx, world);
  drawParticles(ctx, world);
  if (world.phase !== 'over') drawPlayerShip(ctx, world);
  ctx.restore();

  drawHud(ctx, world);
  if (world.phase === 'title') drawTitleScreen(ctx, world);
  if (world.phase === 'over') drawGameOverScreen(ctx, world);
  if (world.flash > 0) {
    ctx.fillStyle = `rgba(255, 59, 92, ${world.flash * 0.6})`;
    ctx.fillRect(0, 0, CONFIG.width, CONFIG.height);
  }
}

// Combat Loop - Protótipo completo (abstrato)
// Controles: setas para mover; tiro automático do jogador (interval configurável)
// Arquivo: script.js

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

// UI elements
const status = document.getElementById('status');
const hpP = document.getElementById('hpPlayer');
const hpE = document.getElementById('hpEnemy');
const inputPlayerHP = document.getElementById('playerHP');
const inputEnemyHP = document.getElementById('enemyHP');
const inputPlayerDmg = document.getElementById('playerDmg');
const inputEnemyDmg = document.getElementById('enemyDmg');
const inputEnemyInterval = document.getElementById('enemyInterval');
const inputPlayerInterval = document.getElementById('playerInterval');
const inputBulletSpeed = document.getElementById('bulletSpeed');
const inputEnemyBulletSpeed = document.getElementById('enemyBulletSpeed');
const btnApply = document.getElementById('apply');
const btnReset = document.getElementById('reset');

// Entities
let Player = { x: 120, y: 210, w: 40, h: 40, color: '#3aa', hp: 100, dmg: 10 };
let Enemy = { x: 760, y: 210, w: 48, h: 48, color: '#d55', hp: 100, dmg: 10 };

// Projectiles
let bullets = [];
let enemyBullets = [];

// Controls and timing
let keys = {};
let lastEnemyAttack = 0;
let enemyInterval = 2000;
let lastPlayerShot = 0;
let playerShootInterval = 2000;
let bulletSpeed = 6;
let enemyBulletSpeed = 6;
let gameOver = false;

// Apply settings from UI
function applySettings() {
  Player.hp = Number(inputPlayerHP.value) || 100;
  Enemy.hp = Number(inputEnemyHP.value) || 100;
  Player.dmg = Number(inputPlayerDmg.value) || 10;
  Enemy.dmg = Number(inputEnemyDmg.value) || 10;
  enemyInterval = Number(inputEnemyInterval.value) || 2000;
  playerShootInterval = Number(inputPlayerInterval.value) || 2000;
  bulletSpeed = Number(inputBulletSpeed.value) || 6;
  enemyBulletSpeed = Number(inputEnemyBulletSpeed.value) || 6;
  updateHUD();
  status.textContent = 'Status: Configurações aplicadas';
}

// Reset game state
function resetGame() {
  bullets = [];
  enemyBullets = [];
  gameOver = false;
  Player.x = 120; Enemy.x = 760;
  Player.hp = Number(inputPlayerHP.value) || 100;
  Enemy.hp = Number(inputEnemyHP.value) || 100;
  lastEnemyAttack = performance.now();
  lastPlayerShot = performance.now();
  status.textContent = 'Status: Jogo reiniciado';
  updateHUD();
}

btnApply.addEventListener('click', applySettings);
btnReset.addEventListener('click', resetGame);

window.addEventListener('keydown', (e) => keys[e.code] = true);
window.addEventListener('keyup', (e) => keys[e.code] = false);

// spawn player projectile
function spawnBullet() {
  bullets.push({ x: Player.x + Player.w, y: Player.y + Player.h / 2 - 5, w: 10, h: 10, speed: bulletSpeed, color: '#9cf' });
}

// spawn enemy projectile
function spawnEnemyBullet() {
  enemyBullets.push({ x: Enemy.x, y: Enemy.y + Enemy.h / 2 - 5, w: 12, h: 12, speed: -enemyBulletSpeed, color: '#f77' });
}

function rectsCollide(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function playerFlash() {
  const prev = Player.color;
  Player.color = '#6ff';
  setTimeout(() => Player.color = prev, 100);
}

function enemyFlash() {
  const prev = Enemy.color;
  Enemy.color = '#f99';
  setTimeout(() => Enemy.color = prev, 100);
}

function updateHUD() {
  hpP.textContent = 'HP Jogador: ' + Player.hp;
  hpE.textContent = 'HP Inimigo: ' + Enemy.hp;
}

// Update loop
function update(dt) {
  if (gameOver) return;

  // movement
  if (keys['ArrowLeft']) Player.x -= 4;
  if (keys['ArrowRight']) Player.x += 4;
  Player.x = Math.max(0, Math.min(canvas.width - Player.w, Player.x));

  // player auto shooting
  if (performance.now() - lastPlayerShot > playerShootInterval) {
    spawnBullet();
    lastPlayerShot = performance.now();
  }

  // enemy movement (sine)
  Enemy.x = 760 + Math.sin(performance.now() / 1000 * 1.2) * 80;
  if (performance.now() - lastEnemyAttack > enemyInterval) {
    lastEnemyAttack = performance.now();
    enemyFlash();
    spawnEnemyBullet();
  }

  // update bullets (player)
  for (let i = bullets.length - 1; i >= 0; i--) {
    let b = bullets[i];
    b.x += b.speed;
    if (b.x > canvas.width + 50) bullets.splice(i, 1);
    else if (rectsCollide(b, Enemy)) {
      bullets.splice(i, 1);
      Enemy.hp -= Player.dmg;
      playerFlash();
      if (Enemy.hp <= 0) { Enemy.hp = 0; gameOver = true; status.textContent = 'Status: You Win!'; }
      updateHUD();
    }
  }

  // update enemy bullets
  for (let i = enemyBullets.length - 1; i >= 0; i--) {
    let b = enemyBullets[i];
    b.x += b.speed;
    if (b.x < -50) enemyBullets.splice(i, 1);
    else if (rectsCollide(b, Player)) {
      enemyBullets.splice(i, 1);
      Player.hp -= Enemy.dmg;
      enemyFlash();
      if (Player.hp <= 0) { Player.hp = 0; gameOver = true; status.textContent = 'Status: You Lose!'; }
      updateHUD();
    }
  }
}

// draw loop
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  // background grid
  ctx.fillStyle = '#071022';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // draw player and enemy
  ctx.fillStyle = Player.color;
  ctx.fillRect(Player.x, Player.y - Player.h / 2, Player.w, Player.h);
  ctx.fillStyle = Enemy.color;
  ctx.fillRect(Enemy.x, Enemy.y - Enemy.h / 2, Enemy.w, Enemy.h);

  // draw bullets
  for (let b of bullets) { ctx.fillStyle = b.color; ctx.fillRect(b.x, b.y, b.w, b.h); }
  for (let b of enemyBullets) { ctx.fillStyle = b.color; ctx.fillRect(b.x, b.y, b.w, b.h); }
}

let last = performance.now();
function loop() {
  let now = performance.now();
  let dt = now - last;
  last = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

// init
applySettings();
resetGame();
loop();

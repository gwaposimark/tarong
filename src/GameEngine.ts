export class GameEngine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  uiCallbacks: any;

  mouse = { x: 400, y: 480, isPressed: false };
  shakeTime = 0;
  damageFlashTimer = 0;
  isShopOpen = false;
  isStoryOpen = true;
  isDefendMode = false;
  isAutoFire = false;
  gameOver = false;
  isVictory = false;

  score = 0;
  gold = 0;
  level = 1;
  combo = 1;

  bullets: any[] = [];
  foods: any[] = [];
  powerUps: any[] = [];
  squadTanks: any[] = [];
  monsterTanks: any[] = [];
  cornTanks: any[] = [];
  pepperTanks: any[] = [];
  mushroomTanks: any[] = [];
  onionTanks: any[] = [];
  titanicTanks: any[] = [];
  garlicTanks: any[] = [];
  avocadoTanks: any[] = [];
  pumpkinTanks: any[] = [];
  floatingTexts: any[] = [];
  particles: any[] = [];

  baseStation = { hp: 200, maxHp: 200 };

  upgrades: any = {
    squad: { level: 0, cost: 150, max: 10 },
    titanic: { level: 0, cost: 450, max: 10 },
    monster: { level: 0, cost: 500, max: 10 },
    corn: { level: 0, cost: 300, max: 10 },
    pepper: { level: 0, cost: 400, max: 10 },
    mushroom: { level: 0, cost: 350, max: 10 },
    onion: { level: 0, cost: 280, max: 10 },
    garlic: { level: 0, cost: 700, max: 10 },
    avocado: { level: 0, cost: 800, max: 10 },
    pumpkin: { level: 0, cost: 550, max: 10 },
    bigLaser: { level: 0, cost: 600, max: 1 },
    bulletSpread: { level: 1, cost: 200, max: 10 },
    speed: { level: 1, cost: 100, max: 5 },
    hp: { level: 1, cost: 120, max: 5 },
    fireRate: { level: 1, cost: 150, max: 5 },
    bulletDamage: { level: 1, cost: 250, max: 5 },
    baseArmor: { level: 1, cost: 180, max: 5 },
  };

  player: any;
  spawnTimer = 0;
  animationFrameId = 0;

  waveEnemiesTotal = 0;
  waveEnemiesSpawned = 0;
  waveEnemiesKilled = 0;
  waveActive = true;

  bossInfo = { name: "", hp: 0, maxHp: 0, show: false };
  cleanupEvents?: () => void;
  cheats = { oneHit: false, unlimitedMoney: false, godMode: false };

  constructor(canvas: HTMLCanvasElement, uiCallbacks: any, cheats?: any) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d")!;
    this.uiCallbacks = uiCallbacks;
    if (cheats) this.cheats = cheats;
    this.init();
  }

  init() {
    this.player = new TankPlayer(this);
    this.startWave();
    this.bindEvents();
    this.gameLoop();
  }

  getWaveEnemyCount() { return 15 + this.level * 8; }

  startWave() {
    this.waveEnemiesTotal = this.getWaveEnemyCount();
    this.waveEnemiesSpawned = 0;
    this.waveEnemiesKilled = 0;
    this.waveActive = true;
    this.foods = [];
    this.bullets = [];
    this.powerUps = [];
    this.bossInfo.show = false;
    this.spawnTimer = 0;
  }

  bindEvents() {
    const hMM = (e: MouseEvent) => { const r = this.canvas.getBoundingClientRect(); this.mouse.x = e.clientX - r.left; this.mouse.y = e.clientY - r.top; };
    const hMD = (e: MouseEvent) => { if (this.isShopOpen || this.isStoryOpen || this.gameOver || this.isVictory) return; if (e.button === 0) this.mouse.isPressed = true; };
    const hMU = (e: MouseEvent) => { if (e.button === 0) this.mouse.isPressed = false; };
    const hCM = (e: Event) => e.preventDefault();
    this.canvas.addEventListener("mousemove", hMM); this.canvas.addEventListener("mousedown", hMD);
    this.canvas.addEventListener("mouseup", hMU); this.canvas.addEventListener("contextmenu", hCM);
    this.cleanupEvents = () => { this.canvas.removeEventListener("mousemove", hMM); this.canvas.removeEventListener("mousedown", hMD); this.canvas.removeEventListener("mouseup", hMU); this.canvas.removeEventListener("contextmenu", hCM); };
  }

  cleanup() { if (this.cleanupEvents) this.cleanupEvents(); cancelAnimationFrame(this.animationFrameId); }
  toggleAutoFire() { this.isAutoFire = !this.isAutoFire; this.updateHUD(); }
  toggleDefendMode() { this.setDefendMode(!this.isDefendMode); }
  setDefendMode(s: boolean) { this.isDefendMode = s; this.updateHUD(); }
  createExplosion(x: number, y: number, color: string, count = 20) { for (let i = 0; i < count; i++) this.particles.push(new Particle(x, y, color)); }
  addFloatingText(text: string, x: number, y: number, color = "#ffd700") { this.floatingTexts.push({ text, x, y, alpha: 1, vy: -1.5, color }); }

  levelUp() {
    if (this.level >= 10) { this.foods = []; this.bullets = []; this.isVictory = true; this.uiCallbacks.onVictory(this.score); return; }
    this.level++;
    this.gold += 300;
    this.player.hp = this.player.maxHp;
    this.baseStation.hp = Math.min(this.baseStation.maxHp, this.baseStation.hp + 50);
    this.uiCallbacks.onLevelUp();
    this.startWave();
    this.updateHUD();
  }

  buyUpgrade(key: string) {
    const up = this.upgrades[key];
    if (this.gold >= up.cost && up.level < up.max) {
      this.gold -= up.cost;
      up.level++;
      up.cost = Math.round(up.cost * 1.5);
      if (key === "squad") this.squadTanks.push(new AllyTank(this.squadTanks.length, this));
      else if (key === "monster") this.monsterTanks.push(new MonsterTank(this.monsterTanks.length, this));
      else if (key === "corn") this.cornTanks.push(new CornTank(this.cornTanks.length, this));
      else if (key === "pepper") this.pepperTanks.push(new PepperTank(this.pepperTanks.length, this));
      else if (key === "mushroom") this.mushroomTanks.push(new MushroomTank(this.mushroomTanks.length, this));
      else if (key === "onion") this.onionTanks.push(new OnionTank(this.onionTanks.length, this));
      else if (key === "titanic") { if (!this.titanicTanks) this.titanicTanks = []; this.titanicTanks.push(new TitanicTank(this, this.titanicTanks.length)); }
      else if (key === "garlic") { if (!this.garlicTanks) this.garlicTanks = []; this.garlicTanks.push(new GarlicTank(this, this.garlicTanks.length)); }
      else if (key === "avocado") { if (!this.avocadoTanks) this.avocadoTanks = []; this.avocadoTanks.push(new AvocadoTank(this, this.avocadoTanks.length)); }
      else if (key === "pumpkin") { if (!this.pumpkinTanks) this.pumpkinTanks = []; this.pumpkinTanks.push(new PumpkinTank(this, this.pumpkinTanks.length)); }
      else if (key === "hp") { this.player.maxHp += 30; this.player.hp += 30; }
      else if (key === "baseArmor") { this.baseStation.maxHp += 40; this.baseStation.hp += 40; }
      this.updateHUD();
      return true;
    }
    return false;
  }

  drawBaseStation() {
    const ctx = this.ctx, W = this.canvas.width, H = this.canvas.height;
    ctx.save();
    ctx.fillStyle = "#1e293b"; ctx.fillRect(0, H - 35, W, 35);
    ctx.fillStyle = "#0f172a"; ctx.fillRect(0, H - 30, W, 30);
    ctx.strokeStyle = this.isDefendMode ? "#ffea00" : "#00e5ff"; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(0, H - 35); ctx.lineTo(W, H - 35); ctx.stroke();
    ctx.fillStyle = "#4caf50"; ctx.font = "bold 18px Arial"; ctx.textAlign = "center";
    ctx.fillText("\u{1F3E5} HEALTH CLINIC BASE STATION \u{1F3E5}", W / 2, H - 10);
    ctx.restore();
  }

  updateHUD() {
    this.uiCallbacks.onHUDUpdate({
      score: this.score, gold: this.gold,
      hp: Math.max(0, Math.round(this.player.hp)), maxHp: this.player.maxHp,
      baseHp: Math.max(0, Math.round(this.baseStation.hp)), maxBaseHp: this.baseStation.maxHp,
      weapon: this.upgrades.bigLaser.level > 0 ? "DUAL BIG LASER + BULLETS" : "SPREAD CANNON (" + this.upgrades.bulletSpread.level + " B)",
      bombs: this.player.bombs, level: this.level,
      progressPct: this.waveEnemiesTotal > 0 ? Math.min(100, (this.waveEnemiesKilled / this.waveEnemiesTotal) * 100) : 0,
      waveEnemiesKilled: this.waveEnemiesKilled, waveEnemiesTotal: this.waveEnemiesTotal,
      isAutoFire: this.isAutoFire, isDefendMode: this.isDefendMode,
      bossInfo: this.bossInfo, upgrades: this.upgrades,
    });
  }

  gameLoop = () => {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.save();
    if (this.shakeTime > 0) { this.ctx.translate((Math.random() - 0.5) * 8, (Math.random() - 0.5) * 8); this.shakeTime--; }
    this.drawBaseStation();

    if (!this.isShopOpen && !this.isStoryOpen && !this.gameOver && !this.isVictory) {
      if (this.waveActive && this.waveEnemiesSpawned < this.waveEnemiesTotal) {
        this.spawnTimer++;
        const sr = Math.max(15, 70 - this.level * 5);
        if (this.spawnTimer > sr) {
          const r = Math.random(); let type = "pizza";
          if (this.level >= 8) { if (r > 0.6) type = "fries"; else if (r > 0.4) type = "hotdog"; else if (r > 0.2) type = "burger"; else type = "donut"; }
          else if (this.level >= 5) { if (r > 0.7) type = "fries"; else if (r > 0.5) type = "hotdog"; else if (r > 0.3) type = "burger"; else type = "donut"; }
          else if (this.level >= 3) { if (r > 0.65) type = "hotdog"; else if (r > 0.35) type = "burger"; else type = "donut"; }
          else { if (r > 0.75) type = "hotdog"; else if (r > 0.45) type = "burger"; else if (r > 0.25) type = "donut"; }
          this.foods.push(new JunkFoodEnemy(type, this.level, this)); this.waveEnemiesSpawned++;
          // Spawn extra enemies at higher levels
          if (this.level >= 3 && Math.random() > 0.7) {
            this.foods.push(new JunkFoodEnemy(type, this.level, this)); this.waveEnemiesSpawned++;
          }
          if (this.level >= 6 && Math.random() > 0.65) {
            this.foods.push(new JunkFoodEnemy("burger", this.level, this)); this.waveEnemiesSpawned++;
          }
          if (this.level >= 8 && Math.random() > 0.6) {
            this.foods.push(new JunkFoodEnemy("fries", this.level, this)); this.waveEnemiesSpawned++;
          }
          // Boss at midpoint
          if (this.level >= 2 && this.waveEnemiesSpawned === Math.floor(this.waveEnemiesTotal / 2)) {
            const bt = this.level % 3 === 0 ? "boss_burger" : this.level % 2 === 0 ? "boss_pizza" : "boss_cake";
            this.foods.push(new JunkFoodEnemy(bt, this.level, this)); this.waveEnemiesSpawned++;
          }
          // Second boss at 75%
          if (this.level >= 4 && this.waveEnemiesSpawned === Math.floor(this.waveEnemiesTotal * 0.75)) {
            const bt2 = this.level % 2 === 0 ? "boss_cake" : "boss_pizza";
            this.foods.push(new JunkFoodEnemy(bt2, this.level, this)); this.waveEnemiesSpawned++;
          }
          // Third boss near end at high levels
          if (this.level >= 7 && this.waveEnemiesSpawned === this.waveEnemiesTotal - 3) {
            this.foods.push(new JunkFoodEnemy("boss_burger", this.level, this)); this.waveEnemiesSpawned++;
          }
          if (this.level >= 9 && this.waveEnemiesSpawned === this.waveEnemiesTotal - 5) {
            this.foods.push(new JunkFoodEnemy("boss_cake", this.level, this)); this.waveEnemiesSpawned++;
            this.foods.push(new JunkFoodEnemy("boss_burger", this.level, this)); this.waveEnemiesSpawned++;
          }
          this.spawnTimer = 0;
        }
      }
      // Check wave complete
      if (this.waveActive && this.waveEnemiesSpawned >= this.waveEnemiesTotal && this.foods.length === 0) { this.waveActive = false; this.levelUp(); }

      this.player.update();
      this.squadTanks.forEach((s: any) => s.update());
      this.monsterTanks.forEach((m: any) => m.update());
      this.cornTanks.forEach((c: any) => c.update());
      this.pepperTanks.forEach((p: any) => p.update());
      this.mushroomTanks.forEach((m: any) => m.update());
      this.onionTanks.forEach((o: any) => o.update());
      this.titanicTanks.forEach((t: any) => t.update());
      this.garlicTanks.forEach((t: any) => t.update());
      this.avocadoTanks.forEach((t: any) => t.update());
      this.pumpkinTanks.forEach((t: any) => t.update());
      this.bullets.forEach((b: any) => b.update());

      // Power ups
      this.powerUps.forEach((p: any) => p.update());
      this.powerUps = this.powerUps.filter((p: any) => !p.isDead);

      let hasBoss = false;
      this.foods.forEach((f: any) => {
        f.update();
        if (f.isBoss && !f.isDead) {
          hasBoss = true;
          this.bossInfo = { show: true, name: f.type === "boss_burger" ? "\u{1F354} MEGABURGER BOSS" : f.type === "boss_cake" ? "\u{1F382} EVIL CAKE BOSS" : "\u{1F355} GIANT PIZZA BOSS", hp: f.hp, maxHp: f.maxHp };
        }
        const dp = Math.hypot(f.x - this.player.x, f.y - this.player.y);
        if (dp < f.radius + this.player.radius) {
          if (!this.cheats.godMode) this.player.hp -= 15;
          f.isDead = true; this.waveEnemiesKilled++;
          this.createExplosion(this.player.x, this.player.y, "#ff1744", 15); this.shakeTime = 10;
        }
        this.bullets.forEach((b: any) => {
          if (b.isDead || f.isDead) return;
          if (Math.hypot(f.x - b.x, f.y - b.y) < f.radius + b.radius) {
            const dmg = this.cheats.oneHit ? f.hp : b.damage;
            f.hp -= dmg; if (!b.isPiercing) b.isDead = true;
            this.createExplosion(b.x, b.y, b.color, 4);
            if (f.hp <= 0 && !f.isDead) {
              f.isDead = true;
              const gr = this.cheats.unlimitedMoney ? f.goldReward * 100 : f.goldReward;
              this.gold += gr; this.score += f.points * this.combo; this.waveEnemiesKilled++;
              this.addFloatingText("+" + gr + "\u{1FA99}", f.x, f.y, "#ffd700");
              // Drop power supply chance
              if (Math.random() < 0.12) this.powerUps.push(new PowerUp(f.x, f.y, this));
            }
          }
        });
      });
      if (!hasBoss && this.bossInfo.show) this.bossInfo.show = false;
      this.particles.forEach((p: any) => p.update());
      this.bullets = this.bullets.filter((b: any) => !b.isDead);
      this.foods = this.foods.filter((f: any) => !f.isDead);
      this.particles = this.particles.filter((p: any) => p.alpha > 0);
    }

    this.bullets.forEach((b: any) => b.draw(this.ctx));
    this.foods.forEach((f: any) => f.draw(this.ctx));
    this.powerUps.forEach((p: any) => p.draw(this.ctx));
    this.squadTanks.forEach((s: any) => s.draw(this.ctx));
    this.monsterTanks.forEach((m: any) => m.draw(this.ctx));
    this.cornTanks.forEach((c: any) => c.draw(this.ctx));
    this.pepperTanks.forEach((p: any) => p.draw(this.ctx));
    this.mushroomTanks.forEach((m: any) => m.draw(this.ctx));
    this.onionTanks.forEach((o: any) => o.draw(this.ctx));
    this.titanicTanks.forEach((t: any) => t.draw(this.ctx));
    this.garlicTanks.forEach((t: any) => t.draw(this.ctx));
    this.avocadoTanks.forEach((t: any) => t.draw(this.ctx));
    this.pumpkinTanks.forEach((t: any) => t.draw(this.ctx));
    this.player.draw(this.ctx);
    this.particles.forEach((p: any) => p.draw(this.ctx));
    this.floatingTexts.forEach((ft: any) => {
      this.ctx.save(); this.ctx.globalAlpha = ft.alpha; this.ctx.fillStyle = ft.color;
      this.ctx.font = "bold 16px Arial"; this.ctx.textAlign = "center";
      this.ctx.fillText(ft.text, ft.x, ft.y); this.ctx.restore(); ft.y += ft.vy; ft.alpha -= 0.02;
    });
    this.floatingTexts = this.floatingTexts.filter((ft: any) => ft.alpha > 0);
    if (this.damageFlashTimer > 0) {
      this.ctx.fillStyle = "rgba(255,23,68," + (this.damageFlashTimer / 30) + ")";
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height); this.damageFlashTimer--;
    }
    this.ctx.restore(); this.updateHUD();
    if ((this.player.hp <= 0 || this.baseStation.hp <= 0) && !this.gameOver) { this.gameOver = true; this.uiCallbacks.onGameOver(); }
    this.animationFrameId = requestAnimationFrame(this.gameLoop);
  };
}

/* ─── POWER UP ─── */
class PowerUp {
  x: number; y: number; game: GameEngine; isDead = false; timer = 300;
  type: string; emoji: string; color: string;
  constructor(x: number, y: number, game: GameEngine) {
    this.x = x; this.y = y; this.game = game;
    const r = Math.random();
    if (r > 0.7) { this.type = "heal"; this.emoji = "\u{1F49A}"; this.color = "#4caf50"; }
    else if (r > 0.4) { this.type = "gold"; this.emoji = "\u{1FA99}"; this.color = "#ffd700"; }
    else { this.type = "power"; this.emoji = "\u{26A1}"; this.color = "#00e5ff"; }
  }
  update() {
    this.timer--;
    if (this.timer <= 0) { this.isDead = true; return; }
    const d = Math.hypot(this.x - this.game.player.x, this.y - this.game.player.y);
    if (d < 35) {
      this.isDead = true;
      if (this.type === "heal") { this.game.player.hp = Math.min(this.game.player.maxHp, this.game.player.hp + 30); this.game.addFloatingText("+30 HP", this.x, this.y, "#4caf50"); }
      else if (this.type === "gold") { const g = 50 + this.game.level * 20; this.game.gold += g; this.game.addFloatingText("+" + g + "\u{1FA99}", this.x, this.y, "#ffd700"); }
      else if (this.type === "power") { this.game.player.shieldTimer = 300; this.game.addFloatingText("SHIELD!", this.x, this.y, "#00e5ff"); }
      this.game.createExplosion(this.x, this.y, this.color, 15);
    }
  }
  draw(ctx: CanvasRenderingContext2D) {
    const pulse = 1 + Math.sin(Date.now() * 0.008) * 0.15;
    ctx.save(); ctx.translate(this.x, this.y); ctx.scale(pulse, pulse);
    ctx.font = "28px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.shadowBlur = 15; ctx.shadowColor = this.color;
    ctx.fillText(this.emoji, 0, 0); ctx.restore();
  }
}

/* ─── PARTICLE ─── */
class Particle {
  x: number; y: number; color: string; radius: number; vx: number; vy: number; alpha: number;
  constructor(x: number, y: number, color: string, ss = 1) {
    this.x = x; this.y = y; this.color = color; this.radius = Math.random() * 4 + 1;
    this.vx = (Math.random() - 0.5) * 8 * ss; this.vy = (Math.random() - 0.5) * 8 * ss; this.alpha = 1;
  }
  update() { this.x += this.vx; this.y += this.vy; this.alpha -= 0.025; }
  draw(ctx: CanvasRenderingContext2D) {
    ctx.save(); ctx.globalAlpha = this.alpha; ctx.fillStyle = this.color;
    ctx.beginPath(); ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  }
}

/* ─── PLAYER (BROCCOLI) ─── */
class TankPlayer {
  game: GameEngine; x: number; y: number; radius = 24; speed = 0.1;
  hp = 100; maxHp = 100; bombs = 2; maxBombs = 3;
  lastShot = 0; baseFireRate = 190; turretAngle = 0; shieldTimer = 0;
  constructor(game: GameEngine) { this.game = game; this.x = game.canvas.width / 2; this.y = game.canvas.height - 90; }
  update() {
    const spd = this.speed + (this.game.upgrades.speed.level - 1) * 0.03;
    this.x += (this.game.mouse.x - this.x) * spd; this.y += (this.game.mouse.y - this.y) * spd;
    this.x = Math.max(30, Math.min(this.game.canvas.width - 30, this.x));
    this.y = Math.max(this.game.canvas.height - 180, Math.min(this.game.canvas.height - 65, this.y));
    this.turretAngle = Math.atan2(this.game.mouse.y - this.y, this.game.mouse.x - this.x);
    if (this.shieldTimer > 0) this.shieldTimer--;
    if (this.hp < 50 && Math.random() < 0.3) this.game.particles.push(new Particle(this.x + (Math.random() - 0.5) * 20, this.y, "#555", 0.3));
    if (this.game.mouse.isPressed || this.game.isAutoFire) {
      const now = Date.now();
      const fr = Math.max(60, this.baseFireRate - (this.game.upgrades.fireRate.level - 1) * 25);
      if (this.game.upgrades.bigLaser.level > 0) this.fireBigLaser();
      if (now - this.lastShot >= fr) { this.shoot(); this.lastShot = now; }
    }
  }
  shoot() {
    const bc = this.game.upgrades.bulletSpread.level;
    const ts = Math.min(1.2, bc * 0.12); const step = bc > 1 ? ts / (bc - 1) : 0; const start = this.turretAngle - ts / 2;
    const col = this.game.upgrades.bigLaser.level > 0 ? "#ff4500" : "#ffea00";
    const dmg = (this.game.upgrades.bigLaser.level > 0 ? 3 : 2) + (this.game.upgrades.bulletDamage.level - 1) * 2;
    for (let i = 0; i < bc; i++) {
      const a = bc === 1 ? this.turretAngle : start + step * i;
      this.game.bullets.push(new TankShell(this.x, this.y, a, col, 15, 6, dmg));
    }
    this.game.createExplosion(this.x + Math.cos(this.turretAngle) * 30, this.y + Math.sin(this.turretAngle) * 30, col, 6 + bc);
  }
  fireBigLaser() {
    const sx = this.x + Math.cos(this.turretAngle) * 28, sy = this.y + Math.sin(this.turretAngle) * 28;
    const ex = sx + Math.cos(this.turretAngle) * 1000, ey = sy + Math.sin(this.turretAngle) * 1000;
    const ctx = this.game.ctx;
    ctx.save(); ctx.strokeStyle = "#ff0055"; ctx.lineWidth = 22; ctx.shadowBlur = 25; ctx.shadowColor = "#ff1744";
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 8; ctx.stroke(); ctx.restore();
    const laserDmg = 0.6 + (this.game.upgrades.bulletDamage.level - 1) * 0.3;
    this.game.foods.forEach((food: any) => {
      if (food.isDead) return;
      const dx = ex - sx, dy = ey - sy, len = Math.hypot(dx, dy);
      const u = Math.max(0, Math.min(1, ((food.x - sx) * dx + (food.y - sy) * dy) / (len * len)));
      if (Math.hypot(food.x - (sx + u * dx), food.y - (sy + u * dy)) < food.radius + 12) {
        const d = this.game.cheats.oneHit ? food.hp : laserDmg; food.hp -= d;
        this.game.createExplosion(food.x, food.y, "#ff1744", 2);
        if (food.hp <= 0 && !food.isDead) {
          food.isDead = true;
          const gr = this.game.cheats.unlimitedMoney ? food.goldReward * 100 : food.goldReward;
          this.game.gold += gr; this.game.score += food.points * this.game.combo; this.game.waveEnemiesKilled++;
          this.game.addFloatingText("+" + gr + "\u{1FA99}", food.x, food.y, "#ffd700");
          if (Math.random() < 0.12) this.game.powerUps.push(new PowerUp(food.x, food.y, this.game));
        }
      }
    });
  }
  draw(ctx: CanvasRenderingContext2D) {
    ctx.save(); ctx.translate(this.x, this.y);
    if (this.shieldTimer > 0) {
      ctx.strokeStyle = "#00e5ff"; ctx.lineWidth = 4; ctx.globalAlpha = 0.6 + Math.sin(Date.now() * 0.01) * 0.3;
      ctx.beginPath(); ctx.arc(0, 0, this.radius + 14, 0, Math.PI * 2); ctx.stroke(); ctx.globalAlpha = 1;
    }
    ctx.font = "52px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("\u{1F966}", 0, 0);
    ctx.rotate(this.turretAngle);
    ctx.fillStyle = this.game.upgrades.bigLaser.level > 0 ? "#ff0055" : "#ff9100";
    const bw = this.game.upgrades.bigLaser.level > 0 ? 14 : Math.min(16, 8 + this.game.upgrades.bulletSpread.level * 0.8);
    ctx.fillRect(16, -bw / 2, 28, bw); ctx.restore();
    const bW = 48, bH = 6, bx = this.x - bW / 2, by = this.y + 30;
    ctx.fillStyle = "#222"; ctx.fillRect(bx, by, bW, bH);
    let hc = "#4caf50"; if (this.hp < 60) hc = "#ffea00"; if (this.hp < 30) hc = "#ff1744";
    ctx.fillStyle = hc; ctx.fillRect(bx, by, Math.max(0, (this.hp / this.maxHp) * bW), bH);
    ctx.strokeStyle = "#fff"; ctx.lineWidth = 1; ctx.strokeRect(bx, by, bW, bH);
  }
}

/* ─── ALLY TANK (TOMATO) ─── */
class AllyTank {
  index: number; game: GameEngine; x: number; y: number; radius = 18; turretAngle = -Math.PI / 2; lastShot = 0; fireRate = 420;
  constructor(i: number, g: GameEngine) { this.index = i; this.game = g; this.x = (g.canvas.width / (g.upgrades.squad.max + 1)) * (i + 1); this.y = g.canvas.height - 75; }
  update() {
    const t = this.game.upgrades.squad.level; let tx = (this.game.canvas.width / (t + 1)) * (this.index + 1), ty = this.game.canvas.height - 65;
    if (!this.game.isDefendMode) { tx = this.game.player.x + (this.index - (t - 1) / 2) * 50; ty = this.game.player.y - 45; }
    this.x += (tx - this.x) * 0.08; this.y += (ty - this.y) * 0.08;
    let cl: any = null, md = 9999; this.game.foods.forEach((f: any) => { const d = Math.hypot(f.x - this.x, f.y - this.y); if (d < md) { md = d; cl = f; } });
    if (cl) { this.turretAngle = Math.atan2(cl.y - this.y, cl.x - this.x); if (Date.now() - this.lastShot >= this.fireRate) { this.game.bullets.push(new TankShell(this.x, this.y, this.turretAngle, "#00e5ff", 12, 4, 2)); this.lastShot = Date.now(); } } else this.turretAngle = -Math.PI / 2;
  }
  draw(ctx: CanvasRenderingContext2D) { ctx.save(); ctx.translate(this.x, this.y); ctx.font = "24px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("\u{1F345}", 0, 0); ctx.rotate(this.turretAngle); ctx.fillStyle = "#38bdf8"; ctx.fillRect(10, -3, 14, 6); ctx.restore(); }
}

/* ─── MONSTER TANK (EGGPLANT) ─── */
class MonsterTank {
  index: number; game: GameEngine; x: number; y: number; radius = 32; turretAngle = -Math.PI / 2; lastShot = 0; fireRate = 320;
  constructor(i: number, g: GameEngine) { this.index = i; this.game = g; this.x = (g.canvas.width / (g.upgrades.monster.max + 1)) * (i + 1); this.y = g.canvas.height - 110; }
  update() {
    const t = this.game.upgrades.monster.level; let tx = (this.game.canvas.width / (t + 1)) * (this.index + 1), ty = this.game.canvas.height - 115;
    if (!this.game.isDefendMode) { tx = this.game.player.x + (this.index - (t - 1) / 2) * 60; ty = this.game.player.y - 95; }
    this.x += (tx - this.x) * 0.06; this.y += (ty - this.y) * 0.06;
    let cl: any = null, md = 9999; this.game.foods.forEach((f: any) => { const d = Math.hypot(f.x - this.x, f.y - this.y); if (d < md) { md = d; cl = f; } });
    if (cl) { this.turretAngle = Math.atan2(cl.y - this.y, cl.x - this.x); if (Date.now() - this.lastShot >= this.fireRate) { this.game.bullets.push(new TankShell(this.x, this.y, this.turretAngle, "#ff1744", 16, 10, 12, true)); this.game.createExplosion(this.x, this.y, "#ff1744", 10); this.lastShot = Date.now(); } } else this.turretAngle = -Math.PI / 2;
  }
  draw(ctx: CanvasRenderingContext2D) { ctx.save(); ctx.translate(this.x, this.y); ctx.font = "50px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("\u{1F346}", 0, 0); ctx.rotate(this.turretAngle); ctx.fillStyle = "#ffea00"; ctx.fillRect(15, -5, 25, 10); ctx.restore(); }
}

/* ─── CORN TANK 🌽 - Rapid fire ─── */
class CornTank {
  index: number; game: GameEngine; x: number; y: number; radius = 20; turretAngle = -Math.PI / 2; lastShot = 0; fireRate = 180;
  constructor(i: number, g: GameEngine) { this.index = i; this.game = g; this.x = 100 + i * 80; this.y = g.canvas.height - 85; }
  update() {
    const t = this.game.upgrades.corn.level; let tx = 120 + this.index * 80, ty = this.game.canvas.height - 75;
    if (!this.game.isDefendMode) { tx = this.game.player.x + (this.index - (t - 1) / 2) * 45; ty = this.game.player.y - 60; }
    this.x += (tx - this.x) * 0.07; this.y += (ty - this.y) * 0.07;
    let cl: any = null, md = 9999; this.game.foods.forEach((f: any) => { const d = Math.hypot(f.x - this.x, f.y - this.y); if (d < md) { md = d; cl = f; } });
    if (cl) { this.turretAngle = Math.atan2(cl.y - this.y, cl.x - this.x); if (Date.now() - this.lastShot >= this.fireRate) { this.game.bullets.push(new TankShell(this.x, this.y, this.turretAngle, "#ffd700", 14, 3, 3)); this.lastShot = Date.now(); } } else this.turretAngle = -Math.PI / 2;
  }
  draw(ctx: CanvasRenderingContext2D) { ctx.save(); ctx.translate(this.x, this.y); ctx.font = "30px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("\u{1F33D}", 0, 0); ctx.rotate(this.turretAngle); ctx.fillStyle = "#ffd700"; ctx.fillRect(12, -3, 16, 6); ctx.restore(); }
}

/* ─── PEPPER TANK 🌶️ - Area damage ─── */
class PepperTank {
  index: number; game: GameEngine; x: number; y: number; radius = 22; turretAngle = -Math.PI / 2; lastShot = 0; fireRate = 500;
  constructor(i: number, g: GameEngine) { this.index = i; this.game = g; this.x = 200 + i * 90; this.y = g.canvas.height - 100; }
  update() {
    const t = this.game.upgrades.pepper.level; let tx = 200 + this.index * 90, ty = this.game.canvas.height - 90;
    if (!this.game.isDefendMode) { tx = this.game.player.x + (this.index - (t - 1) / 2) * 55; ty = this.game.player.y - 75; }
    this.x += (tx - this.x) * 0.06; this.y += (ty - this.y) * 0.06;
    let cl: any = null, md = 9999; this.game.foods.forEach((f: any) => { const d = Math.hypot(f.x - this.x, f.y - this.y); if (d < md) { md = d; cl = f; } });
    if (cl) {
      this.turretAngle = Math.atan2(cl.y - this.y, cl.x - this.x);
      if (Date.now() - this.lastShot >= this.fireRate) {
        // Fire 3 spread shots
        for (let i = -1; i <= 1; i++) this.game.bullets.push(new TankShell(this.x, this.y, this.turretAngle + i * 0.2, "#ff6d00", 13, 5, 5));
        this.game.createExplosion(this.x, this.y, "#ff6d00", 8); this.lastShot = Date.now();
      }
    } else this.turretAngle = -Math.PI / 2;
  }
  draw(ctx: CanvasRenderingContext2D) { ctx.save(); ctx.translate(this.x, this.y); ctx.font = "34px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("\u{1F336}\u{FE0F}", 0, 0); ctx.rotate(this.turretAngle); ctx.fillStyle = "#ff6d00"; ctx.fillRect(14, -4, 18, 8); ctx.restore(); }
}

/* ─── TITANIC TANK (POTATO) ─── */
class TitanicTank {
  game: GameEngine; x: number; y: number; radius = 36; turretAngle = -Math.PI / 2; lastShot = 0; fireRate = 280; index: number;
  constructor(g: GameEngine, i = 0) { this.game = g; this.index = i; this.x = g.canvas.width / 2 + i * 50; this.y = g.canvas.height - 110; }
  update() {
    let tx = this.game.canvas.width / 2, ty = this.game.canvas.height - 130;
    if (!this.game.isDefendMode) { tx = this.game.player.x; ty = this.game.player.y - 140; }
    this.x += (tx - this.x) * 0.05; this.y += (ty - this.y) * 0.05;
    let cl: any = null, md = 9999; this.game.foods.forEach((f: any) => { const d = Math.hypot(f.x - this.x, f.y - this.y); if (d < md) { md = d; cl = f; } });
    if (cl) { this.turretAngle = Math.atan2(cl.y - this.y, cl.x - this.x); if (Date.now() - this.lastShot >= this.fireRate) { const ox = Math.cos(this.turretAngle + Math.PI / 2) * 10, oy = Math.sin(this.turretAngle + Math.PI / 2) * 10; this.game.bullets.push(new TankShell(this.x + ox, this.y + oy, this.turretAngle, "#e040fb", 15, 6, 4)); this.game.bullets.push(new TankShell(this.x - ox, this.y - oy, this.turretAngle, "#e040fb", 15, 6, 4)); this.game.createExplosion(this.x, this.y, "#e040fb", 8); this.lastShot = Date.now(); } } else this.turretAngle = -Math.PI / 2;
  }
  draw(ctx: CanvasRenderingContext2D) { ctx.save(); ctx.translate(this.x, this.y); ctx.font = "70px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("\u{1F954}", 0, 0); ctx.rotate(this.turretAngle); ctx.fillStyle = "#e040fb"; ctx.fillRect(20, -9, 25, 6); ctx.fillRect(20, 3, 25, 6); ctx.restore(); }
}

/* ─── GARLIC TANK 🧄 - Slow aura + heavy shots ─── */
class GarlicTank {
  game: GameEngine; x: number; y: number; radius = 30; turretAngle = -Math.PI / 2; lastShot = 0; fireRate = 350; auraRadius = 120; index: number;
  constructor(g: GameEngine, i = 0) { this.game = g; this.index = i; this.x = g.canvas.width / 2 + i * 45; this.y = g.canvas.height - 140; }
  update() {
    let tx = this.game.canvas.width / 2, ty = this.game.canvas.height - 145;
    if (!this.game.isDefendMode) { tx = this.game.player.x; ty = this.game.player.y - 110; }
    this.x += (tx - this.x) * 0.04; this.y += (ty - this.y) * 0.04;
    // Slow enemies in aura range
    this.game.foods.forEach((f: any) => { if (Math.hypot(f.x - this.x, f.y - this.y) < this.auraRadius) f.speed *= 0.97; });
    let cl: any = null, md = 9999; this.game.foods.forEach((f: any) => { const d = Math.hypot(f.x - this.x, f.y - this.y); if (d < md) { md = d; cl = f; } });
    if (cl) { this.turretAngle = Math.atan2(cl.y - this.y, cl.x - this.x); if (Date.now() - this.lastShot >= this.fireRate) { this.game.bullets.push(new TankShell(this.x, this.y, this.turretAngle, "#c8e6c9", 11, 8, 8, true)); this.game.createExplosion(this.x, this.y, "#c8e6c9", 6); this.lastShot = Date.now(); } } else this.turretAngle = -Math.PI / 2;
  }
  draw(ctx: CanvasRenderingContext2D) {
    // Aura circle
    ctx.save(); ctx.globalAlpha = 0.08 + Math.sin(Date.now() * 0.003) * 0.04; ctx.fillStyle = "#c8e6c9";
    ctx.beginPath(); ctx.arc(this.x, this.y, this.auraRadius, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(this.x, this.y); ctx.font = "55px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("\u{1F9C4}", 0, 0);
    ctx.rotate(this.turretAngle); ctx.fillStyle = "#c8e6c9"; ctx.fillRect(18, -5, 22, 10); ctx.restore();
  }
}

/* ─── BULLET (CARROT) ─── */
class TankShell {
  x: number; y: number; speed: number; vx: number; vy: number; radius: number; color: string; damage: number; isPiercing: boolean; isDead = false;
  constructor(x: number, y: number, a: number, c = "#ffea00", s = 14, r = 5, d = 1, p = false) { this.x = x; this.y = y; this.speed = s; this.vx = Math.cos(a) * s; this.vy = Math.sin(a) * s; this.radius = r; this.color = c; this.damage = d; this.isPiercing = p; }
  update() { this.x += this.vx; this.y += this.vy; if (this.y < 0 || this.x < 0 || this.x > 1200 || this.y > 700) this.isDead = true; }
  draw(ctx: CanvasRenderingContext2D) { ctx.save(); ctx.translate(this.x, this.y); ctx.rotate(Math.atan2(this.vy, this.vx) + Math.PI / 4); ctx.font = Math.max(20, this.radius * 2.5) + "px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.shadowBlur = 8; ctx.shadowColor = this.color; ctx.fillText("\u{1F955}", 0, 0); ctx.restore(); }
}

/* ─── JUNK FOOD ENEMY ─── */
const FOOD_TYPES = [
  { name: "burger", emoji: "\u{1F354}", size: 26, hp: 4, points: 40, gold: 15, behavior: "straight" },
  { name: "pizza", emoji: "\u{1F355}", size: 24, hp: 3, points: 30, gold: 10, behavior: "straight" },
  { name: "donut", emoji: "\u{1F369}", size: 22, hp: 2, points: 25, gold: 10, behavior: "straight" },
  { name: "hotdog", emoji: "\u{1F32D}", size: 22, hp: 3, points: 50, gold: 20, behavior: "zigzag" },
  { name: "fries", emoji: "\u{1F35F}", size: 24, hp: 5, points: 45, gold: 18, behavior: "zigzag" },
  { name: "boss_pizza", emoji: "\u{1F355}", size: 55, hp: 40, points: 500, gold: 150, behavior: "boss" },
  { name: "boss_burger", emoji: "\u{1F354}", size: 65, hp: 60, points: 1000, gold: 300, behavior: "boss_burger" },
  { name: "boss_cake", emoji: "\u{1F382}", size: 60, hp: 80, points: 800, gold: 250, behavior: "boss" },
];

class JunkFoodEnemy {
  game: GameEngine; x: number; y: number; type: string; emoji: string; radius: number;
  hp: number; maxHp: number; points: number; goldReward: number; behavior: string;
  speed: number; angle = 0; isDead = false; isBoss: boolean;
  constructor(type: string, lv: number, game: GameEngine) {
    this.game = game; this.x = Math.random() * (game.canvas.width - 120) + 60; this.y = -50;
    const c = FOOD_TYPES.find((f) => f.name === type)!;
    this.type = c.name; this.emoji = c.emoji; this.radius = c.size; this.behavior = c.behavior;
    this.isBoss = this.type.includes("boss");
    let rawHp: number;
    if (this.isBoss) { rawHp = Math.round(c.hp + c.hp * (lv - 1) * 0.8); }
    else { rawHp = Math.round(c.hp * (1 + (lv - 1) * 0.6)); }
    this.hp = rawHp; this.maxHp = rawHp;
    this.points = c.points * Math.ceil(lv * 1.2);
    this.goldReward = c.gold * Math.ceil(lv * 1.2);
    this.speed = (Math.random() * 0.3 + 0.4) * (1 + (lv - 1) * 0.05);
  }
  update() {
    if (this.behavior === "zigzag") { this.angle += 0.03; this.x += Math.sin(this.angle) * 1.2; this.y += this.speed; }
    else if (this.isBoss) { this.y += this.speed * 0.3; this.x += Math.sin(this.angle) * 1.0; this.angle += 0.015; }
    else { this.y += this.speed; }
    if (this.y > this.game.canvas.height - 40) {
      this.isDead = true; this.game.waveEnemiesKilled++;
      if (!this.game.cheats.godMode) { const dmg = Math.max(5, Math.round(this.radius * 0.8) - this.game.upgrades.baseArmor.level * 2); this.game.baseStation.hp -= dmg; this.game.addFloatingText("-" + dmg + " BASE HP", this.x, this.game.canvas.height - 50, "#ff1744"); }
      else { this.game.addFloatingText("BLOCKED!", this.x, this.game.canvas.height - 50, "#00e5ff"); }
      this.game.damageFlashTimer = 15; this.game.shakeTime = 10; this.game.createExplosion(this.x, this.game.canvas.height - 35, "#ff1744", 25);
    }
  }
  draw(ctx: CanvasRenderingContext2D) {
    ctx.save(); ctx.font = (this.radius * 1.8) + "px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(this.emoji, this.x, this.y);
    const bw = this.radius * 1.8, bh = this.isBoss ? 8 : 5, by = this.y - this.radius - 14;
    ctx.fillStyle = "#000"; ctx.fillRect(this.x - bw / 2 - 1, by - 1, bw + 2, bh + 2);
    ctx.fillStyle = "#333"; ctx.fillRect(this.x - bw / 2, by, bw, bh);
    const pct = this.hp / this.maxHp; let hc = "#4caf50"; if (pct < 0.6) hc = "#ffea00"; if (pct < 0.3) hc = "#ff1744"; if (this.isBoss) hc = pct > 0.5 ? "#ff9100" : "#ff1744";
    ctx.fillStyle = hc; ctx.fillRect(this.x - bw / 2, by, Math.max(0, pct * bw), bh);
    ctx.strokeStyle = this.isBoss ? "#ff1744" : "#888"; ctx.lineWidth = 1; ctx.strokeRect(this.x - bw / 2, by, bw, bh);
    ctx.fillStyle = "#fff"; ctx.font = "bold " + (this.isBoss ? "11" : "9") + "px Arial"; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(Math.ceil(this.hp) + " / " + this.maxHp, this.x, by + bh / 2); ctx.restore();
  }
}

/* ─── MUSHROOM TANK 🍄 - Poison damage over time ─── */
class MushroomTank {
  index: number; game: GameEngine; x: number; y: number; radius = 20; turretAngle = -Math.PI / 2; lastShot = 0; fireRate = 550;
  constructor(i: number, g: GameEngine) { this.index = i; this.game = g; this.x = 150 + i * 70; this.y = g.canvas.height - 90; }
  update() {
    const t = this.game.upgrades.mushroom.level; let tx = 150 + this.index * 70, ty = this.game.canvas.height - 80;
    if (!this.game.isDefendMode) { tx = this.game.player.x + (this.index - (t - 1) / 2) * 50; ty = this.game.player.y - 55; }
    this.x += (tx - this.x) * 0.07; this.y += (ty - this.y) * 0.07;
    let cl: any = null, md = 9999; this.game.foods.forEach((f: any) => { const d = Math.hypot(f.x - this.x, f.y - this.y); if (d < md) { md = d; cl = f; } });
    if (cl) {
      this.turretAngle = Math.atan2(cl.y - this.y, cl.x - this.x);
      if (Date.now() - this.lastShot >= this.fireRate) {
        this.game.bullets.push(new TankShell(this.x, this.y, this.turretAngle, "#9c27b0", 10, 7, 6, true));
        this.game.createExplosion(this.x, this.y, "#9c27b0", 6); this.lastShot = Date.now();
      }
    } else this.turretAngle = -Math.PI / 2;
  }
  draw(ctx: CanvasRenderingContext2D) { ctx.save(); ctx.translate(this.x, this.y); ctx.font = "32px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("\u{1F344}", 0, 0); ctx.rotate(this.turretAngle); ctx.fillStyle = "#9c27b0"; ctx.fillRect(12, -3, 16, 6); ctx.restore(); }
}

/* ─── ONION TANK 🧅 - Fast multi-shot ─── */
class OnionTank {
  index: number; game: GameEngine; x: number; y: number; radius = 18; turretAngle = -Math.PI / 2; lastShot = 0; fireRate = 250;
  constructor(i: number, g: GameEngine) { this.index = i; this.game = g; this.x = 100 + i * 65; this.y = g.canvas.height - 80; }
  update() {
    const t = this.game.upgrades.onion.level; let tx = 100 + this.index * 65, ty = this.game.canvas.height - 70;
    if (!this.game.isDefendMode) { tx = this.game.player.x + (this.index - (t - 1) / 2) * 40; ty = this.game.player.y - 40; }
    this.x += (tx - this.x) * 0.08; this.y += (ty - this.y) * 0.08;
    let cl: any = null, md = 9999; this.game.foods.forEach((f: any) => { const d = Math.hypot(f.x - this.x, f.y - this.y); if (d < md) { md = d; cl = f; } });
    if (cl) {
      this.turretAngle = Math.atan2(cl.y - this.y, cl.x - this.x);
      if (Date.now() - this.lastShot >= this.fireRate) {
        this.game.bullets.push(new TankShell(this.x, this.y, this.turretAngle - 0.1, "#f9a825", 13, 3, 2));
        this.game.bullets.push(new TankShell(this.x, this.y, this.turretAngle + 0.1, "#f9a825", 13, 3, 2));
        this.lastShot = Date.now();
      }
    } else this.turretAngle = -Math.PI / 2;
  }
  draw(ctx: CanvasRenderingContext2D) { ctx.save(); ctx.translate(this.x, this.y); ctx.font = "26px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("\u{1F9C5}", 0, 0); ctx.rotate(this.turretAngle); ctx.fillStyle = "#f9a825"; ctx.fillRect(10, -4, 14, 3); ctx.fillRect(10, 1, 14, 3); ctx.restore(); }
}

/* ─── AVOCADO TANK 🥑 - Healing aura + shots ─── */
class AvocadoTank {
  game: GameEngine; x: number; y: number; radius = 28; turretAngle = -Math.PI / 2; lastShot = 0; fireRate = 400; healTimer = 0; index: number;
  constructor(g: GameEngine, i = 0) { this.game = g; this.index = i; this.x = g.canvas.width / 2 + 100 + i * 50; this.y = g.canvas.height - 130; }
  update() {
    let tx = this.game.canvas.width / 2 + 100, ty = this.game.canvas.height - 125;
    if (!this.game.isDefendMode) { tx = this.game.player.x + 70; ty = this.game.player.y - 100; }
    this.x += (tx - this.x) * 0.04; this.y += (ty - this.y) * 0.04;
    // Heal player every 3 seconds
    this.healTimer++;
    if (this.healTimer >= 180) {
      this.healTimer = 0;
      if (this.game.player.hp < this.game.player.maxHp) {
        this.game.player.hp = Math.min(this.game.player.maxHp, this.game.player.hp + 5);
        this.game.addFloatingText("+5 HP", this.game.player.x, this.game.player.y - 20, "#66bb6a");
        this.game.createExplosion(this.game.player.x, this.game.player.y, "#66bb6a", 5);
      }
    }
    let cl: any = null, md = 9999; this.game.foods.forEach((f: any) => { const d = Math.hypot(f.x - this.x, f.y - this.y); if (d < md) { md = d; cl = f; } });
    if (cl) { this.turretAngle = Math.atan2(cl.y - this.y, cl.x - this.x); if (Date.now() - this.lastShot >= this.fireRate) { this.game.bullets.push(new TankShell(this.x, this.y, this.turretAngle, "#66bb6a", 12, 6, 5)); this.game.createExplosion(this.x, this.y, "#66bb6a", 5); this.lastShot = Date.now(); } } else this.turretAngle = -Math.PI / 2;
  }
  draw(ctx: CanvasRenderingContext2D) {
    // Heal aura
    ctx.save(); ctx.globalAlpha = 0.06 + Math.sin(Date.now() * 0.004) * 0.03; ctx.fillStyle = "#66bb6a";
    ctx.beginPath(); ctx.arc(this.x, this.y, 80, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(this.x, this.y); ctx.font = "50px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("\u{1F951}", 0, 0);
    ctx.rotate(this.turretAngle); ctx.fillStyle = "#66bb6a"; ctx.fillRect(18, -4, 20, 8); ctx.restore();
  }
}

/* ─── PUMPKIN TANK 🎃 - Explosive cannon ─── */
class PumpkinTank {
  game: GameEngine; x: number; y: number; radius = 34; turretAngle = -Math.PI / 2; lastShot = 0; fireRate = 600; index: number;
  constructor(g: GameEngine, i = 0) { this.game = g; this.index = i; this.x = g.canvas.width / 2 - 100 + i * 55; this.y = g.canvas.height - 135; }
  update() {
    let tx = this.game.canvas.width / 2 - 100, ty = this.game.canvas.height - 130;
    if (!this.game.isDefendMode) { tx = this.game.player.x - 70; ty = this.game.player.y - 120; }
    this.x += (tx - this.x) * 0.04; this.y += (ty - this.y) * 0.04;
    let cl: any = null, md = 9999; this.game.foods.forEach((f: any) => { const d = Math.hypot(f.x - this.x, f.y - this.y); if (d < md) { md = d; cl = f; } });
    if (cl) {
      this.turretAngle = Math.atan2(cl.y - this.y, cl.x - this.x);
      if (Date.now() - this.lastShot >= this.fireRate) {
        // Big explosive shot that does splash damage
        this.game.bullets.push(new TankShell(this.x, this.y, this.turretAngle, "#ff6f00", 10, 14, 20, true));
        this.game.createExplosion(this.x, this.y, "#ff6f00", 15); this.lastShot = Date.now();
      }
    } else this.turretAngle = -Math.PI / 2;
  }
  draw(ctx: CanvasRenderingContext2D) { ctx.save(); ctx.translate(this.x, this.y); ctx.font = "60px sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("\u{1F383}", 0, 0); ctx.rotate(this.turretAngle); ctx.fillStyle = "#ff6f00"; ctx.fillRect(22, -7, 24, 14); ctx.restore(); }
}

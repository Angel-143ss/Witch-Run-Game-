import { CONSTANTS, getRoadOffset, getRoadWidth } from './Constants';
import { Input } from './Input';
import { Player } from './Player';
import { Spawner } from './Spawner';
import { EntityType } from './Entity';
import { audioManager } from './AudioManager';

export interface GameState {
  lives: number;
  ammo: number;
  speed: number;
  score: number;
  distance: number;
  isGameOver: boolean;
  isGameWon: boolean;
  isPaused: boolean;
  ultimateMeter: number;
  isUltimateActive: boolean;
  bossHp: number;
  bossMaxHp: number;
}

export class Game {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  input: Input;
  player: Player;
  spawner: Spawner;
  
  lastTime: number = 0;
  animationId: number = 0;
  
  score: number = 0;
  distance: number = 0;
  timeSurvived: number = 0;
  isGameOver: boolean = false;
  isGameWon: boolean = false;
  isPaused: boolean = false;
  
  onUpdateUI: (state: GameState) => void;
  
  bgY: number = 0;
  roadY: number = 0; // For dashed lines
  
  moonlightTimer: number = 5;
  moonlightActive: boolean = false;
  moonlightIntensity: number = 0.1; // 0 to 1
  
  speedLines: { offsetX: number, y: number }[] = Array.from({length: 10}, () => ({
    offsetX: (Math.random() - 0.5) * CONSTANTS.LANE_WIDTH * 2,
    y: Math.random() * CONSTANTS.CANVAS_HEIGHT
  }));

  constructor(canvas: HTMLCanvasElement, onUpdateUI: (state: GameState) => void) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.onUpdateUI = onUpdateUI;
    
    this.input = new Input();
    this.player = new Player(CONSTANTS.CANVAS_WIDTH / 2, CONSTANTS.CANVAS_HEIGHT - 100);
    this.spawner = new Spawner();
  }

  start() {
    this.lastTime = performance.now();
    audioManager.startMusic();
    this.loop(this.lastTime);
  }

  stop() {
    cancelAnimationFrame(this.animationId);
    audioManager.stopMusic();
    this.input.destroy();
  }

  pause() {
    this.isPaused = true;
    this.updateUI();
  }

  resume() {
    this.isPaused = false;
    this.lastTime = performance.now(); // Reset lastTime to prevent huge dt jump
    this.updateUI();
  }

  loop = (currentTime: number) => {
    if (this.isGameOver) return;

    if (this.isPaused) {
      if (this.input.isResume()) {
        this.resume();
      }
      this.animationId = requestAnimationFrame(this.loop);
      return;
    }

    if (this.input.isPause()) {
      this.pause();
      this.animationId = requestAnimationFrame(this.loop);
      return;
    }

    const dt = (currentTime - this.lastTime) / 1000;
    this.lastTime = currentTime;

    // Cap dt to prevent huge jumps if tab is inactive
    const safeDt = Math.min(dt, 0.1);

    this.update(safeDt);
    this.draw();

    this.animationId = requestAnimationFrame(this.loop);
  };

  update(dt: number) {
    // Moonlight cycle
    this.moonlightTimer -= dt;
    if (this.moonlightTimer <= 0) {
      this.moonlightActive = !this.moonlightActive;
      this.moonlightTimer = this.moonlightActive ? 4 : 8; // 4s on, 8s off
    }

    // Smooth transition for moonlight intensity
    const targetIntensity = this.moonlightActive ? 1 : 0.1;
    this.moonlightIntensity += (targetIntensity - this.moonlightIntensity) * dt * 2;

    this.player.update(dt, this.input, this.distance, this.moonlightIntensity);
    
    const effectiveSpeed = CONSTANTS.BASE_SCROLL_SPEED + this.player.speed;
    
    this.spawner.update(dt, effectiveSpeed, this.distance, this.moonlightIntensity);
    
    this.distance += effectiveSpeed * dt;
    this.timeSurvived += dt;
    // Only increase score from distance if boss is not spawned
    if (!this.spawner.bossSpawned) {
      this.score = Math.floor(this.distance / 10) + Math.floor(this.timeSurvived * 10);
    }

    if (this.score >= CONSTANTS.BOSS_SPAWN_SCORE && !this.spawner.bossSpawned) {
      this.spawner.spawnBoss();
      this.spawner.bossSpawned = true;
    }

    this.checkCollisions();

    // Background scrolling
    this.bgY += effectiveSpeed * dt * 0.5; // Parallax effect
    if (this.bgY > CONSTANTS.CANVAS_HEIGHT) {
      this.bgY -= CONSTANTS.CANVAS_HEIGHT;
    }
    
    // Road scrolling (matches ground speed exactly)
    this.roadY += effectiveSpeed * dt;
    if (this.roadY > 100000) this.roadY -= 100000; // Prevent overflow

    // Update speed lines
    for (const line of this.speedLines) {
      line.y += effectiveSpeed * dt;
      if (line.y > CONSTANTS.CANVAS_HEIGHT) {
        line.y -= CONSTANTS.CANVAS_HEIGHT;
        line.offsetX = (Math.random() - 0.5) * CONSTANTS.LANE_WIDTH * 2;
      }
    }

    if (this.player.lives <= 0) {
      this.gameOver();
    }

    if (this.input.isShoot() && this.player.ammo > 0 && this.player.shootCooldown <= 0) {
      this.player.ammo--;
      this.player.shootCooldown = CONSTANTS.SHOOT_COOLDOWN;
      this.spawner.spawnProjectile(this.player.x, this.player.y - this.player.height / 2);
      audioManager.playShoot();
    }

    if (this.input.isUltimate() && this.player.ultimateMeter >= CONSTANTS.ULTIMATE_MAX && this.player.ultimateTimer <= 0) {
      this.player.ultimateMeter = 0;
      this.player.ultimateTimer = CONSTANTS.ULTIMATE_DURATION;
      audioManager.playUltimate();
    }

    this.updateUI();
  }

  updateUI() {
    let bossHp = 0;
    const boss = this.spawner.entities.find(e => e.type === EntityType.BOSS);
    if (boss) {
      bossHp = boss.hp;
    }

    this.onUpdateUI({
      lives: this.player.lives,
      ammo: this.player.ammo,
      speed: CONSTANTS.BASE_SCROLL_SPEED + this.player.speed,
      score: this.score,
      distance: this.distance,
      isGameOver: this.isGameOver,
      isGameWon: this.isGameWon,
      isPaused: this.isPaused,
      ultimateMeter: this.player.ultimateMeter,
      isUltimateActive: this.player.ultimateTimer > 0,
      bossHp,
      bossMaxHp: 20
    });
  }

  checkCollisions() {
    const px = this.player.x;
    const py = this.player.y;
    const pw = this.player.width;
    const ph = this.player.height;

    // Projectile collisions
    const projectiles = this.spawner.entities.filter(e => e.type === EntityType.PROJECTILE && !e.markedForDeletion);
    const targets = this.spawner.entities.filter(e => (e.type === EntityType.BAT || e.type === EntityType.SPIRIT || e.type === EntityType.SHOOTER_SPIRIT || e.type === EntityType.BOSS || e.type === EntityType.LOG) && !e.markedForDeletion);

    for (const p of projectiles) {
      for (const t of targets) {
        if (
          p.x - p.width / 2 < t.x + t.width / 2 &&
          p.x + p.width / 2 > t.x - t.width / 2 &&
          p.y - p.height / 2 < t.y + t.height / 2 &&
          p.y + p.height / 2 > t.y - t.height / 2
        ) {
          p.markedForDeletion = true; // Projectile always destroyed on hit
          if (t.type === EntityType.BAT || t.type === EntityType.SPIRIT) {
            t.markedForDeletion = true; // Enemy destroyed
            this.score += 200;
            audioManager.playCollect(); // Use collect sound for enemy death
          } else if (t.type === EntityType.SHOOTER_SPIRIT || t.type === EntityType.BOSS) {
            t.hp--;
            audioManager.playCollision(); // Use collision sound for boss hit
            if (t.hp <= 0) {
              t.markedForDeletion = true;
              this.score += t.type === EntityType.BOSS ? 5000 : 500;
              if (t.type === EntityType.BOSS) {
                this.gameWon();
              }
            }
          }
          // If LOG, log is not destroyed
          break;
        }
      }
    }

    // Player collisions
    for (const entity of this.spawner.entities) {
      if (entity.markedForDeletion || entity.type === EntityType.PROJECTILE) continue;

      // Ultimate Beam Collision
      if (this.player.ultimateTimer > 0) {
        // Beam is a vertical line from player to top of screen
        const beamWidth = 40;
        if (
          entity.x + entity.width / 2 > this.player.x - beamWidth / 2 &&
          entity.x - entity.width / 2 < this.player.x + beamWidth / 2 &&
          entity.y < this.player.y
        ) {
          if (entity.type === EntityType.BAT || entity.type === EntityType.SPIRIT || entity.type === EntityType.SHOOTER_SPIRIT || entity.type === EntityType.BOSS) {
            if (entity.type === EntityType.BOSS || entity.type === EntityType.SHOOTER_SPIRIT) {
              entity.hp -= 0.2; // Decreased continuous damage (from 0.5)
              if (entity.hp <= 0) {
                entity.markedForDeletion = true;
                this.score += entity.type === EntityType.BOSS ? 5000 : 500;
                if (entity.type === EntityType.BOSS) this.gameWon();
              }
            } else {
              entity.markedForDeletion = true;
              this.score += 200;
            }
            continue; // Beam doesn't stop
          }
        }
      }

      // Simple AABB collision
      if (
        px - pw / 2 < entity.x + entity.width / 2 &&
        px + pw / 2 > entity.x - entity.width / 2 &&
        py - ph / 2 < entity.y + entity.height / 2 &&
        py + ph / 2 > entity.y - entity.height / 2
      ) {
        if (entity.type === EntityType.ORB) {
          this.player.lives += CONSTANTS.ORB_LIVES_RESTORE;
          if (this.player.lives > CONSTANTS.LIVES_MAX) this.player.lives = CONSTANTS.LIVES_MAX;
          this.score += 500; // Bonus for orb
          entity.markedForDeletion = true;
          audioManager.playCollect();
        } else if (entity.type === EntityType.CAULDRON) {
          this.player.ammo += CONSTANTS.CAULDRON_AMMO_RESTORE;
          if (this.player.ammo > CONSTANTS.AMMO_MAX) this.player.ammo = CONSTANTS.AMMO_MAX;
          this.player.ultimateMeter = Math.min(CONSTANTS.ULTIMATE_MAX, this.player.ultimateMeter + CONSTANTS.CAULDRON_ULTIMATE_GAIN);
          this.score += 300;
          entity.markedForDeletion = true;
          audioManager.playCollect();
        } else {
          // Obstacle/Enemy/EnemyProjectile
          if (entity.type !== EntityType.BOSS && entity.type !== EntityType.SHOOTER_SPIRIT) {
            entity.markedForDeletion = true;
          }
          if (this.player.isHit <= 0) {
            this.player.hit();
            audioManager.playCollision();
          }
        }
      }
    }
  }

  gameWon() {
    this.isGameOver = true;
    this.isGameWon = true;
    this.onUpdateUI({
      lives: this.player.lives,
      ammo: this.player.ammo,
      speed: 0,
      score: this.score,
      distance: this.distance,
      isGameOver: true,
      isGameWon: true,
      isPaused: false,
      ultimateMeter: this.player.ultimateMeter,
      isUltimateActive: false,
      bossHp: 0,
      bossMaxHp: 20
    });
  }

  gameOver() {
    this.isGameOver = true;
    this.onUpdateUI({
      lives: 0,
      ammo: this.player.ammo,
      speed: 0,
      score: this.score,
      distance: this.distance,
      isGameOver: true,
      isGameWon: false,
      isPaused: false,
      ultimateMeter: this.player.ultimateMeter,
      isUltimateActive: false,
      bossHp: 0,
      bossMaxHp: 20
    });
  }

  draw() {
    // Clear background (Night Forest)
    const forestColor = this.moonlightActive ? '#022c22' : '#011a13';
    this.ctx.fillStyle = forestColor; 
    this.ctx.fillRect(0, 0, CONSTANTS.CANVAS_WIDTH, CONSTANTS.CANVAS_HEIGHT);

    // Draw 2-Lane Curved Road with Variable Width
    
    // Road surface
    this.ctx.fillStyle = this.moonlightActive ? '#111827' : '#0f172a'; // Darker at night
    this.ctx.beginPath();
    for (let y = 0; y <= CONSTANTS.CANVAS_HEIGHT; y += 20) {
      const cx = CONSTANTS.CANVAS_WIDTH / 2 + getRoadOffset(y, this.distance, this.moonlightIntensity);
      const rw = getRoadWidth(y, this.distance);
      if (y === 0) this.ctx.moveTo(cx - rw / 2, y);
      else this.ctx.lineTo(cx - rw / 2, y);
    }
    for (let y = CONSTANTS.CANVAS_HEIGHT; y >= 0; y -= 20) {
      const cx = CONSTANTS.CANVAS_WIDTH / 2 + getRoadOffset(y, this.distance, this.moonlightIntensity);
      const rw = getRoadWidth(y, this.distance);
      this.ctx.lineTo(cx + rw / 2, y);
    }
    this.ctx.fill();

    // Road borders
    const borderColor = this.moonlightActive ? '#d97706' : '#92400e'; // Muted yellow at night
    this.ctx.strokeStyle = borderColor;
    this.ctx.lineWidth = 8;
    
    // Left border
    this.ctx.beginPath();
    for (let y = 0; y <= CONSTANTS.CANVAS_HEIGHT; y += 20) {
      const cx = CONSTANTS.CANVAS_WIDTH / 2 + getRoadOffset(y, this.distance, this.moonlightIntensity);
      const rw = getRoadWidth(y, this.distance);
      if (y === 0) this.ctx.moveTo(cx - rw / 2, y);
      else this.ctx.lineTo(cx - rw / 2, y);
    }
    this.ctx.stroke();

    // Right border
    this.ctx.beginPath();
    for (let y = 0; y <= CONSTANTS.CANVAS_HEIGHT; y += 20) {
      const cx = CONSTANTS.CANVAS_WIDTH / 2 + getRoadOffset(y, this.distance, this.moonlightIntensity);
      const rw = getRoadWidth(y, this.distance);
      if (y === 0) this.ctx.moveTo(cx + rw / 2, y);
      else this.ctx.lineTo(cx + rw / 2, y);
    }
    this.ctx.stroke();

    // Dashed center line
    this.ctx.strokeStyle = this.moonlightActive ? 'rgba(255, 255, 255, 0.5)' : 'rgba(255, 255, 255, 0.2)';
    this.ctx.lineWidth = 4;
    this.ctx.setLineDash([30, 30]);
    this.ctx.lineDashOffset = -this.roadY;
    this.ctx.beginPath();
    for (let y = 0; y <= CONSTANTS.CANVAS_HEIGHT; y += 20) {
      const cx = CONSTANTS.CANVAS_WIDTH / 2 + getRoadOffset(y, this.distance, this.moonlightIntensity);
      if (y === 0) this.ctx.moveTo(cx, y);
      else this.ctx.lineTo(cx, y);
    }
    this.ctx.stroke();
    this.ctx.setLineDash([]); // Reset

    // Moonlight Glow Effect
    if (this.moonlightIntensity > 0.1) {
      const gradient = this.ctx.createRadialGradient(
        CONSTANTS.CANVAS_WIDTH / 2, -100, 100,
        CONSTANTS.CANVAS_WIDTH / 2, 0, 800
      );
      gradient.addColorStop(0, `rgba(191, 219, 254, ${0.2 * this.moonlightIntensity})`); // Light blue moon glow
      gradient.addColorStop(1, 'transparent');
      this.ctx.fillStyle = gradient;
      this.ctx.fillRect(0, 0, CONSTANTS.CANVAS_WIDTH, CONSTANTS.CANVAS_HEIGHT);
    }
    
    // Speed lines for sense of speed
    this.ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    const effectiveSpeed = CONSTANTS.BASE_SCROLL_SPEED + this.player.speed;
    for(const line of this.speedLines) {
      const cx = CONSTANTS.CANVAS_WIDTH / 2 + getRoadOffset(line.y, this.distance, this.moonlightIntensity);
      this.ctx.fillRect(cx + line.offsetX, line.y, 2, 20 + effectiveSpeed / 10);
    }

    this.spawner.draw(this.ctx);
    this.player.draw(this.ctx);

    // Draw Ultimate Beam
    if (this.player.ultimateTimer > 0) {
      const beamWidth = 40 + Math.sin(this.timeSurvived * 20) * 10;
      const gradient = this.ctx.createLinearGradient(this.player.x - beamWidth / 2, 0, this.player.x + beamWidth / 2, 0);
      gradient.addColorStop(0, 'rgba(168, 85, 247, 0)');
      gradient.addColorStop(0.5, 'rgba(168, 85, 247, 0.8)');
      gradient.addColorStop(1, 'rgba(168, 85, 247, 0)');
      
      this.ctx.fillStyle = gradient;
      this.ctx.fillRect(this.player.x - beamWidth / 2, 0, beamWidth, this.player.y);
      
      // Core beam
      this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
      this.ctx.fillRect(this.player.x - 4, 0, 8, this.player.y);
      
      // Particles/Glow at wand
      this.ctx.shadowBlur = 20;
      this.ctx.shadowColor = '#a855f7';
      this.ctx.beginPath();
      this.ctx.arc(this.player.x, this.player.y - 40, 20, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.shadowBlur = 0;
    }
  }
}

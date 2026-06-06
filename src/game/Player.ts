import { CONSTANTS, getRoadOffset, getRoadWidth } from './Constants';
import { Input } from './Input';

export class Player {
  x: number;
  y: number;
  width: number = 60;
  height: number = 90;
  speed: number = 0; // Forward speed
  vx: number = 0; // Lateral velocity
  lives: number = CONSTANTS.LIVES_MAX;
  ammo: number = CONSTANTS.AMMO_MAX;
  ultimateMeter: number = 0;
  ultimateTimer: number = 0;
  shootCooldown: number = 0;
  isHit: number = 0; // Invulnerability/flicker timer
  
  image: HTMLImageElement;

  constructor(startX: number, startY: number) {
    this.x = startX;
    this.y = startY;
    
    this.image = new Image();
    this.image.src = '/assets/Bruja.svg';
  }

  update(dt: number, input: Input, distance: number, moonlightIntensity: number) {
    // Vertical movement
    if (input.isUp()) {
      this.y -= CONSTANTS.PLAYER_VERTICAL_SPEED * dt;
    } else if (input.isDown()) {
      this.y += CONSTANTS.PLAYER_VERTICAL_SPEED * dt;
    }

    // Touch movement (follow touch)
    if (input.touchX !== null && input.touchY !== null) {
      // Simple follow logic: move towards touch point
      // We need to map touch coordinates to canvas coordinates
      // For now, let's assume a simple mapping or just use the direction
      const canvas = document.querySelector('canvas');
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = CONSTANTS.CANVAS_WIDTH / rect.width;
        const scaleY = CONSTANTS.CANVAS_HEIGHT / rect.height;
        const targetX = (input.touchX - rect.left) * scaleX;
        const targetY = (input.touchY - rect.top) * scaleY;

        const dx = targetX - this.x;
        const dy = targetY - this.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist > 5) {
          this.x += (dx / dist) * CONSTANTS.PLAYER_LATERAL_SPEED * dt;
          this.y += (dy / dist) * CONSTANTS.PLAYER_VERTICAL_SPEED * dt;
        }
      }
    }

    // Clamp Y
    if (this.y < 250) this.y = 250;
    if (this.y > CONSTANTS.CANVAS_HEIGHT - 100) this.y = CONSTANTS.CANVAS_HEIGHT - 100;

    // Speed is based on Y position (higher up = faster)
    const yPercent = 1 - ((this.y - 250) / (CONSTANTS.CANVAS_HEIGHT - 350));
    this.speed = yPercent * CONSTANTS.PLAYER_MAX_SPEED;

    // Lateral movement (Direct, no inertia)
    if (input.isLeft()) {
      this.x -= CONSTANTS.PLAYER_LATERAL_SPEED * dt;
    } else if (input.isRight()) {
      this.x += CONSTANTS.PLAYER_LATERAL_SPEED * dt;
    }

    // Screen bounds (Road bounds)
    const cx = CONSTANTS.CANVAS_WIDTH / 2 + getRoadOffset(this.y, distance, moonlightIntensity);
    const rw = getRoadWidth(this.y, distance);
    const minX = cx - rw / 2;
    const maxX = cx + rw / 2;
    if (this.x < minX + this.width / 2) {
      this.x = minX + this.width / 2;
    }
    if (this.x > maxX - this.width / 2) {
      this.x = maxX - this.width / 2;
    }

    if (this.isHit > 0) {
      this.isHit -= dt;
    }

    if (this.shootCooldown > 0) {
      this.shootCooldown -= dt;
    }

    if (this.ultimateTimer > 0) {
      this.ultimateTimer -= dt;
    }
  }

  hit() {
    if (this.isHit > 0) return;
    this.lives -= 1;
    this.isHit = 1.0; // 1 second of flicker/invulnerability
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (this.isHit > 0 && Math.floor(Date.now() / 100) % 2 === 0) {
      return; // Flicker
    }

    ctx.save();
    ctx.translate(this.x, this.y);
    
    if (this.image && this.image.complete && this.image.naturalWidth > 0) {
      // Draw the SVG image centered
      ctx.drawImage(this.image, -this.width / 2, -this.height / 2, this.width, this.height);
    } else {
      // Fallback if image not loaded yet
      ctx.fillStyle = '#6b21a8';
      ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
    }

    ctx.restore();
  }
}

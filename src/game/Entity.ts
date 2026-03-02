import { CONSTANTS, getRoadOffset } from './Constants';

export enum EntityType {
  ORB,
  BAT,
  LOG,
  SPIRIT,
  CAULDRON,
  PROJECTILE,
  ENEMY_PROJECTILE,
  SHOOTER_SPIRIT,
  BOSS
}

export class Entity {
  x: number;
  y: number;
  width: number;
  height: number;
  type: EntityType;
  vx: number = 0;
  vy: number = 0; // Speed relative to ground
  laneOffset: number | null = null;
  markedForDeletion: boolean = false;
  time: number = 0;
  hp: number = 1;
  shootTimer: number = 2.0;
  
  image: HTMLImageElement | null = null;

  constructor(x: number, y: number, type: EntityType) {
    this.x = x;
    this.y = y;
    this.type = type;

    switch (type) {
      case EntityType.ORB:
        this.width = 50;
        this.height = 50;
        this.image = new Image();
        this.image.src = '/assets/Orbe.svg';
        break;
      case EntityType.BAT:
        this.width = 70;
        this.height = 50;
        this.vy = -100; // Moves down faster than ground
        this.image = new Image();
        this.image.src = '/assets/Murcielago.svg';
        break;
      case EntityType.LOG:
        this.width = 120;
        this.height = 60;
        this.vy = 0; // Static (moves at ground speed)
        this.image = new Image();
        this.image.src = '/assets/Tronco.svg';
        break;
      case EntityType.SPIRIT:
        this.width = 60;
        this.height = 60;
        this.vy = 0; // Moves down slower than ground
        this.image = new Image();
        this.image.src = '/assets/Fantasma.svg';
        break;
      case EntityType.CAULDRON:
        this.width = 50;
        this.height = 50;
        this.vy = 0; // Static
        this.image = new Image();
        this.image.src = '/assets/Olla.svg';
        break;
      case EntityType.PROJECTILE:
        this.width = 8;
        this.height = 24;
        this.vy = 800; // Fast upwards
        break;
      case EntityType.ENEMY_PROJECTILE:
        this.width = 16;
        this.height = 16;
        this.vy = -300; // Fast downwards relative to ground
        break;
      case EntityType.SHOOTER_SPIRIT:
        this.width = 100;
        this.height = 100;
        this.vy = 0;
        this.hp = 1;
        this.image = new Image();
        this.image.src = '/assets/Fantasma.svg';
        break;
      case EntityType.BOSS:
        this.width = 200;
        this.height = 150;
        this.vy = 0;
        this.hp = 20;
        this.image = new Image();
        this.image.src = '/assets/Murcielago.svg';
        break;
    }
  }

  update(dt: number, playerSpeed: number, distance: number, moonlightIntensity: number) {
    this.time += dt;
    
    if (this.type === EntityType.SHOOTER_SPIRIT || this.type === EntityType.BOSS) {
      if (this.y < 80) {
        this.y += 100 * dt; // Move into view
      }
      
      if (this.type === EntityType.BOSS) {
        this.x = CONSTANTS.CANVAS_WIDTH / 2 + Math.sin(this.time * 2) * (CONSTANTS.LANE_WIDTH - 50);
      } else {
        // Shooter spirit hovers
        this.x += Math.sin(this.time * 5) * 20 * dt;
      }

      this.shootTimer -= dt;
    } else {
      // Movement relative to screen
      this.y += (playerSpeed - this.vy) * dt;

      if (this.laneOffset !== null) {
        this.x = CONSTANTS.CANVAS_WIDTH / 2 + getRoadOffset(this.y, distance, moonlightIntensity) + this.laneOffset;
        
        if (this.type === EntityType.BAT) {
          // Sine wave movement relative to its lane
          this.x += Math.sin(this.time * 5) * 40;
        }
      }
    }

    // Lateral movement for spirits
    if (this.type === EntityType.SPIRIT) {
      this.x += this.vx * dt;
      if (this.x < -200 || this.x > CONSTANTS.CANVAS_WIDTH + 200) {
        this.markedForDeletion = true;
      }
    }

    // Delete if off screen (bottom)
    if (this.y > CONSTANTS.CANVAS_HEIGHT + 200) {
      this.markedForDeletion = true;
    }
    // Delete projectiles if off screen (top)
    if (this.type === EntityType.PROJECTILE && this.y < -100) {
      this.markedForDeletion = true;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.translate(this.x, this.y);

    if (this.image && this.image.complete && this.image.naturalWidth > 0) {
      ctx.drawImage(this.image, -this.width / 2, -this.height / 2, this.width, this.height);
    } else {
      // Fallbacks if image not loaded or not found
      switch (this.type) {
        case EntityType.ORB:
          ctx.fillStyle = '#3b82f6'; // Blue
          ctx.shadowColor = '#60a5fa';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
          ctx.fill();
          break;
        case EntityType.BAT:
          ctx.fillStyle = '#111827';
          ctx.beginPath();
          ctx.moveTo(0, -this.height / 2);
          ctx.lineTo(this.width / 2, -this.height / 4);
          ctx.lineTo(this.width / 4, this.height / 2);
          ctx.lineTo(0, this.height / 4);
          ctx.lineTo(-this.width / 4, this.height / 2);
          ctx.lineTo(-this.width / 2, -this.height / 4);
          ctx.fill();
          break;
        case EntityType.LOG:
          ctx.fillStyle = '#451a03'; // Dark brown
          ctx.fillRect(-this.width / 2, -this.height / 2, this.width, this.height);
          ctx.fillStyle = '#78350f';
          ctx.fillRect(-this.width / 2 + 5, -this.height / 2 + 5, this.width - 10, this.height - 10);
          break;
        case EntityType.SPIRIT:
          ctx.fillStyle = 'rgba(167, 243, 208, 0.8)'; // Mint green transparent
          ctx.shadowColor = '#34d399';
          ctx.shadowBlur = 15;
          ctx.beginPath();
          ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
          ctx.fill();
          // Tail
          ctx.beginPath();
          ctx.moveTo(-this.width / 2, 0);
          ctx.lineTo(this.width / 2, 0);
          ctx.lineTo(0, this.height);
          ctx.fill();
          break;
        case EntityType.CAULDRON:
          ctx.fillStyle = '#374151'; // Gray
          ctx.beginPath();
          ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
          ctx.fill();
          break;
        case EntityType.PROJECTILE:
          ctx.fillStyle = '#4ade80'; // Bright green
          ctx.shadowColor = '#22c55e';
          ctx.shadowBlur = 15;
          ctx.beginPath();
          ctx.ellipse(0, 0, this.width / 2, this.height / 2, 0, 0, Math.PI * 2);
          ctx.fill();
          break;
        case EntityType.ENEMY_PROJECTILE:
          ctx.fillStyle = '#ef4444'; // Red
          ctx.shadowColor = '#dc2626';
          ctx.shadowBlur = 15;
          ctx.beginPath();
          ctx.arc(0, 0, this.width / 2, 0, Math.PI * 2);
          ctx.fill();
          break;
      }
      
      // Draw health bars
      if (this.type === EntityType.BOSS) {
        ctx.fillStyle = '#000';
        ctx.fillRect(-50, -this.height / 2 - 20, 100, 10);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-50, -this.height / 2 - 20, 100 * (this.hp / 20), 10);
      } else if (this.type === EntityType.SHOOTER_SPIRIT) {
        ctx.fillStyle = '#000';
        ctx.fillRect(-20, -this.height / 2 - 10, 40, 5);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(-20, -this.height / 2 - 10, 40 * (this.hp / 3), 5);
      }
    }

    ctx.restore();
  }
}

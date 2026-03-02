import { CONSTANTS } from './Constants';
import { Entity, EntityType } from './Entity';

export class Spawner {
  entities: Entity[] = [];
  distanceTravelled: number = 0;
  
  spawnTimer: number = 0;
  orbTimer: number = 0;
  cauldronTimer: number = 0;
  
  bossSpawned: boolean = false;
  bossActive: boolean = false;
  shooterSpiritActive: boolean = false;

  update(dt: number, playerSpeed: number, distance: number, moonlightIntensity: number) {
    this.distanceTravelled += playerSpeed * dt;
    
    this.bossActive = this.entities.some(e => e.type === EntityType.BOSS);
    this.shooterSpiritActive = this.entities.some(e => e.type === EntityType.SHOOTER_SPIRIT);

    if (!this.bossActive) {
      // Difficulty scaling based on distance
      const difficultyMultiplier = this.shooterSpiritActive ? 0.3 : (1 + this.distanceTravelled / 50000);
      
      this.spawnTimer -= dt * difficultyMultiplier;
      this.orbTimer -= dt;
      this.cauldronTimer -= dt;

      if (this.spawnTimer <= 0) {
        this.spawnObstacle();
        this.spawnTimer = Math.random() * 1.5 + 0.5; // 0.5 to 2 seconds
      }

      if (this.orbTimer <= 0) {
        this.spawnOrb();
        this.orbTimer = Math.random() * 10 + 10; // 10 to 20 seconds (much scarcer)
      }

      if (this.cauldronTimer <= 0) {
        this.spawnCauldron();
        this.cauldronTimer = Math.random() * 4 + 3; // 3 to 7 seconds
      }
    } else {
      // Boss is active, only spawn orbs and cauldrons
      this.orbTimer -= dt;
      this.cauldronTimer -= dt;
      if (this.orbTimer <= 0) {
        this.spawnOrb();
        this.orbTimer = Math.random() * 3 + 2;
      }
      if (this.cauldronTimer <= 0) {
        this.spawnCauldron();
        this.cauldronTimer = Math.random() * 3 + 2;
      }
    }

    // Update entities
    this.entities.forEach(e => {
      e.update(dt, playerSpeed, distance, moonlightIntensity);
      if ((e.type === EntityType.SHOOTER_SPIRIT || e.type === EntityType.BOSS) && e.shootTimer <= 0) {
        this.spawnEnemyProjectile(e.x, e.y + e.height / 2);
        e.shootTimer = e.type === EntityType.BOSS ? 0.8 : 1.5;
      }
    });
    this.entities = this.entities.filter(e => !e.markedForDeletion);
  }

  getValidLaneOffset(y: number, minDistance: number): number | null {
    const laneOffsets = [-CONSTANTS.LANE_WIDTH / 2, CONSTANTS.LANE_WIDTH / 2];
    // Shuffle lanes
    if (Math.random() > 0.5) laneOffsets.reverse();

    for (const offset of laneOffsets) {
      let valid = true;
      for (const e of this.entities) {
        // Only check entities that are in lanes (not spirits or boss)
        if (e.laneOffset === offset && Math.abs(e.y - y) < minDistance) {
          valid = false;
          break;
        }
      }
      if (valid) return offset;
    }
    return null;
  }

  spawnObstacle() {
    const rand = Math.random();
    let type = EntityType.LOG;
    if (rand > 0.95 && !this.shooterSpiritActive) type = EntityType.SHOOTER_SPIRIT;
    else if (rand > 0.7) type = EntityType.SPIRIT;
    else if (rand > 0.4) type = EntityType.BAT;

    if (type === EntityType.SPIRIT) {
      const fromLeft = Math.random() > 0.5;
      const x = fromLeft ? -100 : CONSTANTS.CANVAS_WIDTH + 100;
      const y = Math.random() * (CONSTANTS.CANVAS_HEIGHT / 2) - 100;
      const entity = new Entity(x, y, type);
      entity.vx = fromLeft ? 300 : -300;
      this.entities.push(entity);
    } else if (type === EntityType.SHOOTER_SPIRIT) {
      const lanes = [
        CONSTANTS.CANVAS_WIDTH / 2 - CONSTANTS.LANE_WIDTH / 2,
        CONSTANTS.CANVAS_WIDTH / 2 + CONSTANTS.LANE_WIDTH / 2
      ];
      const x = lanes[Math.floor(Math.random() * lanes.length)];
      const y = -100;
      this.entities.push(new Entity(x, y, type));
    } else {
      const y = -100; // Just above screen
      const offset = this.getValidLaneOffset(y, 250); // Minimum 250px distance
      if (offset !== null) {
        const entity = new Entity(0, y, type);
        entity.laneOffset = offset;
        this.entities.push(entity);
      }
    }
  }

  spawnBoss() {
    const boss = new Entity(CONSTANTS.CANVAS_WIDTH / 2, -200, EntityType.BOSS);
    this.entities.push(boss);
    
    // Remove any existing shooter spirits so we can focus on the boss
    this.entities.forEach(e => {
      if (e.type === EntityType.SHOOTER_SPIRIT) {
        e.markedForDeletion = true;
      }
    });
  }

  spawnEnemyProjectile(x: number, y: number) {
    this.entities.push(new Entity(x, y, EntityType.ENEMY_PROJECTILE));
  }

  spawnOrb() {
    const y = -100;
    const offset = this.getValidLaneOffset(y, 200);
    if (offset !== null) {
      const entity = new Entity(0, y, EntityType.ORB);
      entity.laneOffset = offset;
      this.entities.push(entity);
    }
  }

  spawnCauldron() {
    const y = -100;
    const offset = this.getValidLaneOffset(y, 200);
    if (offset !== null) {
      const entity = new Entity(0, y, EntityType.CAULDRON);
      entity.laneOffset = offset;
      this.entities.push(entity);
    }
  }

  spawnProjectile(x: number, y: number) {
    this.entities.push(new Entity(x, y, EntityType.PROJECTILE));
  }

  draw(ctx: CanvasRenderingContext2D) {
    this.entities.forEach(e => e.draw(ctx));
  }
}

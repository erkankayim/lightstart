/**
 * Enemy - Enemy entity base class
 */

import { Container, Graphics } from 'pixi.js';

export class Enemy extends Container {
  constructor(x, y, type, config, assetLoader) {
    super();

    this.position.set(x, y);
    this.type = type;
    this.config = config;

    this.velocity = { x: 0, y: 0 };
    this.health = config.health;
    this.maxHealth = config.health;
    this.damage = config.damage;
    this.speed = config.speed;
    this.scoreValue = config.scoreValue;

    this.active = true;
    this.target = null;

    this.createVisuals(type, assetLoader);
  }

  createVisuals(type, assetLoader) {
    // Get enemy graphic based on type
    let graphic;
    switch (type) {
      case 'basicLightEater':
        graphic = assetLoader.get('enemy_basic');
        break;
      case 'swarmer':
        graphic = assetLoader.get('enemy_swarmer');
        break;
      case 'leecher':
        graphic = assetLoader.get('enemy_leecher');
        break;
      case 'titanCore':
        graphic = assetLoader.get('enemy_boss');
        break;
      default:
        graphic = assetLoader.get('enemy_basic');
    }

    if (graphic) {
      this.addChild(graphic);
    }

    // Add glow effect
    this.glow = new Graphics();
    this.glow.circle(0, 0, this.config.size + 5);
    this.glow.fill({ color: this.config.color, alpha: 0.15 });
    this.addChildAt(this.glow, 0);
  }

  setTarget(target) {
    this.target = target;
  }

  update(delta) {
    if (!this.active) return;

    this.updateMovement(delta);
    this.updateVisuals(delta);
  }

  updateMovement(delta) {
    if (!this.target) return;

    // Move towards target (player)
    const dx = this.target.position.x - this.position.x;
    const dy = this.target.position.y - this.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 0) {
      // Normalize and apply speed
      this.velocity.x = (dx / distance) * this.speed * delta;
      this.velocity.y = (dy / distance) * this.speed * delta;

      // Different behavior for different types
      if (this.type === 'swarmer') {
        // Swarmers move in a slight zigzag
        const zigzag = Math.sin(Date.now() / 200) * 50;
        this.velocity.x += Math.cos(this.rotation) * zigzag * delta;
        this.velocity.y += Math.sin(this.rotation) * zigzag * delta;
      } else if (this.type === 'leecher') {
        // Leechers slow down when close
        if (distance < 100) {
          this.velocity.x *= 0.5;
          this.velocity.y *= 0.5;
        }
      }

      this.position.x += this.velocity.x;
      this.position.y += this.velocity.y;

      // Rotate to face movement direction
      this.rotation = Math.atan2(dy, dx) + Math.PI / 2;
    }
  }

  updateVisuals(delta) {
    // Pulsing glow
    const pulseSpeed = 2;
    const pulse = Math.sin(Date.now() / 1000 * pulseSpeed) * 0.1;
    if (this.glow) {
      this.glow.alpha = 0.15 + pulse;
    }

    // Flash when damaged
    if (this.damageFlash) {
      this.damageFlash -= delta * 5;
      if (this.damageFlash <= 0) {
        this.damageFlash = 0;
        this.alpha = 1;
      } else {
        this.alpha = 0.5 + this.damageFlash * 0.5;
      }
    }
  }

  takeDamage(amount) {
    this.health -= amount;
    this.damageFlash = 1;

    if (this.health <= 0) {
      this.active = false;
      return true; // Enemy destroyed
    }

    return false;
  }

  getHealthPercentage() {
    return this.health / this.maxHealth;
  }

  checkCollision(entity, distance = 30) {
    const dx = this.position.x - entity.position.x;
    const dy = this.position.y - entity.position.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    return dist < distance;
  }

  destroy(options) {
    this.active = false;
    super.destroy(options);
  }
}

export default Enemy;

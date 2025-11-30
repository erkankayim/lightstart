/**
 * Boss - Titan Core Boss entity
 */

import { Container, Graphics } from 'pixi.js';
import { GameConfig } from '../config/GameConfig.js';

export class Boss extends Container {
  constructor(x, y, assetLoader) {
    super();

    this.position.set(x, y);
    this.assetLoader = assetLoader;

    const config = GameConfig.enemies.titanCore;
    this.health = config.health;
    this.maxHealth = config.health;
    this.damage = config.damage;
    this.speed = config.speed;
    this.scoreValue = config.scoreValue;

    this.active = true;
    this.target = null;

    // Boss-specific properties
    this.phase = 1; // Boss has multiple phases
    this.attackPattern = 'chase';
    this.lastAttackTime = 0;
    this.attackCooldown = 2000; // 2 seconds

    this.createVisuals();
  }

  createVisuals() {
    // Get boss graphic
    const graphic = this.assetLoader.get('enemy_boss');
    if (graphic) {
      this.sprite = graphic;
      this.addChild(graphic);
    }

    // Health bar
    this.healthBarBg = new Graphics();
    this.healthBarBg.rect(-40, -50, 80, 6);
    this.healthBarBg.fill({ color: 0x330000 });
    this.healthBarBg.stroke({ width: 1, color: 0x660000 });

    this.healthBarFill = new Graphics();
    this.healthBarFill.rect(-38, -48, 76, 4);
    this.healthBarFill.fill({ color: 0xff0000 });

    this.addChild(this.healthBarBg);
    this.addChild(this.healthBarFill);

    // Large glow
    this.glow = new Graphics();
    this.glow.circle(0, 0, 80);
    this.glow.fill({ color: 0xff0000, alpha: 0.2 });
    this.addChildAt(this.glow, 0);
  }

  setTarget(target) {
    this.target = target;
  }

  update(delta) {
    if (!this.active) return;

    this.updateMovement(delta);
    this.updateAttackPattern(delta);
    this.updateVisuals(delta);
  }

  updateMovement(delta) {
    if (!this.target) return;

    const dx = this.target.position.x - this.position.x;
    const dy = this.target.position.y - this.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    if (distance > 0) {
      if (this.attackPattern === 'chase') {
        // Chase player
        this.velocity = {
          x: (dx / distance) * this.speed * delta,
          y: (dy / distance) * this.speed * delta
        };
      } else if (this.attackPattern === 'circle') {
        // Circle around player
        const angle = Math.atan2(dy, dx) + Math.PI / 2;
        this.velocity = {
          x: Math.cos(angle) * this.speed * 1.5 * delta,
          y: Math.sin(angle) * this.speed * 1.5 * delta
        };
      }

      this.position.x += this.velocity.x;
      this.position.y += this.velocity.y;

      // Rotate to face player
      this.rotation = Math.atan2(dy, dx) + Math.PI / 2;
    }
  }

  updateAttackPattern(delta) {
    const now = Date.now();

    // Change attack pattern periodically
    if (now - this.lastAttackTime > this.attackCooldown) {
      // Alternate between patterns
      this.attackPattern = this.attackPattern === 'chase' ? 'circle' : 'chase';
      this.lastAttackTime = now;
    }

    // Phase changes based on health
    const healthPercent = this.health / this.maxHealth;
    if (healthPercent < 0.5 && this.phase === 1) {
      this.phase = 2;
      this.speed *= 1.3;
      this.attackCooldown = 1500; // Faster attacks
    } else if (healthPercent < 0.25 && this.phase === 2) {
      this.phase = 3;
      this.speed *= 1.3;
      this.attackCooldown = 1000; // Even faster
    }
  }

  updateVisuals(delta) {
    // Pulsing glow based on phase
    const pulseSpeed = 2 + this.phase;
    const pulse = Math.sin(Date.now() / 500 * pulseSpeed) * 0.15;

    if (this.glow) {
      this.glow.alpha = 0.2 + pulse;
      this.glow.scale.set(1 + pulse * 0.5);
    }

    // Update health bar
    const healthPercent = this.health / this.maxHealth;
    this.healthBarFill.clear();
    this.healthBarFill.rect(-38, -48, 76 * healthPercent, 4);
    this.healthBarFill.fill({ color: 0xff0000 });

    // Change color based on phase
    if (this.sprite) {
      if (this.phase === 3) {
        this.sprite.tint = 0xff0000;
      } else if (this.phase === 2) {
        this.sprite.tint = 0xff4400;
      }
    }

    // Damage flash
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
      return true; // Boss destroyed
    }

    return false;
  }

  getHealthPercentage() {
    return this.health / this.maxHealth;
  }

  checkCollision(entity, distance = 40) {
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

export default Boss;

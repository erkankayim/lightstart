/**
 * Player - Player ship entity
 */

import { Container, Graphics } from 'pixi.js';
import { GameConfig } from '../config/GameConfig.js';

export class Player extends Container {
  constructor(x, y, assetLoader, inputManager) {
    super();

    this.position.set(x, y);
    this.assetLoader = assetLoader;
    this.inputManager = inputManager;

    this.velocity = { x: 0, y: 0 };

    // Health and Shield
    this.maxHealth = GameConfig.player.maxHealth;
    this.maxShield = GameConfig.player.maxShield;
    this.health = this.maxHealth;
    this.shield = this.maxShield;

    // Movement
    this.speed = GameConfig.player.speed;

    // Combat
    this.lastShootTime = 0;
    this.shootCooldown = GameConfig.player.shootCooldown;
    this.currentWeapon = 'laser';
    this.damageMultiplier = 1;

    // Abilities
    this.hasTemporalFreeze = false;
    this.hasGravityPulse = false;
    this.hasDrone = false;

    // Regeneration
    this.hasHealthRegen = false;
    this.healthRegenRate = 0;
    this.shieldRechargeRate = 1;
    this.lastDamageTime = 0;
    this.shieldRechargeDelay = 3000; // 3 seconds after damage

    // Special ability cooldowns
    this.temporalFreezeCooldown = 10000; // 10 seconds
    this.lastTemporalFreezeTime = 0;
    this.gravityPulseCooldown = 8000; // 8 seconds
    this.lastGravityPulseTime = 0;

    this.createVisuals();
  }

  createVisuals() {
    // Get player ship graphic from asset loader
    const shipGraphic = this.assetLoader.get('player');
    if (shipGraphic) {
      this.addChild(shipGraphic);
    }

    // Add glow effect
    this.glow = new Graphics();
    this.glow.circle(0, 0, 20);
    this.glow.fill({ color: GameConfig.player.glowColor, alpha: 0.2 });
    this.addChildAt(this.glow, 0);

    // Engine trail (will be animated)
    this.engineTrail = new Graphics();
    this.addChildAt(this.engineTrail, 0);
  }

  update(delta, bounds) {
    this.handleMovement(delta, bounds);
    this.handleRotation();
    this.handleRegeneration(delta);
    this.updateVisuals(delta);
  }

  handleRegeneration(delta) {
    const now = Date.now();

    // Health regeneration
    if (this.hasHealthRegen && this.health < this.maxHealth) {
      this.health = Math.min(this.maxHealth, this.health + this.healthRegenRate * delta);
    }

    // Shield recharge (after delay)
    if (this.shield < this.maxShield && now - this.lastDamageTime > this.shieldRechargeDelay) {
      this.shield = Math.min(this.maxShield, this.shield + this.shieldRechargeRate * delta);
    }
  }

  handleMovement(delta, bounds) {
    const movement = this.inputManager.getMovementVector();
    const boost = this.inputManager.isBoostPressed() ? GameConfig.player.boostMultiplier : 1;

    // Apply acceleration
    const acceleration = this.speed * boost * delta;
    this.velocity.x += movement.x * acceleration;
    this.velocity.y += movement.y * acceleration;

    // Apply friction (Newton-like momentum)
    this.velocity.x *= GameConfig.player.friction;
    this.velocity.y *= GameConfig.player.friction;

    // Update position
    this.position.x += this.velocity.x * delta;
    this.position.y += this.velocity.y * delta;

    // Boundary checking
    if (bounds) {
      this.position.x = Math.max(30, Math.min(bounds.width - 30, this.position.x));
      this.position.y = Math.max(30, Math.min(bounds.height - 30, this.position.y));
    }
  }

  handleRotation() {
    const mouse = this.inputManager.getMousePosition();
    const dx = mouse.x - this.position.x;
    const dy = mouse.y - this.position.y;
    const targetAngle = Math.atan2(dy, dx) + Math.PI / 2;

    // Smooth rotation
    this.rotation = targetAngle;
  }

  updateVisuals(delta) {
    // Pulsing glow effect
    const pulseSpeed = 3;
    const pulseAmount = 0.1;
    const pulse = Math.sin(Date.now() / 1000 * pulseSpeed) * pulseAmount;
    if (this.glow) {
      this.glow.alpha = 0.2 + pulse;
    }

    // Engine trail when moving
    const isMoving = Math.abs(this.velocity.x) > 0.1 || Math.abs(this.velocity.y) > 0.1;
    if (isMoving && this.engineTrail) {
      this.engineTrail.clear();

      // Trail behind the ship
      const trailLength = 15;
      const angle = this.rotation - Math.PI / 2;

      this.engineTrail.moveTo(0, 8);
      this.engineTrail.lineTo(
        -Math.cos(angle) * trailLength,
        -Math.sin(angle) * trailLength + 8
      );
      this.engineTrail.stroke({ width: 3, color: 0x00ffff, alpha: 0.5 });
    } else if (this.engineTrail) {
      this.engineTrail.clear();
    }
  }

  canShoot() {
    const now = Date.now();
    return now - this.lastShootTime >= this.shootCooldown;
  }

  shoot() {
    this.lastShootTime = Date.now();
    return {
      weapon: this.currentWeapon,
      angle: this.rotation - Math.PI / 2,
      x: this.position.x,
      y: this.position.y
    };
  }

  takeDamage(amount) {
    this.lastDamageTime = Date.now();

    if (this.shield > 0) {
      this.shield -= amount;
      if (this.shield < 0) {
        this.health += this.shield; // Overflow damage to health
        this.shield = 0;
      }
    } else {
      this.health -= amount;
    }

    return this.health <= 0;
  }

  heal(amount) {
    this.health = Math.min(this.health + amount, this.maxHealth);
  }

  rechargeShield(amount) {
    this.shield = Math.min(this.shield + amount, this.maxShield);
  }

  getHealthPercentage() {
    return this.health / this.maxHealth;
  }

  getShieldPercentage() {
    return this.shield / this.maxShield;
  }

  // Special Abilities
  canUseTemporalFreeze() {
    if (!this.hasTemporalFreeze) return false;
    const now = Date.now();
    return now - this.lastTemporalFreezeTime >= this.temporalFreezeCooldown;
  }

  useTemporalFreeze() {
    if (!this.canUseTemporalFreeze()) return false;
    this.lastTemporalFreezeTime = Date.now();
    return true;
  }

  canUseGravityPulse() {
    if (!this.hasGravityPulse) return false;
    const now = Date.now();
    return now - this.lastGravityPulseTime >= this.gravityPulseCooldown;
  }

  useGravityPulse() {
    if (!this.canUseGravityPulse()) return false;
    this.lastGravityPulseTime = Date.now();
    return true;
  }

  getTemporalFreezeCooldownPercent() {
    if (!this.hasTemporalFreeze) return 0;
    const now = Date.now();
    const elapsed = now - this.lastTemporalFreezeTime;
    return Math.min(1, elapsed / this.temporalFreezeCooldown);
  }

  getGravityPulseCooldownPercent() {
    if (!this.hasGravityPulse) return 0;
    const now = Date.now();
    const elapsed = now - this.lastGravityPulseTime;
    return Math.min(1, elapsed / this.gravityPulseCooldown);
  }
}

export default Player;

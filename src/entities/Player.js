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
    this.health = GameConfig.player.maxHealth;
    this.shield = GameConfig.player.maxShield;
    this.speed = GameConfig.player.speed;

    this.lastShootTime = 0;
    this.shootCooldown = GameConfig.player.shootCooldown;

    this.currentWeapon = 'laser';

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
    this.updateVisuals(delta);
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
    this.health = Math.min(this.health + amount, GameConfig.player.maxHealth);
  }

  rechargeShield(amount) {
    this.shield = Math.min(this.shield + amount, GameConfig.player.maxShield);
  }

  getHealthPercentage() {
    return this.health / GameConfig.player.maxHealth;
  }

  getShieldPercentage() {
    return this.shield / GameConfig.player.maxShield;
  }
}

export default Player;

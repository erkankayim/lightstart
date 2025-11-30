/**
 * Bullet - Projectile entity
 */

import { Container, Graphics } from 'pixi.js';

export class Bullet extends Container {
  constructor(x, y, angle, config, assetLoader) {
    super();

    this.position.set(x, y);
    this.velocity = {
      x: Math.cos(angle) * config.speed,
      y: Math.sin(angle) * config.speed
    };

    this.damage = config.damage;
    this.lifetime = config.lifetime;
    this.age = 0;
    this.active = true;

    this.createVisuals(config, assetLoader);
  }

  createVisuals(config, assetLoader) {
    // Create bullet sprite
    const bullet = new Graphics();
    bullet.circle(0, 0, config.size);
    bullet.fill({ color: config.color, alpha: 0.9 });

    // Glow effect
    const glow = new Graphics();
    glow.circle(0, 0, config.size + 2);
    glow.fill({ color: config.color, alpha: 0.3 });

    this.addChild(glow);
    this.addChild(bullet);
  }

  update(delta) {
    if (!this.active) return;

    // Update position
    this.position.x += this.velocity.x * delta;
    this.position.y += this.velocity.y * delta;

    // Update lifetime
    this.age += delta * 16.67; // Convert to ms (assuming 60fps)
    if (this.age >= this.lifetime) {
      this.active = false;
    }

    // Fade out near end of lifetime
    const lifetimeRatio = this.age / this.lifetime;
    if (lifetimeRatio > 0.8) {
      this.alpha = 1 - ((lifetimeRatio - 0.8) / 0.2);
    }
  }

  destroy(options) {
    this.active = false;
    super.destroy(options);
  }
}

export default Bullet;

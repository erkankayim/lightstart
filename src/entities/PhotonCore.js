/**
 * PhotonCore - Collectible resource dropped by enemies
 */

import { Container, Graphics } from 'pixi.js';

export class PhotonCore extends Container {
  constructor(x, y, value = 1) {
    super();

    this.position.set(x, y);
    this.value = value;
    this.active = true;
    this.attractRadius = 150;
    this.collectRadius = 20;
    this.attractSpeed = 200;

    this.velocity = {
      x: (Math.random() - 0.5) * 100,
      y: (Math.random() - 0.5) * 100
    };

    this.createVisuals();
  }

  createVisuals() {
    // Core
    this.core = new Graphics();
    this.core.circle(0, 0, 6);
    this.core.fill({ color: 0xff00ff, alpha: 0.9 });

    // Glow layers
    this.glow1 = new Graphics();
    this.glow1.circle(0, 0, 10);
    this.glow1.fill({ color: 0xff44ff, alpha: 0.4 });

    this.glow2 = new Graphics();
    this.glow2.circle(0, 0, 14);
    this.glow2.fill({ color: 0xff88ff, alpha: 0.2 });

    this.addChild(this.glow2);
    this.addChild(this.glow1);
    this.addChild(this.core);
  }

  update(delta, player) {
    if (!this.active) return;

    // Calculate distance to player
    const dx = player.position.x - this.position.x;
    const dy = player.position.y - this.position.y;
    const distance = Math.sqrt(dx * dx + dy * dy);

    // Attract to player when in range
    if (distance < this.attractRadius) {
      const attractForce = 1 - (distance / this.attractRadius);
      this.velocity.x += (dx / distance) * this.attractSpeed * attractForce * delta;
      this.velocity.y += (dy / distance) * this.attractSpeed * attractForce * delta;
    }

    // Apply friction
    this.velocity.x *= 0.95;
    this.velocity.y *= 0.95;

    // Update position
    this.position.x += this.velocity.x * delta;
    this.position.y += this.velocity.y * delta;

    // Check collection
    if (distance < this.collectRadius) {
      this.active = false;
      return true; // Collected
    }

    // Rotate for visual effect
    this.rotation += delta * 0.05;

    // Pulsing glow
    const pulse = Math.sin(Date.now() / 300) * 0.2;
    this.glow1.alpha = 0.4 + pulse;
    this.glow2.alpha = 0.2 + pulse * 0.5;

    return false;
  }

  destroy(options) {
    this.active = false;
    super.destroy(options);
  }
}

export default PhotonCore;

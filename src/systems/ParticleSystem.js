/**
 * ParticleSystem - Manages particle effects
 */

import { Container, Graphics } from 'pixi.js';
import { GameConfig } from '../config/GameConfig.js';

class Particle {
  constructor(x, y, vx, vy, color, lifetime) {
    this.x = x;
    this.y = y;
    this.vx = vx;
    this.vy = vy;
    this.color = color;
    this.lifetime = lifetime;
    this.maxLifetime = lifetime;
    this.active = true;
    this.size = Math.random() * 3 + 1;
  }

  update(delta) {
    this.x += this.vx * delta;
    this.y += this.vy * delta;

    // Apply drag
    this.vx *= 0.98;
    this.vy *= 0.98;

    this.lifetime -= delta * 16.67; // ~60fps
    if (this.lifetime <= 0) {
      this.active = false;
    }
  }

  getAlpha() {
    return this.lifetime / this.maxLifetime;
  }
}

export class ParticleSystem extends Container {
  constructor() {
    super();

    this.particles = [];
    this.graphics = new Graphics();
    this.addChild(this.graphics);

    this.maxParticles = GameConfig.particles.maxParticles;
  }

  /**
   * Create explosion effect
   */
  createExplosion(x, y, size = 30, color = null) {
    const colors = color ? [color] : GameConfig.particles.colors.explosion;
    const particleCount = Math.floor(size / 2);

    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.PI * 2 / particleCount) * i + Math.random() * 0.5;
      const speed = Math.random() * 200 + 100;
      const vx = Math.cos(angle) * speed;
      const vy = Math.sin(angle) * speed;
      const particleColor = colors[Math.floor(Math.random() * colors.length)];
      const lifetime = Math.random() * 500 + 300;

      this.addParticle(x, y, vx, vy, particleColor, lifetime);
    }
  }

  /**
   * Create photon collection effect
   */
  createPhotonEffect(x, y, targetX, targetY) {
    const colors = GameConfig.particles.colors.photon;

    for (let i = 0; i < 5; i++) {
      const dx = targetX - x;
      const dy = targetY - y;
      const vx = dx / 10 + (Math.random() - 0.5) * 50;
      const vy = dy / 10 + (Math.random() - 0.5) * 50;
      const color = colors[Math.floor(Math.random() * colors.length)];

      this.addParticle(x, y, vx, vy, color, 800);
    }
  }

  /**
   * Create energy trail effect
   */
  createTrail(x, y, vx, vy, color) {
    // Create a few particles opposite to movement direction
    const speed = 50;
    const spreadAngle = Math.random() * Math.PI / 4 - Math.PI / 8;
    const angle = Math.atan2(-vy, -vx) + spreadAngle;

    const particleVx = Math.cos(angle) * speed;
    const particleVy = Math.sin(angle) * speed;

    this.addParticle(x, y, particleVx, particleVy, color, 300);
  }

  /**
   * Create shield hit effect
   */
  createShieldHit(x, y, angle) {
    const colors = [0x00ffff, 0x00ccff, 0x0099ff];

    for (let i = 0; i < 8; i++) {
      const spreadAngle = angle + (Math.random() - 0.5) * Math.PI / 2;
      const speed = Math.random() * 150 + 50;
      const vx = Math.cos(spreadAngle) * speed;
      const vy = Math.sin(spreadAngle) * speed;
      const color = colors[Math.floor(Math.random() * colors.length)];

      this.addParticle(x, y, vx, vy, color, 400);
    }
  }

  /**
   * Add a single particle
   */
  addParticle(x, y, vx, vy, color, lifetime) {
    // Limit total particles
    if (this.particles.length >= this.maxParticles) {
      // Remove oldest inactive particle
      const index = this.particles.findIndex(p => !p.active);
      if (index !== -1) {
        this.particles.splice(index, 1);
      } else {
        return; // No room for new particle
      }
    }

    const particle = new Particle(x, y, vx, vy, color, lifetime);
    this.particles.push(particle);
  }

  /**
   * Update all particles
   */
  update(delta) {
    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const particle = this.particles[i];
      particle.update(delta);

      if (!particle.active) {
        this.particles.splice(i, 1);
      }
    }

    // Render particles
    this.render();
  }

  /**
   * Render all particles
   */
  render() {
    this.graphics.clear();

    for (const particle of this.particles) {
      const alpha = particle.getAlpha();

      this.graphics.circle(particle.x, particle.y, particle.size);
      this.graphics.fill({ color: particle.color, alpha });

      // Glow
      this.graphics.circle(particle.x, particle.y, particle.size + 2);
      this.graphics.fill({ color: particle.color, alpha: alpha * 0.3 });
    }
  }

  /**
   * Clear all particles
   */
  clear() {
    this.particles = [];
    this.graphics.clear();
  }
}

export default ParticleSystem;

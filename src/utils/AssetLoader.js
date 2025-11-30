/**
 * AssetLoader - Manages loading of game assets
 * Creates procedural sprites when external assets are not available
 */

import { Graphics, Assets } from 'pixi.js';

export class AssetLoader {
  constructor() {
    this.assets = new Map();
    this.loadingProgress = 0;
  }

  /**
   * Initialize and load all game assets
   */
  async loadAssets(progressCallback) {
    try {
      // For now, we'll create procedural graphics
      // Later we can add actual sprite loading from Kenney.nl assets

      this.createProceduralAssets();

      if (progressCallback) {
        progressCallback(1.0);
      }

      return true;
    } catch (error) {
      console.error('Error loading assets:', error);
      return false;
    }
  }

  /**
   * Create procedural graphics for immediate gameplay
   */
  createProceduralAssets() {
    // Player ship - triangle with glow
    this.assets.set('player', this.createPlayerShip());

    // Enemy types
    this.assets.set('enemy_basic', this.createEnemyBasic());
    this.assets.set('enemy_swarmer', this.createEnemySwarmer());
    this.assets.set('enemy_leecher', this.createEnemyLeecher());
    this.assets.set('enemy_boss', this.createBoss());

    // Projectiles
    this.assets.set('bullet_laser', this.createBullet(0x00ffff, 4));
    this.assets.set('bullet_pulse', this.createBullet(0xff00ff, 6));
    this.assets.set('bullet_plasma', this.createBullet(0xff4400, 8));

    // Effects
    this.assets.set('particle', this.createParticle());
    this.assets.set('star', this.createStar());
  }

  /**
   * Create player ship graphic
   */
  createPlayerShip() {
    const graphics = new Graphics();

    // Main body - sleek triangle
    graphics.poly([
      { x: 0, y: -16 },
      { x: -10, y: 12 },
      { x: 0, y: 8 },
      { x: 10, y: 12 }
    ]);
    graphics.fill({ color: 0x00ffff, alpha: 0.8 });

    // Glow outline
    graphics.poly([
      { x: 0, y: -16 },
      { x: -10, y: 12 },
      { x: 0, y: 8 },
      { x: 10, y: 12 }
    ]);
    graphics.stroke({ width: 2, color: 0x00ffff });

    // Core
    graphics.circle(0, 0, 3);
    graphics.fill({ color: 0xffffff });

    return graphics;
  }

  /**
   * Create basic enemy graphic
   */
  createEnemyBasic() {
    const graphics = new Graphics();

    // Diamond shape
    graphics.poly([
      { x: 0, y: -10 },
      { x: 8, y: 0 },
      { x: 0, y: 10 },
      { x: -8, y: 0 }
    ]);
    graphics.fill({ color: 0xff0066, alpha: 0.7 });
    graphics.stroke({ width: 1, color: 0xff3388 });

    // Core
    graphics.circle(0, 0, 3);
    graphics.fill({ color: 0xff0000 });

    return graphics;
  }

  /**
   * Create swarmer enemy graphic
   */
  createEnemySwarmer() {
    const graphics = new Graphics();

    // Small hexagon
    const radius = 6;
    const sides = 6;
    const points = [];
    for (let i = 0; i < sides; i++) {
      const angle = (Math.PI * 2 / sides) * i;
      points.push({
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius
      });
    }

    graphics.poly(points);
    graphics.fill({ color: 0xff6600, alpha: 0.8 });
    graphics.stroke({ width: 1, color: 0xff8844 });

    return graphics;
  }

  /**
   * Create leecher enemy graphic
   */
  createEnemyLeecher() {
    const graphics = new Graphics();

    // Pentagon with tendrils
    graphics.circle(0, 0, 12);
    graphics.fill({ color: 0x9900ff, alpha: 0.6 });

    // Tendrils
    for (let i = 0; i < 5; i++) {
      const angle = (Math.PI * 2 / 5) * i;
      const x = Math.cos(angle) * 12;
      const y = Math.sin(angle) * 12;
      const endX = Math.cos(angle) * 18;
      const endY = Math.sin(angle) * 18;

      graphics.moveTo(x, y);
      graphics.lineTo(endX, endY);
      graphics.stroke({ width: 2, color: 0xaa44ff });
    }

    // Core
    graphics.circle(0, 0, 5);
    graphics.fill({ color: 0xff00ff });

    return graphics;
  }

  /**
   * Create boss graphic
   */
  createBoss() {
    const graphics = new Graphics();

    // Large core with rotating segments
    graphics.circle(0, 0, 32);
    graphics.fill({ color: 0xff0000, alpha: 0.5 });
    graphics.stroke({ width: 3, color: 0xff4444 });

    // Inner rings
    graphics.circle(0, 0, 24);
    graphics.stroke({ width: 2, color: 0xff6666 });

    graphics.circle(0, 0, 16);
    graphics.stroke({ width: 2, color: 0xff8888 });

    // Core
    graphics.circle(0, 0, 8);
    graphics.fill({ color: 0xffff00 });

    return graphics;
  }

  /**
   * Create bullet graphic
   */
  createBullet(color, size) {
    const graphics = new Graphics();

    graphics.circle(0, 0, size);
    graphics.fill({ color, alpha: 0.9 });

    // Glow
    graphics.circle(0, 0, size + 2);
    graphics.stroke({ width: 1, color, alpha: 0.5 });

    return graphics;
  }

  /**
   * Create particle graphic
   */
  createParticle() {
    const graphics = new Graphics();

    graphics.circle(0, 0, 2);
    graphics.fill({ color: 0xffffff });

    return graphics;
  }

  /**
   * Create star background graphic
   */
  createStar() {
    const graphics = new Graphics();

    graphics.circle(0, 0, 1);
    graphics.fill({ color: 0xffffff, alpha: 0.6 });

    return graphics;
  }

  /**
   * Get a loaded asset
   */
  get(key) {
    return this.assets.get(key);
  }

  /**
   * Check if asset exists
   */
  has(key) {
    return this.assets.has(key);
  }
}

export default AssetLoader;

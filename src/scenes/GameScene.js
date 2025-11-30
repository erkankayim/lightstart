/**
 * GameScene - Main gameplay scene
 */

import { Container, Graphics, Text } from 'pixi.js';
import { GameConfig } from '../config/GameConfig.js';
import { Player } from '../entities/Player.js';
import { Enemy } from '../entities/Enemy.js';
import { Bullet } from '../entities/Bullet.js';
import { ParticleSystem } from '../systems/ParticleSystem.js';

export class GameScene extends Container {
  constructor(app, assetLoader, inputManager) {
    super();

    this.app = app;
    this.assetLoader = assetLoader;
    this.inputManager = inputManager;

    this.bullets = [];
    this.enemies = [];
    this.photonCores = 0;
    this.score = 0;
    this.wave = 1;

    this.starEnergy = GameConfig.star.coreEnergy;
    this.maxStarEnergy = GameConfig.star.coreEnergy;

    this.lastWaveSpawn = 0;
    this.gameOver = false;

    this.init();
  }

  init() {
    this.createBackground();
    this.createStar();

    // Create particle system
    this.particleSystem = new ParticleSystem();
    this.addChild(this.particleSystem);

    // Create player
    this.player = new Player(
      this.app.screen.width / 2,
      this.app.screen.height / 2,
      this.assetLoader,
      this.inputManager
    );
    this.addChild(this.player);

    // Create UI
    this.createUI();

    // Start first wave
    this.spawnWave();
  }

  createBackground() {
    // Starfield background
    this.starfield = new Container();
    const starCount = 200;

    for (let i = 0; i < starCount; i++) {
      const star = new Graphics();
      const size = Math.random() * 2;
      const brightness = Math.random() * 0.8 + 0.2;

      star.circle(0, 0, size);
      star.fill({ color: 0xffffff, alpha: brightness });

      star.x = Math.random() * this.app.screen.width;
      star.y = Math.random() * this.app.screen.height;

      this.starfield.addChild(star);
    }

    this.addChildAt(this.starfield, 0);
  }

  createStar() {
    // Central star that's being consumed
    this.star = new Container();
    this.star.x = this.app.screen.width / 2;
    this.star.y = this.app.screen.height / 2;

    // Star core
    this.starCore = new Graphics();
    this.starCore.circle(0, 0, 60);
    this.starCore.fill({ color: 0xff4400, alpha: 0.3 });

    // Star glow
    this.starGlow = new Graphics();
    this.starGlow.circle(0, 0, 80);
    this.starGlow.fill({ color: 0xff6600, alpha: 0.15 });

    this.star.addChild(this.starGlow);
    this.star.addChild(this.starCore);

    this.addChildAt(this.star, 1);
  }

  createUI() {
    this.ui = new Container();

    // Health bar
    this.healthBar = this.createBar(20, 20, 200, 20, 0x00ff00);
    this.ui.addChild(this.healthBar.container);

    // Shield bar
    this.shieldBar = this.createBar(20, 50, 200, 15, 0x00ffff);
    this.ui.addChild(this.shieldBar.container);

    // Star energy timer
    this.energyBar = this.createBar(
      this.app.screen.width / 2 - 150,
      20,
      300,
      25,
      0xffaa00
    );
    this.ui.addChild(this.energyBar.container);

    // Score text
    this.scoreText = new Text({
      text: 'SCORE: 0',
      style: {
        fontFamily: 'Courier New',
        fontSize: 20,
        fill: 0x00ffff,
        stroke: { color: 0x000000, width: 2 }
      }
    });
    this.scoreText.x = this.app.screen.width - 200;
    this.scoreText.y = 20;
    this.ui.addChild(this.scoreText);

    // Wave text
    this.waveText = new Text({
      text: 'WAVE: 1',
      style: {
        fontFamily: 'Courier New',
        fontSize: 20,
        fill: 0xff00ff,
        stroke: { color: 0x000000, width: 2 }
      }
    });
    this.waveText.x = this.app.screen.width - 200;
    this.waveText.y = 50;
    this.ui.addChild(this.waveText);

    this.addChild(this.ui);
  }

  createBar(x, y, width, height, color) {
    const container = new Container();
    container.x = x;
    container.y = y;

    const background = new Graphics();
    background.rect(0, 0, width, height);
    background.fill({ color: 0x333333 });
    background.stroke({ width: 2, color: 0x666666 });

    const fill = new Graphics();
    fill.rect(2, 2, width - 4, height - 4);
    fill.fill({ color });

    container.addChild(background);
    container.addChild(fill);

    return { container, fill, maxWidth: width - 4 };
  }

  updateBar(bar, percentage) {
    bar.fill.clear();
    const width = bar.maxWidth * Math.max(0, Math.min(1, percentage));
    bar.fill.rect(2, 2, width, bar.container.height - 4);
    bar.fill.fill({ color: bar.fill.fillColor || 0x00ff00 });
  }

  update(delta) {
    if (this.gameOver) return;

    // Update player
    this.player.update(delta, this.app.screen);

    // Handle shooting
    if (this.inputManager.isShootPressed() && this.player.canShoot()) {
      this.shootBullet();
    }

    // Update bullets
    for (let i = this.bullets.length - 1; i >= 0; i--) {
      const bullet = this.bullets[i];
      bullet.update(delta);

      // Remove inactive bullets
      if (!bullet.active || this.isOffScreen(bullet)) {
        this.removeChild(bullet);
        this.bullets.splice(i, 1);
        bullet.destroy();
      }
    }

    // Update enemies
    for (let i = this.enemies.length - 1; i >= 0; i--) {
      const enemy = this.enemies[i];
      enemy.update(delta);

      // Check collision with player
      if (enemy.checkCollision(this.player, 25)) {
        const destroyed = this.player.takeDamage(enemy.damage);
        this.particleSystem.createExplosion(enemy.position.x, enemy.position.y, 20);
        this.removeChild(enemy);
        this.enemies.splice(i, 1);
        enemy.destroy();

        if (destroyed) {
          this.handleGameOver();
        }
        continue;
      }

      // Check collision with bullets
      for (let j = this.bullets.length - 1; j >= 0; j--) {
        const bullet = this.bullets[j];
        if (enemy.checkCollision(bullet, 15)) {
          const destroyed = enemy.takeDamage(bullet.damage);

          // Remove bullet
          this.removeChild(bullet);
          this.bullets.splice(j, 1);
          bullet.destroy();

          if (destroyed) {
            this.score += enemy.scoreValue;
            this.particleSystem.createExplosion(
              enemy.position.x,
              enemy.position.y,
              enemy.config.size,
              enemy.config.color
            );
            this.removeChild(enemy);
            this.enemies.splice(i, 1);
            enemy.destroy();
          }
          break;
        }
      }
    }

    // Update particle system
    this.particleSystem.update(delta);

    // Update star energy
    this.updateStarEnergy(delta);

    // Spawn waves
    this.updateWaveSpawning();

    // Update UI
    this.updateUI();

    // Update star visuals
    this.updateStarVisuals();
  }

  shootBullet() {
    const shootData = this.player.shoot();
    const weaponConfig = GameConfig.weapons[shootData.weapon];

    const bullet = new Bullet(
      shootData.x,
      shootData.y,
      shootData.angle,
      weaponConfig,
      this.assetLoader
    );

    this.bullets.push(bullet);
    this.addChild(bullet);

    // Particle trail
    this.particleSystem.createTrail(
      shootData.x,
      shootData.y,
      Math.cos(shootData.angle) * 10,
      Math.sin(shootData.angle) * 10,
      weaponConfig.color
    );
  }

  spawnWave() {
    const enemiesPerWave = 5 + this.wave * 2;

    for (let i = 0; i < enemiesPerWave; i++) {
      setTimeout(() => {
        this.spawnEnemy();
      }, i * 200);
    }

    this.wave++;
    this.lastWaveSpawn = Date.now();
  }

  spawnEnemy() {
    // Random enemy type based on wave
    let type = 'basicLightEater';
    const rand = Math.random();

    if (this.wave > 3 && rand < 0.3) {
      type = 'swarmer';
    } else if (this.wave > 5 && rand < 0.15) {
      type = 'leecher';
    }

    // Spawn from random edge
    const side = Math.floor(Math.random() * 4);
    let x, y;

    switch (side) {
      case 0: // Top
        x = Math.random() * this.app.screen.width;
        y = -50;
        break;
      case 1: // Right
        x = this.app.screen.width + 50;
        y = Math.random() * this.app.screen.height;
        break;
      case 2: // Bottom
        x = Math.random() * this.app.screen.width;
        y = this.app.screen.height + 50;
        break;
      case 3: // Left
        x = -50;
        y = Math.random() * this.app.screen.height;
        break;
    }

    const enemy = new Enemy(
      x,
      y,
      type,
      GameConfig.enemies[type],
      this.assetLoader
    );

    enemy.setTarget(this.player);
    this.enemies.push(enemy);
    this.addChild(enemy);
  }

  updateStarEnergy(delta) {
    this.starEnergy -= GameConfig.star.depletionRate * delta;

    if (this.starEnergy <= 0) {
      this.handleGameOver();
    }
  }

  updateWaveSpawning() {
    const now = Date.now();
    if (now - this.lastWaveSpawn > GameConfig.waves.spawnInterval) {
      if (this.enemies.length < 10) {
        this.spawnWave();
      }
    }
  }

  updateUI() {
    this.updateBar(this.healthBar, this.player.getHealthPercentage());
    this.updateBar(this.shieldBar, this.player.getShieldPercentage());
    this.updateBar(this.energyBar, this.starEnergy / this.maxStarEnergy);

    this.scoreText.text = `SCORE: ${this.score}`;
    this.waveText.text = `WAVE: ${this.wave}`;
  }

  updateStarVisuals() {
    // Pulse effect based on energy
    const energyPercent = this.starEnergy / this.maxStarEnergy;
    const pulse = Math.sin(Date.now() / 500) * 0.1;

    this.starCore.alpha = 0.2 + energyPercent * 0.3 + pulse;
    this.starGlow.alpha = 0.1 + energyPercent * 0.2 + pulse;

    // Change color when low on energy
    if (energyPercent < GameConfig.star.warningThreshold) {
      this.starCore.tint = 0xff0000;
    }
  }

  isOffScreen(entity) {
    const margin = 100;
    return (
      entity.position.x < -margin ||
      entity.position.x > this.app.screen.width + margin ||
      entity.position.y < -margin ||
      entity.position.y > this.app.screen.height + margin
    );
  }

  handleGameOver() {
    this.gameOver = true;

    const gameOverText = new Text({
      text: `GAME OVER\n\nSCORE: ${this.score}\nWAVE: ${this.wave}\n\nPress R to Restart`,
      style: {
        fontFamily: 'Courier New',
        fontSize: 36,
        fill: 0xff0000,
        align: 'center',
        stroke: { color: 0x000000, width: 4 }
      }
    });

    gameOverText.anchor.set(0.5);
    gameOverText.x = this.app.screen.width / 2;
    gameOverText.y = this.app.screen.height / 2;

    this.addChild(gameOverText);
  }

  destroy(options) {
    // Clean up
    this.bullets.forEach(b => b.destroy());
    this.enemies.forEach(e => e.destroy());
    this.bullets = [];
    this.enemies = [];

    super.destroy(options);
  }
}

export default GameScene;

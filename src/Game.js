/**
 * Game - Main game class
 */

import { Application } from 'pixi.js';
import { GameConfig } from './config/GameConfig.js';
import { AssetLoader } from './utils/AssetLoader.js';
import { InputManager } from './systems/InputManager.js';
import { UpgradeManager } from './systems/UpgradeManager.js';
import { GameScene } from './scenes/GameScene.js';
import { UpgradeMenuScene } from './scenes/UpgradeMenuScene.js';

export class Game {
  constructor() {
    this.app = null;
    this.assetLoader = null;
    this.inputManager = null;
    this.upgradeManager = null;
    this.currentScene = null;
    this.gameLoopStarted = false;
  }

  async init() {
    // Create PixiJS application
    this.app = new Application();

    await this.app.init({
      width: GameConfig.width,
      height: GameConfig.height,
      backgroundColor: GameConfig.backgroundColor,
      antialias: true,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true
    });

    // Add canvas to DOM
    const container = document.getElementById('game-container');
    container.appendChild(this.app.canvas);

    // Initialize systems
    this.assetLoader = new AssetLoader();
    this.inputManager = new InputManager(this.app);
    this.upgradeManager = new UpgradeManager();

    // Load assets
    await this.loadAssets();

    // Start with upgrade menu
    this.showUpgradeMenu();

    // Start game loop
    if (!this.gameLoopStarted) {
      this.app.ticker.add((ticker) => {
        this.update(ticker.deltaTime);
      });
      this.gameLoopStarted = true;
    }
  }

  async loadAssets() {
    const loadingElement = document.getElementById('loading');
    const progressBar = document.getElementById('progress');

    const success = await this.assetLoader.loadAssets((progress) => {
      if (progressBar) {
        progressBar.style.width = `${progress * 100}%`;
      }
    });

    if (success && loadingElement) {
      loadingElement.style.display = 'none';
    }
  }

  showUpgradeMenu() {
    // Remove old scene
    if (this.currentScene) {
      this.app.stage.removeChild(this.currentScene);
      this.currentScene.destroy();
    }

    // Create upgrade menu
    this.currentScene = new UpgradeMenuScene(
      this.app,
      this.upgradeManager,
      () => this.startMission()
    );

    this.app.stage.addChild(this.currentScene);
  }

  startMission() {
    // Remove old scene
    if (this.currentScene) {
      this.app.stage.removeChild(this.currentScene);
      this.currentScene.destroy();
    }

    // Create game scene
    this.currentScene = new GameScene(
      this.app,
      this.assetLoader,
      this.inputManager,
      this.upgradeManager,
      () => this.onMissionComplete()
    );

    this.app.stage.addChild(this.currentScene);
  }

  onMissionComplete() {
    // Return to upgrade menu after mission
    this.showUpgradeMenu();
  }

  update(delta) {
    if (this.currentScene && this.currentScene.update) {
      this.currentScene.update(delta);
    }
  }

  destroy() {
    if (this.inputManager) {
      this.inputManager.destroy();
    }
    if (this.app) {
      this.app.destroy(true);
    }
  }
}

export default Game;

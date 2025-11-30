/**
 * Game - Main game class
 */

import { Application } from 'pixi.js';
import { GameConfig } from './config/GameConfig.js';
import { AssetLoader } from './utils/AssetLoader.js';
import { InputManager } from './systems/InputManager.js';
import { GameScene } from './scenes/GameScene.js';

export class Game {
  constructor() {
    this.app = null;
    this.assetLoader = null;
    this.inputManager = null;
    this.currentScene = null;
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

    // Load assets
    await this.loadAssets();

    // Start game
    this.startGame();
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

  startGame() {
    // Create main game scene
    this.currentScene = new GameScene(
      this.app,
      this.assetLoader,
      this.inputManager
    );

    this.app.stage.addChild(this.currentScene);

    // Start game loop
    this.app.ticker.add((ticker) => {
      this.update(ticker.deltaTime);
    });

    // Handle restart
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyR' && this.currentScene.gameOver) {
        this.restartGame();
      }
    });
  }

  update(delta) {
    if (this.currentScene) {
      this.currentScene.update(delta);
    }
  }

  restartGame() {
    // Remove old scene
    if (this.currentScene) {
      this.app.stage.removeChild(this.currentScene);
      this.currentScene.destroy();
    }

    // Create new scene
    this.currentScene = new GameScene(
      this.app,
      this.assetLoader,
      this.inputManager
    );

    this.app.stage.addChild(this.currentScene);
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

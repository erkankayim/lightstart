/**
 * UpgradeMenuScene - Upgrade selection menu between runs
 */

import { Container, Graphics, Text } from 'pixi.js';

export class UpgradeMenuScene extends Container {
  constructor(app, upgradeManager, onStartGame) {
    super();

    this.app = app;
    this.upgradeManager = upgradeManager;
    this.onStartGame = onStartGame;

    this.selectedUpgradeIndex = 0;
    this.scrollOffset = 0;

    this.init();
  }

  init() {
    this.createBackground();
    this.createHeader();
    this.createUpgradeList();
    this.createFooter();

    this.setupInput();
  }

  createBackground() {
    const bg = new Graphics();
    bg.rect(0, 0, this.app.screen.width, this.app.screen.height);
    bg.fill({ color: 0x000000, alpha: 0.95 });
    this.addChild(bg);

    // Starfield
    for (let i = 0; i < 100; i++) {
      const star = new Graphics();
      star.circle(0, 0, Math.random() * 2);
      star.fill({ color: 0xffffff, alpha: Math.random() * 0.5 });
      star.x = Math.random() * this.app.screen.width;
      star.y = Math.random() * this.app.screen.height;
      this.addChild(star);
    }
  }

  createHeader() {
    // Title
    const title = new Text({
      text: 'STAR DIVER HANGAR',
      style: {
        fontFamily: 'Courier New',
        fontSize: 48,
        fill: 0x00ffff,
        stroke: { color: 0x000000, width: 4 }
      }
    });
    title.anchor.set(0.5, 0);
    title.x = this.app.screen.width / 2;
    title.y = 30;
    this.addChild(title);

    // Photon Cores display
    this.photonCoresText = new Text({
      text: `PHOTON CORES: ${this.upgradeManager.getPhotonCores()}`,
      style: {
        fontFamily: 'Courier New',
        fontSize: 24,
        fill: 0xff00ff,
        stroke: { color: 0x000000, width: 3 }
      }
    });
    this.photonCoresText.anchor.set(0.5, 0);
    this.photonCoresText.x = this.app.screen.width / 2;
    this.photonCoresText.y = 90;
    this.addChild(this.photonCoresText);
  }

  createUpgradeList() {
    this.upgradeListContainer = new Container();
    this.upgradeListContainer.x = 100;
    this.upgradeListContainer.y = 150;

    this.upgradeCards = [];
    const upgrades = this.upgradeManager.getAvailableUpgrades();

    upgrades.forEach((upgrade, index) => {
      const card = this.createUpgradeCard(upgrade, index);
      card.y = index * 120;
      this.upgradeListContainer.addChild(card);
      this.upgradeCards.push(card);
    });

    this.addChild(this.upgradeListContainer);
    this.updateCardSelection();
  }

  createUpgradeCard(upgrade, index) {
    const card = new Container();

    const width = this.app.screen.width - 200;
    const height = 100;

    // Background
    card.bg = new Graphics();
    card.bg.rect(0, 0, width, height);
    card.bg.fill({ color: 0x111111, alpha: 0.8 });
    card.bg.stroke({ width: 2, color: 0x444444 });
    card.addChild(card.bg);

    // Upgrade name
    const name = new Text({
      text: upgrade.name,
      style: {
        fontFamily: 'Courier New',
        fontSize: 22,
        fill: 0x00ffff,
        fontWeight: 'bold'
      }
    });
    name.x = 20;
    name.y = 15;
    card.addChild(name);

    // Description
    const description = new Text({
      text: upgrade.description,
      style: {
        fontFamily: 'Courier New',
        fontSize: 16,
        fill: 0xcccccc
      }
    });
    description.x = 20;
    description.y = 45;
    card.addChild(description);

    // Level and cost
    const levelText = `Level: ${upgrade.currentLevel}/${upgrade.maxLevel}`;
    const costText = upgrade.isMaxLevel ? 'MAX LEVEL' : `Cost: ${upgrade.cost} PC`;
    const statusColor = upgrade.isMaxLevel ? 0x00ff00 : (upgrade.canAfford ? 0xffff00 : 0xff0000);

    const info = new Text({
      text: `${levelText} | ${costText}`,
      style: {
        fontFamily: 'Courier New',
        fontSize: 16,
        fill: statusColor
      }
    });
    info.x = 20;
    info.y = 70;
    card.addChild(info);

    card.upgrade = upgrade;
    card.index = index;

    return card;
  }

  updateCardSelection() {
    this.upgradeCards.forEach((card, index) => {
      if (index === this.selectedUpgradeIndex) {
        card.bg.clear();
        card.bg.rect(0, 0, this.app.screen.width - 200, 100);
        card.bg.fill({ color: 0x002244, alpha: 0.9 });
        card.bg.stroke({ width: 3, color: 0x00ffff });
      } else {
        card.bg.clear();
        card.bg.rect(0, 0, this.app.screen.width - 200, 100);
        card.bg.fill({ color: 0x111111, alpha: 0.8 });
        card.bg.stroke({ width: 2, color: 0x444444 });
      }
    });

    // Auto-scroll
    const selectedCard = this.upgradeCards[this.selectedUpgradeIndex];
    if (selectedCard) {
      const targetY = -selectedCard.y + 150;
      const maxY = 0;
      const minY = -(this.upgradeCards.length * 120 - this.app.screen.height + 200);

      this.upgradeListContainer.y = Math.max(minY, Math.min(maxY, targetY));
    }
  }

  createFooter() {
    const instructions = new Text({
      text: 'ARROW KEYS: Navigate | ENTER: Purchase | S: Start Mission | ESC: Reset Progress',
      style: {
        fontFamily: 'Courier New',
        fontSize: 16,
        fill: 0x888888,
        align: 'center'
      }
    });
    instructions.anchor.set(0.5, 1);
    instructions.x = this.app.screen.width / 2;
    instructions.y = this.app.screen.height - 20;
    this.addChild(instructions);
  }

  setupInput() {
    this.keyHandler = (e) => {
      switch (e.code) {
        case 'ArrowUp':
        case 'KeyW':
          e.preventDefault();
          this.selectedUpgradeIndex = Math.max(0, this.selectedUpgradeIndex - 1);
          this.updateCardSelection();
          break;

        case 'ArrowDown':
        case 'KeyS':
          e.preventDefault();
          if (e.code === 'KeyS' && !e.repeat) {
            // S key starts game if no modifier
            if (!e.shiftKey && !e.ctrlKey && !e.altKey) {
              this.startGame();
              return;
            }
          }
          this.selectedUpgradeIndex = Math.min(
            this.upgradeCards.length - 1,
            this.selectedUpgradeIndex + 1
          );
          this.updateCardSelection();
          break;

        case 'Enter':
          e.preventDefault();
          this.purchaseSelectedUpgrade();
          break;

        case 'Escape':
          e.preventDefault();
          if (confirm('Reset all progress? This cannot be undone!')) {
            this.upgradeManager.resetProgress();
            this.refresh();
          }
          break;
      }
    };

    window.addEventListener('keydown', this.keyHandler);
  }

  purchaseSelectedUpgrade() {
    const selectedCard = this.upgradeCards[this.selectedUpgradeIndex];
    if (!selectedCard) return;

    const upgrade = selectedCard.upgrade;

    if (upgrade.isMaxLevel) {
      this.showMessage('Already at max level!', 0xff0000);
      return;
    }

    if (!upgrade.canAfford) {
      this.showMessage('Not enough Photon Cores!', 0xff0000);
      return;
    }

    const success = this.upgradeManager.purchaseUpgrade(upgrade.id);
    if (success) {
      this.showMessage(`${upgrade.name} upgraded!`, 0x00ff00);
      this.refresh();
    }
  }

  showMessage(text, color) {
    // Remove old message
    if (this.messageText) {
      this.removeChild(this.messageText);
    }

    this.messageText = new Text({
      text,
      style: {
        fontFamily: 'Courier New',
        fontSize: 24,
        fill: color,
        stroke: { color: 0x000000, width: 3 }
      }
    });
    this.messageText.anchor.set(0.5);
    this.messageText.x = this.app.screen.width / 2;
    this.messageText.y = this.app.screen.height - 80;
    this.addChild(this.messageText);

    // Fade out after 2 seconds
    setTimeout(() => {
      if (this.messageText) {
        this.removeChild(this.messageText);
        this.messageText = null;
      }
    }, 2000);
  }

  refresh() {
    // Remove old upgrade list
    this.removeChild(this.upgradeListContainer);

    // Recreate
    this.createUpgradeList();

    // Update header
    this.photonCoresText.text = `PHOTON CORES: ${this.upgradeManager.getPhotonCores()}`;
  }

  startGame() {
    this.cleanup();
    if (this.onStartGame) {
      this.onStartGame();
    }
  }

  cleanup() {
    window.removeEventListener('keydown', this.keyHandler);
  }

  destroy(options) {
    this.cleanup();
    super.destroy(options);
  }
}

export default UpgradeMenuScene;

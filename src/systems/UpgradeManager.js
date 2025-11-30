/**
 * UpgradeManager - Manages player upgrades and progression
 */

export class UpgradeManager {
  constructor() {
    this.photonCores = 0;
    this.totalPhotonCores = 0;
    this.upgrades = new Map();

    this.initializeUpgrades();
    this.loadProgress();
  }

  initializeUpgrades() {
    // Define all available upgrades
    this.availableUpgrades = {
      shieldOvercharge: {
        id: 'shieldOvercharge',
        name: 'Shield Overcharge',
        description: 'Increase maximum shield by 25',
        cost: 50,
        maxLevel: 5,
        currentLevel: 0,
        apply: (player) => {
          player.maxShield += 25;
          player.shield = player.maxShield;
        }
      },
      photonCannonMk2: {
        id: 'photonCannonMk2',
        name: 'Photon Cannon Mk2',
        description: 'Increase weapon damage by 20%',
        cost: 75,
        maxLevel: 5,
        currentLevel: 0,
        apply: (player) => {
          player.damageMultiplier = (player.damageMultiplier || 1) * 1.2;
        }
      },
      rapidFire: {
        id: 'rapidFire',
        name: 'Rapid Fire',
        description: 'Decrease shoot cooldown by 15ms',
        cost: 60,
        maxLevel: 5,
        currentLevel: 0,
        apply: (player) => {
          player.shootCooldown = Math.max(50, player.shootCooldown - 15);
        }
      },
      engineBoost: {
        id: 'engineBoost',
        name: 'Engine Boost',
        description: 'Increase movement speed by 15%',
        cost: 50,
        maxLevel: 5,
        currentLevel: 0,
        apply: (player) => {
          player.speed *= 1.15;
        }
      },
      healthRegeneration: {
        id: 'healthRegeneration',
        name: 'Health Regeneration',
        description: 'Slowly regenerate health over time',
        cost: 100,
        maxLevel: 3,
        currentLevel: 0,
        apply: (player) => {
          player.hasHealthRegen = true;
          player.healthRegenRate = (player.healthRegenRate || 0) + 0.5;
        }
      },
      shieldRecharge: {
        id: 'shieldRecharge',
        name: 'Shield Recharge',
        description: 'Faster shield recharge rate',
        cost: 80,
        maxLevel: 3,
        currentLevel: 0,
        apply: (player) => {
          player.shieldRechargeRate = (player.shieldRechargeRate || 1) + 1;
        }
      },
      droneAssistant: {
        id: 'droneAssistant',
        name: 'Drone Assistant',
        description: 'Deploy a combat drone to assist you',
        cost: 150,
        maxLevel: 1,
        currentLevel: 0,
        apply: (player) => {
          player.hasDrone = true;
        }
      },
      temporalFreeze: {
        id: 'temporalFreeze',
        name: 'Temporal Freeze',
        description: 'Unlock ability to slow time (Space/RMB)',
        cost: 200,
        maxLevel: 1,
        currentLevel: 0,
        apply: (player) => {
          player.hasTemporalFreeze = true;
        }
      },
      gravityPulse: {
        id: 'gravityPulse',
        name: 'Gravity Pulse',
        description: 'Unlock ability to push enemies away',
        cost: 150,
        maxLevel: 1,
        currentLevel: 0,
        apply: (player) => {
          player.hasGravityPulse = true;
        }
      },
      maxHealthIncrease: {
        id: 'maxHealthIncrease',
        name: 'Reinforced Hull',
        description: 'Increase maximum health by 25',
        cost: 75,
        maxLevel: 5,
        currentLevel: 0,
        apply: (player) => {
          const oldMaxHealth = player.maxHealth;
          player.maxHealth += 25;
          // Heal proportionally
          player.health += 25;
        }
      }
    };

    // Load saved upgrade levels
    Object.values(this.availableUpgrades).forEach(upgrade => {
      this.upgrades.set(upgrade.id, upgrade.currentLevel);
    });
  }

  /**
   * Add photon cores
   */
  addPhotonCores(amount) {
    this.photonCores += amount;
    this.totalPhotonCores += amount;
    this.saveProgress();
  }

  /**
   * Try to purchase an upgrade
   */
  purchaseUpgrade(upgradeId) {
    const upgrade = this.availableUpgrades[upgradeId];
    if (!upgrade) return false;

    const currentLevel = this.upgrades.get(upgradeId) || 0;

    // Check if can upgrade
    if (currentLevel >= upgrade.maxLevel) return false;
    if (this.photonCores < upgrade.cost) return false;

    // Purchase
    this.photonCores -= upgrade.cost;
    this.upgrades.set(upgradeId, currentLevel + 1);
    upgrade.currentLevel = currentLevel + 1;

    this.saveProgress();
    return true;
  }

  /**
   * Get all available upgrades with their status
   */
  getAvailableUpgrades() {
    return Object.values(this.availableUpgrades).map(upgrade => ({
      ...upgrade,
      currentLevel: this.upgrades.get(upgrade.id) || 0,
      canAfford: this.photonCores >= upgrade.cost,
      isMaxLevel: (this.upgrades.get(upgrade.id) || 0) >= upgrade.maxLevel
    }));
  }

  /**
   * Apply all purchased upgrades to player
   */
  applyUpgradesToPlayer(player) {
    Object.values(this.availableUpgrades).forEach(upgrade => {
      const level = this.upgrades.get(upgrade.id) || 0;
      for (let i = 0; i < level; i++) {
        upgrade.apply(player);
      }
    });
  }

  /**
   * Save progress to localStorage
   */
  saveProgress() {
    const saveData = {
      photonCores: this.photonCores,
      totalPhotonCores: this.totalPhotonCores,
      upgrades: Array.from(this.upgrades.entries())
    };

    try {
      localStorage.setItem('lighteater_progress', JSON.stringify(saveData));
    } catch (e) {
      console.warn('Failed to save progress:', e);
    }
  }

  /**
   * Load progress from localStorage
   */
  loadProgress() {
    try {
      const saved = localStorage.getItem('lighteater_progress');
      if (saved) {
        const saveData = JSON.parse(saved);
        this.photonCores = saveData.photonCores || 0;
        this.totalPhotonCores = saveData.totalPhotonCores || 0;
        this.upgrades = new Map(saveData.upgrades || []);

        // Update upgrade levels
        Object.values(this.availableUpgrades).forEach(upgrade => {
          upgrade.currentLevel = this.upgrades.get(upgrade.id) || 0;
        });
      }
    } catch (e) {
      console.warn('Failed to load progress:', e);
    }
  }

  /**
   * Reset all progress (for testing)
   */
  resetProgress() {
    this.photonCores = 0;
    this.totalPhotonCores = 0;
    this.upgrades.clear();

    Object.values(this.availableUpgrades).forEach(upgrade => {
      upgrade.currentLevel = 0;
    });

    localStorage.removeItem('lighteater_progress');
  }

  getPhotonCores() {
    return this.photonCores;
  }

  getTotalPhotonCores() {
    return this.totalPhotonCores;
  }
}

export default UpgradeManager;

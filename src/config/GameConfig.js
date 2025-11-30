/**
 * LightEater - Game Configuration
 * Central configuration for all game parameters
 */

export const GameConfig = {
  // Display
  width: 1280,
  height: 720,
  backgroundColor: 0x000000,

  // Player
  player: {
    speed: 300,
    boostMultiplier: 1.8,
    rotationSpeed: 0.1,
    maxHealth: 100,
    maxShield: 50,
    friction: 0.92, // Newton-like momentum
    shootCooldown: 150, // ms
    color: 0x00ffff,
    glowColor: 0x00ccff,
    size: 32
  },

  // Weapons
  weapons: {
    laser: {
      speed: 600,
      damage: 10,
      color: 0x00ffff,
      size: 4,
      lifetime: 2000
    },
    pulse: {
      speed: 400,
      damage: 15,
      color: 0xff00ff,
      size: 6,
      spread: 3,
      lifetime: 1500
    },
    plasma: {
      speed: 350,
      damage: 25,
      color: 0xff4400,
      size: 8,
      lifetime: 2000
    }
  },

  // Enemies
  enemies: {
    basicLightEater: {
      speed: 100,
      health: 30,
      damage: 10,
      color: 0xff0066,
      size: 20,
      scoreValue: 10
    },
    swarmer: {
      speed: 180,
      health: 15,
      damage: 5,
      color: 0xff6600,
      size: 12,
      scoreValue: 5
    },
    leecher: {
      speed: 80,
      health: 50,
      damage: 15,
      color: 0x9900ff,
      size: 24,
      scoreValue: 20
    },
    titanCore: {
      speed: 50,
      health: 500,
      damage: 30,
      color: 0xff0000,
      size: 64,
      scoreValue: 100
    }
  },

  // Star System
  star: {
    coreEnergy: 1000,
    depletionRate: 1, // per second
    warningThreshold: 0.3, // 30%
    criticalThreshold: 0.1, // 10%
    pulseFrequency: 2000, // ms
    colors: {
      redDwarf: 0xff4400,
      blueGiant: 0x4488ff,
      pulsar: 0xff00ff,
      magnetar: 0xffff00,
      blackThreshold: 0x440044
    }
  },

  // Wave System
  waves: {
    spawnInterval: 2000, // ms
    difficultyIncrease: 1.1,
    maxEnemiesOnScreen: 50,
    bossWave: 10
  },

  // Particles
  particles: {
    maxParticles: 500,
    colors: {
      explosion: [0xff4400, 0xff6600, 0xff8800],
      photon: [0x00ffff, 0x00ccff, 0x0099ff],
      energy: [0xff00ff, 0xff44ff, 0xff88ff]
    }
  },

  // Audio (for future implementation)
  audio: {
    masterVolume: 0.7,
    musicVolume: 0.5,
    sfxVolume: 0.8
  },

  // Meta Progression
  progression: {
    photonCoreMultiplier: 1.0,
    upgradesAvailable: [
      'shieldOvercharge',
      'photonCannonMk2',
      'droneAssistant',
      'temporalFreeze',
      'gravityPulse',
      'warpSkip'
    ]
  }
};

export default GameConfig;

# 🌟 LightEater

A rogue-lite top-down space shooter built with PixiJS.

## 📖 Story

The universe is dimming. Photonic creatures called "LightEaters" consume stars, spreading darkness across the galaxy. As a Star Diver pilot, your mission is to dive into dying stars, collect Photon Cores, battle the swarms, and escape before the star collapses.

## 🎮 Controls

- **WASD / Arrow Keys**: Movement
- **Mouse**: Aim
- **Left Click**: Shoot
- **Shift**: Boost
- **R**: Restart (when game over)

## 🚀 Features

### Current (v0.1.0)
- ✅ Smooth Newton-like momentum movement
- ✅ Top-down space combat
- ✅ Enemy wave system (BasicLightEater, Swarmers, Leechers)
- ✅ Particle effects and explosions
- ✅ Procedural neon graphics
- ✅ Dynamic star energy depletion
- ✅ Score and wave progression

### Planned
- 🔄 Meta progression system (Photon Core upgrades)
- 🔄 Multiple weapon types (Pulse, Plasma, Arc)
- 🔄 Boss battles (Titan Core)
- 🔄 Different star types (Red Dwarf, Blue Giant, Pulsar, Magnetar)
- 🔄 Special abilities (Temporal Freeze, Gravity Pulse, Warp Skip)
- 🔄 Real sprite assets from Kenney.nl
- 🔄 Sound effects and ambient music
- 🔄 Save system

## 🛠️ Tech Stack

- **Game Engine**: PixiJS v8
- **Build Tool**: Vite
- **Language**: JavaScript (ES6+)

## 📦 Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🎨 Assets

Current version uses procedural graphics. Future versions will incorporate:
- [Kenney.nl - Space Shooter Redux](https://kenney.nl/assets/space-shooter-redux) (CC0)
- [Kenney.nl - Space Shooter Extension](https://kenney.nl/assets/space-shooter-extension) (CC0)
- [Seamless Space Backgrounds](https://screamingbrainstudios.itch.io/seamless-space-backgrounds) (CC0)

## 🏗️ Project Structure

```
lightstart/
├── src/
│   ├── config/
│   │   └── GameConfig.js       # Game configuration and balance
│   ├── entities/
│   │   ├── Player.js           # Player ship
│   │   ├── Enemy.js            # Enemy entities
│   │   └── Bullet.js           # Projectiles
│   ├── scenes/
│   │   └── GameScene.js        # Main gameplay scene
│   ├── systems/
│   │   ├── InputManager.js     # Keyboard/mouse input
│   │   └── ParticleSystem.js   # Particle effects
│   ├── utils/
│   │   └── AssetLoader.js      # Asset loading and management
│   ├── Game.js                 # Main game class
│   └── main.js                 # Entry point
├── index.html
├── vite.config.js
└── package.json
```

## 🎯 Roadmap

### Phase 1: Prototype ✅
- [x] Basic movement and shooting
- [x] Enemy spawning
- [x] Particle effects
- [x] Wave system

### Phase 2: Core Systems (Current)
- [ ] Meta progression
- [ ] Upgrade system
- [ ] Multiple weapons
- [ ] Boss battles

### Phase 3: Content
- [ ] 4+ star types
- [ ] 10+ upgrades
- [ ] Multiple enemy types
- [ ] Special abilities

### Phase 4: Polish
- [ ] Sound and music
- [ ] Better visual effects
- [ ] Menu system
- [ ] Save/load

### Phase 5: Release
- [ ] Demo build
- [ ] Steam page
- [ ] Marketing materials

## 🎮 Gameplay Tips

1. **Keep Moving**: Use the momentum-based movement to dodge enemy swarms
2. **Watch the Star**: The central star depletes over time - balance risk vs reward
3. **Manage Enemies**: Don't let too many enemies surround you
4. **Use Boost Wisely**: Shift gives you speed but makes you harder to control

## 📝 Development Notes

This is a work-in-progress game inspired by:
- Hades (meta progression)
- FTL (risk/reward decisions)
- Nova Drift (space shooter mechanics)
- Vampire Survivors (wave survival)

## 📄 License

MIT License - Feel free to use this code for learning or your own projects!

## 🙏 Credits

- **Game Assets**: Kenney.nl (when implemented)
- **Game Engine**: PixiJS
- **Inspiration**: The amazing indie rogue-lite community

---

Made with ❤️ and PixiJS

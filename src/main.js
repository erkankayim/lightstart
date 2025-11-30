/**
 * LightEater - Main Entry Point
 * A rogue-lite top-down space shooter
 */

import { Game } from './Game.js';

// Initialize game when DOM is ready
window.addEventListener('DOMContentLoaded', async () => {
  console.log('🌟 LightEater - Initializing...');

  const game = new Game();

  try {
    await game.init();
    console.log('✅ LightEater - Ready to play!');
  } catch (error) {
    console.error('❌ Failed to initialize game:', error);

    const loadingElement = document.getElementById('loading');
    if (loadingElement) {
      loadingElement.innerHTML = `
        <div style="color: #ff0000;">
          ERROR: Failed to initialize game<br>
          <div style="font-size: 12px; margin-top: 10px;">${error.message}</div>
        </div>
      `;
    }
  }
});

// Handle window resize
window.addEventListener('resize', () => {
  // Could add responsive canvas resizing here
});

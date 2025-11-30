/**
 * InputManager - Handles keyboard and mouse input
 */

export class InputManager {
  constructor(app) {
    this.app = app;
    this.keys = new Map();
    this.mouse = {
      x: 0,
      y: 0,
      leftButton: false,
      rightButton: false
    };

    this.setupEventListeners();
  }

  setupEventListeners() {
    // Keyboard events
    window.addEventListener('keydown', (e) => this.onKeyDown(e));
    window.addEventListener('keyup', (e) => this.onKeyUp(e));

    // Mouse events
    window.addEventListener('mousemove', (e) => this.onMouseMove(e));
    window.addEventListener('mousedown', (e) => this.onMouseDown(e));
    window.addEventListener('mouseup', (e) => this.onMouseUp(e));

    // Prevent context menu on right-click
    window.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  onKeyDown(event) {
    this.keys.set(event.code, true);
  }

  onKeyUp(event) {
    this.keys.set(event.code, false);
  }

  onMouseMove(event) {
    const rect = this.app.canvas.getBoundingClientRect();
    this.mouse.x = event.clientX - rect.left;
    this.mouse.y = event.clientY - rect.top;
  }

  onMouseDown(event) {
    if (event.button === 0) this.mouse.leftButton = true;
    if (event.button === 2) this.mouse.rightButton = true;
  }

  onMouseUp(event) {
    if (event.button === 0) this.mouse.leftButton = false;
    if (event.button === 2) this.mouse.rightButton = false;
  }

  isKeyPressed(code) {
    return this.keys.get(code) || false;
  }

  getMovementVector() {
    const vector = { x: 0, y: 0 };

    if (this.isKeyPressed('KeyW') || this.isKeyPressed('ArrowUp')) vector.y -= 1;
    if (this.isKeyPressed('KeyS') || this.isKeyPressed('ArrowDown')) vector.y += 1;
    if (this.isKeyPressed('KeyA') || this.isKeyPressed('ArrowLeft')) vector.x -= 1;
    if (this.isKeyPressed('KeyD') || this.isKeyPressed('ArrowRight')) vector.x += 1;

    // Normalize diagonal movement
    if (vector.x !== 0 && vector.y !== 0) {
      const length = Math.sqrt(vector.x * vector.x + vector.y * vector.y);
      vector.x /= length;
      vector.y /= length;
    }

    return vector;
  }

  isBoostPressed() {
    return this.isKeyPressed('ShiftLeft') || this.isKeyPressed('ShiftRight');
  }

  isShootPressed() {
    return this.mouse.leftButton;
  }

  isSpecialAbilityPressed() {
    return this.mouse.rightButton || this.isKeyPressed('Space');
  }

  getMousePosition() {
    return { x: this.mouse.x, y: this.mouse.y };
  }

  destroy() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('mousedown', this.onMouseDown);
    window.removeEventListener('mouseup', this.onMouseUp);
  }
}

export default InputManager;

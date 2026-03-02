export class Input {
  keys: { [key: string]: boolean } = {};

  constructor() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
  }

  onKeyDown = (e: KeyboardEvent) => {
    this.keys[e.code] = true;
  };

  onKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  isUp() {
    return this.keys['ArrowUp'] || this.keys['KeyW'];
  }

  isDown() {
    return this.keys['ArrowDown'] || this.keys['KeyS'];
  }

  isLeft() {
    return this.keys['ArrowLeft'] || this.keys['KeyA'];
  }

  isRight() {
    return this.keys['ArrowRight'] || this.keys['KeyD'];
  }

  isShoot() {
    return this.keys['Space'];
  }

  isPause() {
    return this.keys['Escape'];
  }

  isResume() {
    return this.keys['Space'];
  }

  isUltimate() {
    return this.keys['KeyE'];
  }

  destroy() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
  }
}

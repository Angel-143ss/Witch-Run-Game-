export class Input {
  keys: { [key: string]: boolean } = {};
  touchX: number | null = null;
  touchY: number | null = null;
  manualShoot: boolean = false;
  manualUltimate: boolean = false;
  manualPause: boolean = false;

  constructor() {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    
    // Touch events for movement
    window.addEventListener('touchstart', this.onTouchStart, { passive: false });
    window.addEventListener('touchmove', this.onTouchMove, { passive: false });
    window.addEventListener('touchend', this.onTouchEnd);
  }

  onKeyDown = (e: KeyboardEvent) => {
    this.keys[e.code] = true;
  };

  onKeyUp = (e: KeyboardEvent) => {
    this.keys[e.code] = false;
  };

  onTouchStart = (e: TouchEvent) => {
    // Ignore touches on buttons or other interactive elements
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;
    
    const touch = e.touches[0];
    this.touchX = touch.clientX;
    this.touchY = touch.clientY;
  };

  onTouchMove = (e: TouchEvent) => {
    const target = e.target as HTMLElement;
    if (target.closest('button')) return;

    const touch = e.touches[0];
    this.touchX = touch.clientX;
    this.touchY = touch.clientY;
  };

  onTouchEnd = () => {
    this.touchX = null;
    this.touchY = null;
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
    const s = this.keys['Space'] || this.manualShoot;
    this.manualShoot = false; // Reset after reading
    return s;
  }

  isPause() {
    const p = this.keys['Escape'] || this.manualPause;
    this.manualPause = false;
    return p;
  }

  isResume() {
    return this.keys['Space'];
  }

  isUltimate() {
    const u = this.keys['KeyE'] || this.manualUltimate;
    this.manualUltimate = false;
    return u;
  }

  triggerShoot() { this.manualShoot = true; }
  triggerUltimate() { this.manualUltimate = true; }
  triggerPause() { this.manualPause = true; }

  destroy() {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('touchstart', this.onTouchStart);
    window.removeEventListener('touchmove', this.onTouchMove);
    window.removeEventListener('touchend', this.onTouchEnd);
  }
}

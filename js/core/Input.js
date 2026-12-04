// Unified input: keyboard + mouse (PC) and virtual joystick + touch camera (mobile).
export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.keys = new Set();
    this.move = { x: 0, y: 0 };          // -1..1 (x right, y forward)
    this.run = false;
    this.lookDelta = { x: 0, y: 0 };      // accumulated pixels since last frame
    this.zoomDelta = 0;
    this.enabled = true;
    this.isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
    this.handlers = {};                   // action -> callback
    this.joy = { id: null, cx: 0, cy: 0, x: 0, y: 0 };
    this.lookPointer = null;
    this._bind();
  }

  on(action, cb) { this.handlers[action] = cb; }
  _emit(action) { if (this.handlers[action]) this.handlers[action](); }

  _bind() {
    window.addEventListener('keydown', (e) => {
      if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;
      const k = e.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
      if (e.repeat) { this.keys.add(k); return; }
      this.keys.add(k);
      if (k === 'e') this._emit('interact');
      if (k === ' ') this._emit('jump');
      if (k === 'escape') this._emit('pause');
      if (k === 'm') this._emit('missions');
      if (k === 'enter') this._emit('confirm');
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.key.toLowerCase()));
    window.addEventListener('blur', () => this.keys.clear());

    // Mouse / touch camera drag on the canvas
    const c = this.canvas;
    c.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return; // touch handled by touch layer
      this.lookPointer = { id: e.pointerId, x: e.clientX, y: e.clientY };
      c.setPointerCapture(e.pointerId);
    });
    c.addEventListener('pointermove', (e) => {
      if (!this.lookPointer || this.lookPointer.id !== e.pointerId) return;
      this.lookDelta.x += e.clientX - this.lookPointer.x;
      this.lookDelta.y += e.clientY - this.lookPointer.y;
      this.lookPointer.x = e.clientX; this.lookPointer.y = e.clientY;
    });
    const end = (e) => { if (this.lookPointer && this.lookPointer.id === e.pointerId) this.lookPointer = null; };
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
    c.addEventListener('wheel', (e) => { e.preventDefault(); this.zoomDelta += Math.sign(e.deltaY); }, { passive: false });
    c.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  /** Touch layer: left half = floating joystick, right half = camera drag. */
  bindTouch(layer, joyBase, joyKnob) {
    this.joyBase = joyBase; this.joyKnob = joyKnob;
    const R = 55;
    layer.addEventListener('pointerdown', (e) => {
      if (!this.enabled) return;
      const left = e.clientX < window.innerWidth * 0.45;
      if (left && this.joy.id === null) {
        this.joy = { id: e.pointerId, cx: e.clientX, cy: e.clientY, x: 0, y: 0 };
        joyBase.style.left = `${e.clientX}px`; joyBase.style.top = `${e.clientY}px`;
        joyBase.classList.add('active');
        joyKnob.style.transform = 'translate(-50%,-50%)';
      } else if (!left && !this.touchLook) {
        this.touchLook = { id: e.pointerId, x: e.clientX, y: e.clientY };
      }
      try { layer.setPointerCapture(e.pointerId); } catch { /* synthetic pointers */ }
    });
    layer.addEventListener('pointermove', (e) => {
      if (e.pointerId === this.joy.id) {
        let dx = e.clientX - this.joy.cx, dy = e.clientY - this.joy.cy;
        const d = Math.hypot(dx, dy);
        if (d > R) { dx = (dx / d) * R; dy = (dy / d) * R; }
        this.joy.x = dx / R; this.joy.y = -dy / R;
        joyKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
      } else if (this.touchLook && e.pointerId === this.touchLook.id) {
        this.lookDelta.x += (e.clientX - this.touchLook.x) * 1.3;
        this.lookDelta.y += (e.clientY - this.touchLook.y) * 1.3;
        this.touchLook.x = e.clientX; this.touchLook.y = e.clientY;
      }
    });
    const end = (e) => {
      if (e.pointerId === this.joy.id) {
        this.joy = { id: null, cx: 0, cy: 0, x: 0, y: 0 };
        joyBase.classList.remove('active');
      }
      if (this.touchLook && e.pointerId === this.touchLook.id) this.touchLook = null;
    };
    layer.addEventListener('pointerup', end);
    layer.addEventListener('pointercancel', end);
  }

  update() {
    let x = 0, y = 0;
    const k = this.keys;
    if (k.has('w') || k.has('arrowup')) y += 1;
    if (k.has('s') || k.has('arrowdown')) y -= 1;
    if (k.has('a') || k.has('arrowleft')) x -= 1;
    if (k.has('d') || k.has('arrowright')) x += 1;
    let run = k.has('shift');
    if (this.joy.id !== null) {
      x = this.joy.x; y = this.joy.y;
      run = Math.hypot(x, y) > 0.92;
    }
    const len = Math.hypot(x, y);
    if (len > 1) { x /= len; y /= len; }
    if (!this.enabled) { x = 0; y = 0; run = false; }
    this.move.x = x; this.move.y = y; this.run = run;
  }

  consumeLook() { const d = { ...this.lookDelta }; this.lookDelta.x = 0; this.lookDelta.y = 0; return d; }
  consumeZoom() { const z = this.zoomDelta; this.zoomDelta = 0; return z; }

  reset() {
    this.keys.clear();
    this.joy = { id: null, cx: 0, cy: 0, x: 0, y: 0 };
    this.joyBase?.classList.remove('active');
    this.touchLook = null; this.lookPointer = null;
    this.lookDelta = { x: 0, y: 0 };
  }
}

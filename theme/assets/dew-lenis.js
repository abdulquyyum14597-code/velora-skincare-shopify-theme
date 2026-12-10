var C = Object.defineProperty;
var A = (s, t, e) => t in s ? C(s, t, { enumerable: !0, configurable: !0, writable: !0, value: e }) : s[t] = e;
var i = (s, t, e) => A(s, typeof t != "symbol" ? t + "" : t, e);
var R = "1.3.30";
function O(s, t, e) {
  return Math.max(s, Math.min(t, e));
}
function P(s, t, e) {
  return (1 - e) * s + e * t;
}
function X(s, t, e, n) {
  return P(s, t, 1 - Math.exp(-e * n));
}
function Y(s, t) {
  return (s % t + t) % t;
}
const V = 0.05;
var F = class {
  constructor() {
    i(this, "isRunning", !1);
    i(this, "value", 0);
    i(this, "from", 0);
    i(this, "to", 0);
    i(this, "currentTime", 0);
    i(this, "lerp");
    i(this, "duration");
    i(this, "easing");
    i(this, "onUpdate");
  }
  /**
  * Advance the animation by the given delta time
  *
  * @param deltaTime - The time in seconds to advance the animation
  */
  advance(s) {
    if (!this.isRunning) return;
    let t = !1;
    if (this.duration && this.easing) {
      this.currentTime += s;
      const e = O(0, this.currentTime / this.duration, 1);
      t = e >= 1;
      const n = t ? 1 : this.easing(e);
      this.value = this.from + (this.to - this.from) * n;
    } else this.lerp ? (this.value = X(this.value, this.to, this.lerp * 60, s), Math.abs(this.to - this.value) < V && (this.value = this.to, t = !0)) : (this.value = this.to, t = !0);
    t && this.stop(), this.onUpdate?.(this.value, t);
  }
  /** Stop the animation */
  stop() {
    this.isRunning = !1;
  }
  /**
  * Set up the animation from a starting value to an ending value
  * with optional parameters for lerping, duration, easing, and onUpdate callback
  *
  * @param from - The starting value
  * @param to - The ending value
  * @param options - Options for the animation
  */
  fromTo(s, t, { lerp: e, duration: n, easing: l, onStart: o, onUpdate: a }) {
    this.from = this.value = s, this.to = t, this.lerp = e, this.duration = n, this.easing = l, this.currentTime = 0, this.isRunning = !0, o?.(), this.onUpdate = a;
  }
};
function B(s, t) {
  let e;
  return function(...n) {
    clearTimeout(e), e = setTimeout(() => {
      e = void 0, s.apply(this, n);
    }, t);
  };
}
var U = class {
  constructor(s, t, { autoResize: e = !0, debounce: n = 250 } = {}) {
    i(this, "wrapper");
    i(this, "content");
    i(this, "width", 0);
    i(this, "height", 0);
    i(this, "scrollHeight", 0);
    i(this, "scrollWidth", 0);
    i(this, "debouncedResize");
    i(this, "wrapperResizeObserver");
    i(this, "contentResizeObserver");
    i(this, "resize", () => {
      this.onWrapperResize(), this.onContentResize();
    });
    i(this, "onWrapperResize", () => {
      this.wrapper instanceof Window ? (this.width = window.innerWidth, this.height = window.innerHeight) : (this.width = this.wrapper.clientWidth, this.height = this.wrapper.clientHeight);
    });
    i(this, "onContentResize", () => {
      this.wrapper instanceof Window ? (this.scrollHeight = this.content.scrollHeight, this.scrollWidth = this.content.scrollWidth) : (this.scrollHeight = this.wrapper.scrollHeight, this.scrollWidth = this.wrapper.scrollWidth);
    });
    this.wrapper = s, this.content = t, e && (this.debouncedResize = B(this.resize, n), this.wrapper instanceof Window ? window.addEventListener("resize", this.debouncedResize) : (this.wrapperResizeObserver = new ResizeObserver(this.debouncedResize), this.wrapperResizeObserver.observe(this.wrapper)), this.contentResizeObserver = new ResizeObserver(this.debouncedResize), this.contentResizeObserver.observe(this.content)), this.resize();
  }
  destroy() {
    this.wrapperResizeObserver?.disconnect(), this.contentResizeObserver?.disconnect(), this.wrapper === window && this.debouncedResize && window.removeEventListener("resize", this.debouncedResize);
  }
  get limit() {
    return {
      x: this.scrollWidth - this.width,
      y: this.scrollHeight - this.height
    };
  }
}, H = class {
  constructor() {
    i(this, "events", {});
  }
  /**
  * Emit an event with the given data
  * @param event Event name
  * @param args Data to pass to the event handlers
  */
  emit(s, ...t) {
    const e = this.events[s] || [];
    for (let n = 0, l = e.length; n < l; n++) e[n]?.(...t);
  }
  /**
  * Add a callback to the event
  * @param event Event name
  * @param cb Callback function
  * @returns Unsubscribe function
  */
  on(s, t) {
    return this.events[s] ? this.events[s].push(t) : this.events[s] = [t], () => {
      this.events[s] = this.events[s]?.filter((e) => t !== e);
    };
  }
  /**
  * Remove a callback from the event
  * @param event Event name
  * @param callback Callback function
  */
  off(s, t) {
    this.events[s] = this.events[s]?.filter((e) => t !== e);
  }
  /**
  * Remove all event listeners and clean up
  */
  destroy() {
    this.events = {};
  }
};
const q = 100 / 6, b = { passive: !1 };
function _(s, t) {
  return s === 1 ? q : s === 2 ? t : 1;
}
var j = class {
  constructor(s, t = {
    wheelMultiplier: 1,
    touchMultiplier: 1
  }) {
    i(this, "element");
    i(this, "options");
    i(this, "touchStart", {
      x: 0,
      y: 0
    });
    i(this, "lastDelta", {
      x: 0,
      y: 0
    });
    i(this, "window", {
      width: 0,
      height: 0
    });
    i(this, "emitter", new H());
    /**
    * Event handler for 'touchstart' event
    *
    * @param event Touch event
    */
    i(this, "onTouchStart", (s) => {
      const { clientX: t, clientY: e } = s.targetTouches ? s.targetTouches[0] : s;
      this.touchStart.x = t, this.touchStart.y = e, this.lastDelta = {
        x: 0,
        y: 0
      }, this.emitter.emit("scroll", {
        deltaX: 0,
        deltaY: 0,
        event: s
      });
    });
    /** Event handler for 'touchmove' event */
    i(this, "onTouchMove", (s) => {
      const { clientX: t, clientY: e } = s.targetTouches ? s.targetTouches[0] : s, n = -(t - this.touchStart.x) * this.options.touchMultiplier, l = -(e - this.touchStart.y) * this.options.touchMultiplier;
      this.touchStart.x = t, this.touchStart.y = e, this.lastDelta = {
        x: n,
        y: l
      }, this.emitter.emit("scroll", {
        deltaX: n,
        deltaY: l,
        event: s
      });
    });
    i(this, "onTouchEnd", (s) => {
      this.emitter.emit("scroll", {
        deltaX: this.lastDelta.x,
        deltaY: this.lastDelta.y,
        event: s
      });
    });
    /** Event handler for 'wheel' event */
    i(this, "onWheel", (s) => {
      let { deltaX: t, deltaY: e, deltaMode: n } = s;
      const l = _(n, this.window.width), o = _(n, this.window.height);
      t *= l, e *= o, t *= this.options.wheelMultiplier, e *= this.options.wheelMultiplier, this.emitter.emit("scroll", {
        deltaX: t,
        deltaY: e,
        event: s
      });
    });
    i(this, "onWindowResize", () => {
      this.window = {
        width: window.innerWidth,
        height: window.innerHeight
      };
    });
    this.element = s, this.options = t, window.addEventListener("resize", this.onWindowResize), this.onWindowResize(), this.element.addEventListener("wheel", this.onWheel, b), this.element.addEventListener("touchstart", this.onTouchStart, b), this.element.addEventListener("touchmove", this.onTouchMove, b), this.element.addEventListener("touchend", this.onTouchEnd, b);
  }
  /**
  * Add an event listener for the given event and callback
  *
  * @param event Event name
  * @param callback Callback function
  */
  on(s, t) {
    return this.emitter.on(s, t);
  }
  /** Remove all event listeners and clean up */
  destroy() {
    this.emitter.destroy(), window.removeEventListener("resize", this.onWindowResize), this.element.removeEventListener("wheel", this.onWheel, b), this.element.removeEventListener("touchstart", this.onTouchStart, b), this.element.removeEventListener("touchmove", this.onTouchMove, b), this.element.removeEventListener("touchend", this.onTouchEnd, b);
  }
};
const M = (s) => Math.min(1, 1.001 - 2 ** (-10 * s)), z = /* @__PURE__ */ new WeakMap();
var Q = class W {
  constructor({ wrapper: t = window, content: e = document.documentElement, eventsTarget: n = t, smoothWheel: l = !0, syncTouch: o = !1, syncTouchLerp: a = 0.075, touchInertiaExponent: u = 1.7, duration: h, easing: f, lerp: S = 0.1, infinite: v = !1, orientation: g = "vertical", gestureOrientation: r = g === "horizontal" ? "both" : "vertical", touchMultiplier: m = 1, wheelMultiplier: c = 1, autoResize: w = !0, prevent: p, virtualScroll: y, overscroll: E = !0, autoRaf: d = !1, anchors: T = !1, autoToggle: L = !1, allowNestedScroll: N = !1, __experimental__naiveDimensions: I = !1, naiveDimensions: k = I, stopInertiaOnNavigate: x = !1, respectReducedMotion: D = !0 } = {}) {
    i(this, "_isScrolling", !1);
    i(this, "_isStopped", !1);
    i(this, "_isLocked", !1);
    i(this, "_isManuallyLocked", !1);
    i(this, "_preventNextNativeScrollEvent", !1);
    i(this, "_resetVelocityTimeout", null);
    i(this, "_rafId", null);
    i(this, "_isDraggingSelection", !1);
    i(this, "nestedInstances", /* @__PURE__ */ new Set());
    i(this, "_nestedSweepFrame", 0);
    i(this, "_adopter", null);
    i(this, "reducedMotionMediaQuery", window.matchMedia("(prefers-reduced-motion: reduce)"));
    /**
    * Whether or not the user is touching the screen
    */
    i(this, "isTouching");
    /**
    * Whether or not the device is running iOS
    */
    i(this, "isIos");
    /**
    * The time in ms since the lenis instance was created
    */
    i(this, "time", 0);
    /**
    * User data that will be forwarded through the scroll event
    *
    * @example
    * lenis.scrollTo(100, {
    *   userData: {
    *     foo: 'bar'
    *   }
    * })
    */
    i(this, "userData", {});
    /**
    * The last velocity of the scroll
    */
    i(this, "lastVelocity", 0);
    /**
    * The current velocity of the scroll
    */
    i(this, "velocity", 0);
    /**
    * The direction of the scroll
    */
    i(this, "direction", 0);
    /**
    * The options passed to the lenis instance
    */
    i(this, "options");
    /**
    * The target scroll value
    */
    i(this, "targetScroll");
    /**
    * The animated scroll value
    */
    i(this, "animatedScroll");
    i(this, "animate", new F());
    i(this, "emitter", new H());
    i(this, "dimensions");
    i(this, "virtualScroll");
    i(this, "onScrollEnd", (t) => {
      t instanceof CustomEvent || (this.isScrolling === "smooth" || this.isScrolling === !1) && t.stopPropagation();
    });
    i(this, "dispatchScrollendEvent", () => {
      this.options.wrapper.dispatchEvent(new CustomEvent("scrollend", {
        bubbles: this.options.wrapper === window,
        detail: { lenisScrollEnd: !0 }
      }));
    });
    i(this, "onTransitionEnd", (t) => {
      t.propertyName?.includes("overflow") && t.target === this.rootElement && this.checkOverflow();
    });
    i(this, "onClick", (t) => {
      const e = t.composedPath().filter((l) => l instanceof HTMLAnchorElement && l.href).map((l) => new URL(l.href)), n = new URL(window.location.href);
      if (this.options.anchors) {
        const l = e.find((o) => n.host === o.host && n.pathname === o.pathname && o.hash);
        if (l) {
          const o = typeof this.options.anchors == "object" && this.options.anchors ? this.options.anchors : void 0, a = decodeURIComponent(l.hash);
          this.scrollTo(a, o);
          return;
        }
      }
      if (this.options.stopInertiaOnNavigate && e.some((l) => n.host === l.host && n.pathname !== l.pathname)) {
        this.internalReset();
        return;
      }
    });
    i(this, "onPointerDown", (t) => {
      t.button === 1 && this.internalReset();
    });
    i(this, "onVirtualScroll", (t) => {
      if (typeof this.options.virtualScroll == "function" && this.options.virtualScroll(t) === !1) return;
      const { deltaX: e, deltaY: n, event: l } = t;
      if (this.emitter.emit("virtual-scroll", {
        deltaX: e,
        deltaY: n,
        event: l
      }), l.ctrlKey || l.lenisStopPropagation) return;
      const o = l.type.includes("touch"), a = l.type.includes("wheel");
      if (o && this.isIos && (l.type === "touchstart" && (this._isDraggingSelection = this.isTouchOnSelectionHandle(l)), this._isDraggingSelection)) {
        l.type === "touchend" && (this._isDraggingSelection = !1);
        return;
      }
      this.isTouching = l.type === "touchstart" || l.type === "touchmove";
      const u = e === 0 && n === 0;
      if (this.options.syncTouch && o && l.type === "touchstart" && u && !this.isStopped && !this.isLocked) {
        this.internalReset();
        return;
      }
      const h = this.options.gestureOrientation === "vertical" && n === 0 || this.options.gestureOrientation === "horizontal" && e === 0, f = this.options.allowNestedScroll === "smooth";
      if (u || h && !f) return;
      const S = Math.abs(e) >= Math.abs(n) ? "horizontal" : "vertical";
      if (this._adopter && S !== (this.isHorizontal ? "horizontal" : "vertical")) return;
      let v = l.composedPath();
      v = v.slice(0, v.indexOf(this.rootElement));
      const g = this.options.prevent, r = (d) => typeof g == "function" && g?.(d) || d.hasAttribute?.("data-lenis-prevent") || S === "vertical" && d.hasAttribute?.("data-lenis-prevent-vertical") || S === "horizontal" && d.hasAttribute?.("data-lenis-prevent-horizontal") || o && d.hasAttribute?.("data-lenis-prevent-touch") || a && d.hasAttribute?.("data-lenis-prevent-wheel"), m = v.find((d) => d instanceof HTMLElement && (r(d) || this.options.allowNestedScroll && this.hasNestedScroll(d, {
        deltaX: e,
        deltaY: n
      })));
      if (m) {
        f && (a && this.options.smoothWheel || o && this.options.syncTouch) && !v.slice(v.indexOf(m)).some((d) => d instanceof HTMLElement && r(d)) && this.isNestedAdoptable(m) && this.adoptNestedScroller(m, t);
        return;
      }
      if (h) return;
      const c = this.options.syncTouch && o || this.options.smoothWheel && a, w = !c && l.type === "touchmove" && !l.cancelable;
      if (this.isStopped || this.isLocked && !w) {
        l.cancelable && l.preventDefault();
        return;
      }
      if (!c) {
        this.isScrolling = "native", this.isLocked = !1, this.animate.stop(), this.settleNativeScrollLater(), l.lenisStopPropagation = !0;
        return;
      }
      let p = n;
      this.options.gestureOrientation === "both" ? p = Math.abs(n) > Math.abs(e) ? n : e : this.options.gestureOrientation === "horizontal" && (p = e), (!this.options.overscroll || this.options.infinite || this.options.wrapper !== window && this.limit > 0 && (this.animatedScroll > 0 && this.animatedScroll < this.limit || this.animatedScroll === 0 && (this._adopter ? p : n) > 0 || this.animatedScroll === this.limit && (this._adopter ? p : n) < 0)) && (l.lenisStopPropagation = !0), l.cancelable && l.preventDefault();
      const y = o && this.options.syncTouch, E = o && l.type === "touchend";
      E && (p = Math.sign(p) * Math.abs(this.velocity) ** this.options.touchInertiaExponent), this.scrollTo(this.targetScroll + p, {
        programmatic: !1,
        ...y ? { lerp: E ? this.options.syncTouchLerp : 1 } : {
          lerp: this.options.lerp,
          duration: this.options.duration,
          easing: this.options.easing
        }
      });
    });
    i(this, "onNativeScroll", () => {
      if (this._resetVelocityTimeout !== null && (clearTimeout(this._resetVelocityTimeout), this._resetVelocityTimeout = null), this._preventNextNativeScrollEvent) {
        this._preventNextNativeScrollEvent = !1;
        return;
      }
      if (this.isScrolling === !1 || this.isScrolling === "native") {
        const t = this.animatedScroll;
        this.animatedScroll = this.targetScroll = this.actualScroll, this.lastVelocity = this.velocity, this.velocity = this.animatedScroll - t, this.direction = Math.sign(this.animatedScroll - t), this.isStopped || (this.isScrolling = "native"), this.emit(), this.settleNativeScrollLater();
      }
    });
    /**
    * RequestAnimationFrame for lenis
    *
    * @param time The time in ms from an external clock like `requestAnimationFrame` or Tempus
    */
    i(this, "raf", (t) => {
      const e = this.time || t;
      if (this.time = t, this.animate.advance((t - e) * 1e-3), this.nestedInstances.size > 0) {
        for (const n of this.nestedInstances)
          n.time = e, n.raf(t);
        ++this._nestedSweepFrame >= 60 && (this._nestedSweepFrame = 0, this.sweepNestedInstances());
      }
      this.options.autoRaf && (this._rafId = this.isAnimating ? requestAnimationFrame(this.raf) : null);
    });
    window.lenisVersion = R, window.lenis || (window.lenis = {}), window.lenis.version = R, g === "horizontal" && (window.lenis.horizontal = !0), o === !0 && (window.lenis.touch = !0), this.isIos = /(iPad|iPhone|iPod)/g.test(navigator.userAgent), (!t || t === document.documentElement) && (t = window), typeof h == "number" && typeof f != "function" ? f = M : typeof f == "function" && typeof h != "number" && (h = 1), this.options = {
      wrapper: t,
      content: e,
      eventsTarget: n,
      smoothWheel: l,
      syncTouch: o,
      syncTouchLerp: a,
      touchInertiaExponent: u,
      duration: h,
      easing: f,
      lerp: S,
      infinite: v,
      gestureOrientation: r,
      orientation: g,
      touchMultiplier: m,
      wheelMultiplier: c,
      autoResize: w,
      prevent: p,
      virtualScroll: y,
      overscroll: E,
      autoRaf: d,
      anchors: T,
      autoToggle: L,
      allowNestedScroll: N,
      naiveDimensions: k,
      stopInertiaOnNavigate: x,
      respectReducedMotion: D
    }, this.dimensions = new U(t, e, { autoResize: w }), this.updateClassName(), this.targetScroll = this.animatedScroll = this.actualScroll, this.options.wrapper.addEventListener("scroll", this.onNativeScroll), this.options.wrapper.addEventListener("scrollend", this.onScrollEnd, { capture: !0 }), (this.options.anchors || this.options.stopInertiaOnNavigate) && this.options.wrapper.addEventListener("click", this.onClick), this.options.wrapper.addEventListener("pointerdown", this.onPointerDown), this.virtualScroll = new j(n, {
      touchMultiplier: m,
      wheelMultiplier: c
    }), this.virtualScroll.on("scroll", this.onVirtualScroll), this.options.autoToggle && (this.checkOverflow(), this.rootElement.addEventListener("transitionend", this.onTransitionEnd)), z.set(this.rootElement, this);
  }
  /**
  * The Lenis instance mounted on `element`, created manually or adopted via
  * `allowNestedScroll: 'smooth'`, if any
  *
  * @param element The wrapper element (use `document.documentElement` for the window instance)
  */
  static get(t) {
    return z.get(t);
  }
  /**
  * Destroy the lenis instance, remove all event listeners and clean up the class name
  */
  destroy() {
    for (const t of this.nestedInstances) t.destroy();
    this.nestedInstances.clear(), z.get(this.rootElement) === this && z.delete(this.rootElement), this.emitter.destroy(), this._resetVelocityTimeout !== null && (clearTimeout(this._resetVelocityTimeout), this._resetVelocityTimeout = null), this.options.wrapper.removeEventListener("scroll", this.onNativeScroll), this.options.wrapper.removeEventListener("scrollend", this.onScrollEnd, { capture: !0 }), this.options.wrapper.removeEventListener("pointerdown", this.onPointerDown), (this.options.anchors || this.options.stopInertiaOnNavigate) && this.options.wrapper.removeEventListener("click", this.onClick), this.options.autoToggle && this.rootElement.removeEventListener("transitionend", this.onTransitionEnd), this.virtualScroll.destroy(), this.dimensions.destroy(), this.cleanUpClassName(), this._rafId && cancelAnimationFrame(this._rafId);
  }
  on(t, e) {
    return this.emitter.on(t, e);
  }
  off(t, e) {
    return this.emitter.off(t, e);
  }
  get overflow() {
    const t = this.isHorizontal ? "overflow-x" : "overflow-y";
    return getComputedStyle(this.rootElement)[t];
  }
  checkOverflow() {
    ["hidden", "clip"].includes(this.overflow) ? this.internalStop() : this.internalStart();
  }
  setScroll(t) {
    this.isHorizontal ? this.options.wrapper.scrollTo({
      left: t,
      behavior: "instant"
    }) : this.options.wrapper.scrollTo({
      top: t,
      behavior: "instant"
    });
  }
  isTouchOnSelectionHandle(t) {
    const e = window.getSelection();
    if (!e || e.isCollapsed || e.rangeCount === 0) return !1;
    const n = t.targetTouches[0] ?? t.changedTouches[0];
    if (!n) return !1;
    const l = e.getRangeAt(0).getClientRects();
    if (l.length === 0) return !1;
    const o = l[0], a = l[l.length - 1], u = 40, h = Math.hypot(n.clientX - o.left, n.clientY - o.top) <= u, f = Math.hypot(n.clientX - a.right, n.clientY - a.bottom) <= u;
    return h || f;
  }
  /**
  * Force lenis to recalculate the dimensions
  */
  resize() {
    this.sweepNestedInstances(), this.dimensions.resize(), this.animatedScroll = this.targetScroll = this.actualScroll, this.emit();
  }
  emit() {
    this.emitter.emit("scroll", this);
  }
  /**
  * End a native scroll 400ms after the last native scroll event or
  * non-smoothed gesture
  */
  settleNativeScrollLater() {
    this._resetVelocityTimeout !== null && clearTimeout(this._resetVelocityTimeout), this._resetVelocityTimeout = setTimeout(() => {
      this._resetVelocityTimeout = null, this.isScrolling !== "smooth" && (this.isScrolling === !1 && this.velocity === 0 || (this.lastVelocity = this.velocity, this.velocity = 0, this.isScrolling = !1, this.emit()));
    }, 400);
  }
  internalReset() {
    this.isLocked = !1, this.isScrolling = !1, this.animatedScroll = this.targetScroll = this.actualScroll, this.lastVelocity = this.velocity = 0, this.animate.stop();
  }
  /**
  * Stop the current scroll animation where it is and sync Lenis to the page
  *
  * Call it before something else scrolls the page, like a client-side router
  * on navigation, so Lenis doesn't carry on toward its previous target.
  */
  reset() {
    this.internalReset(), this.emit();
  }
  /**
  * Start lenis scroll after it has been stopped
  */
  start() {
    if (this.isStopped) {
      if (this.options.autoToggle) {
        this.rootElement.style.removeProperty("overflow");
        return;
      }
      this.internalStart();
    }
  }
  internalStart() {
    this.isStopped && (this.internalReset(), this.isStopped = !1, this.emit());
  }
  /**
  * Stop lenis scroll
  */
  stop() {
    if (!this.isStopped) {
      if (this.options.autoToggle) {
        this.rootElement.style.setProperty("overflow", "clip");
        return;
      }
      this.internalStop();
    }
  }
  internalStop() {
    this.isStopped || (this.internalReset(), this.isStopped = !0, this.emit());
  }
  /**
  * Block wheel and touch gestures until `unlock()`, like
  * `scrollTo(target, { lock: true })` does for the length of its scroll
  *
  * Unlike `stop()`, the page stays scrollable: `scrollTo` and native scrolling
  * (keyboard, scrollbar, a native touch pan already under way) still run.
  */
  lock() {
    this._isManuallyLocked = !0, this.updateClassName();
  }
  /**
  * Release the lock
  */
  unlock() {
    this._isManuallyLocked = !1, this._isLocked = !1, this.updateClassName();
  }
  /** Whether this instance or one it adopted has an animation running */
  get isAnimating() {
    if (this.animate.isRunning) return !0;
    for (const t of this.nestedInstances) if (t.isAnimating) return !0;
    return !1;
  }
  /** Start the `autoRaf` loop if it is idle */
  startRaf() {
    if (this._adopter) return this._adopter.startRaf();
    !this.options.autoRaf || this._rafId !== null || (this._rafId = requestAnimationFrame((t) => {
      this.time = t - 1e3 / 60, this.raf(t);
    }));
  }
  /**
  * Scroll to a target value
  *
  * @param target The target value to scroll to
  * @param options The options for the scroll
  *
  * @example
  * lenis.scrollTo(100, {
  *   offset: 100,
  *   duration: 1,
  *   easing: (t) => 1 - Math.cos((t * Math.PI) / 2),
  *   lerp: 0.1,
  *   onStart: () => {
  *     console.log('onStart')
  *   },
  *   onComplete: () => {
  *     console.log('onComplete')
  *   },
  * })
  */
  scrollTo(t, { offset: e = 0, immediate: n = !1, lock: l = !1, programmatic: o = !0, lerp: a = o ? this.options.lerp : void 0, duration: u = o ? this.options.duration : void 0, easing: h = o ? this.options.easing : void 0, onStart: f, onComplete: S, force: v = !1, userData: g } = {}) {
    if (this.prefersReducedMotion && (o ? n = !0 : (a = 1, u = void 0, h = void 0)), (this.isStopped || this._isLocked) && !v) return;
    let r = t, m = e;
    if (typeof r == "string" && [
      "top",
      "left",
      "start",
      "#"
    ].includes(r)) r = 0;
    else if (typeof r == "string" && [
      "bottom",
      "right",
      "end"
    ].includes(r)) r = this.limit;
    else {
      let c = null;
      if (typeof r == "string" ? (c = r.startsWith("#") ? document.getElementById(r.slice(1)) : document.querySelector(r), c || (r === "#top" ? r = 0 : console.warn("Lenis: Target not found", r))) : r instanceof Element && (c = r), c) {
        if (this.options.wrapper !== window) {
          const T = this.rootElement.getBoundingClientRect();
          m -= this.isHorizontal ? T.left : T.top;
        }
        const w = c.getBoundingClientRect(), p = getComputedStyle(c), y = this.isHorizontal ? Number.parseFloat(p.scrollMarginLeft) : Number.parseFloat(p.scrollMarginTop), E = getComputedStyle(this.rootElement), d = this.isHorizontal ? Number.parseFloat(E.scrollPaddingLeft) : Number.parseFloat(E.scrollPaddingTop);
        r = (this.isHorizontal ? w.left : w.top) + this.animatedScroll - (Number.isNaN(y) ? 0 : y) - (Number.isNaN(d) ? 0 : d);
      }
    }
    if (typeof r == "number") {
      if (r += m, this.options.infinite) {
        if (o) {
          this.targetScroll = this.animatedScroll = this.scroll;
          const c = r - this.animatedScroll;
          c > this.limit / 2 ? r -= this.limit : c < -this.limit / 2 && (r += this.limit);
        }
      } else r = O(0, r, this.limit);
      if (r === this.targetScroll) {
        f?.(this), S?.(this);
        return;
      }
      if (this.userData = g ?? {}, n) {
        this.animatedScroll = this.targetScroll = r, this.setScroll(this.scroll), this.internalReset(), this.preventNextNativeScrollEvent(), this.emit(), S?.(this), this.userData = {}, requestAnimationFrame(() => {
          this.dispatchScrollendEvent();
        });
        return;
      }
      o || (this.targetScroll = r), typeof u == "number" && typeof h != "function" ? h = M : typeof h == "function" && typeof u != "number" && (u = 1), this.animate.fromTo(this.animatedScroll, r, {
        duration: u,
        easing: h,
        lerp: a,
        onStart: () => {
          l && (this.isLocked = !0), this.isScrolling = "smooth", f?.(this);
        },
        onUpdate: (c, w) => {
          this.isScrolling = "smooth", this.lastVelocity = this.velocity, this.velocity = c - this.animatedScroll, this.direction = Math.sign(this.velocity), this.animatedScroll = c, this.setScroll(this.scroll), o && (this.targetScroll = c), w || this.emit(), w && (this.internalReset(), this.emit(), S?.(this), this.userData = {}, requestAnimationFrame(() => {
            this.dispatchScrollendEvent();
          }), this.preventNextNativeScrollEvent());
        }
      }), this.startRaf();
    }
  }
  preventNextNativeScrollEvent() {
    this._preventNextNativeScrollEvent = !0, requestAnimationFrame(() => {
      this._preventNextNativeScrollEvent = !1;
    });
  }
  /**
  * Destroy adopted instances whose element left the DOM. `destroy` cascades,
  * so the adopted instances of an unmounted subtree go with it.
  */
  sweepNestedInstances() {
    for (const t of this.nestedInstances) t.rootElement.isConnected || (this.nestedInstances.delete(t), t.destroy());
  }
  /** Whether a nested scroller can be adopted by `allowNestedScroll: 'smooth'` */
  isNestedAdoptable(t) {
    return !(z.has(t) || t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement || t instanceof HTMLSelectElement || t.isContentEditable);
  }
  /**
  * `allowNestedScroll: 'smooth'`: mount a Lenis instance on the nested scroller
  * the user just scrolled, with this instance's config (including
  * `allowNestedScroll`, so it recurses), and hand it the in-flight gesture.
  * The child is advanced by this instance's raf and destroyed with it.
  */
  adoptNestedScroller(t, e) {
    const n = getComputedStyle(t), l = [
      "auto",
      "overlay",
      "scroll"
    ].includes(n.overflowX) && t.scrollWidth > t.clientWidth, o = [
      "auto",
      "overlay",
      "scroll"
    ].includes(n.overflowY) && t.scrollHeight > t.clientHeight, a = l && !o ? "horizontal" : "vertical", u = window.lenis?.horizontal, h = new W({
      wrapper: t,
      content: t.firstElementChild ?? t,
      eventsTarget: t,
      orientation: a,
      gestureOrientation: a,
      smoothWheel: this.options.smoothWheel,
      syncTouch: this.options.syncTouch,
      syncTouchLerp: this.options.syncTouchLerp,
      touchInertiaExponent: this.options.touchInertiaExponent,
      duration: this.options.duration,
      easing: this.options.easing,
      lerp: this.options.lerp,
      touchMultiplier: this.options.touchMultiplier,
      wheelMultiplier: this.options.wheelMultiplier,
      autoResize: this.options.autoResize,
      prevent: this.options.prevent,
      overscroll: this.options.overscroll,
      allowNestedScroll: this.options.allowNestedScroll,
      naiveDimensions: this.options.naiveDimensions,
      respectReducedMotion: this.options.respectReducedMotion,
      infinite: !1,
      anchors: !1,
      autoToggle: !1,
      stopInertiaOnNavigate: !1,
      autoRaf: !1
    });
    h._adopter = this, window.lenis && (window.lenis.horizontal = u), this.nestedInstances.add(h), e.event.type.includes("touch") && (h.virtualScroll.touchStart.x = this.virtualScroll.touchStart.x, h.virtualScroll.touchStart.y = this.virtualScroll.touchStart.y, h.virtualScroll.lastDelta.x = this.virtualScroll.lastDelta.x, h.virtualScroll.lastDelta.y = this.virtualScroll.lastDelta.y), h.onVirtualScroll(e);
  }
  hasNestedScroll(t, { deltaX: e, deltaY: n }) {
    const l = Date.now();
    t._lenis || (t._lenis = {});
    const o = t._lenis;
    let a, u, h, f, S, v, g, r, m, c;
    if (l - (o.time ?? 0) > 2e3) {
      o.time = Date.now();
      const N = window.getComputedStyle(t);
      if (o.computedStyle = N, a = [
        "auto",
        "overlay",
        "scroll"
      ].includes(N.overflowX), u = [
        "auto",
        "overlay",
        "scroll"
      ].includes(N.overflowY), S = ["auto"].includes(N.overscrollBehaviorX), v = ["auto"].includes(N.overscrollBehaviorY), o.hasOverflowX = a, o.hasOverflowY = u, !(a || u)) return !1;
      g = t.scrollWidth, r = t.scrollHeight, m = t.clientWidth, c = t.clientHeight, h = g > m, f = r > c, o.isScrollableX = h, o.isScrollableY = f, o.scrollWidth = g, o.scrollHeight = r, o.clientWidth = m, o.clientHeight = c, o.hasOverscrollBehaviorX = S, o.hasOverscrollBehaviorY = v;
    } else
      h = o.isScrollableX, f = o.isScrollableY, a = o.hasOverflowX, u = o.hasOverflowY, g = o.scrollWidth, r = o.scrollHeight, m = o.clientWidth, c = o.clientHeight, S = o.hasOverscrollBehaviorX, v = o.hasOverscrollBehaviorY;
    if (!(a && h || u && f)) return !1;
    const w = Math.abs(e) >= Math.abs(n) ? "horizontal" : "vertical";
    let p, y, E, d, T, L;
    if (w === "horizontal")
      p = Math.round(t.scrollLeft), y = g - m, E = e, d = a, T = h, L = S;
    else if (w === "vertical")
      p = Math.round(t.scrollTop), y = r - c, E = n, d = u, T = f, L = v;
    else return !1;
    return !L && (p >= y || p <= 0) ? !0 : (E > 0 ? p < y : p > 0) && d && T;
  }
  /**
  * The root element on which lenis is instanced
  */
  get rootElement() {
    return this.options.wrapper === window ? document.documentElement : this.options.wrapper;
  }
  /**
  * The limit which is the maximum scroll value
  */
  get limit() {
    return this.options.naiveDimensions ? this.isHorizontal ? this.rootElement.scrollWidth - this.rootElement.clientWidth : this.rootElement.scrollHeight - this.rootElement.clientHeight : this.dimensions.limit[this.isHorizontal ? "x" : "y"];
  }
  /**
  * Whether or not the scroll is horizontal
  */
  get isHorizontal() {
    return this.options.orientation === "horizontal";
  }
  /**
  * The actual scroll value
  */
  get actualScroll() {
    const t = this.options.wrapper;
    return this.isHorizontal ? t.scrollX ?? t.scrollLeft : t.scrollY ?? t.scrollTop;
  }
  /**
  * The current scroll value
  */
  get scroll() {
    return this.options.infinite ? Y(this.animatedScroll, this.limit) : this.animatedScroll;
  }
  /**
  * The progress of the scroll relative to the limit
  */
  get progress() {
    return this.limit === 0 ? 1 : this.scroll / this.limit;
  }
  /**
  * Current scroll state
  */
  get isScrolling() {
    return this._isScrolling;
  }
  set isScrolling(t) {
    this._isScrolling !== t && (this._isScrolling = t, this.updateClassName());
  }
  /**
  * Check if lenis is stopped
  */
  get isStopped() {
    return this._isStopped;
  }
  set isStopped(t) {
    this._isStopped !== t && (this._isStopped = t, this.updateClassName());
  }
  /**
  * Check if lenis is locked
  */
  get isLocked() {
    return this._isLocked || this._isManuallyLocked;
  }
  set isLocked(t) {
    this._isLocked !== t && (this._isLocked = t, this.updateClassName());
  }
  /**
  * Check if lenis is smooth scrolling
  */
  get isSmooth() {
    return this.isScrolling === "smooth";
  }
  /**
  * Whether the user prefers reduced motion and lenis is honoring it (see `respectReducedMotion` option)
  */
  get prefersReducedMotion() {
    return this.options.respectReducedMotion && this.reducedMotionMediaQuery.matches;
  }
  /**
  * The class name applied to the wrapper element
  */
  get className() {
    let t = "lenis";
    return this.options.autoToggle && (t += " lenis-autoToggle"), this.isStopped && (t += " lenis-stopped"), this.isLocked && (t += " lenis-locked"), this.isScrolling && (t += " lenis-scrolling"), this.isScrolling === "smooth" && (t += " lenis-smooth"), t;
  }
  updateClassName() {
    this.cleanUpClassName(), this.className.split(" ").forEach((t) => {
      this.rootElement.classList.add(t);
    });
  }
  cleanUpClassName() {
    for (const t of Array.from(this.rootElement.classList)) (t === "lenis" || t.startsWith("lenis-")) && this.rootElement.classList.remove(t);
  }
};
export {
  Q as default
};

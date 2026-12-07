import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeScrollProgress,
  shouldAutoHideNavbar,
  createNavbarActivityController,
} from './navbarVisibility.js';

function createFakeClock() {
  let nextId = 1;
  let now = 0;
  const timers = new Map();

  return {
    schedule(fn, ms) {
      const id = nextId++;
      timers.set(id, { fn, runAt: now + ms });
      return id;
    },
    clear(id) {
      timers.delete(id);
    },
    advance(ms) {
      now += ms;
      for (const [id, entry] of [...timers.entries()]) {
        if (entry.runAt <= now) {
          timers.delete(id);
          entry.fn();
        }
      }
    },
    pendingCount() {
      return timers.size;
    },
  };
}

test('computeScrollProgress clamps cleanly between 0 and 1', () => {
  assert.equal(computeScrollProgress(0, 2000, 900), 0);
  assert.equal(computeScrollProgress(550, 2000, 900), 0.5);
  assert.equal(computeScrollProgress(1100, 2000, 900), 1);
  assert.equal(computeScrollProgress(1500, 2000, 900), 1);
  assert.equal(computeScrollProgress(200, 800, 900), 0);
});

test('shouldAutoHideNavbar prevents hiding at top or during interaction', () => {
  assert.equal(shouldAutoHideNavbar({ scrollY: 0 }), false);
  assert.equal(shouldAutoHideNavbar({ scrollY: 48 }), false);
  assert.equal(shouldAutoHideNavbar({ scrollY: 49 }), true);
  assert.equal(shouldAutoHideNavbar({ scrollY: 400, isHovered: true }), false);
  assert.equal(shouldAutoHideNavbar({ scrollY: 400, isFocusedWithin: true }), false);
  assert.equal(shouldAutoHideNavbar({ scrollY: 400, menuOpen: true }), false);
});

test('navbar stays visible at top of page indefinitely', () => {
  const clock = createFakeClock();
  const ctrl = createNavbarActivityController({
    delayMs: 2600,
    topThreshold: 48,
    scheduleTimeout: clock.schedule,
    clearScheduledTimeout: clock.clear,
  });

  ctrl.handleScroll(0);
  ctrl.handleScroll(24);
  clock.advance(10000);

  assert.equal(ctrl.getState().isHidden, false);
  assert.equal(ctrl.getState().isScrolled, false);
  assert.equal(clock.pendingCount(), 0);
});

test('navbar stays visible while scrolling up/down, auto-hides after inactivity, and reappears on scroll', () => {
  const clock = createFakeClock();
  const ctrl = createNavbarActivityController({
    delayMs: 2600,
    topThreshold: 48,
    scheduleTimeout: clock.schedule,
    clearScheduledTimeout: clock.clear,
  });

  // Scroll down past threshold -> stays visible while actively scrolling
  ctrl.handleScroll(300);
  assert.equal(ctrl.getState().isHidden, false);
  assert.equal(ctrl.getState().isScrolled, true);

  // Keep scrolling down & up every 1.5s -> never hides while active
  clock.advance(1500);
  ctrl.handleScroll(520);
  assert.equal(ctrl.getState().isHidden, false);

  clock.advance(1500);
  ctrl.handleScroll(410);
  assert.equal(ctrl.getState().isHidden, false);

  // Stop scrolling -> still visible just before delay, hides after delay
  clock.advance(2599);
  assert.equal(ctrl.getState().isHidden, false);
  clock.advance(1);
  assert.equal(ctrl.getState().isHidden, true);

  // Scroll down again -> reappears immediately
  ctrl.handleScroll(600);
  assert.equal(ctrl.getState().isHidden, false);

  // Wait for inactivity -> hides again
  clock.advance(2600);
  assert.equal(ctrl.getState().isHidden, true);

  // Scroll up -> reappears immediately
  ctrl.handleScroll(450);
  assert.equal(ctrl.getState().isHidden, false);

  // Return to top -> stays visible permanently
  ctrl.handleScroll(10);
  clock.advance(10000);
  assert.equal(ctrl.getState().isHidden, false);
  assert.equal(ctrl.getState().isScrolled, false);
});

test('navbar pauses auto-hide while hovered or menu is open and resumes when released', () => {
  const clock = createFakeClock();
  const ctrl = createNavbarActivityController({
    delayMs: 2600,
    topThreshold: 48,
    scheduleTimeout: clock.schedule,
    clearScheduledTimeout: clock.clear,
  });

  ctrl.handleScroll(500);
  ctrl.setInteraction({ isHovered: true });
  clock.advance(8000);
  assert.equal(ctrl.getState().isHidden, false);

  // Leaving hover starts the inactivity countdown again
  ctrl.setInteraction({ isHovered: false });
  clock.advance(2599);
  assert.equal(ctrl.getState().isHidden, false);
  clock.advance(1);
  assert.equal(ctrl.getState().isHidden, true);
});

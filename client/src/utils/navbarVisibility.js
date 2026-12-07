export const TOP_ZONE_THRESHOLD = 48;
export const IDLE_HIDE_DELAY_MS = 2600;

export function computeScrollProgress(scrollY, scrollHeight, innerHeight) {
  const maxScroll = Math.max(0, Number(scrollHeight || 0) - Number(innerHeight || 0));
  if (maxScroll <= 0) return 0;
  const ratio = Number(scrollY || 0) / maxScroll;
  return Math.max(0, Math.min(1, ratio));
}

export function shouldAutoHideNavbar({
  scrollY = 0,
  isHovered = false,
  isFocusedWithin = false,
  menuOpen = false,
  topThreshold = TOP_ZONE_THRESHOLD,
} = {}) {
  if (Number(scrollY) <= topThreshold) return false;
  if (isHovered || isFocusedWithin || menuOpen) return false;
  return true;
}

/**
 * Pure, timer-injectable state controller for dynamic navbar visibility:
 * - Always visible at top of page (scrollY <= topThreshold)
 * - Always visible while actively scrolling (both up and down)
 * - Auto-hides after `delayMs` of inactivity once scrolled past topThreshold
 * - Immediately reappears on any scroll movement (up or down)
 * - Stays visible while hovered, keyboard-focused, or mobile menu is open
 */
export function createNavbarActivityController({
  delayMs = IDLE_HIDE_DELAY_MS,
  topThreshold = TOP_ZONE_THRESHOLD,
  scheduleTimeout = (fn, ms) => setTimeout(fn, ms),
  clearScheduledTimeout = (id) => clearTimeout(id),
  onChange = () => {},
} = {}) {
  let timerId = null;
  let state = {
    scrollY: 0,
    isScrolled: false,
    isHidden: false,
    isHovered: false,
    isFocusedWithin: false,
    menuOpen: false,
  };

  const clearTimer = () => {
    if (timerId !== null) {
      clearScheduledTimeout(timerId);
      timerId = null;
    }
  };

  const emit = () => {
    onChange({ ...state });
  };

  const armHideTimer = () => {
    clearTimer();
    if (
      shouldAutoHideNavbar({
        scrollY: state.scrollY,
        isHovered: state.isHovered,
        isFocusedWithin: state.isFocusedWithin,
        menuOpen: state.menuOpen,
        topThreshold,
      })
    ) {
      timerId = scheduleTimeout(() => {
        timerId = null;
        if (
          shouldAutoHideNavbar({
            scrollY: state.scrollY,
            isHovered: state.isHovered,
            isFocusedWithin: state.isFocusedWithin,
            menuOpen: state.menuOpen,
            topThreshold,
          })
        ) {
          state = { ...state, isHidden: true };
          emit();
        }
      }, delayMs);
    }
  };

  const handleScroll = (nextScrollY) => {
    const scrollY = Math.max(0, Number(nextScrollY) || 0);
    const isScrolled = scrollY > topThreshold;

    // Any scroll activity (up or down) keeps/reveals the navbar immediately
    state = {
      ...state,
      scrollY,
      isScrolled,
      isHidden: false,
    };
    emit();

    if (isScrolled) {
      armHideTimer();
    } else {
      clearTimer();
    }
  };

  const setInteraction = (patch) => {
    state = { ...state, ...patch };
    const interacting = state.isHovered || state.isFocusedWithin || state.menuOpen;

    if (interacting) {
      clearTimer();
      if (state.isHidden) {
        state = { ...state, isHidden: false };
      }
      emit();
      return;
    }

    emit();
    if (state.isScrolled) {
      armHideTimer();
    }
  };

  const resetToTop = () => {
    clearTimer();
    state = {
      ...state,
      scrollY: 0,
      isScrolled: false,
      isHidden: false,
    };
    emit();
  };

  const destroy = () => {
    clearTimer();
  };

  const getState = () => ({ ...state });

  return {
    handleScroll,
    setInteraction,
    resetToTop,
    destroy,
    getState,
  };
}

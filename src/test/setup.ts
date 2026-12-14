// jsdom lacks some browser APIs the app touches at import time.
if (!('matchMedia' in window)) {
  // @ts-expect-error minimal stub
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
}

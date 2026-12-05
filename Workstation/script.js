/* Workstation page module.
   The shared page loader calls init() after injecting index.html
   and calls destroy() before leaving this page. */

let cleanup = null;

export function init() {
  // Initialize Workstation-specific behavior here.
  cleanup = () => {};
}

export function destroy() {
  if (cleanup) {
    cleanup();
    cleanup = null;
  }
}

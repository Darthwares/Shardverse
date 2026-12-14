// Use MouseEvents. Pointerdown/up only report the first and last button
// transitions, which misses a chord formed without moving the pointer.
export function mouseGesture() {
  let start,
    dragging = false;
  return {
    down(e) {
      if (!start)
        start = {
          x: e.clientX,
          y: e.clientY,
          button: e.button,
          element: e.target,
        };
      if ((e.buttons & 3) === 3) dragging = true;
      return dragging;
    },
    move(e) {
      if (start && Math.hypot(e.clientX - start.x, e.clientY - start.y) > 4)
        dragging = true;
      return dragging;
    },
    up(e) {
      if (e.buttons & 3) return;
      const click =
        !dragging &&
        start?.button === e.button &&
        Math.hypot(e.clientX - start.x, e.clientY - start.y) <= 4
          ? start
          : null;
      this.clear();
      return click;
    },
    clear() {
      start = null;
      dragging = false;
    },
  };
}

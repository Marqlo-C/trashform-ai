/** Fire a ripple across the dot background from a point (see DotField). */
export function ripple(x: number, y: number, strength = 1) {
  window.dispatchEvent(new CustomEvent('trashform:ripple', { detail: { x, y, strength } }));
}

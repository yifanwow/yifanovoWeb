// Phones show and hide the address bar while scrolling, which changes window.innerHeight by roughly 50–120px.
// The fixed, full-screen visuals (clock, code layer, mist) are sized to the tallest viewport — as if the bar were
// hidden — and are only rebuilt when the screen grows past the tallest it has been, so nothing jumps mid-scroll.
// Page sections read --vh, which on phones and tablets only ever grows too (the script at the top of index.html).

let probe = null;
// The viewport height with the address bar hidden (CSS 100lvh), never less than the current one.
export function screenHeight() {
  if (!probe) {
    probe = document.createElement('div');
    probe.setAttribute('aria-hidden', 'true');
    probe.style.cssText = 'position:fixed;left:0;top:0;width:0;height:100vh;height:100lvh;visibility:hidden;pointer-events:none';
    document.body.append(probe);
  }
  const held = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--vh')) * 100 || 0;
  return Math.max(probe.offsetHeight || 0, innerHeight, held);
}

// Calls fn on real resizes only: any width change (rotation, window resize), or any change with a mouse. On touch
// screens a change of height alone counts only when the screen is taller than it has been (a bar folding away for
// the first time, in a browser whose largest viewport follows it), once it has settled; a smaller one is ignored.
export function onResize(fn, { signal } = {}) {
  let w = innerWidth, tallest = innerHeight, wait = 0;
  const handler = () => {
    const nw = innerWidth, nh = innerHeight;
    if (matchMedia('(pointer:coarse)').matches && nw === w) {
      if (nh <= tallest) return;
      tallest = nh; clearTimeout(wait); wait = setTimeout(fn, 180);
      return;
    }
    w = nw; tallest = nh; fn();
  };
  addEventListener('resize', handler, { passive: true, signal });
  return () => removeEventListener('resize', handler);
}

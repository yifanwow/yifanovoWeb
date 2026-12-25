// Phones and tablets: the screen's height for the layout (--vh, a hundredth of it) only ever grows, as the address
// bar or a toolbar folds away; it never shrinks when they come back (or the keyboard opens), so nothing moves
// while scrolling. A new width (turning the device, a split screen) measures it afresh. Computers keep CSS's own.
(() => {
  if (!matchMedia('(hover:none) and (pointer:coarse)').matches) return;
  const root = document.documentElement;
  let w = root.clientWidth, h = innerHeight;
  const set = () => root.style.setProperty('--vh', h / 100 + 'px');
  set();
  addEventListener('resize', () => {
    if (visualViewport && Math.abs(visualViewport.scale - 1) > .01) return; // a pinch zoom is no new screen
    const nw = root.clientWidth, nh = innerHeight;
    if (nw !== w) { w = nw; h = nh; set(); } else if (nh > h) { h = nh; set(); }
  }, { passive: true });
})();

// Shared theme-switch morph animation (circle reveal). Used everywhere except the landing page.
export function morphThemeToggle(e, onToggle, duration = 1000) {
  const calm = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typeof document === 'undefined' || !document.startViewTransition || calm) {
    return onToggle();
  }
  const box = e.currentTarget.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
  const vt = document.startViewTransition(() => new Promise((done) => { onToggle(); setTimeout(done, 60); }));
  vt.ready.then(() => {
    const opts = (pseudoElement) => ({ duration, easing: 'cubic-bezier(.65,0,.25,1)', pseudoElement });
    document.documentElement.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`], filter: ['blur(10px)', 'blur(0px)'] },
      opts('::view-transition-new(root)'));
    document.documentElement.animate(
      { transform: ['scale(1)', 'scale(1.04)'], filter: ['blur(0px)', 'blur(8px)'] },
      opts('::view-transition-old(root)'));
  });
}

/* Runs before the first paint, so a dark theme never flashes white. */
try { const t = JSON.parse(localStorage.getItem('platform-zero.v1')).settings.theme; if (t) document.documentElement.dataset.theme = t; } catch { /* first visit */ }

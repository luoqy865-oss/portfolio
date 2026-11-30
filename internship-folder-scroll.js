(() => {
  const hero = document.querySelector('.hero');
  const sheets = [...document.querySelectorAll('.sheet')];
  if (!hero || !sheets.length) return;

  let gestureActive = false;
  let gestureTimer;
  let moving = false;
  let visibleThrough = 0;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  function positions() {
    let flowTop = window.scrollY + hero.getBoundingClientRect().bottom;
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - innerHeight);
    const stops = [0];
    for (const sheet of sheets) {
      const stickyTop = parseFloat(getComputedStyle(sheet).top) || 0;
      stops.push(Math.min(maxScroll, Math.max(0, flowTop - stickyTop)));
      flowTop += sheet.offsetHeight;
    }
    return stops;
  }

  function nearestStop(stops, y) {
    return stops.reduce((best, value, index) =>
      Math.abs(value - y) < Math.abs(stops[best] - y) ? index : best, 0);
  }

  function showThrough(index) {
    visibleThrough = Math.max(0, Math.min(sheets.length - 1, index));
    sheets.forEach((sheet, i) => {
      sheet.style.visibility = i > visibleThrough ? 'hidden' : '';
    });
  }

  function canScrollInside(target, delta) {
    if (!(target instanceof Element)) return false;
    if (target.closest('dialog[open]')) return true;
    for (let el = target; el && el !== document.body; el = el.parentElement) {
      const style = getComputedStyle(el);
      if (!/(auto|scroll)/.test(style.overflowY) || el.scrollHeight <= el.clientHeight + 1) continue;
      if ((delta < 0 && el.scrollTop > 0) || (delta > 0 && el.scrollTop + el.clientHeight < el.scrollHeight - 1)) return true;
    }
    return false;
  }

  function moveTo(step, current, stops) {
    moving = true;
    showThrough(Math.max(0, Math.max(current, step) - 1));
    const target = stops[step];
    const started = performance.now();
    window.scrollTo({ top: target, behavior: reducedMotion.matches ? 'instant' : 'smooth' });
    function finishWhenSettled(now) {
      if ((now - started > 120 && Math.abs(window.scrollY - target) < 2) || now - started > 1500) {
        moving = false;
        showThrough(Math.max(0, step - 1));
        return;
      }
      requestAnimationFrame(finishWhenSettled);
    }
    requestAnimationFrame(finishWhenSettled);
  }

  document.querySelectorAll('.deck button').forEach((button, i) => {
    button.addEventListener('click', () => showThrough(i), { capture: true });
  });
  addEventListener('scroll', () => {
    if (!moving) showThrough(Math.max(0, nearestStop(positions(), window.scrollY) - 1));
  }, { passive: true });

  addEventListener('wheel', event => {
    if (event.ctrlKey || event.metaKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX) || event.deltaY === 0 || canScrollInside(event.target, event.deltaY)) return;
    const stops = positions();
    const current = nearestStop(stops, window.scrollY);
    const direction = event.deltaY > 0 ? 1 : -1;
    const next = Math.min(sheets.length, Math.max(0, current + direction));

    if (gestureActive || moving) {
      event.preventDefault();
    } else if (next !== current) {
      event.preventDefault();
      gestureActive = true;
      moveTo(next, current, stops);
    } else {
      return;
    }
    clearTimeout(gestureTimer);
    gestureTimer = setTimeout(() => { gestureActive = false; }, 180);
  }, { passive: false });

  showThrough(Math.max(0, nearestStop(positions(), window.scrollY) - 1));
})();

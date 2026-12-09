// Shows Samin's local time (GMT+6) in any [data-clock] element, so visitors know if it's a good time to reach him.
(() => {
  const els = document.querySelectorAll('[data-clock]');
  if (!els.length) return;
  const fmt = new Intl.DateTimeFormat('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'UTC' });
  const tick = () => {
    const t = fmt.format(new Date(Date.now() + 6 * 3600e3));
    els.forEach((el) => { el.textContent = `${t} for me (GMT+6)`; });
  };
  tick();
  setInterval(tick, 30e3);
})();

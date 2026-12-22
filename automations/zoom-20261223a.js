// Opens a workflow picture full screen: drag to move, scroll, pinch, tap or +/- to zoom.
// Without this script the links still open the full picture.
(() => {
  const box = document.querySelector('dialog.zoom');
  if (!box || !box.showModal) return;
  const stage = box.querySelector('.zoom__stage');
  let img;
  const inBtn = box.querySelector('[data-in]'), outBtn = box.querySelector('[data-out]');
  let w = 1, h = 1, x = 0, y = 0, k = 1, min = 1, max = 1;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

  function draw(ease) {
    const W = stage.clientWidth, H = stage.clientHeight, iw = w * k, ih = h * k;
    // smaller than the screen: centre it. Larger: never drag it out of view.
    x = iw <= W ? (W - iw) / 2 : clamp(x, W - iw, 0);
    y = ih <= H ? (H - ih) / 2 : clamp(y, H - ih, 0);
    stage.classList.toggle('is-easing', !!ease);
    img.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
    inBtn.disabled = k >= max * 0.999; outBtn.disabled = k <= min * 1.001;
  }
  function zoomTo(next, px, py, ease) {
    next = clamp(next, min, max);
    x = px - (px - x) * next / k; y = py - (py - y) * next / k; k = next;
    draw(ease);
  }
  const middle = f => zoomTo(k * f, stage.clientWidth / 2, stage.clientHeight / 2, true);
  function measure() { min = Math.min(stage.clientWidth / w, stage.clientHeight / h, 1); max = Math.max(1.25, min * 2); }

  function open(link) {
    const small = link.querySelector('img');
    w = +link.dataset.w; h = +link.dataset.h;
    img = new Image(w, h); // a fresh one each time, so the last picture can never show up here
    img.draggable = false; img.alt = small.alt;
    img.style.background = `url("${small.currentSrc}") 0 0 / 100% 100%`; // shows at once while the sharp one loads
    img.src = link.href;
    stage.replaceChildren(img);
    box.querySelector('.zoom__name').textContent = link.closest('.flow').querySelector('h3').textContent;
    box.showModal();
    measure();
    k = min; x = 0; y = 0;
    // on a tall phone the whole picture is too small to read, so start closer in, at the first step
    if (stage.clientHeight > stage.clientWidth) k = clamp(stage.clientHeight * 0.45 / h, min, max);
    draw();
  }
  document.querySelectorAll('a[data-zoom]').forEach(a => a.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault(); open(a);
  }));

  inBtn.addEventListener('click', () => middle(1.6));
  outBtn.addEventListener('click', () => middle(1 / 1.6));
  box.querySelector('[data-close]').addEventListener('click', () => box.close());
  box.addEventListener('keydown', e => {
    const step = { ArrowLeft: [80, 0], ArrowRight: [-80, 0], ArrowUp: [0, 80], ArrowDown: [0, -80] }[e.key];
    if (step) { x += step[0]; y += step[1]; draw(true); e.preventDefault(); }
    else if (e.key === '+' || e.key === '=') middle(1.6);
    else if (e.key === '-') middle(1 / 1.6);
  });
  box.addEventListener('wheel', e => {
    e.preventDefault();
    const r = stage.getBoundingClientRect(), d = e.deltaMode ? e.deltaY * 20 : e.deltaY;
    zoomTo(k * Math.exp(-clamp(d, -120, 120) * (e.ctrlKey ? 0.01 : 0.0025)), e.clientX - r.left, e.clientY - r.top);
  }, { passive: false });
  addEventListener('resize', () => { if (box.open) { measure(); k = clamp(k, min, max); draw(); } });

  // one finger or the mouse moves it, two fingers zoom it, a tap jumps in or back out
  const on = new Map(); let moved = 0;
  const at = e => { const r = stage.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  stage.addEventListener('pointerdown', e => {
    if (e.button) return;
    stage.setPointerCapture(e.pointerId);
    if (!on.size) moved = 0; else moved = 99;
    on.set(e.pointerId, at(e)); stage.classList.add('is-dragging');
  });
  stage.addEventListener('pointermove', e => {
    const was = on.get(e.pointerId); if (!was) return;
    const now = at(e), other = [...on].find(([id]) => id !== e.pointerId);
    if (other) {
      const o = other[1], gap = p => Math.hypot(p.x - o.x, p.y - o.y) || 1;
      x += (now.x - was.x) / 2; y += (now.y - was.y) / 2;
      zoomTo(k * gap(now) / gap(was), (now.x + o.x) / 2, (now.y + o.y) / 2);
    } else {
      moved += Math.hypot(now.x - was.x, now.y - was.y);
      x += now.x - was.x; y += now.y - was.y; draw();
    }
    on.set(e.pointerId, now);
  });
  const up = e => {
    if (!on.delete(e.pointerId)) return;
    if (on.size) return;
    stage.classList.remove('is-dragging');
    if (e.type === 'pointerup' && moved < 6) { const p = at(e); zoomTo(k > min * 1.4 ? min : Math.max(1, min * 2), p.x, p.y, true); }
  };
  stage.addEventListener('pointerup', up);
  stage.addEventListener('pointercancel', up);
})();

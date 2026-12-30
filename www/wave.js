// Живая волна на карточке «Мысль дня». level 0…1 — насколько высоко она поднялась.
export function startWave(canvas, { from = 0, to = 0, energy = 0, onStep } = {}) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let level = calm ? to : from, t = 0, last = performance.now(), boost = calm ? 0 : energy;
  const frame = now => {
    if (!canvas.isConnected) return; // ушли с экрана — анимация останавливается
    const dt = Math.min(.05, Math.max(0, (now - last) / 1000)); last = now;
    t += calm ? 0 : dt * (1 + boost * 5); boost *= Math.pow(.25, dt);
    level += (to - level) * Math.min(1, dt * 2.5);
    onStep?.(to === from ? 1 : (level - from) / (to - from));
    const w = canvas.clientWidth, h = canvas.clientHeight, r = devicePixelRatio || 1;
    if (canvas.width !== Math.round(w * r)) { canvas.width = Math.round(w * r); canvas.height = Math.round(h * r); }
    const g = canvas.getContext('2d');
    g.setTransform(r, 0, 0, r, 0, 0); g.clearRect(0, 0, w, h); g.lineWidth = .6;
    const base = h * (.715 - level * .065), amp = h * .038 * (1 + boost * .7);
    for (let k = 0; k < 34; k++) {
      const u = k / 33;
      g.strokeStyle = `rgba(95,98,110,${.12 + .38 * (1 - u)})`; g.beginPath();
      for (let x = -4; x <= w + 6; x += 6) {
        const p = x / w;
        const y = base - (p - .5) * h * .07 + Math.sin(p * 5.6 + t * .7 + u * 1.3) * amp * (1 - u * .35) + Math.sin(p * 9 - t * .45 + u * 3.2) * amp * .42 * u + (u - .5) * h * .03 * Math.cos(p * 4 + t * .3);
        x < 0 ? g.moveTo(x, y) : g.lineTo(x, y);
      }
      g.stroke();
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return { stir: () => { boost = calm ? 0 : 1; } };
}

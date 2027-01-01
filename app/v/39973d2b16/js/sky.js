// A quiet, slowly twinkling starfield. Cheap: ~1 draw per frame at most 30fps, paused when hidden.
(function () {
  const c = document.getElementById("sky"); if (!c) return;
  const ctx = c.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let W, H, dpr, stars = [], last = 0;
  function seed() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = c.width = innerWidth * dpr; H = c.height = innerHeight * dpr;
    const count = Math.round(Math.min(220, (innerWidth * innerHeight) / 7000));
    stars = [];
    for (let i = 0; i < count; i++) {
      const big = Math.random() < .06;
      stars.push({ x: Math.random() * W, y: Math.random() * H, r: (big ? 1.3 : .35 + Math.random() * .7) * dpr, a: .25 + Math.random() * .6, p: Math.random() * Math.PI * 2, s: .0004 + Math.random() * .0012, gold: Math.random() < .35, big });
    }
  }
  function frame(t) {
    if (!reduce) requestAnimationFrame(frame);
    if (t - last < 33) return; last = t;
    ctx.clearRect(0, 0, W, H);
    for (const s of stars) {
      const tw = reduce ? 1 : .55 + .45 * Math.sin(s.p + t * s.s);
      ctx.globalAlpha = s.a * tw;
      ctx.fillStyle = s.gold ? "#e2c275" : "#f1e9d6";
      if (s.big) {
        const r = s.r * 2.6;
        ctx.beginPath(); ctx.moveTo(s.x, s.y - r); ctx.lineTo(s.x + r * .22, s.y - r * .22); ctx.lineTo(s.x + r, s.y); ctx.lineTo(s.x + r * .22, s.y + r * .22);
        ctx.lineTo(s.x, s.y + r); ctx.lineTo(s.x - r * .22, s.y + r * .22); ctx.lineTo(s.x - r, s.y); ctx.lineTo(s.x - r * .22, s.y - r * .22); ctx.closePath(); ctx.fill();
      } else { ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.283); ctx.fill(); }
    }
  }
  let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { seed(); if (reduce) frame(1e9); }, 150); });
  seed(); requestAnimationFrame(frame);
})();

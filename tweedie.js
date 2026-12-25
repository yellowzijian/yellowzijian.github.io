/* 首页的 Tweedie 模拟图：复合泊松-伽马分布，1 < p < 2，φ = 1。
   N ~ Poisson(λ)，Y 是 N 个 Gamma(α, θ) 的和；N = 0 时 Y 恰好为零。
   柱子是随机模拟的结果，线是精确算出的理论概率。                       */
const Tweedie = (() => {
  const DRAWS = 5000, STEP = 0.2, BINS = 30;      // 第 0 根柱子：恰好为零；1–30：每 0.2 一格到 6；31：6 以上
  const params = (p, mu) => ({ lambda: mu ** (2 - p) / (2 - p), shape: (2 - p) / (p - 1), scale: (p - 1) * mu ** (p - 1) });

  const normal = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  const poisson = lambda => { let n = 0, u = Math.random(); for (const stop = Math.exp(-lambda); u > stop; n++) u *= Math.random(); return n; };
  function gamma(a) {                              // Marsaglia–Tsang 方法
    if (a < 1) return gamma(a + 1) * Math.random() ** (1 / a);
    const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) {
      const x = normal(), v = (1 + c * x) ** 3;
      if (v > 0 && Math.log(1 - Math.random()) < x * x / 2 + d - d * v + d * Math.log(v)) return d * v;
    }
  }
  function draw(p, mu, count = DRAWS) {
    const { lambda, shape, scale } = params(p, mu);
    return Float64Array.from({ length: count }, () => { const n = poisson(lambda); return n ? gamma(n * shape) * scale : 0; });
  }
  const binOf = y => y === 0 ? 0 : Math.min(BINS + 1, 1 + Math.floor(y / STEP));

  const LANCZOS = [676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  function logGamma(z) {
    if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
    let sum = 0.99999999999980993;
    LANCZOS.forEach((c, i) => (sum += c / (z + i)));
    const u = z + 6.5;
    return Math.log(2 * Math.PI) / 2 + (z - 0.5) * Math.log(u) - u + Math.log(sum);
  }
  function gammaCdf(a, x) {                        // 不完全伽马函数：x 小用级数，x 大用连分数
    if (x <= 0) return 0;
    const front = Math.exp(a * Math.log(x) - x - logGamma(a));
    if (x < a + 1) {
      let term = 1 / a, sum = term;
      for (let n = 1; n < 1000 && term > sum * 1e-13; n++) sum += term *= x / (a + n);
      return front * sum;
    }
    let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
    for (let i = 1; i < 1000; i++) {
      const k = -i * (i - a);
      b += 2; d = 1 / (k * d + b); c = b + k / c;
      h *= d * c;
      if (Math.abs(d * c - 1) < 1e-13) break;
    }
    return 1 - front * h;
  }
  function theory(p, mu) {                         // 每根柱子的精确概率
    const { lambda, shape, scale } = params(p, mu), zero = Math.exp(-lambda);
    const cdf = Array.from({ length: BINS + 1 }, (_, i) => {
      let sum = zero, weight = zero;
      for (let n = 1; n < 200; n++) { weight *= lambda / n; sum += weight * gammaCdf(n * shape, i * STEP / scale); if (n > lambda && weight < 1e-13) break; }
      return sum;
    });
    return [zero, ...cdf.slice(1).map((c, i) => c - cdf[i]), 1 - cdf[BINS]];
  }
  return { DRAWS, STEP, BINS, params, draw, binOf, theory };
})();

function mountTweedie(el) {
  const { DRAWS, STEP, BINS } = Tweedie, LAST = BINS + 1;
  const W = {
    en: { zero: "Exactly zero", pos: "Above zero", theory: "Theory", want: x => `theory ${x}`, sim: "Simulated", again: "Draw again", draws: "Simulated draws", mean: "Average", range: "Value", over: "6 or more", pLabel: "p, shape", muLabel: "μ, mean",
      alt: (p, mu, z, m) => `Histogram of ${DRAWS.toLocaleString("en-US")} simulated values with p = ${p} and μ = ${mu}. ${z} are exactly zero and the average is ${m}. Use the arrow keys to read each bar.` },
    zh: { zero: "恰好为零", pos: "大于零", theory: "理论值", want: x => `理论 ${x}`, sim: "模拟", again: "重新抽样", draws: "模拟次数", mean: "平均值", range: "取值", over: "6 以上", pLabel: "p，形状", muLabel: "μ，均值",
      alt: (p, mu, z, m) => `${DRAWS.toLocaleString("zh-CN")} 个模拟值的直方图，p = ${p}，μ = ${mu}。其中 ${z} 恰好为零，平均值 ${m}。用左右方向键可以逐个读柱子。` },
  }[LANG];
  const pct = x => (x * 100).toFixed(1) + "%";
  const slider = (id, label, min, max, step, value) => `<label for="${id}"><span>${label}</span><output id="${id}-out" for="${id}"></output><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${value}"></label>`;
  el.innerHTML = `
    <div class="sim-view">
      <div class="sim-legend"><span class="zero">${W.zero}</span><span class="pos">${W.pos}</span><span class="line">${W.theory}</span><button class="btn small" type="button" aria-label="${W.again}">${ICON.again}<span>${W.again}</span></button></div>
      <div class="sim-plot"><svg role="img" tabindex="0"></svg><div class="sim-tip" role="status" hidden></div></div>
    </div>
    <div class="sim-ctl">${slider("sim-p", W.pLabel, 1.1, 1.9, 0.05, 1.4)}${slider("sim-mu", W.muLabel, 0.2, 2, 0.1, 1)}</div>
    <dl class="sim-foot"><div><dt>${W.zero}</dt><dd id="s-zero"></dd></div><div><dt>${W.mean}</dt><dd id="s-mean"></dd></div><div><dt>${W.draws}</dt><dd id="s-n"></dd></div></dl>
    <table class="sr"><thead><tr><th>${W.range}</th><th>${W.sim}</th><th>${W.theory}</th></tr></thead><tbody></tbody></table>`;
  const plot = $(".sim-plot", el), chart = $(".sim-plot svg", el), tip = $(".sim-tip", el), P = $("#sim-p", el), MU = $("#sim-mu", el);
  const name = i => i === 0 ? W.zero : i === LAST ? W.over : `${((i - 1) * STEP).toFixed(1)}–${(i * STEP).toFixed(1)}`;

  let p, mu, exact, bins, values, counts, shown = 0, sum = 0, frame = 0, active = -1, geo, bars;
  function sample() {
    p = +P.value; mu = +MU.value;
    exact = Tweedie.theory(p, mu);
    values = Tweedie.draw(p, mu);
    bins = values.map(Tweedie.binOf);
    counts = new Array(LAST + 1).fill(0); shown = 0; sum = 0;
    [P, MU].forEach(x => x.style.setProperty("--f", (x.value - x.min) / (x.max - x.min) * 100 + "%"));
    $("#sim-p-out", el).textContent = p.toFixed(2); $("#sim-mu-out", el).textContent = mu.toFixed(1);
  }
  const add = upTo => { for (; shown < upTo; shown++) { counts[bins[shown]]++; sum += values[shown]; } };

  // 坐标轴和理论线：参数或宽度变化时重画
  function layout() {
    const width = plot.clientWidth, H = width > 480 ? 300 : 220, top = 8, base = H - 24, left = 36;
    if (!width) return;
    const u = (width - left) / (BINS + 4.4), gap = 2, zeroW = Math.min(24, 1.6 * u);
    const max = Math.min(1, Math.max(...exact) * 1.12), tick = max < .13 ? .05 : max < .4 ? .1 : max < .7 ? .2 : .25;
    const y = s => base - Math.min(1, s / max) * (base - top);
    const box = i => i === 0 ? [left, zeroW] : i === LAST ? [left + (BINS + 3.4) * u, u - gap] : [left + (i + 1.8) * u, u - gap];
    geo = { y, base, box, u, left };
    const mid = i => box(i)[0] + box(i)[1] / 2, flat = i => `M${(box(i)[0] - 1.5).toFixed(1)} ${y(exact[i]).toFixed(1)}h${(box(i)[1] + 3).toFixed(1)}`;
    let axis = "";
    for (let s = tick; s <= max + 1e-9; s += tick) axis += `<line x1="${left}" x2="${width}" y1="${y(s)}" y2="${y(s)}"/><text x="${left - 7}" y="${y(s) + 4}" text-anchor="end">${Math.round(s * 100)}%</text>`;
    const label = (x, text) => `<text x="${x}" y="${H - 7}" text-anchor="middle">${text}</text>`;
    axis += `<line class="base" x1="${left}" x2="${width}" y1="${base}" y2="${base}"/>` + label(mid(0), "0") + [1, 2, 3, 4, 5].map(v => label(box(1)[0] - 1 + v / STEP * u, v)).join("") + label(Math.min(mid(LAST), width - 9), "6+");
    chart.setAttribute("viewBox", `0 0 ${width} ${H}`); chart.setAttribute("height", H);
    chart.innerHTML = `<g class="axis">${axis}</g><rect class="hover" y="${top}" height="${base - top}" hidden/><g>${counts.map((_, i) => `<path class="bar${i ? "" : " zero"}"/>`).join("")}</g>
      <path class="exact" d="${flat(0)}M${Array.from({ length: BINS }, (_, i) => `${mid(i + 1).toFixed(1)} ${y(exact[i + 1]).toFixed(1)}`).join("L")}${flat(LAST)}"/><text class="value" text-anchor="start"></text>`;
    bars = $$(".bar", chart);
    paint();
  }
  // 柱子和数字：每一帧更新
  function paint() {
    if (!geo) return;
    const { y, base, box } = geo, share = i => (shown ? counts[i] / shown : 0);
    bars.forEach((b, i) => {
      const [x, w] = box(i), h = base - y(share(i)), r = Math.min(4, w / 2, h);
      b.setAttribute("d", h < .3 ? "" : `M${x} ${base}v${r - h}q0 ${-r} ${r} ${-r}h${w - 2 * r}q${r} 0 ${r} ${r}v${h - r}z`);
    });
    const v = $(".value", chart), [x, w] = box(0);
    v.textContent = shown ? pct(share(0)) : ""; v.setAttribute("x", x + w + 5); v.setAttribute("y", Math.min(base - 6, y(share(0)) + 10));
    const pair = (now, want) => `${now}<span class="muted">${W.want(want)}</span>`;
    $("#s-n", el).textContent = shown.toLocaleString(locale());
    $("#s-zero", el).innerHTML = pair(shown ? pct(share(0)) : "–", pct(exact[0]));
    $("#s-mean", el).innerHTML = pair(shown ? (sum / shown).toFixed(2) : "–", mu.toFixed(2));
    if (active >= 0) showTip(active);
  }
  function finish() {
    chart.setAttribute("aria-label", W.alt(p, mu, pct(counts[0] / shown), (sum / shown).toFixed(2)));
    $("tbody", el).innerHTML = counts.map((c, i) => `<tr><th>${name(i)}</th><td>${pct(c / shown)}</td><td>${pct(exact[i])}</td></tr>`).join("");
  }
  function run(animate) {
    cancelAnimationFrame(frame);
    sample(); layout();
    if (!animate || calm.matches || document.hidden) { add(DRAWS); paint(); return finish(); }
    let start;
    const step = now => {
      if (!el.isConnected) return;
      const k = Math.min(1, (now - (start ??= now)) / 1500);
      add(Math.round(DRAWS * k * k * (3 - 2 * k))); paint();
      k < 1 ? (frame = requestAnimationFrame(step)) : finish();
    };
    frame = requestAnimationFrame(step);
  }

  function showTip(i) {
    active = i;
    const hover = $(".hover", chart), [x, w] = geo.box(i), wide = Math.max(w, geo.u);
    hover.removeAttribute("hidden"); hover.setAttribute("x", x + w / 2 - wide / 2); hover.setAttribute("width", wide);
    tip.hidden = false;
    tip.innerHTML = `<b>${name(i)}</b><br>${W.sim} ${pct(shown ? counts[i] / shown : 0)}<br>${W.theory} ${pct(exact[i])}`;
    tip.style.left = Math.max(0, Math.min(plot.clientWidth - tip.offsetWidth, x + w / 2 + (x > plot.clientWidth / 2 ? -tip.offsetWidth - 12 : 12))) + "px";
  }
  const hideTip = () => { active = -1; tip.hidden = true; $(".hover", chart)?.setAttribute("hidden", ""); };
  const point = e => {
    const px = e.clientX - plot.getBoundingClientRect().left;
    let best = 0;
    for (let i = 1; i <= LAST; i++) { const [x, w] = geo.box(i), [bx, bw] = geo.box(best); if (Math.abs(px - x - w / 2) < Math.abs(px - bx - bw / 2)) best = i; }
    showTip(best);
  };
  chart.addEventListener("pointermove", point);
  chart.addEventListener("pointerdown", point);
  chart.addEventListener("pointerleave", hideTip);
  chart.addEventListener("blur", hideTip);
  chart.addEventListener("keydown", e => {
    const move = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (move) { e.preventDefault(); showTip(Math.max(0, Math.min(LAST, active + move))); }
    if (e.key === "Escape") hideTip();
  });
  [P, MU].forEach(x => (x.oninput = () => run(false)));
  $(".sim-legend button", el).onclick = () => run(true);

  sample(); layout();
  new ResizeObserver(() => el.isConnected && layout()).observe(plot);
  // 看得见时才开始抽样动画
  new IntersectionObserver((seen, io) => { if (seen.some(x => x.isIntersecting)) { io.disconnect(); run(true); } }, { threshold: 0.35 }).observe(plot);
}

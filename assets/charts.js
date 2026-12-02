/* ==========================================================================
   Albashair Alawad — minimal SVG chart library (no dependencies)
   All charts render as inline SVG, theme-aware via CSS variables.
   ========================================================================== */
(function (global) {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const cssv = (n, f) => {
    const v = getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    return v || f;
  };

  /* categorical palette — ordered for maximum separation */
  const PALETTE = () => [
    cssv("--accent", "#E8702A"),
    cssv("--teal", "#1C6B72"),
    cssv("--navy", "#1E3A5F"),
    cssv("--accent-2", "#FF9A52"),
    cssv("--plum", "#6B3A6E"),
    cssv("--olive", "#5B6B2A"),
    cssv("--muted", "#6B7480")
  ];
  const STATUS = () => ({
    ok: cssv("--ok", "#1C7A4A"),
    warn: cssv("--warn", "#B8860B"),
    bad: cssv("--bad", "#B23A2E"),
    idle: cssv("--surface-3", "#EDF0F3"),
    accent: cssv("--accent", "#E8702A"),
    accent2: cssv("--accent-2", "#FF9A52")
  });

  function el(tag, attrs, parent) {
    const n = document.createElementNS(NS, tag);
    for (const k in attrs) {
      if (attrs[k] === undefined || attrs[k] === null) continue;
      n.setAttribute(k, attrs[k]);
    }
    if (parent) parent.appendChild(n);
    return n;
  }
  function svgRoot(host, w, h) {
    host.innerHTML = "";
    const s = el("svg", {
      viewBox: `0 0 ${w} ${h}`, width: "100%", height: "100%",
      preserveAspectRatio: "xMidYMid meet", role: "img", direction: "ltr"
    }, host);
    s.style.display = "block";
    s.style.overflow = "visible";
    return s;
  }
  function title(node, text) { if (text) el("title", {}, node).textContent = text; }
  const nf = (v, d) => {
    if (v === null || v === undefined || isNaN(v)) return "—";
    return Number(v).toLocaleString("en-US", { minimumFractionDigits: d ?? 0, maximumFractionDigits: d ?? 0 });
  };
  function niceMax(v) {
    if (v <= 0) return 1;
    const e = Math.pow(10, Math.floor(Math.log10(v)));
    const n = v / e;
    const s = n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10;
    return s * e;
  }
  function wrapLabel(t, max) {
    t = String(t);
    if (t.length <= max) return [t];
    const words = t.split(" ");
    const out = []; let cur = "";
    for (const w of words) {
      if ((cur + " " + w).trim().length > max) { if (cur) out.push(cur); cur = w; }
      else cur = (cur + " " + w).trim();
    }
    if (cur) out.push(cur);
    return out.slice(0, 3);
  }

  /* ----------------------------------------------------------------------
     grid + axes helper
     ---------------------------------------------------------------------- */
  function yGrid(s, x0, x1, y0, y1, max, ticks, fmt) {
    const g = cssv("--grid", "#E6E9ED"), mu = cssv("--muted", "#6B7480");
    for (let i = 0; i <= ticks; i++) {
      const v = (max / ticks) * i;
      const y = y1 - ((y1 - y0) * i) / ticks;
      el("line", { x1: x0, x2: x1, y1: y, y2: y, stroke: g, "stroke-width": 1 }, s);
      el("text", {
        x: x0 - 8, y: y + 4, "text-anchor": "end", fill: mu,
        "font-size": 11, "font-family": "Inter, sans-serif"
      }, s).textContent = fmt ? fmt(v) : nf(v, max <= 2 ? 1 : 0);
    }
  }

  /* ----------------------------------------------------------------------
     1. Vertical bars (optionally grouped)
     data: [{label, values:[n,...] , color?}]  series:[{name,color}]
     ---------------------------------------------------------------------- */
  function bars(host, data, opt = {}) {
    const W = opt.w || 640, H = opt.h || 300;
    const pad = { t: 14, r: 12, b: opt.labelLines === 2 ? 52 : 34, l: opt.l ?? 46 };
    const s = svgRoot(host, W, H);
    const pal = PALETTE(), mu = cssv("--muted", "#6B7480"), ink = cssv("--ink-2", "#2B323D");
    const series = opt.series || [{ name: "" }];
    const ns = series.length;
    const max = opt.max || niceMax(Math.max(...data.flatMap(d => d.values)) * 1.08);
    const x0 = pad.l, x1 = W - pad.r, y0 = pad.t, y1 = H - pad.b;
    yGrid(s, x0, x1, y0, y1, max, opt.ticks || 4, opt.fmt);
    const bw = (x1 - x0) / data.length;
    const gap = Math.min(10, bw * 0.18);
    const inner = (bw - gap) / ns;
    data.forEach((d, i) => {
      d.values.forEach((v, j) => {
        const h = Math.max(0, ((y1 - y0) * v) / max);
        const x = x0 + i * bw + gap / 2 + j * inner;
        const col = d.color || series[j].color || pal[j % pal.length];
        const r = el("rect", {
          x: x + 1, y: y1 - h, width: Math.max(1, inner - 2), height: h,
          fill: col, rx: Math.min(4, inner / 3)
        }, s);
        title(r, `${d.label}${series[j].name ? " · " + series[j].name : ""}: ${nf(v, opt.dec)}`);
        r.style.transition = "opacity .2s";
        r.addEventListener("mouseenter", () => r.style.opacity = ".78");
        r.addEventListener("mouseleave", () => r.style.opacity = "1");
        if (opt.valueLabels && h > 16) {
          el("text", {
            x: x + inner / 2, y: y1 - h + 13, "text-anchor": "middle", fill: "#fff",
            "font-size": 10.5, "font-weight": 600, "font-family": "Inter, sans-serif"
          }, s).textContent = nf(v, opt.dec);
        }
      });
      const lines = opt.labelLines === 2 ? wrapLabel(d.label, 13) : [d.label];
      lines.forEach((ln, k) => {
        el("text", {
          x: x0 + i * bw + bw / 2, y: y1 + 16 + k * 12, "text-anchor": "middle",
          fill: opt.boldLabels ? ink : mu, "font-size": 11
        }, s).textContent = ln;
      });
    });
    el("line", { x1: x0, x2: x1, y1: y1, y2: y1, stroke: cssv("--line", "#E6E9ED"), "stroke-width": 1.5 }, s);
    return s;
  }

  /* ----------------------------------------------------------------------
     2. Horizontal bars — good for long Arabic labels
     data: [{label, value, color?, note?}]
     ---------------------------------------------------------------------- */
  function hbars(host, data, opt = {}) {
    const rowH = opt.rowH || 30;
    const W = opt.w || 640, H = opt.h || (data.length * rowH + 30);
    const lw = opt.labelW ?? 150;
    const s = svgRoot(host, W, H);
    const pal = PALETTE(), mu = cssv("--muted", "#6B7480"), ink = cssv("--ink-2", "#2B323D");
    const max = opt.max || niceMax(Math.max(...data.map(d => d.value)) * 1.05);
    const x0 = lw, x1 = W - (opt.valueW ?? 44);
    data.forEach((d, i) => {
      const y = 10 + i * rowH;
      const bh = Math.min(16, rowH - 12);
      el("text", {
        x: x0 - 10, y: y + bh / 2 + 4, "text-anchor": "end", fill: ink, "font-size": 12
      }, s).textContent = d.label;
      el("rect", { x: x0, y, width: x1 - x0, height: bh, rx: bh / 2, fill: cssv("--surface-3", "#EDF0F3") }, s);
      const w = Math.max(2, ((x1 - x0) * d.value) / max);
      const r = el("rect", {
        x: x0, y, width: w, height: bh, rx: bh / 2, fill: d.color || pal[i % pal.length]
      }, s);
      title(r, `${d.label}: ${nf(d.value, opt.dec)}${opt.unit || ""}`);
      el("text", {
        x: x1 + 8, y: y + bh / 2 + 4, fill: ink, "font-size": 11.5, "font-weight": 600,
        "font-family": "Inter, sans-serif"
      }, s).textContent = nf(d.value, opt.dec) + (opt.unit || "");
      if (d.note) {
        el("text", { x: x0 + 6, y: y + bh + 12, fill: mu, "font-size": 10 }, s).textContent = d.note;
      }
    });
    if (opt.threshold !== undefined) {
      const tx = x0 + ((x1 - x0) * opt.threshold) / max;
      el("line", {
        x1: tx, x2: tx, y1: 4, y2: H - 14, stroke: cssv("--bad", "#B23A2E"),
        "stroke-width": 1.5, "stroke-dasharray": "4 3"
      }, s);
      el("text", {
        x: tx, y: H - 3, "text-anchor": "middle", fill: cssv("--bad", "#B23A2E"),
        "font-size": 10, "font-weight": 600
      }, s).textContent = opt.thresholdLabel || "";
    }
    return s;
  }

  /* ----------------------------------------------------------------------
     3. Stacked horizontal bars — status composition per category
     data: [{label, parts:[n,...]}]  series:[{name,color}]
     ---------------------------------------------------------------------- */
  function stacked(host, data, series, opt = {}) {
    const rowH = opt.rowH || 34;
    const W = opt.w || 660, H = opt.h || (data.length * rowH + 16);
    const lw = opt.labelW ?? 190;
    const s = svgRoot(host, W, H);
    const ink = cssv("--ink-2", "#2B323D");
    const x0 = lw, x1 = W - (opt.totalW ?? 40);
    data.forEach((d, i) => {
      const tot = d.parts.reduce((a, b) => a + b, 0) || 1;
      const y = 8 + i * rowH;
      const bh = Math.min(19, rowH - 13);
      const lines = wrapLabel(d.label, opt.labelChars || 26);
      lines.forEach((ln, k) => {
        el("text", {
          x: x0 - 10, y: y + bh / 2 + 4 + (k - (lines.length - 1) / 2) * 12,
          "text-anchor": "end", fill: ink, "font-size": 11.8
        }, s).textContent = ln;
      });
      let cx = x0;
      d.parts.forEach((v, j) => {
        if (v <= 0) return;
        const w = ((x1 - x0) * v) / tot;
        const r = el("rect", {
          x: cx, y, width: Math.max(0.6, w), height: bh, fill: series[j].color,
          rx: 2
        }, s);
        title(r, `${d.label} · ${series[j].name}: ${nf(v)} (${Math.round(v / tot * 100)}%)`);
        if (w > 24) el("text", {
          x: cx + w / 2, y: y + bh / 2 + 4, "text-anchor": "middle", fill: "#fff",
          "font-size": 10.5, "font-weight": 600, "font-family": "Inter, sans-serif"
        }, s).textContent = v;
        cx += w;
      });
      el("text", {
        x: x1 + 8, y: y + bh / 2 + 4, fill: ink, "font-size": 11.5, "font-weight": 700,
        "font-family": "Inter, sans-serif"
      }, s).textContent = tot;
    });
    return s;
  }

  /* ----------------------------------------------------------------------
     4. Line / area chart — multi series
     x: [labels]  series: [{name,color,values:[],dash?}]
     ---------------------------------------------------------------------- */
  function lines(host, x, series, opt = {}) {
    const W = opt.w || 660, H = opt.h || 290;
    const pad = { t: 14, r: 14, b: 32, l: opt.l ?? 46 };
    const s = svgRoot(host, W, H);
    const pal = PALETTE(), mu = cssv("--muted", "#6B7480");
    const all = series.flatMap(q => q.values).filter(v => v !== null);
    const min = opt.min !== undefined ? opt.min : 0;
    const max = opt.max || niceMax(Math.max(...all) * 1.08);
    const x0 = pad.l, x1 = W - pad.r, y0 = pad.t, y1 = H - pad.b;
    yGrid(s, x0, x1, y0, y1, max, opt.ticks || 4, opt.fmt);
    const px = i => x0 + (x.length === 1 ? (x1 - x0) / 2 : ((x1 - x0) * i) / (x.length - 1));
    const py = v => y1 - ((y1 - y0) * (v - min)) / (max - min);

    if (opt.band) { /* threshold band */
      const yb = py(opt.band[1]), yt = py(opt.band[0]);
      el("rect", {
        x: x0, y: Math.min(yb, yt), width: x1 - x0, height: Math.abs(yt - yb),
        fill: cssv("--ok", "#1C7A4A"), opacity: .07
      }, s);
    }
    if (opt.threshold !== undefined) {
      el("line", {
        x1: x0, x2: x1, y1: py(opt.threshold), y2: py(opt.threshold),
        stroke: cssv("--bad", "#B23A2E"), "stroke-width": 1.4, "stroke-dasharray": "5 4"
      }, s);
      el("text", {
        x: x1 - 2, y: py(opt.threshold) - 6, "text-anchor": "end",
        fill: cssv("--bad", "#B23A2E"), "font-size": 10, "font-weight": 600
      }, s).textContent = opt.thresholdLabel || "";
    }
    series.forEach((q, j) => {
      const col = q.color || pal[j % pal.length];
      const pts = q.values.map((v, i) => (v === null ? null : [px(i), py(v)])).filter(Boolean);
      if (!pts.length) return;
      const d = pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" ");
      if (opt.area && series.length === 1) {
        const gid = "ag" + Math.random().toString(36).slice(2, 8);
        const defs = el("defs", {}, s);
        const lg = el("linearGradient", { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
        el("stop", { offset: "0%", "stop-color": col, "stop-opacity": .28 }, lg);
        el("stop", { offset: "100%", "stop-color": col, "stop-opacity": .02 }, lg);
        el("path", { d: d + ` L${pts[pts.length - 1][0]} ${y1} L${pts[0][0]} ${y1} Z`, fill: `url(#${gid})` }, s);
      }
      el("path", {
        d, fill: "none", stroke: col, "stroke-width": opt.sw || 2.4,
        "stroke-linecap": "round", "stroke-linejoin": "round",
        "stroke-dasharray": q.dash || null
      }, s);
      if (opt.dots !== false) pts.forEach((p, i) => {
        const c = el("circle", {
          cx: p[0], cy: p[1], r: opt.r || 3.4, fill: cssv("--surface", "#fff"),
          stroke: col, "stroke-width": 2
        }, s);
        title(c, `${x[i]} · ${q.name}: ${nf(q.values[i], opt.dec)}${opt.unit || ""}`);
      });
    });
    const step = Math.ceil(x.length / (opt.maxXLabels || 12));
    x.forEach((lb, i) => {
      if (i % step) return;
      el("text", {
        x: px(i), y: y1 + 16, "text-anchor": "middle", fill: mu, "font-size": 11
      }, s).textContent = lb;
    });
    el("line", { x1: x0, x2: x1, y1, y2: y1, stroke: cssv("--line", "#E6E9ED"), "stroke-width": 1.5 }, s);
    return s;
  }

  /* ----------------------------------------------------------------------
     5. Donut
     data: [{label,value,color}]
     ---------------------------------------------------------------------- */
  function donut(host, data, opt = {}) {
    const S = opt.size || 220;
    const s = svgRoot(host, S, S);
    const pal = PALETTE();
    const tot = data.reduce((a, b) => a + b.value, 0) || 1;
    const cx = S / 2, cy = S / 2, R = S / 2 - 6, r = R * (opt.inner ?? .62);
    let a0 = -Math.PI / 2;
    data.forEach((d, i) => {
      if (d.value <= 0) return;
      const a1 = a0 + (d.value / tot) * Math.PI * 2;
      const big = a1 - a0 > Math.PI ? 1 : 0;
      const p = [
        `M ${cx + R * Math.cos(a0)} ${cy + R * Math.sin(a0)}`,
        `A ${R} ${R} 0 ${big} 1 ${cx + R * Math.cos(a1)} ${cy + R * Math.sin(a1)}`,
        `L ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}`,
        `A ${r} ${r} 0 ${big} 0 ${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} Z`
      ].join(" ");
      const path = el("path", {
        d: p, fill: d.color || pal[i % pal.length],
        stroke: cssv("--surface", "#fff"), "stroke-width": 2
      }, s);
      title(path, `${d.label}: ${nf(d.value)} (${Math.round(d.value / tot * 100)}%)`);
      path.style.transition = "opacity .2s";
      path.addEventListener("mouseenter", () => path.style.opacity = ".8");
      path.addEventListener("mouseleave", () => path.style.opacity = "1");
      a0 = a1;
    });
    if (opt.center) {
      el("text", {
        x: cx, y: cy - 2, "text-anchor": "middle", fill: cssv("--ink", "#14181F"),
        "font-size": opt.centerSize || 30, "font-weight": 700, "font-family": "Inter, sans-serif"
      }, s).textContent = opt.center;
      if (opt.centerSub) el("text", {
        x: cx, y: cy + 19, "text-anchor": "middle", fill: cssv("--muted", "#6B7480"), "font-size": 11.5
      }, s).textContent = opt.centerSub;
    }
    return s;
  }

  /* ----------------------------------------------------------------------
     6. Progress ring (single value gauge)
     ---------------------------------------------------------------------- */
  function ring(host, pct, opt = {}) {
    const S = opt.size || 120;
    const s = svgRoot(host, S, S);
    const sw = opt.sw || 11, R = S / 2 - sw / 2 - 1, C = 2 * Math.PI * R;
    const col = opt.color || (pct >= (opt.good ?? 85) ? cssv("--ok", "#1C7A4A")
      : pct >= (opt.mid ?? 60) ? cssv("--warn", "#B8860B") : cssv("--bad", "#B23A2E"));
    el("circle", {
      cx: S / 2, cy: S / 2, r: R, fill: "none",
      stroke: cssv("--surface-3", "#EDF0F3"), "stroke-width": sw
    }, s);
    const c = el("circle", {
      cx: S / 2, cy: S / 2, r: R, fill: "none", stroke: col, "stroke-width": sw,
      "stroke-linecap": "round", "stroke-dasharray": C,
      "stroke-dashoffset": C, transform: `rotate(-90 ${S / 2} ${S / 2})`
    }, s);
    c.style.transition = "stroke-dashoffset .9s cubic-bezier(.22,1,.36,1)";
    requestAnimationFrame(() => c.setAttribute("stroke-dashoffset", C - (C * Math.min(100, pct)) / 100));
    el("text", {
      x: S / 2, y: S / 2 + (opt.sub ? 0 : 6), "text-anchor": "middle",
      fill: cssv("--ink", "#14181F"), "font-size": opt.fs || 23, "font-weight": 700,
      "font-family": "Inter, sans-serif"
    }, s).textContent = (opt.label !== undefined ? opt.label : Math.round(pct) + "%");
    if (opt.sub) el("text", {
      x: S / 2, y: S / 2 + 17, "text-anchor": "middle",
      fill: cssv("--muted", "#6B7480"), "font-size": 10.5
    }, s).textContent = opt.sub;
    title(s, opt.tip || "");
    return s;
  }

  /* ----------------------------------------------------------------------
     7. Sparkline
     ---------------------------------------------------------------------- */
  function spark(host, vals, opt = {}) {
    const W = opt.w || 160, H = opt.h || 34;
    const s = svgRoot(host, W, H);
    const col = opt.color || cssv("--accent", "#E8702A");
    const mn = Math.min(...vals), mx = Math.max(...vals), rg = mx - mn || 1;
    const px = i => (W * i) / (vals.length - 1);
    const py = v => H - 3 - ((H - 8) * (v - mn)) / rg;
    const d = vals.map((v, i) => (i ? "L" : "M") + px(i).toFixed(1) + " " + py(v).toFixed(1)).join(" ");
    const gid = "sp" + Math.random().toString(36).slice(2, 8);
    const defs = el("defs", {}, s);
    const lg = el("linearGradient", { id: gid, x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el("stop", { offset: "0%", "stop-color": col, "stop-opacity": .3 }, lg);
    el("stop", { offset: "100%", "stop-color": col, "stop-opacity": 0 }, lg);
    el("path", { d: d + ` L${W} ${H} L0 ${H} Z`, fill: `url(#${gid})` }, s);
    el("path", { d, fill: "none", stroke: col, "stroke-width": 1.9, "stroke-linecap": "round" }, s);
    el("circle", { cx: px(vals.length - 1), cy: py(vals[vals.length - 1]), r: 2.6, fill: col }, s);
    return s;
  }

  /* ----------------------------------------------------------------------
     8. Heatmap (DOM-based for crisp Arabic labels)
     rows:[label], cols:[label], values:[[n]]
     ---------------------------------------------------------------------- */
  function heatmap(host, rows, cols, values, opt = {}) {
    const max = opt.max ?? Math.max(...values.flat());
    const min = opt.min ?? 0;
    const base = opt.hue || "accent";
    const c1 = cssv("--accent", "#E8702A");
    host.innerHTML = "";
    const g = document.createElement("div");
    g.className = "heat";
    g.style.gridTemplateColumns = `minmax(90px,1.4fr) repeat(${cols.length},1fr)`;
    g.appendChild(document.createElement("div"));
    cols.forEach(c => {
      const d = document.createElement("div");
      d.className = "heat-lbl"; d.textContent = c; g.appendChild(d);
    });
    rows.forEach((r, i) => {
      const lb = document.createElement("div");
      lb.className = "heat-lbl";
      lb.style.justifyContent = "flex-start";
      lb.style.textAlign = "start";
      lb.textContent = r;
      g.appendChild(lb);
      cols.forEach((c, j) => {
        const v = values[i][j];
        const t = max === min ? 0 : (v - min) / (max - min);
        const d = document.createElement("div");
        d.className = "heat-cell";
        d.style.background = `color-mix(in srgb, ${c1} ${Math.round(14 + t * 86)}%, var(--surface-2))`;
        d.style.color = t > 0.52 ? "#fff" : "var(--ink-2)";
        d.textContent = opt.fmt ? opt.fmt(v) : v;
        d.title = `${r} · ${c}: ${opt.fmt ? opt.fmt(v) : v}${opt.unit || ""}`;
        g.appendChild(d);
      });
    });
    host.appendChild(g);
    return g;
  }

  /* ----------------------------------------------------------------------
     9. Scatter plot (for simulation / psychometrics)
     pts: [{x,y,label,group}]  groups:[{name,color}]
     ---------------------------------------------------------------------- */
  function scatter(host, pts, opt = {}) {
    const W = opt.w || 640, H = opt.h || 330;
    const pad = { t: 16, r: 16, b: 42, l: 52 };
    const s = svgRoot(host, W, H);
    const pal = PALETTE(), mu = cssv("--muted", "#6B7480");
    const xs = pts.map(p => p.x), ys = pts.map(p => p.y);
    const xmin = opt.xmin ?? Math.min(...xs), xmax = opt.xmax ?? niceMax(Math.max(...xs));
    const ymin = opt.ymin ?? 0, ymax = opt.ymax ?? niceMax(Math.max(...ys) * 1.08);
    const x0 = pad.l, x1 = W - pad.r, y0 = pad.t, y1 = H - pad.b;
    yGrid(s, x0, x1, y0, y1, ymax, 4, opt.yfmt);
    const px = v => x0 + ((x1 - x0) * (v - xmin)) / (xmax - xmin);
    const py = v => y1 - ((y1 - y0) * (v - ymin)) / (ymax - ymin);
    if (opt.zones) opt.zones.forEach(z => {
      el("rect", {
        x: px(z.x0), y: py(z.y1), width: px(z.x1) - px(z.x0), height: py(z.y0) - py(z.y1),
        fill: z.color, opacity: z.opacity ?? .08
      }, s);
      if (z.label) el("text", {
        x: px(z.x0) + 6, y: py(z.y1) + 14, fill: z.textColor || mu, "font-size": 10.5, "font-weight": 600
      }, s).textContent = z.label;
    });
    const groups = opt.groups || [{ name: "", color: pal[0] }];
    pts.forEach(p => {
      const gi = groups.findIndex(g => g.name === p.group);
      const col = groups[gi < 0 ? 0 : gi].color || pal[0];
      const c = el("circle", {
        cx: px(p.x), cy: py(p.y), r: p.r || opt.r || 5,
        fill: col, opacity: .74, stroke: cssv("--surface", "#fff"), "stroke-width": 1.2
      }, s);
      title(c, `${p.label || ""} (${nf(p.x, 2)}, ${nf(p.y, 2)})`);
    });
    for (let i = 0; i <= 4; i++) {
      const v = xmin + ((xmax - xmin) / 4) * i;
      el("text", {
        x: px(v), y: y1 + 17, "text-anchor": "middle", fill: mu, "font-size": 11,
        "font-family": "Inter, sans-serif"
      }, s).textContent = opt.xfmt ? opt.xfmt(v) : nf(v, 2);
    }
    if (opt.xlabel) el("text", {
      x: (x0 + x1) / 2, y: H - 6, "text-anchor": "middle", fill: mu, "font-size": 11.5
    }, s).textContent = opt.xlabel;
    if (opt.ylabel) el("text", {
      x: 12, y: (y0 + y1) / 2, "text-anchor": "middle", fill: mu, "font-size": 11.5,
      transform: `rotate(-90 12 ${(y0 + y1) / 2})`
    }, s).textContent = opt.ylabel;
    el("line", { x1: x0, x2: x1, y1, y2: y1, stroke: cssv("--line", "#E6E9ED"), "stroke-width": 1.5 }, s);
    return s;
  }

  /* ----------------------------------------------------------------------
     10. Maturity ladder (0..5 steps)
     ---------------------------------------------------------------------- */
  function ladder(host, levels, opt = {}) {
    const W = opt.w || 640, H = opt.h || 190;
    const s = svgRoot(host, W, H);
    const n = levels.length, bw = (W - 10) / n;
    const acc = cssv("--accent", "#E8702A"), a2 = cssv("--accent-2", "#FF9A52");
    const mu = cssv("--muted", "#6B7480"), ink = cssv("--ink-2", "#2B323D");
    const maxH = H - 56;
    levels.forEach((lv, i) => {
      const h = maxH * ((i + 1) / n);
      const x = 5 + i * bw;
      const reached = lv.pct !== undefined;
      el("rect", {
        x: x + 4, y: H - 36 - h, width: bw - 8, height: h, rx: 7,
        fill: cssv("--surface-3", "#EDF0F3")
      }, s);
      if (reached) {
        const fh = h * Math.min(1, lv.pct / 100);
        const gid = "lg" + i + Math.random().toString(36).slice(2, 6);
        const defs = el("defs", {}, s);
        const lg = el("linearGradient", { id: gid, x1: 0, y1: 1, x2: 0, y2: 0 }, defs);
        el("stop", { offset: "0%", "stop-color": acc }, lg);
        el("stop", { offset: "100%", "stop-color": a2 }, lg);
        const r = el("rect", {
          x: x + 4, y: H - 36 - fh, width: bw - 8, height: fh, rx: 7, fill: `url(#${gid})`
        }, s);
        title(r, `${lv.name}: ${Math.round(lv.pct)}% (${lv.done}/${lv.total})`);
        el("text", {
          x: x + bw / 2, y: H - 36 - h - 7, "text-anchor": "middle", fill: ink,
          "font-size": 12.5, "font-weight": 700, "font-family": "Inter, sans-serif"
        }, s).textContent = Math.round(lv.pct) + "%";
      }
      wrapLabel(lv.name, 11).forEach((ln, k) => {
        el("text", {
          x: x + bw / 2, y: H - 20 + k * 11, "text-anchor": "middle", fill: mu, "font-size": 10.5
        }, s).textContent = ln;
      });
    });
    return s;
  }

  /* ----------------------------------------------------------------------
     11. Thumbnail generator for project cards (abstract, identity-coloured)
     ---------------------------------------------------------------------- */
  function thumb(host, kind) {
    const W = 400, H = 152;
    const s = svgRoot(host, W, H);
    const acc = cssv("--accent", "#E8702A"), a2 = cssv("--accent-2", "#FF9A52");
    const te = cssv("--teal", "#1C6B72"), nv = cssv("--navy", "#1E3A5F");
    const ln = cssv("--line", "#E6E9ED"), sf = cssv("--surface", "#fff");
    el("rect", { x: 0, y: 0, width: W, height: H, fill: cssv("--surface-2", "#F4F6F8") }, s);
    for (let i = 0; i < 16; i++) for (let j = 0; j < 7; j++)
      el("circle", { cx: 12 + i * 26, cy: 11 + j * 22, r: 1, fill: ln }, s);
    const rnd = (seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280)(kind.length * 977 + 13);
    if (kind === "compliance") {
      const cols = 7, rows = 4;
      for (let i = 0; i < cols * rows; i++) {
        const t = rnd();
        el("rect", {
          x: 42 + (i % cols) * 45, y: 24 + Math.floor(i / cols) * 27, width: 38, height: 20, rx: 5,
          fill: `color-mix(in srgb, ${acc} ${Math.round(16 + t * 84)}%, ${sf})`
        }, s);
      }
    } else if (kind === "quality") {
      const vals = [0.86, 0.72, 0.94, 0.61, 0.79, 0.9];
      vals.forEach((v, i) => {
        el("rect", { x: 46 + i * 52, y: H - 24 - 96 * v, width: 30, height: 96 * v, rx: 6,
          fill: i % 2 ? te : acc }, s);
      });
      el("line", { x1: 36, x2: W - 36, y1: H - 24 - 96 * 0.85, y2: H - 24 - 96 * 0.85,
        stroke: cssv("--bad", "#B23A2E"), "stroke-width": 1.6, "stroke-dasharray": "5 4" }, s);
    } else if (kind === "kpi") {
      let d = "M 30 110";
      for (let i = 1; i <= 10; i++) d += ` L ${30 + i * 34} ${110 - i * 6 - rnd() * 26}`;
      el("path", { d: d + ` L ${370} ${132} L 30 132 Z`, fill: acc, opacity: .14 }, s);
      el("path", { d, fill: "none", stroke: acc, "stroke-width": 2.8, "stroke-linecap": "round" }, s);
      let d2 = "M 30 124";
      for (let i = 1; i <= 10; i++) d2 += ` L ${30 + i * 34} ${124 - i * 3 - rnd() * 20}`;
      el("path", { d: d2, fill: "none", stroke: te, "stroke-width": 2.2, "stroke-dasharray": "6 4" }, s);
    } else if (kind === "portfolio") {
      [[38, 92, 52], [100, 64, 52], [162, 112, 52], [224, 46, 52], [286, 78, 52]].forEach((b, i) => {
        el("rect", { x: b[0], y: H - 22 - b[1], width: b[2], height: b[1], rx: 6,
          fill: i === 3 ? te : acc, opacity: i === 3 ? 1 : .35 + i * .14 }, s);
      });
    } else if (kind === "sharing") {
      const xs = [40, 118, 196, 274, 344];
      xs.forEach((x, i) => {
        el("rect", { x, y: 56, width: 58, height: 40, rx: 8, fill: i < 3 ? acc : te,
          opacity: i < 3 ? 1 - i * .18 : .5 }, s);
        if (i < xs.length - 1) el("path", {
          d: `M ${x + 60} 76 L ${xs[i + 1] - 4} 76`, stroke: ln, "stroke-width": 2,
          "marker-end": "none"
        }, s);
      });
    } else if (kind === "exam") {
      for (let i = 0; i < 44; i++) {
        el("circle", {
          cx: 40 + rnd() * 330, cy: 24 + rnd() * 104, r: 3 + rnd() * 5,
          fill: rnd() > .5 ? acc : nv, opacity: .55
        }, s);
      }
      el("line", { x1: 36, x2: 372, y1: 76, y2: 76, stroke: ln, "stroke-width": 1.4 }, s);
    } else { /* sem */
      const nodes = [[70, 46], [70, 106], [200, 76], [330, 46], [330, 106]];
      [[0, 2], [1, 2], [2, 3], [2, 4]].forEach(e => el("line", {
        x1: nodes[e[0]][0], y1: nodes[e[0]][1], x2: nodes[e[1]][0], y2: nodes[e[1]][1],
        stroke: acc, "stroke-width": 2, opacity: .55
      }, s));
      nodes.forEach((n, i) => {
        el("circle", { cx: n[0], cy: n[1], r: i === 2 ? 26 : 20, fill: i === 2 ? acc : sf,
          stroke: i === 2 ? acc : te, "stroke-width": 2.4 }, s);
      });
    }
    return s;
  }

  /* ----------------------------------------------------------------------
     12. Pareto — bars (descending) + cumulative % line on a right axis
     data: [{label,value}]
     ---------------------------------------------------------------------- */
  function pareto(host, data, opt = {}) {
    const W = opt.w || 660, H = opt.h || 300;
    const pad = { t: 16, r: 42, b: opt.labelLines === 2 ? 50 : 36, l: 46 };
    const s = svgRoot(host, W, H);
    const acc = cssv("--accent", "#E8702A"), te = cssv("--teal", "#1C6B72");
    const mu = cssv("--muted", "#6B7480");
    const d = [...data].sort((a, b) => b.value - a.value);
    const tot = d.reduce((a, b) => a + b.value, 0) || 1;
    const max = niceMax(Math.max(...d.map(x => x.value)) * 1.1);
    const x0 = pad.l, x1 = W - pad.r, y0 = pad.t, y1 = H - pad.b;
    yGrid(s, x0, x1, y0, y1, max, 4);
    /* right axis 0..100 */
    for (let i = 0; i <= 4; i++) {
      const y = y1 - ((y1 - y0) * i) / 4;
      el("text", {
        x: x1 + 8, y: y + 4, fill: te, "font-size": 10.5, "font-family": "Inter, sans-serif"
      }, s).textContent = (i * 25) + "%";
    }
    const bw = (x1 - x0) / d.length;
    let cum = 0; const pts = [];
    d.forEach((it, i) => {
      const h = ((y1 - y0) * it.value) / max;
      const x = x0 + i * bw;
      const r = el("rect", {
        x: x + bw * 0.16, y: y1 - h, width: bw * 0.68, height: h, rx: 4,
        fill: i === 0 ? acc : `color-mix(in srgb, ${acc} ${Math.round(88 - i * 11)}%, ${cssv("--surface-3", "#EDF0F3")})`
      }, s);
      title(r, `${it.label}: ${nf(it.value)} (${Math.round(it.value / tot * 100)}%)`);
      if (h > 17) el("text", {
        x: x + bw / 2, y: y1 - h + 13, "text-anchor": "middle", fill: "#fff",
        "font-size": 10.5, "font-weight": 600, "font-family": "Inter, sans-serif"
      }, s).textContent = it.value;
      cum += it.value;
      pts.push([x + bw / 2, y1 - ((y1 - y0) * (cum / tot))]);
      (opt.labelLines === 2 ? wrapLabel(it.label, 12) : [it.label]).forEach((ln, k) =>
        el("text", {
          x: x + bw / 2, y: y1 + 15 + k * 11.5, "text-anchor": "middle", fill: mu, "font-size": 10.5
        }, s).textContent = ln);
    });
    el("path", {
      d: pts.map((p, i) => (i ? "L" : "M") + p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" "),
      fill: "none", stroke: te, "stroke-width": 2.2, "stroke-linecap": "round"
    }, s);
    pts.forEach((p, i) => {
      const c = el("circle", {
        cx: p[0], cy: p[1], r: 3.2, fill: cssv("--surface", "#fff"), stroke: te, "stroke-width": 2
      }, s);
      title(c, `${d[i].label} — ${t80(pts, tot, d, i)}`);
    });
    if (opt.rule80) {
      const y = y1 - (y1 - y0) * 0.8;
      el("line", {
        x1: x0, x2: x1, y1: y, y2: y, stroke: te, "stroke-width": 1.2, "stroke-dasharray": "4 4", opacity: .7
      }, s);
    }
    el("line", { x1: x0, x2: x1, y1, y2: y1, stroke: cssv("--line", "#E6E9ED"), "stroke-width": 1.5 }, s);
    return s;
    function t80(pts, tot, d, i) {
      let c = 0; for (let j = 0; j <= i; j++) c += d[j].value;
      return Math.round((c / tot) * 100) + "% cumulative";
    }
  }

  /* ----------------------------------------------------------------------
     13. Bullet bar — actual vs target, compact
     ---------------------------------------------------------------------- */
  function bullet(host, items, opt = {}) {
    const rowH = opt.rowH || 42;
    const W = opt.w || 520, H = items.length * rowH + 8;
    const s = svgRoot(host, W, H);
    const ink = cssv("--ink-2", "#2B323D"), mu = cssv("--muted", "#6B7480");
    const lw = opt.labelW ?? 150, x1 = W - 52;
    items.forEach((it, i) => {
      const y = 6 + i * rowH;
      const max = it.max || 100;
      el("text", { x: lw - 10, y: y + 12, "text-anchor": "end", fill: ink, "font-size": 12 }, s)
        .textContent = it.label;
      el("rect", { x: lw, y: y + 4, width: x1 - lw, height: 15, rx: 4, fill: cssv("--surface-3", "#EDF0F3") }, s);
      const w = ((x1 - lw) * Math.min(it.value, max)) / max;
      const ok = it.value >= it.target;
      const r = el("rect", {
        x: lw, y: y + 4, width: Math.max(2, w), height: 15, rx: 4,
        fill: ok ? cssv("--ok", "#1C7A4A") : it.value >= it.target * .9 ? cssv("--accent", "#0B7A6F") : cssv("--bad-2", "#E08C83")
      }, s);
      title(r, `${it.label}: ${nf(it.value, 1)}${opt.unit || ""} / ${t_(it.target)}`);
      const tx = lw + ((x1 - lw) * it.target) / max;
      el("line", { x1: tx, x2: tx, y1: y, y2: y + 23, stroke: ink, "stroke-width": 2 }, s);
      el("text", {
        x: x1 + 6, y: y + 16, fill: ink, "font-size": 11.5, "font-weight": 700, "font-family": "Inter, sans-serif"
      }, s).textContent = nf(it.value, 1) + (opt.unit || "");
      if (it.note) el("text", { x: lw, y: y + 34, fill: mu, "font-size": 10.5 }, s).textContent = it.note;
    });
    return s;
    function t_(v) { return nf(v, 1) + (opt.unit || ""); }
  }

  /* ----------------------------------------------------------------------
     14. CI dot plot — estimate with a confidence interval per row
     data: [{label, value, lo, hi, n?}]
     ---------------------------------------------------------------------- */
  function ci(host, data, opt = {}) {
    const rowH = opt.rowH || 38;
    const W = opt.w || 580, H = data.length * rowH + 34;
    const s = svgRoot(host, W, H);
    const acc = cssv("--accent", "#E8702A"), ink = cssv("--ink-2", "#2B323D");
    const mu = cssv("--muted", "#6B7480"), ln = cssv("--line", "#E6E9ED");
    const lw = opt.labelW ?? 140, x1 = W - (opt.valueW ?? 92);
    const lo = opt.min ?? Math.min(...data.map(d => d.lo)) * 0.96;
    const hi = opt.max ?? Math.max(...data.map(d => d.hi)) * 1.04;
    const px = v => lw + ((x1 - lw) * (v - lo)) / (hi - lo);
    /* gridlines */
    for (let i = 0; i <= 4; i++) {
      const v = lo + ((hi - lo) / 4) * i;
      el("line", { x1: px(v), x2: px(v), y1: 4, y2: H - 22, stroke: ln, "stroke-width": 1 }, s);
      el("text", {
        x: px(v), y: H - 7, "text-anchor": "middle", fill: mu, "font-size": 10.5,
        "font-family": "Inter, sans-serif"
      }, s).textContent = nf(v, opt.dec ?? 1) + (opt.unit || "");
    }
    if (opt.ref !== undefined) {
      el("line", {
        x1: px(opt.ref), x2: px(opt.ref), y1: 2, y2: H - 22,
        stroke: cssv("--navy", "#1E3A5F"), "stroke-width": 1.6, "stroke-dasharray": "5 4"
      }, s);
    }
    data.forEach((d, i) => {
      const y = 14 + i * rowH;
      el("text", { x: lw - 10, y: y + 4, "text-anchor": "end", fill: ink, "font-size": 12 }, s)
        .textContent = d.label;
      const a = px(d.lo), b = px(d.hi);
      el("line", { x1: a, x2: b, y1: y, y2: y, stroke: acc, "stroke-width": 2.6, "stroke-linecap": "round", opacity: .42 }, s);
      [a, b].forEach(x => el("line", { x1: x, x2: x, y1: y - 5, y2: y + 5, stroke: acc, "stroke-width": 2, opacity: .72 }, s));
      const c = el("circle", {
        cx: px(d.value), cy: y, r: 5.6, fill: acc,
        stroke: cssv("--surface", "#fff"), "stroke-width": 2
      }, s);
      title(c, `${d.label}: ${nf(d.value, opt.dec ?? 1)}${opt.unit || ""} (${nf(d.lo, opt.dec ?? 1)} – ${nf(d.hi, opt.dec ?? 1)})${d.n ? " · n=" + d.n : ""}`);
      el("text", {
        x: x1 + 8, y: y + 4, fill: ink, "font-size": 11.5, "font-weight": 600,
        "font-family": "Inter, sans-serif"
      }, s).textContent = nf(d.value, opt.dec ?? 1) + (opt.unit || "");
      el("text", {
        x: x1 + 8, y: y + 16, fill: mu, "font-size": 9.8, "font-family": "Inter, sans-serif"
      }, s).textContent = `±${nf((d.hi - d.lo) / 2, opt.dec ?? 1)}`;
    });
    return s;
  }

  global.Chart = { bars, hbars, stacked, lines, donut, ring, spark, heatmap, scatter, ladder, thumb,
                   pareto, bullet, ci, palette: PALETTE, status: STATUS, nf, cssv };
})(window);

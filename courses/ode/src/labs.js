(function () {
  "use strict";

  function isNight() {
    return false;
  }

  function themeColors() {
    if (isNight()) {
      return {
        bg: "#0d1626",
        bgAlt: "#111e33",
        grid: "rgba(122,162,247,0.10)",
        gridMinor: "rgba(122,162,247,0.05)",
        axis: "#647a99",
        ink: "#e6edf7",
        muted: "#9eb0c7",
        cageLine: "rgba(158,176,199,0.22)",
        floorFill: "rgba(22,38,64,0.55)",
        wallFill: "rgba(17,30,51,0.35)",
        sliceFill: "rgba(130,170,255,0.085)",
        sliceStroke: "#82aaff",
        blue: "#7aa2f7",
        green: "#5ed4b3",
        red: "#f28b82",
        amber: "#f6c177",
        purple: "#b49cf0"
      };
    }
    return {
      bg: "#fbfaf6",
      bgAlt: "#f3efe6",
      grid: "rgba(19,34,56,0.08)",
      gridMinor: "rgba(19,34,56,0.04)",
      axis: "#7c8999",
      ink: "#132238",
      muted: "#55657d",
      cageLine: "rgba(19,34,56,0.16)",
      floorFill: "rgba(235,230,218,0.45)",
      wallFill: "rgba(243,239,230,0.32)",
      sliceFill: "rgba(30,58,138,0.065)",
      sliceStroke: "#1e3a8a",
      blue: "#1d4ed8",
      green: "#0f6e56",
      red: "#a62b2b",
      amber: "#b45309",
      purple: "#5b4b8a"
    };
  }

  const PALETTE = {
    get ink() { return isNight() ? "#e6edf7" : "#132238"; },
    get muted() { return isNight() ? "#9eb0c7" : "#55657d"; },
    get grid() { return isNight() ? "rgba(122,162,247,0.10)" : "#e8e3d9"; },
    get axis() { return isNight() ? "#647a99" : "#808c9c"; },
    get blue() { return isNight() ? "#7aa2f7" : "#1d4ed8"; },
    get blueSoft() { return isNight() ? "rgba(122,162,247,0.16)" : "rgba(29,78,216,0.12)"; },
    get green() { return isNight() ? "#5ed4b3" : "#0f6e56"; },
    get greenSoft() { return isNight() ? "rgba(94,212,179,0.16)" : "rgba(15,110,86,0.12)"; },
    get red() { return isNight() ? "#f28b82" : "#a62b2b"; },
    get redSoft() { return isNight() ? "rgba(242,139,130,0.16)" : "rgba(166,43,43,0.12)"; },
    get amber() { return isNight() ? "#f6c177" : "#b45309"; },
    get purple() { return isNight() ? "#b49cf0" : "#5b4b8a"; },
    get gray() { return isNight() ? "#7c91ab" : "#8a99a8"; }
  };

  /* ---------- Utilities ---------- */
  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(() => el.classList.remove("show"), 2200);
  }

  function setupCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(200, Math.round(rect.width));
    const h = Math.max(150, Math.round(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, w, h };
  }

  function makeTransform(w, h, xmin, xmax, ymin, ymax) {
    const sx = w / (xmax - xmin);
    const sy = h / (ymax - ymin);
    return {
      xmin, xmax, ymin, ymax, sx, sy,
      toX: x => (x - xmin) * sx,
      toY: y => h - (y - ymin) * sy,
      toWX: px => xmin + px / sx,
      toWY: py => ymin + (h - py) / sy
    };
  }

  function drawGrid(ctx, w, h, tf, step = 1) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = isNight() ? "#0d1626" : "#fbfaf6";
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = PALETTE.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = Math.ceil(tf.xmin / step) * step; x <= tf.xmax; x += step) {
      const px = tf.toX(x);
      ctx.moveTo(px, 0); ctx.lineTo(px, h);
    }
    for (let y = Math.ceil(tf.ymin / step) * step; y <= tf.ymax; y += step) {
      const py = tf.toY(y);
      ctx.moveTo(0, py); ctx.lineTo(w, py);
    }
    ctx.stroke();

    ctx.strokeStyle = PALETTE.axis;
    ctx.lineWidth = 1.25;
    ctx.beginPath();
    if (tf.ymin <= 0 && tf.ymax >= 0) {
      const y0 = tf.toY(0);
      ctx.moveTo(0, y0); ctx.lineTo(w, y0);
    }
    if (tf.xmin <= 0 && tf.xmax >= 0) {
      const x0 = tf.toX(0);
      ctx.moveTo(x0, 0); ctx.lineTo(x0, h);
    }
    ctx.stroke();
  }

  function drawArrow(ctx, x1, y1, x2, y2, color, lw = 2, head = 8) {
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 1e-3) return;
    const ang = Math.atan2(dy, dx);
    ctx.save();
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - head * Math.cos(ang - 0.38), y2 - head * Math.sin(ang - 0.38));
    ctx.lineTo(x2 - head * Math.cos(ang + 0.38), y2 - head * Math.sin(ang + 0.38));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawVectorField(ctx, tf, f, nx = 17, ny = 15, scale = 0.65) {
    const dx = (tf.xmax - tf.xmin) / nx;
    const dy = (tf.ymax - tf.ymin) / ny;
    ctx.save();
    ctx.strokeStyle = "rgba(82,96,109,0.28)";
    ctx.fillStyle = "rgba(82,96,109,0.34)";
    ctx.lineWidth = 1;
    for (let i = 0; i <= nx; i++) {
      for (let j = 0; j <= ny; j++) {
        const x = tf.xmin + (i + 0.5) * dx;
        const y = tf.ymin + (j + 0.5) * dy;
        const [vx, vy] = f(x, y);
        const mag = Math.hypot(vx, vy);
        if (!isFinite(mag) || mag < 1e-6) continue;
        const ux = vx / mag, uy = vy / mag;
        const len = Math.min(dx, dy) * scale * 0.5;
        const x1 = tf.toX(x - ux * len * 0.5);
        const y1 = tf.toY(y - uy * len * 0.5);
        const x2 = tf.toX(x + ux * len * 0.5);
        const y2 = tf.toY(y + uy * len * 0.5);
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        const ang = Math.atan2(y2 - y1, x2 - x1);
        ctx.beginPath();
        ctx.moveTo(x2, y2);
        ctx.lineTo(x2 - 4 * Math.cos(ang - 0.5), y2 - 4 * Math.sin(ang - 0.5));
        ctx.lineTo(x2 - 4 * Math.cos(ang + 0.5), y2 - 4 * Math.sin(ang + 0.5));
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function rk4(f, y0, t0, dt) {
    const n = y0.length;
    const k1 = f(y0, t0);
    const y2 = new Array(n);
    for (let i = 0; i < n; i++) y2[i] = y0[i] + 0.5 * dt * k1[i];
    const k2 = f(y2, t0 + 0.5 * dt);
    const y3 = new Array(n);
    for (let i = 0; i < n; i++) y3[i] = y0[i] + 0.5 * dt * k2[i];
    const k3 = f(y3, t0 + 0.5 * dt);
    const y4 = new Array(n);
    for (let i = 0; i < n; i++) y4[i] = y0[i] + dt * k3[i];
    const k4 = f(y4, t0 + dt);
    const out = new Array(n);
    for (let i = 0; i < n; i++) out[i] = y0[i] + (dt / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]);
    return out;
  }

  function integrate2D(f, x0, y0, dt, steps, bound = 12) {
    const pts = [[x0, y0]];
    let s = [x0, y0];
    for (let i = 0; i < steps; i++) {
      s = rk4(p => f(p[0], p[1]), s, i * dt, dt);
      if (!isFinite(s[0]) || !isFinite(s[1]) || Math.hypot(s[0], s[1]) > bound) break;
      pts.push([s[0], s[1]]);
    }
    return pts;
  }

  // Exact 2x2 Matrix Exponential using Cayley-Hamilton / spectral formula
  function matExp2x2(A, t) {
    const [a, b, c, d] = A;
    const tr = a + d;
    const det = a * d - b * c;
    const m = tr * 0.5;
    const disc = m * m - det;
    const em = Math.exp(Math.max(-30, Math.min(30, m * t)));
    // B = A - m I
    const b11 = a - m, b12 = b, b21 = c, b22 = d - m;
    let c0, c1;
    if (disc > 1e-8) {
      const k = Math.sqrt(disc);
      c0 = Math.cosh(Math.min(30, k * t));
      c1 = Math.sinh(Math.min(30, k * t)) / k;
    } else if (disc < -1e-8) {
      const w = Math.sqrt(-disc);
      c0 = Math.cos(w * t);
      c1 = Math.sin(w * t) / w;
    } else {
      c0 = 1;
      c1 = t;
    }
    return [
      em * (c0 + c1 * b11), em * (c1 * b12),
      em * (c1 * b21), em * (c0 + c1 * b22)
    ];
  }

  function matVec2(M, v) {
    return [M[0] * v[0] + M[1] * v[1], M[2] * v[0] + M[3] * v[1]];
  }

  function getPointerPos(canvas, e) {
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return [clientX - rect.left, clientY - rect.top];
  }

  /* ---------- Navigation & Progress ---------- */
  const STORAGE_KEY = "ode_ch5_ch6_progress_v1";
  const ALL_MODULES = ["mod-0", "mod-1", "mod-2", "mod-3", "mod-4", "mod-5", "mod-6", "mod-7", "mod-8", "mod-quiz"];
  let completed = new Set();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) JSON.parse(raw).forEach(id => completed.add(id));
  } catch (_) {}

  function saveProgress() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(completed))); } catch (_) {}
  }

  function updateProgressUI() {
    const count = completed.size;
    const total = ALL_MODULES.length;
    const pct = Math.round((count / total) * 100);
    const fill = document.getElementById("progress-fill");
    const txt = document.getElementById("progress-text");
    const mp = document.getElementById("mobile-progress");
    if (fill) fill.style.width = pct + "%";
    if (txt) txt.textContent = `${count} / ${total} 模块`;
    if (mp) mp.textContent = `${pct}%`;

    document.querySelectorAll(".nav-item").forEach(btn => {
      const id = btn.dataset.target;
      const done = completed.has(id) || (id === "mod-8b" && completed.has("mod-8"));
      btn.classList.toggle("done", done);
    });
    document.querySelectorAll(".complete-toggle").forEach(btn => {
      const id = btn.dataset.module;
      const done = completed.has(id);
      btn.classList.toggle("done", done);
      btn.textContent = done ? "✓ 已完成（点击取消）" : btn.dataset.defaultText || "标记已完成";
    });
  }

  document.querySelectorAll(".complete-toggle").forEach(btn => {
    btn.dataset.defaultText = btn.textContent;
    btn.addEventListener("click", () => {
      const id = btn.dataset.module;
      if (completed.has(id)) {
        completed.delete(id);
        showToast("已取消完成标记");
      } else {
        completed.add(id);
        showToast("已记录学习进度 ✓");
      }
      saveProgress();
      updateProgressUI();
    });
  });

  const resetProgBtn = document.getElementById("reset-progress-btn");
  if (resetProgBtn) {
    resetProgBtn.addEventListener("click", () => {
      completed.clear();
      saveProgress();
      updateProgressUI();
      showToast("学习进度已重置");
    });
  }

  const sidebar = document.getElementById("sidebar");
  const overlay = document.getElementById("sidebar-overlay");
  const menuToggle = document.getElementById("menu-toggle");

  function closeSidebar() {
    sidebar.classList.remove("open");
    overlay.classList.remove("open");
  }
  if (menuToggle) menuToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");
    overlay.classList.toggle("open");
  });
  if (overlay) overlay.addEventListener("click", closeSidebar);

  window.jumpTo = function (id) {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      closeSidebar();
    }
  };

  document.querySelectorAll(".nav-item").forEach(btn => {
    btn.addEventListener("click", () => window.jumpTo(btn.dataset.target));
  });

  // Scrollspy
  const sections = Array.from(document.querySelectorAll(".module-section"));
  const navBtns = Array.from(document.querySelectorAll(".nav-item"));
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navBtns.forEach(b => b.classList.toggle("active", b.dataset.target === id));
        }
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    sections.forEach(s => io.observe(s));
  }

  /* ---------- Lab 1: Liouville & Wronskian ---------- */
  const lab1 = (() => {
    const canvas = document.getElementById("canvas-liouville");
    if (!canvas) return null;
    const tSlider = document.getElementById("lv-t");
    const tVal = document.getElementById("lv-t-val");
    const playBtn = document.getElementById("lv-play");
    const resetBtn = document.getElementById("lv-reset");
    const a11 = document.getElementById("lv-a11"), a12 = document.getElementById("lv-a12");
    const a21 = document.getElementById("lv-a21"), a22 = document.getElementById("lv-a22");
    let v1 = [1.5, 0.3], v2 = [0.4, 1.4];
    let varMode = false;
    let playing = false, raf = null, lastTs = 0, dragIdx = -1;

    function getA() {
      return [parseFloat(a11.value) || 0, parseFloat(a12.value) || 0, parseFloat(a21.value) || 0, parseFloat(a22.value) || 0];
    }

    function varA(t) {
      return [Math.cos(t), 1.0, 0.0, -0.3];
    }

    function integrateVar(v0, tEnd, steps = 80) {
      const pts = [[0, v0[0], v0[1]]];
      if (Math.abs(tEnd) < 1e-9) return pts;
      const dt = tEnd / steps;
      let s = [v0[0], v0[1]];
      for (let i = 0; i < steps; i++) {
        const ti = i * dt;
        s = rk4((y, tt) => {
          const M = varA(tt);
          return [M[0] * y[0] + M[1] * y[1], M[2] * y[0] + M[3] * y[1]];
        }, s, ti, dt);
        pts.push([(i + 1) * dt, s[0], s[1]]);
      }
      return pts;
    }

    function draw() {
      const { ctx, w, h } = setupCanvas(canvas);
      const tf = makeTransform(w, h, -3.5, 3.5, -3.5, 3.5);
      drawGrid(ctx, w, h, tf, 1);
      const t = parseFloat(tSlider.value);
      let tr, detA, u1, u2, wl, trail1 = [], trail2 = [];

      if (varMode) {
        const M = varA(t);
        tr = M[0] + M[3];
        detA = M[0] * M[3] - M[1] * M[2];
        const nSteps = Math.max(20, Math.round(Math.abs(t) * 60));
        trail1 = integrateVar(v1, t, nSteps);
        trail2 = integrateVar(v2, t, nSteps);
        const last1 = trail1[trail1.length - 1];
        const last2 = trail2[trail2.length - 1];
        u1 = [last1[1], last1[2]];
        u2 = [last2[1], last2[2]];
        const w0 = v1[0] * v2[1] - v1[1] * v2[0];
        wl = w0 * Math.exp(Math.sin(t) - 0.3 * t);
        document.getElementById("lv-tr").textContent = `${tr.toFixed(2)} (变)`;
        document.getElementById("lv-det").textContent = detA.toFixed(2);
        document.getElementById("lv-status").textContent = `变迹 A(t), t = ${t.toFixed(2)}`;
      } else {
        const A = getA();
        tr = A[0] + A[3];
        detA = A[0] * A[3] - A[1] * A[2];
        const M = matExp2x2(A, t);
        u1 = matVec2(M, v1);
        u2 = matVec2(M, v2);
        const w0 = v1[0] * v2[1] - v1[1] * v2[0];
        wl = w0 * Math.exp(tr * t);
        const steps = 40;
        for (let i = 0; i <= steps; i++) {
          const ti = (t * i) / steps;
          const Mi = matExp2x2(A, ti);
          const p1 = matVec2(Mi, v1);
          const p2 = matVec2(Mi, v2);
          trail1.push([ti, p1[0], p1[1]]);
          trail2.push([ti, p2[0], p2[1]]);
        }
        document.getElementById("lv-tr").textContent = tr.toFixed(2);
        document.getElementById("lv-det").textContent = detA.toFixed(2);
        document.getElementById("lv-status").textContent = `t = ${t.toFixed(2)}`;
      }
      tVal.textContent = t.toFixed(2);

      // Initial parallelogram ghost
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = "rgba(82,96,109,0.45)";
      ctx.fillStyle = "rgba(82,96,109,0.05)";
      ctx.beginPath();
      ctx.moveTo(tf.toX(0), tf.toY(0));
      ctx.lineTo(tf.toX(v1[0]), tf.toY(v1[1]));
      ctx.lineTo(tf.toX(v1[0] + v2[0]), tf.toY(v1[1] + v2[1]));
      ctx.lineTo(tf.toX(v2[0]), tf.toY(v2[1]));
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();

      const drawTrail = (pts, col) => {
        ctx.save();
        ctx.strokeStyle = col;
        ctx.globalAlpha = 0.48;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        pts.forEach((p, i) => {
          if (i === 0) ctx.moveTo(tf.toX(p[1]), tf.toY(p[2]));
          else ctx.lineTo(tf.toX(p[1]), tf.toY(p[2]));
        });
        ctx.stroke();
        ctx.restore();
      };
      drawTrail(trail1, PALETTE.blue);
      drawTrail(trail2, PALETTE.green);

      // Evolved parallelogram
      const w0 = v1[0] * v2[1] - v1[1] * v2[0];
      ctx.save();
      ctx.fillStyle = Math.abs(w0) < 1e-4 ? "rgba(166,75,62,0.2)" : "rgba(44,94,138,0.16)";
      ctx.strokeStyle = PALETTE.blue;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(tf.toX(0), tf.toY(0));
      ctx.lineTo(tf.toX(u1[0]), tf.toY(u1[1]));
      ctx.lineTo(tf.toX(u1[0] + u2[0]), tf.toY(u1[1] + u2[1]));
      ctx.lineTo(tf.toX(u2[0]), tf.toY(u2[1]));
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.restore();

      drawArrow(ctx, tf.toX(0), tf.toY(0), tf.toX(u1[0]), tf.toY(u1[1]), PALETTE.blue, 2.5);
      drawArrow(ctx, tf.toX(0), tf.toY(0), tf.toX(u2[0]), tf.toY(u2[1]), PALETTE.green, 2.5);

      const drawHandle = (v, col, lbl) => {
        const px = tf.toX(v[0]), py = tf.toY(v[1]);
        ctx.fillStyle = "#fff";
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.arc(px, py, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = col; ctx.font = "bold 11px sans-serif";
        ctx.fillText(lbl, px + 9, py - 6);
      };
      drawHandle(v1, PALETTE.blue, "x₁(0)");
      drawHandle(v2, PALETTE.green, "x₂(0)");

      const wt = u1[0] * u2[1] - u1[1] * u2[0];
      document.getElementById("lv-w0").textContent = w0.toFixed(3);
      document.getElementById("lv-wt").textContent = wt.toFixed(3);
      document.getElementById("lv-wl").textContent = wl.toFixed(3);
      document.getElementById("lv-err").textContent = Math.abs(wt - wl).toExponential(2);
    }

    function tick(ts) {
      if (!playing) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
      lastTs = ts;
      let t = parseFloat(tSlider.value) + dt * 0.7;
      if (t > 2.5) t = -1.5;
      tSlider.value = t.toFixed(2);
      draw();
      raf = requestAnimationFrame(tick);
    }

    playBtn.addEventListener("click", () => {
      playing = !playing;
      playBtn.textContent = playing ? "暂停" : "播放";
      if (playing) { lastTs = performance.now(); raf = requestAnimationFrame(tick); }
      else cancelAnimationFrame(raf);
    });
    resetBtn.addEventListener("click", () => {
      playing = false; playBtn.textContent = "播放"; cancelAnimationFrame(raf);
      tSlider.value = 0; draw();
    });
    tSlider.addEventListener("input", draw);
    [a11, a12, a21, a22].forEach(el => el.addEventListener("input", () => {
      varMode = false;
      draw();
    }));

    document.querySelectorAll("[data-lv]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-lv]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const k = btn.dataset.lv;
        varMode = (k === "var");
        if (k === "shrink") { a11.value = -0.6; a12.value = 0.8; a21.value = -0.9; a22.value = -0.2; v1 = [1.5, 0.3]; v2 = [0.4, 1.4]; }
        if (k === "preserve") { a11.value = 0.4; a12.value = 1.0; a21.value = -0.8; a22.value = -0.4; v1 = [1.4, 0.2]; v2 = [0.2, 1.4]; }
        if (k === "expand") { a11.value = 0.4; a12.value = 0.6; a21.value = -0.5; a22.value = 0.3; v1 = [1.0, 0.2]; v2 = [0.2, 1.0]; }
        if (k === "dep") { a11.value = -0.4; a12.value = 0.6; a21.value = -0.6; a22.value = -0.4; v1 = [1.2, 0.8]; v2 = [-1.5, -1.0]; }
        if (k === "var") { a11.value = 1.0; a12.value = 1.0; a21.value = 0.0; a22.value = -0.3; v1 = [1.0, 0.0]; v2 = [0.2, 1.0]; }
        tSlider.value = varMode ? 1.2 : 0.5;
        draw();
      });
    });

    function onDown(e) {
      const { w, h } = setupCanvas(canvas);
      const tf = makeTransform(w, h, -3.5, 3.5, -3.5, 3.5);
      const [px, py] = getPointerPos(canvas, e);
      const d1 = Math.hypot(px - tf.toX(v1[0]), py - tf.toY(v1[1]));
      const d2 = Math.hypot(px - tf.toX(v2[0]), py - tf.toY(v2[1]));
      if (d1 < 22) dragIdx = 1;
      else if (d2 < 22) dragIdx = 2;
    }
    function onMove(e) {
      if (dragIdx === -1) return;
      e.preventDefault();
      const { w, h } = setupCanvas(canvas);
      const tf = makeTransform(w, h, -3.5, 3.5, -3.5, 3.5);
      const [px, py] = getPointerPos(canvas, e);
      const x = Math.max(-3, Math.min(3, tf.toWX(px)));
      const y = Math.max(-3, Math.min(3, tf.toWY(py)));
      if (dragIdx === 1) v1 = [x, y];
      else v2 = [x, y];
      draw();
    }
    function onUp() { dragIdx = -1; }
    canvas.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    canvas.addEventListener("touchstart", onDown, { passive: true });
    canvas.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onUp);

    return { draw };
  })();

  /* ---------- Lab 1B: Publication-Grade 3D Integral Curves + 2D Phase Plane ---------- */
  const lab1b = (() => {
    const c3d = document.getElementById("canvas-3d");
    const c2d = document.getElementById("canvas-2d-proj");
    if (!c3d || !c2d) return null;

    const tSliceEl = document.getElementById("p3d-tslice");
    const tValEl = document.getElementById("p3d-t-val");
    const zoomEl = document.getElementById("p3d-zoom");
    const zoomValEl = document.getElementById("p3d-zoom-val");
    const playBtn = document.getElementById("p3d-play");
    const presetEl = document.getElementById("p3d-preset");
    const resetViewBtn = document.getElementById("p3d-reset-view");
    const badgeEl = document.getElementById("p3d-proj-badge");
    const minDistEl = document.getElementById("p3d-mindist");
    const coordsEl = document.getElementById("p3d-coords");

    let mode = "auto";
    let yaw = 0.64, pitch = 0.40, zoom = 1.0;
    let dragging = false, lx = 0, ly = 0;
    let playing = false, raf = null, lastTs = 0;

    const T_MAX = 4.5, X_LIM = 2.4, DT = 0.03;

    const autoMats = {
      spiral: [-0.35, 1.1, -1.1, -0.35],
      saddle: [0.6, 0.3, 0.3, -0.6],
      deg: [-0.6, 1.0, 0.0, -0.6],
      center: [0.0, 1.2, -1.2, 0.0]
    };

    const seeds = [
      { x0: [1.65, 0.35], name: "γ₁", colorFn: () => PALETTE.blue },
      { x0: [-1.45, -0.55], name: "γ₂", colorFn: () => PALETTE.green },
      { x0: [0.22, 1.65], name: "γ₃", colorFn: () => PALETTE.red }
    ];

    const camPresets = {
      iso:   { yaw: 0.64, pitch: 0.40 },
      phase: { yaw: Math.PI / 2, pitch: 0.0 },
      tx1:   { yaw: 0.0, pitch: Math.PI / 2 - 0.01 },
      tx2:   { yaw: 0.0, pitch: 0.0 }
    };

    function integrate3D(x0) {
      const steps = Math.round(T_MAX / DT);
      const pts = [[0, x0[0], x0[1]]];
      let s = [x0[0], x0[1]];
      const A = autoMats[presetEl.value] || autoMats.spiral;
      for (let i = 1; i <= steps; i++) {
        const t = (i - 1) * DT;
        if (mode === "auto") {
          s = rk4(y => [A[0] * y[0] + A[1] * y[1], A[2] * y[0] + A[3] * y[1]], s, t, DT);
        } else {
          s = rk4((y, tt) => [
            -0.25 * y[0] - y[1] + 1.25 * Math.cos(2.0 * tt),
            y[0] - 0.25 * y[1] + 0.9 * Math.sin(2.0 * tt)
          ], s, t, DT);
        }
        pts.push([
          i * DT,
          Math.max(-X_LIM * 1.12, Math.min(X_LIM * 1.12, s[0])),
          Math.max(-X_LIM * 1.12, Math.min(X_LIM * 1.12, s[1]))
        ]);
      }
      return pts;
    }

    function project(t, x1, x2, w, h) {
      const tn = (t - T_MAX * 0.5) / (T_MAX * 0.5);
      const xn = x1 / X_LIM;
      const yn = x2 / X_LIM;
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      // Camera coordinates: X right, Y up, Z towards viewer
      const rx = tn * cy - xn * sy;
      const rz0 = tn * sy + xn * cy;
      const ry = yn * cp - rz0 * sp;
      const rz = yn * sp + rz0 * cp;
      const base = Math.min(w, h) * 0.305 * zoom;
      // Subtle foreshortening for crisp depth without heavy perspective distortion
      const persp = 1 / (1 - rz * 0.14);
      return [w * 0.5 + rx * base * persp, h * 0.51 - ry * base * persp, rz];
    }

    function drawQuad(ctx, pts, fill, stroke, lw = 1) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
      ctx.closePath();
      if (fill) { ctx.fillStyle = fill; ctx.fill(); }
      if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
      ctx.restore();
    }

    function drawLine3D(ctx, a, b, w, h, color, lw = 1, dash = null) {
      const p1 = project(a[0], a[1], a[2], w, h);
      const p2 = project(b[0], b[1], b[2], w, h);
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = lw;
      if (dash) ctx.setLineDash(dash);
      ctx.beginPath();
      ctx.moveTo(p1[0], p1[1]);
      ctx.lineTo(p2[0], p2[1]);
      ctx.stroke();
      ctx.restore();
    }

    function drawSphere(ctx, x, y, r, color) {
      ctx.save();
      const grad = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.12, x, y, r);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(0.28, color);
      grad.addColorStop(1, color);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isNight() ? "#0d1626" : "#ffffff";
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.restore();
    }

    function draw() {
      const tc = themeColors();
      const tSlice = parseFloat(tSliceEl.value);
      tValEl.textContent = tSlice.toFixed(2);
      if (zoomValEl) zoomValEl.textContent = Math.round(zoom * 100) + "%";

      const isAuto = mode === "auto";
      badgeEl.textContent = isAuto ? "自治：轨线互不相交" : "非自治：含 cos(2t) 投影自交";
      badgeEl.style.color = isAuto ? tc.green : tc.red;

      const sliceIdx = Math.min(Math.round(T_MAX / DT), Math.max(0, Math.round(tSlice / DT)));
      const allCurves = seeds.map(sd => ({
        name: sd.name,
        col: sd.colorFn(),
        pts: integrate3D(sd.x0)
      }));

      // Compute min pairwise 3D distance at tSlice
      let minD = Infinity;
      for (let i = 0; i < allCurves.length; i++) {
        for (let j = i + 1; j < allCurves.length; j++) {
          const a = allCurves[i].pts[sliceIdx];
          const b = allCurves[j].pts[sliceIdx];
          const d = Math.hypot(a[1] - b[1], a[2] - b[2]);
          if (d < minD) minD = d;
        }
      }
      if (minDistEl) {
        minDistEl.textContent = `截面最小距 d = ${minD.toFixed(2)}`;
      }
      if (coordsEl) {
        coordsEl.innerHTML = allCurves.map(cv => {
          const p = cv.pts[sliceIdx];
          return `<div class="readout-line"><span><strong style="color:${cv.col};">● ${cv.name}</strong>(${p[0].toFixed(2)})</span><span>(${p[1].toFixed(2)}, ${p[2].toFixed(2)})</span></div>`;
        }).join("");
      }

      // ---- 3D ORTHOGRAPHIC / SUBTLE PERSPECTIVE VIEW ----
      {
        const { ctx, w, h } = setupCanvas(c3d);
        ctx.clearRect(0, 0, w, h);
        ctx.fillStyle = tc.bg;
        ctx.fillRect(0, 0, w, h);

        // Floor plane (x2 = -X_LIM)
        const fl = [
          project(0, -X_LIM, -X_LIM, w, h),
          project(T_MAX, -X_LIM, -X_LIM, w, h),
          project(T_MAX, X_LIM, -X_LIM, w, h),
          project(0, X_LIM, -X_LIM, w, h)
        ];
        drawQuad(ctx, fl, tc.floorFill, tc.cageLine, 1);

        // Back wall (t = 0)
        const bw = [
          project(0, -X_LIM, -X_LIM, w, h),
          project(0, X_LIM, -X_LIM, w, h),
          project(0, X_LIM, X_LIM, w, h),
          project(0, -X_LIM, X_LIM, w, h)
        ];
        drawQuad(ctx, bw, tc.wallFill, tc.cageLine, 1);

        // Subtle grid on floor
        for (let t = 0; t <= T_MAX + 0.01; t += 0.75) {
          drawLine3D(ctx, [t, -X_LIM, -X_LIM], [t, X_LIM, -X_LIM], w, h, tc.grid, 0.9);
        }
        for (let x = -2; x <= 2; x += 1) {
          drawLine3D(ctx, [0, x, -X_LIM], [T_MAX, x, -X_LIM], w, h, tc.grid, 0.9);
          // Back wall grid
          drawLine3D(ctx, [0, x, -X_LIM], [0, x, X_LIM], w, h, tc.gridMinor, 0.8);
          drawLine3D(ctx, [0, -X_LIM, x], [0, X_LIM, x], w, h, tc.gridMinor, 0.8);
        }

        // Front/top cage wireframe edges
        const edges = [
          [[0, -X_LIM, X_LIM], [T_MAX, -X_LIM, X_LIM]],
          [[0, X_LIM, X_LIM], [T_MAX, X_LIM, X_LIM]],
          [[T_MAX, -X_LIM, X_LIM], [T_MAX, X_LIM, X_LIM]],
          [[T_MAX, -X_LIM, -X_LIM], [T_MAX, -X_LIM, X_LIM]],
          [[T_MAX, X_LIM, -X_LIM], [T_MAX, X_LIM, X_LIM]]
        ];
        edges.forEach(([a, b]) => drawLine3D(ctx, a, b, w, h, tc.cageLine, 0.85, [3, 3]));

        // Reference axes along cube edges with serif italic labels
        ctx.font = "italic 600 13px Georgia, 'Times New Roman', serif";
        ctx.fillStyle = tc.ink;
        // t axis along (x1 = -X_LIM, x2 = -X_LIM)
        const t0 = project(0, -X_LIM, -X_LIM, w, h);
        const t1 = project(T_MAX + 0.15, -X_LIM, -X_LIM, w, h);
        drawArrow(ctx, t0[0], t0[1], t1[0], t1[1], tc.axis, 1.4, 6);
        ctx.fillText("t", t1[0] + 6, t1[1] + 4);

        // t ticks
        ctx.font = "10px ui-monospace, Menlo, monospace";
        ctx.fillStyle = tc.muted;
        for (let t = 0; t <= 4.5; t += 1.5) {
          const tp = project(t, -X_LIM, -X_LIM, w, h);
          ctx.fillText(t.toFixed(1), tp[0] - 8, tp[1] + 13);
        }

        // x1 axis along (t = 0, x2 = -X_LIM)
        const x0 = project(0, -X_LIM, -X_LIM, w, h);
        const x1e = project(0, X_LIM + 0.15, -X_LIM, w, h);
        drawArrow(ctx, x0[0], x0[1], x1e[0], x1e[1], tc.axis, 1.4, 6);
        ctx.font = "italic 600 13px Georgia, 'Times New Roman', serif";
        ctx.fillStyle = tc.ink;
        ctx.fillText("x₁", x1e[0] + 6, x1e[1] + 4);

        // x2 axis along (t = 0, x1 = -X_LIM)
        const y0 = project(0, -X_LIM, -X_LIM, w, h);
        const y1e = project(0, -X_LIM, X_LIM + 0.15, w, h);
        drawArrow(ctx, y0[0], y0[1], y1e[0], y1e[1], tc.axis, 1.4, 6);
        ctx.fillText("x₂", y1e[0] - 6, y1e[1] - 8);

        // Floor shadow projections of curves (crucial for spatial legibility!)
        allCurves.forEach(({ col, pts }) => {
          ctx.save();
          ctx.strokeStyle = col;
          ctx.globalAlpha = isNight() ? 0.22 : 0.18;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          pts.forEach((p, i) => {
            const q = project(p[0], p[1], -X_LIM, w, h);
            if (i === 0) ctx.moveTo(q[0], q[1]);
            else ctx.lineTo(q[0], q[1]);
          });
          ctx.stroke();
          ctx.restore();
        });

        // Collect depth-sorted drawables: curve segments + slice plane
        const drawables = [];

        // Curve segments (past = vivid solid, future = soft dashed/translucent)
        allCurves.forEach(({ col, pts }) => {
          for (let i = 0; i < pts.length - 1; i++) {
            const a = pts[i], b = pts[i + 1];
            const pa = project(a[0], a[1], a[2], w, h);
            const pb = project(b[0], b[1], b[2], w, h);
            const avgZ = (pa[2] + pb[2]) * 0.5;
            const isPast = i < sliceIdx;
            drawables.push({
              z: avgZ,
              draw: () => {
                ctx.save();
                ctx.strokeStyle = col;
                ctx.lineCap = "round";
                // Depth thickness modulation
                const depthScale = 0.85 + (avgZ + 1.4) * 0.18;
                if (isPast) {
                  // Paper-colored halo casing for unmistakable 3D crossing order
                  ctx.beginPath();
                  ctx.moveTo(pa[0], pa[1]);
                  ctx.lineTo(pb[0], pb[1]);
                  ctx.strokeStyle = tc.bg;
                  ctx.globalAlpha = 0.85;
                  ctx.lineWidth = 4.6 * depthScale;
                  ctx.stroke();

                  ctx.strokeStyle = col;
                  ctx.globalAlpha = Math.max(0.62, Math.min(1, 0.84 + avgZ * 0.14));
                  ctx.lineWidth = 2.45 * depthScale;
                  ctx.stroke();
                } else {
                  ctx.globalAlpha = isNight() ? 0.28 : 0.25;
                  ctx.lineWidth = 1.25 * depthScale;
                  ctx.setLineDash([3, 3]);
                  ctx.beginPath();
                  ctx.moveTo(pa[0], pa[1]);
                  ctx.lineTo(pb[0], pb[1]);
                  ctx.stroke();
                }
                ctx.restore();
              }
            });
          }
        });

        // Time-slice plane t = tSlice
        const sliceZ = project(tSlice, 0, 0, w, h)[2];
        drawables.push({
          z: sliceZ - 0.02,
          draw: () => {
            const c1 = project(tSlice, -X_LIM * 0.92, -X_LIM * 0.92, w, h);
            const c2 = project(tSlice, X_LIM * 0.92, -X_LIM * 0.92, w, h);
            const c3 = project(tSlice, X_LIM * 0.92, X_LIM * 0.92, w, h);
            const c4 = project(tSlice, -X_LIM * 0.92, X_LIM * 0.92, w, h);
            drawQuad(ctx, [c1, c2, c3, c4], tc.sliceFill, tc.sliceStroke, 1.4);
            // Crosshair lines on slice plane
            drawLine3D(ctx, [tSlice, -X_LIM * 0.92, 0], [tSlice, X_LIM * 0.92, 0], w, h, tc.sliceStroke, 0.65, [3, 3]);
            drawLine3D(ctx, [tSlice, 0, -X_LIM * 0.92], [tSlice, 0, X_LIM * 0.92], w, h, tc.sliceStroke, 0.65, [3, 3]);
            // Plane label
            ctx.save();
            ctx.font = "italic 600 11px Georgia, serif";
            ctx.fillStyle = tc.sliceStroke;
            ctx.fillText(`t* = ${tSlice.toFixed(2)}`, c4[0] + 6, c4[1] + 13);
            ctx.restore();
          }
        });

        // Painter's algorithm sort (back to front)
        drawables.sort((a, b) => a.z - b.z);
        drawables.forEach(d => d.draw());

        // Subtle 3D directional arrowheads along each curve
        allCurves.forEach(({ col, pts }) => {
          [28, 68, 112].forEach(idx => {
            if (idx < pts.length - 1) {
              const p1 = project(pts[idx][0], pts[idx][1], pts[idx][2], w, h);
              const p2 = project(pts[idx + 1][0], pts[idx + 1][1], pts[idx + 1][2], w, h);
              const ang = Math.atan2(p2[1] - p1[1], p2[0] - p1[0]);
              const head = idx < sliceIdx ? 6.2 : 4.6;
              ctx.save();
              ctx.fillStyle = col;
              ctx.globalAlpha = idx < sliceIdx ? 0.92 : 0.36;
              ctx.beginPath();
              ctx.moveTo(p2[0], p2[1]);
              ctx.lineTo(p2[0] - head * Math.cos(ang - 0.42), p2[1] - head * Math.sin(ang - 0.42));
              ctx.lineTo(p2[0] - head * Math.cos(ang + 0.42), p2[1] - head * Math.sin(ang + 0.42));
              ctx.closePath();
              ctx.fill();
              ctx.restore();
            }
          });
        });

        // Minimal in-canvas legend pill
        {
          const lx = w - 122, ly = 12;
          ctx.save();
          ctx.fillStyle = isNight() ? "rgba(18,28,44,0.78)" : "rgba(255,255,255,0.84)";
          ctx.strokeStyle = tc.cageLine;
          ctx.lineWidth = 0.8;
          ctx.beginPath();
          ctx.roundRect ? ctx.roundRect(lx, ly, 110, 22, 11) : ctx.rect(lx, ly, 110, 22);
          ctx.fill(); ctx.stroke();
          ctx.font = "600 10px ui-monospace, Menlo, monospace";
          allCurves.forEach((cv, i) => {
            const xx = lx + 12 + i * 33;
            ctx.fillStyle = cv.col;
            ctx.beginPath(); ctx.arc(xx, ly + 11, 3.2, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = tc.ink;
            ctx.fillText(cv.name, xx + 6, ly + 14.5);
          });
          ctx.restore();
        }

        // Drop lines + 3D shaded spheres + coordinate badges on slice plane
        allCurves.forEach(({ name, col, pts }) => {
          const pt = pts[sliceIdx];
          const qp = project(pt[0], pt[1], pt[2], w, h);
          const qf = project(pt[0], pt[1], -X_LIM, w, h);
          // Vertical drop line to floor
          ctx.save();
          ctx.strokeStyle = col;
          ctx.globalAlpha = 0.45;
          ctx.lineWidth = 1;
          ctx.setLineDash([2, 3]);
          ctx.beginPath();
          ctx.moveTo(qp[0], qp[1]);
          ctx.lineTo(qf[0], qf[1]);
          ctx.stroke();
          ctx.restore();

          // Floor dot
          ctx.save();
          ctx.fillStyle = col;
          ctx.globalAlpha = 0.45;
          ctx.beginPath(); ctx.arc(qf[0], qf[1], 2.5, 0, Math.PI * 2); ctx.fill();
          ctx.restore();

          // Initial point marker at t = 0
          const q0 = project(pts[0][0], pts[0][1], pts[0][2], w, h);
          ctx.save();
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(q0[0], q0[1], 2.8, 0, Math.PI * 2); ctx.fill();
          ctx.restore();

          // Shaded slice sphere
          drawSphere(ctx, qp[0], qp[1], 5.6, col);

          // Tiny crisp label
          ctx.save();
          ctx.font = "bold 10px Inter, sans-serif";
          ctx.fillStyle = tc.ink;
          ctx.fillText(name, qp[0] + 8, qp[1] + 3);
          ctx.restore();
        });
      }

      // ---- SYNCHRONIZED 2D PHASE PLANE PROJECTION ----
      {
        const { ctx, w, h } = setupCanvas(c2d);
        const tf = makeTransform(w, h, -2.7, 2.7, -2.7, 2.7);
        drawGrid(ctx, w, h, tf, 1);

        // Origin marker
        ctx.save();
        ctx.fillStyle = tc.muted;
        ctx.beginPath(); ctx.arc(tf.toX(0), tf.toY(0), 2.8, 0, Math.PI * 2); ctx.fill();
        ctx.font = "italic 12px Georgia, serif";
        ctx.fillStyle = tc.ink;
        ctx.fillText("x₁", w - 20, tf.toY(0) - 6);
        ctx.fillText("x₂", tf.toX(0) + 7, 16);
        ctx.restore();

        allCurves.forEach(({ name, col, pts }) => {
          // Future dashed tail
          ctx.save();
          ctx.strokeStyle = col;
          ctx.globalAlpha = isNight() ? 0.34 : 0.30;
          ctx.lineWidth = 1.6;
          ctx.setLineDash([4, 4]);
          ctx.beginPath();
          for (let i = sliceIdx; i < pts.length; i++) {
            const px = tf.toX(pts[i][1]), py = tf.toY(pts[i][2]);
            if (i === sliceIdx) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.restore();

          // Past solid curve
          ctx.save();
          ctx.strokeStyle = col;
          ctx.lineWidth = 2.4;
          ctx.lineCap = "round";
          ctx.beginPath();
          for (let i = 0; i <= sliceIdx; i++) {
            const px = tf.toX(pts[i][1]), py = tf.toY(pts[i][2]);
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.stroke();
          ctx.restore();

          // Start point ring
          ctx.save();
          ctx.strokeStyle = col;
          ctx.fillStyle = tc.bg;
          ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(tf.toX(pts[0][1]), tf.toY(pts[0][2]), 3.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.restore();

          // Current shaded sphere
          const pt = pts[sliceIdx];
          drawSphere(ctx, tf.toX(pt[1]), tf.toY(pt[2]), 5.8, col);
          ctx.save();
          ctx.font = "bold 10px Inter, sans-serif";
          ctx.fillStyle = tc.ink;
          ctx.fillText(name, tf.toX(pt[1]) + 8, tf.toY(pt[2]) + 3);
          ctx.restore();
        });
      }
    }

    function setActiveCamBtn(key) {
      document.querySelectorAll("[data-p3cam]").forEach(b => {
        b.classList.toggle("active", b.dataset.p3cam === key);
      });
    }

    function tick(ts) {
      if (!playing) return;
      if (!lastTs) lastTs = ts;
      const dtSec = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      let v = parseFloat(tSliceEl.value) + dtSec * 0.85;
      if (v > T_MAX) v = 0;
      tSliceEl.value = v.toFixed(2);
      draw();
      raf = requestAnimationFrame(tick);
    }

    if (playBtn) {
      playBtn.addEventListener("click", () => {
        playing = !playing;
        playBtn.textContent = playing ? "⏸ 暂停" : "▶ 播放";
        if (playing) { lastTs = 0; raf = requestAnimationFrame(tick); }
        else cancelAnimationFrame(raf);
      });
    }

    function onDown(e) {
      dragging = true;
      const p = e.touches ? e.touches[0] : e;
      lx = p.clientX; ly = p.clientY;
    }
    function onMove(e) {
      if (!dragging) return;
      e.preventDefault();
      const p = e.touches ? e.touches[0] : e;
      yaw += (p.clientX - lx) * 0.0095;
      pitch = Math.max(-1.45, Math.min(1.45, pitch + (p.clientY - ly) * 0.0095));
      lx = p.clientX; ly = p.clientY;
      setActiveCamBtn("");
      draw();
    }
    function onUp() { dragging = false; }

    c3d.addEventListener("mousedown", onDown);
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    c3d.addEventListener("touchstart", onDown, { passive: true });
    c3d.addEventListener("touchmove", onMove, { passive: false });
    window.addEventListener("touchend", onUp);
    c3d.addEventListener("wheel", e => {
      e.preventDefault();
      zoom = Math.max(0.7, Math.min(1.6, zoom - e.deltaY * 0.0008));
      if (zoomEl) zoomEl.value = zoom.toFixed(2);
      draw();
    }, { passive: false });

    tSliceEl.addEventListener("input", draw);
    if (zoomEl) {
      zoomEl.addEventListener("input", () => {
        zoom = parseFloat(zoomEl.value);
        draw();
      });
    }
    presetEl.addEventListener("change", () => {
      mode = "auto";
      document.querySelectorAll("[data-p3]").forEach(b => b.classList.toggle("active", b.dataset.p3 === "auto"));
      draw();
    });
    document.querySelectorAll("[data-p3cam]").forEach(btn => {
      btn.addEventListener("click", () => {
        const p = camPresets[btn.dataset.p3cam];
        if (!p) return;
        yaw = p.yaw; pitch = p.pitch;
        setActiveCamBtn(btn.dataset.p3cam);
        draw();
      });
    });
    resetViewBtn.addEventListener("click", () => {
      yaw = camPresets.iso.yaw;
      pitch = camPresets.iso.pitch;
      zoom = 1.0;
      if (zoomEl) zoomEl.value = "1.0";
      setActiveCamBtn("iso");
      draw();
    });
    document.querySelectorAll("[data-p3]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-p3]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        mode = btn.dataset.p3;
        draw();
      });
    });

    return { draw };
  })();

  /* ---------- Lab 2: Nonhomogeneous / Variation of Constants ---------- */
  const lab2 = (() => {
    const canvas = document.getElementById("canvas-nonhom");
    if (!canvas) return null;
    const zetaEl = document.getElementById("nh-zeta"), ampEl = document.getElementById("nh-amp");
    const omegaEl = document.getElementById("nh-omega"), x0El = document.getElementById("nh-x0"), v0El = document.getElementById("nh-v0");
    let mode = "step";

    function draw() {
      const { ctx, w, h } = setupCanvas(canvas);
      const zeta = parseFloat(zetaEl.value);
      const F0 = parseFloat(ampEl.value);
      const om = parseFloat(omegaEl.value);
      const x0 = parseFloat(x0El.value), v0 = parseFloat(v0El.value);
      document.getElementById("nh-zeta-val").textContent = zeta.toFixed(2);
      document.getElementById("nh-amp-val").textContent = F0.toFixed(1);
      document.getElementById("nh-omega-val").textContent = om.toFixed(2);
      document.getElementById("nh-x0-val").textContent = x0.toFixed(1);
      document.getElementById("nh-v0-val").textContent = v0.toFixed(1);

      const T = 18, dt = 0.04, N = Math.round(T / dt);
      const force = t => mode === "step" ? (t >= 1 ? F0 : 0) : F0 * Math.sin(om * t);

      const hom = [[0, x0]], tot = [[0, x0]];
      let sh = [x0, v0], st = [x0, v0];
      let maxAbs = Math.abs(x0);
      for (let i = 1; i <= N; i++) {
        const t = (i - 1) * dt;
        sh = rk4(s => [s[1], -2 * zeta * s[1] - s[0]], sh, t, dt);
        st = rk4((s, tt) => [s[1], -2 * zeta * s[1] - s[0] + force(tt)], st, t, dt);
        hom.push([i * dt, sh[0]]);
        tot.push([i * dt, st[0]]);
        if (Math.abs(st[0]) > maxAbs) maxAbs = Math.abs(st[0]);
      }
      const ym = Math.max(2.2, Math.min(8, maxAbs * 1.15));
      const tf = makeTransform(w, h, 0, T, -ym, ym);
      drawGrid(ctx, w, h, tf, 2);

      // Homogeneous dashed
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = PALETTE.gray;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      hom.forEach((p, idx) => idx === 0 ? ctx.moveTo(tf.toX(p[0]), tf.toY(p[1])) : ctx.lineTo(tf.toX(p[0]), tf.toY(p[1])));
      ctx.stroke();
      ctx.restore();

      // Total response
      ctx.save();
      ctx.strokeStyle = PALETTE.blue;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      tot.forEach((p, idx) => idx === 0 ? ctx.moveTo(tf.toX(p[0]), tf.toY(p[1])) : ctx.lineTo(tf.toX(p[0]), tf.toY(p[1])));
      ctx.stroke();
      ctx.restore();

      document.getElementById("nh-max").textContent = maxAbs.toFixed(2);
      document.getElementById("nh-mode-txt").textContent = mode === "step" ? "阶跃外力" : (mode === "res" ? "近共振正弦" : "正弦驱动");
    }

    [zetaEl, ampEl, omegaEl, x0El, v0El].forEach(el => el.addEventListener("input", draw));
    document.querySelectorAll("[data-nh]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-nh]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        mode = btn.dataset.nh;
        if (mode === "step") { zetaEl.value = 0.2; ampEl.value = 1.0; }
        if (mode === "sin") { zetaEl.value = 0.25; ampEl.value = 1.0; omegaEl.value = 0.6; }
        if (mode === "res") { zetaEl.value = 0.06; ampEl.value = 0.8; omegaEl.value = 1.0; }
        draw();
      });
    });
    return { draw };
  })();

  /* ---------- Lab 3: Matrix Exponential Truncation Error vs Textbook Bound ---------- */
  const lab3 = (() => {
    const canvas = document.getElementById("canvas-matexp");
    if (!canvas) return null;
    const nEl = document.getElementById("me-n"), tEl = document.getElementById("me-t");
    const stepBtn = document.getElementById("me-step-btn"), autoBtn = document.getElementById("me-auto-btn");
    const normEl = document.getElementById("me-norm");
    const errEl = document.getElementById("me-err");
    const bndEl = document.getElementById("me-bnd");
    const statusEl = document.getElementById("me-status");
    const cmpEl = document.getElementById("me-mat-compare");

    let mode = "ex2";
    let timer = null;

    function getMatrix() {
      if (mode === "rot") return [0, -1, 1, 0];
      return [2, 1, 0, 2]; // ex2 & ex2split
    }

    function matNorm1(M) {
      return Math.abs(M[0]) + Math.abs(M[1]) + Math.abs(M[2]) + Math.abs(M[3]);
    }

    function partialExp2(A, t, N) {
      if (mode === "ex2split") {
        // A = 2E + N_nil, N_nil = [[0,1],[0,0]]
        const e2t = Math.exp(2 * t);
        const factor = N >= 1 ? t : 0;
        return [e2t, e2t * factor, 0, e2t];
      }
      let s0 = 1, s1 = 0, s2 = 0, s3 = 1;
      let p0 = 1, p1 = 0, p2 = 0, p3 = 1;
      let fact = 1;
      for (let k = 1; k <= N; k++) {
        const np0 = p0 * A[0] + p1 * A[2];
        const np1 = p0 * A[1] + p1 * A[3];
        const np2 = p2 * A[0] + p3 * A[2];
        const np3 = p2 * A[1] + p3 * A[3];
        p0 = np0; p1 = np1; p2 = np2; p3 = np3;
        fact *= k;
        const c = Math.pow(t, k) / fact;
        s0 += p0 * c; s1 += p1 * c; s2 += p2 * c; s3 += p3 * c;
      }
      return [s0, s1, s2, s3];
    }

    function tailBound(normA, t, N) {
      if (mode === "ex2split") {
        return N >= 1 ? 1e-16 : Math.exp(2 * t) * Math.abs(t);
      }
      const x = normA * Math.abs(t);
      let ps = 0, term = 1;
      for (let k = 0; k <= N; k++) {
        if (k > 0) term *= x / k;
        ps += term;
      }
      return Math.max(1e-16, Math.exp(x) - ps);
    }

    function formatMat(M) {
      return `[ ${M[0].toFixed(3)} &nbsp;&nbsp; ${M[1].toFixed(3)} ]<br>[ ${M[2].toFixed(3)} &nbsp;&nbsp; ${M[3].toFixed(3)} ]`;
    }

    function draw() {
      const A = getMatrix();
      const Ncur = parseInt(nEl.value, 10);
      const tCur = parseFloat(tEl.value);
      const maxN = 15;
      const normA = matNorm1(A);
      const exact = matExp2x2(A, tCur);

      document.getElementById("me-n-val").textContent = Ncur;
      document.getElementById("me-t-val").textContent = tCur.toFixed(2);
      if (normEl) normEl.textContent = normA.toFixed(1);

      const errs = [], bnds = [];
      for (let k = 0; k <= maxN; k++) {
        const Sk = partialExp2(A, tCur, k);
        const diff = [Sk[0] - exact[0], Sk[1] - exact[1], Sk[2] - exact[2], Sk[3] - exact[3]];
        errs.push(Math.max(1e-16, matNorm1(diff)));
        bnds.push(tailBound(normA, tCur, k));
      }

      const curErr = errs[Ncur];
      const curBnd = bnds[Ncur];
      if (errEl) errEl.textContent = curErr < 1e-14 ? "≈ 0 (精确)" : curErr.toExponential(2);
      if (bndEl) bndEl.textContent = curBnd < 1e-14 ? "0 (截断终止)" : curBnd.toExponential(2);
      if (statusEl) {
        if (mode === "ex2split" && Ncur >= 1) {
          statusEl.textContent = "幂零截断：N≥1 精确相等";
          statusEl.style.color = PALETTE.green;
        } else {
          const ok = curErr <= curBnd + 1e-12;
          statusEl.textContent = ok ? "实际误差 ≤ 教材上界 ✓" : "数值舍入区间";
          statusEl.style.color = ok ? PALETTE.green : PALETTE.amber;
        }
      }
      if (cmpEl) {
        const Scur = partialExp2(A, tCur, Ncur);
        cmpEl.innerHTML =
          `<strong>当前截断 S<sub>${Ncur}</sub>(t)：</strong><br>${formatMat(Scur)}` +
          `<br><span style="color:var(--ink-muted);"><strong>精确 exp(At)：</strong></span><br>${formatMat(exact)}`;
      }

      // Draw log10 error vs textbook bound
      const { ctx, w, h } = setupCanvas(canvas);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fcfdff";
      ctx.fillRect(0, 0, w, h);

      const padL = 52, padR = 20, padT = 22, padB = 34;
      const pw = w - padL - padR, ph = h - padT - padB;
      const yMin = -16, yMax = 4.5;
      const toX = k => padL + (k / maxN) * pw;
      const toY = ly => padT + ((yMax - Math.max(yMin, Math.min(yMax, ly))) / (yMax - yMin)) * ph;

      // Grid
      ctx.strokeStyle = PALETTE.grid;
      ctx.lineWidth = 1;
      for (let gy = -16; gy <= 4; gy += 4) {
        const py = toY(gy);
        ctx.beginPath(); ctx.moveTo(padL, py); ctx.lineTo(padL + pw, py); ctx.stroke();
        ctx.fillStyle = PALETTE.muted;
        ctx.font = "11px sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(`10^${gy}`, padL - 6, py + 4);
      }
      for (let k = 0; k <= maxN; k += 3) {
        const px = toX(k);
        ctx.beginPath(); ctx.moveTo(px, padT); ctx.lineTo(px, padT + ph); ctx.stroke();
        ctx.fillStyle = PALETTE.muted;
        ctx.font = "11px sans-serif";
        ctx.textAlign = "center";
        ctx.fillText(String(k), px, padT + ph + 16);
      }
      ctx.strokeStyle = PALETTE.axis;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(padL, padT, pw, ph);

      // Highlight current N vertical line
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = "rgba(44,94,138,0.45)";
      ctx.beginPath(); ctx.moveTo(toX(Ncur), padT); ctx.lineTo(toX(Ncur), padT + ph); ctx.stroke();
      ctx.restore();

      // Textbook bound curve (dashed red)
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = PALETTE.red;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      bnds.forEach((b, k) => {
        const px = toX(k), py = toY(Math.log10(b));
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.restore();

      // Actual error curve (solid blue)
      ctx.save();
      ctx.strokeStyle = PALETTE.blue;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      errs.forEach((e, k) => {
        const px = toX(k), py = toY(Math.log10(e));
        if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      });
      ctx.stroke();
      ctx.restore();

      // Current N markers
      const curPX = toX(Ncur);
      ctx.fillStyle = PALETTE.red;
      ctx.beginPath(); ctx.arc(curPX, toY(Math.log10(curBnd)), 4.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = PALETTE.blue;
      ctx.beginPath(); ctx.arc(curPX, toY(Math.log10(curErr)), 5.5, 0, Math.PI * 2); ctx.fill();

      // Legend & axis title
      ctx.textAlign = "left";
      ctx.font = "bold 11px sans-serif";
      ctx.fillStyle = PALETTE.blue; ctx.fillText("— 实际误差 ‖S_N − exp(At)‖₁", padL + 8, padT + 14);
      ctx.fillStyle = PALETTE.red; ctx.fillText("-- 教材尾项上界", padL + 178, padT + 14);
      ctx.textAlign = "center";
      ctx.fillStyle = PALETTE.muted; ctx.fillText("截断阶数 N", padL + pw * 0.5, h - 4);
    }

    nEl.addEventListener("input", draw);
    tEl.addEventListener("input", draw);
    stepBtn.addEventListener("click", () => {
      nEl.value = (parseInt(nEl.value, 10) + 1) % 16;
      draw();
    });
    autoBtn.addEventListener("click", () => {
      if (timer) { clearInterval(timer); timer = null; autoBtn.textContent = "自动演示"; return; }
      nEl.value = 0; draw();
      autoBtn.textContent = "停止";
      timer = setInterval(() => {
        const nxt = parseInt(nEl.value, 10) + 1;
        if (nxt > 15) { clearInterval(timer); timer = null; autoBtn.textContent = "自动演示"; return; }
        nEl.value = nxt; draw();
      }, 420);
    });
    document.querySelectorAll("[data-me]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-me]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        mode = btn.dataset.me;
        if (mode === "ex2split") nEl.value = 1;
        else if (mode === "rot") nEl.value = 5;
        else nEl.value = 3;
        draw();
      });
    });
    return { draw };
  })();

  /* ---------- Lab 4: Core 2x2 Eigenvalue-Phase-Time Lab ---------- */
  const lab4 = (() => {
    const cPhase = document.getElementById("canvas-phase2d");
    const cTime = document.getElementById("canvas-p2-time");
    const cEig = document.getElementById("canvas-p2-eig");
    if (!cPhase) return null;

    const s11 = document.getElementById("p2-a11"), s12 = document.getElementById("p2-a12");
    const s21 = document.getElementById("p2-a21"), s22 = document.getElementById("p2-a22");
    const chkField = document.getElementById("p2-show-field");
    const chkEig = document.getElementById("p2-show-eig");
    const playBtn = document.getElementById("p2-play");
    const clearBtn = document.getElementById("p2-clear");

    let x0 = [2.2, 1.8];
    let tAnim = 0, playing = false, raf = null, lastTs = 0, dragging = false;

    const seeds = [[2.5, 2], [-2.5, -2], [2.5, -2], [-2.5, 2], [2.8, 0.3], [-2.8, -0.3], [0.3, 2.8], [-0.3, -2.8]];

    function getA() {
      return [parseFloat(s11.value), parseFloat(s12.value), parseFloat(s21.value), parseFloat(s22.value)];
    }

    function classify(A) {
      const [a, b, c, d] = A;
      const tr = a + d, det = a * d - b * c;
      const disc = tr * tr - 4 * det;
      if (Math.abs(det) < 1e-4) return "非孤立奇点（退化）";
      if (det < 0) return "鞍点（不稳定）";
      if (disc < -1e-4) {
        if (Math.abs(tr) < 1e-2) return "中心（稳定）";
        return tr < 0 ? "稳定焦点（渐近稳定）" : "不稳定焦点";
      }
      if (Math.abs(disc) <= 1e-4) {
        return tr < 0 ? "退化稳定结点" : "退化不稳定结点";
      }
      return tr < 0 ? "稳定结点（渐近稳定）" : "不稳定结点";
    }

    function drawAll() {
      const A = getA();
      const [a, b, c, d] = A;
      const tr = a + d, det = a * d - b * c, disc = tr * tr - 4 * det;
      s11.value = a; s12.value = b; s21.value = c; s22.value = d;
      document.getElementById("p2-a11-val").textContent = a.toFixed(1);
      document.getElementById("p2-a12-val").textContent = b.toFixed(1);
      document.getElementById("p2-a21-val").textContent = c.toFixed(1);
      document.getElementById("p2-a22-val").textContent = d.toFixed(1);
      document.getElementById("p2-tr").textContent = tr.toFixed(2);
      document.getElementById("p2-det").textContent = det.toFixed(2);
      document.getElementById("p2-disc").textContent = disc.toFixed(2);

      const cls = classify(A);
      document.getElementById("p2-type-badge").textContent = cls;
      document.getElementById("p2-class-txt").textContent = cls;
      document.getElementById("p2-x0-txt").textContent = `(${x0[0].toFixed(2)}, ${x0[1].toFixed(2)})`;
      document.getElementById("p2-t-val").textContent = tAnim.toFixed(2);

      let l1Str, l2Str, eigs = [];
      if (disc >= 0) {
        const l1 = 0.5 * (tr + Math.sqrt(disc));
        const l2 = 0.5 * (tr - Math.sqrt(disc));
        l1Str = l1.toFixed(2); l2Str = l2.toFixed(2);
        eigs = [[l1, 0], [l2, 0]];
      } else {
        const re = 0.5 * tr, im = 0.5 * Math.sqrt(-disc);
        l1Str = `${re.toFixed(2)} + ${im.toFixed(2)}i`;
        l2Str = `${re.toFixed(2)} − ${im.toFixed(2)}i`;
        eigs = [[re, im], [re, -im]];
      }
      document.getElementById("p2-l1").textContent = l1Str;
      document.getElementById("p2-l2").textContent = l2Str;

      const E = matExp2x2(A, tAnim);
      document.getElementById("p2-eat-box").innerHTML =
        `[ ${E[0].toFixed(3)} &nbsp;&nbsp; ${E[1].toFixed(3)} ]<br>[ ${E[2].toFixed(3)} &nbsp;&nbsp; ${E[3].toFixed(3)} ]`;

      // 1) Phase Canvas
      const { ctx, w, h } = setupCanvas(cPhase);
      const tf = makeTransform(w, h, -3.5, 3.5, -3.5, 3.5);
      drawGrid(ctx, w, h, tf, 1);

      if (chkField.checked) {
        drawVectorField(ctx, tf, (x, y) => [a * x + b * y, c * x + d * y], 15, 13, 0.7);
      }

      // Background trajectories
      ctx.save();
      ctx.strokeStyle = "rgba(44,94,138,0.22)";
      ctx.lineWidth = 1.25;
      seeds.forEach(([sx, sy]) => {
        const fwd = integrate2D((x, y) => [a * x + b * y, c * x + d * y], sx, sy, 0.03, 180, 9);
        const bwd = integrate2D((x, y) => [-(a * x + b * y), -(c * x + d * y)], sx, sy, 0.03, 120, 9);
        [fwd, bwd].forEach(arr => {
          ctx.beginPath();
          arr.forEach((p, i) => i === 0 ? ctx.moveTo(tf.toX(p[0]), tf.toY(p[1])) : ctx.lineTo(tf.toX(p[0]), tf.toY(p[1])));
          ctx.stroke();
        });
      });
      ctx.restore();

      // Eigenvector lines
      if (chkEig.checked && disc >= 0) {
        const ls = disc > 1e-4 ? [eigs[0][0], eigs[1][0]] : [eigs[0][0]];
        ls.forEach((lam, idx) => {
          let vx = b, vy = lam - a;
          if (Math.hypot(vx, vy) < 1e-4) { vx = lam - d; vy = c; }
          const n = Math.hypot(vx, vy);
          if (n < 1e-4) return;
          vx /= n; vy /= n;
          ctx.save();
          ctx.setLineDash([7, 5]);
          ctx.strokeStyle = idx === 0 ? PALETTE.green : PALETTE.red;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(tf.toX(-5 * vx), tf.toY(-5 * vy));
          ctx.lineTo(tf.toX(5 * vx), tf.toY(5 * vy));
          ctx.stroke();
          ctx.restore();
        });
      }

      // Active trajectory from x0
      const activeFwd = integrate2D((x, y) => [a * x + b * y, c * x + d * y], x0[0], x0[1], 0.025, 240, 12);
      ctx.save();
      ctx.strokeStyle = PALETTE.blue;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      activeFwd.forEach((p, i) => i === 0 ? ctx.moveTo(tf.toX(p[0]), tf.toY(p[1])) : ctx.lineTo(tf.toX(p[0]), tf.toY(p[1])));
      ctx.stroke();
      ctx.restore();

      // Animated particle at tAnim
      const curPt = matVec2(E, x0);
      ctx.fillStyle = PALETTE.amber;
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(tf.toX(curPt[0]), tf.toY(curPt[1]), 6.5, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // Initial point handle
      ctx.fillStyle = "#fff";
      ctx.strokeStyle = PALETTE.blue;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(tf.toX(x0[0]), tf.toY(x0[1]), 6, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      // 2) Time response canvas
      {
        const { ctx: tctx, w: tw, h: th } = setupCanvas(cTime);
        const T = 6.0;
        const pts1 = [], pts2 = [];
        let maxV = 2.5;
        for (let i = 0; i <= 120; i++) {
          const ti = (T * i) / 120;
          const p = matVec2(matExp2x2(A, ti), x0);
          pts1.push([ti, p[0]]); pts2.push([ti, p[1]]);
          maxV = Math.max(maxV, Math.min(10, Math.abs(p[0])), Math.min(10, Math.abs(p[1])));
        }
        const ttf = makeTransform(tw, th, 0, T, -maxV * 1.1, maxV * 1.1);
        drawGrid(tctx, tw, th, ttf, 1);
        tctx.strokeStyle = PALETTE.blue; tctx.lineWidth = 2;
        tctx.beginPath();
        pts1.forEach((p, i) => i === 0 ? tctx.moveTo(ttf.toX(p[0]), ttf.toY(p[1])) : tctx.lineTo(ttf.toX(p[0]), ttf.toY(p[1])));
        tctx.stroke();
        tctx.strokeStyle = PALETTE.green; tctx.lineWidth = 2;
        tctx.beginPath();
        pts2.forEach((p, i) => i === 0 ? tctx.moveTo(ttf.toX(p[0]), ttf.toY(p[1])) : tctx.lineTo(ttf.toX(p[0]), ttf.toY(p[1])));
        tctx.stroke();

        // Time cursor
        tctx.strokeStyle = PALETTE.amber; tctx.lineWidth = 1.5;
        tctx.beginPath(); tctx.moveTo(ttf.toX(tAnim), 0); tctx.lineTo(ttf.toX(tAnim), th); tctx.stroke();
      }

      // 3) Complex eigenvalue plane
      {
        const { ctx: ectx, w: ew, h: eh } = setupCanvas(cEig);
        const etf = makeTransform(ew, eh, -3.5, 3.5, -3.5, 3.5);
        drawGrid(ectx, ew, eh, etf, 1);
        // Shade left half-plane (stable)
        ectx.fillStyle = "rgba(46,111,94,0.08)";
        ectx.fillRect(0, 0, etf.toX(0), eh);
        ectx.strokeStyle = PALETTE.green;
        ectx.setLineDash([4, 4]);
        ectx.beginPath(); ectx.moveTo(etf.toX(0), 0); ectx.lineTo(etf.toX(0), eh); ectx.stroke();
        ectx.setLineDash([]);

        eigs.forEach(([re, im]) => {
          const px = etf.toX(re), py = etf.toY(im);
          const col = re < -1e-3 ? PALETTE.green : (re > 1e-3 ? PALETTE.red : PALETTE.amber);
          ectx.fillStyle = col;
          ectx.beginPath(); ectx.arc(px, py, 6, 0, Math.PI * 2); ectx.fill();
          ectx.strokeStyle = "#fff"; ectx.lineWidth = 1.5; ectx.stroke();
        });
      }
    }

    function tick(ts) {
      if (!playing) return;
      const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
      lastTs = ts;
      tAnim += dt * 1.1;
      if (tAnim > 6.0) tAnim = 0;
      drawAll();
      raf = requestAnimationFrame(tick);
    }

    playBtn.addEventListener("click", () => {
      playing = !playing;
      playBtn.textContent = playing ? "暂停动画" : "播放动画";
      if (playing) { lastTs = performance.now(); raf = requestAnimationFrame(tick); }
      else cancelAnimationFrame(raf);
    });
    clearBtn.addEventListener("click", () => {
      tAnim = 0; x0 = [2.2, 1.8]; drawAll();
    });
    [s11, s12, s21, s22, chkField, chkEig].forEach(el => el.addEventListener("input", drawAll));

    const p2Presets = {
      snode: [-2.0, 0.5, 0.0, -1.0],
      saddle: [1.2, 0.6, 0.6, -1.2],
      sfocus: [-0.4, -1.6, 1.6, -0.4],
      center: [0.0, -1.5, 1.5, 0.0],
      ufocus: [0.35, -1.5, 1.5, 0.35],
      jordan: [-1.0, 1.2, 0.0, -1.0],
      unode: [1.6, 0.4, 0.0, 0.8]
    };
    document.querySelectorAll("[data-p2]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-p2]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const [a, b, c, d] = p2Presets[btn.dataset.p2];
        s11.value = a; s12.value = b; s21.value = c; s22.value = d;
        tAnim = 0; drawAll();
      });
    });

    function setX0FromEvent(e) {
      const { w, h } = setupCanvas(cPhase);
      const tf = makeTransform(w, h, -3.5, 3.5, -3.5, 3.5);
      const [px, py] = getPointerPos(cPhase, e);
      x0 = [Math.max(-3.3, Math.min(3.3, tf.toWX(px))), Math.max(-3.3, Math.min(3.3, tf.toWY(py)))];
      tAnim = 0;
      drawAll();
    }
    cPhase.addEventListener("mousedown", e => { dragging = true; setX0FromEvent(e); });
    window.addEventListener("mousemove", e => { if (dragging) { e.preventDefault(); setX0FromEvent(e); } });
    window.addEventListener("mouseup", () => dragging = false);
    cPhase.addEventListener("touchstart", e => { dragging = true; setX0FromEvent(e); }, { passive: true });
    cPhase.addEventListener("touchmove", e => { if (dragging) { e.preventDefault(); setX0FromEvent(e); } }, { passive: false });
    window.addEventListener("touchend", () => dragging = false);

    return { draw: drawAll };
  })();

  /* ---------- Lab 5: Laplace Time vs s-Plane ---------- */
  const lab5 = (() => {
    const cT = document.getElementById("canvas-lp-time");
    const cS = document.getElementById("canvas-lp-s");
    if (!cT) return null;
    const aEl = document.getElementById("lp-a"), wEl = document.getElementById("lp-w");
    let mode = "exp";

    function draw() {
      const a = parseFloat(aEl.value), om = parseFloat(wEl.value);
      document.getElementById("lp-a-val").textContent = a.toFixed(2);
      document.getElementById("lp-w-val").textContent = om.toFixed(1);

      let f = t => Math.exp(a * t);
      let poles = [[a, 0]];
      let fTxt = `e^(${a.toFixed(2)}t)`, FTxt = `1 / (s ${a >= 0 ? "−" : "+"} ${Math.abs(a).toFixed(2)})`;
      let roc = Math.max(a, mode === "step" ? 0 : a);

      if (mode === "damped") {
        f = t => Math.exp(a * t) * Math.sin(om * t);
        poles = [[a, om], [a, -om]];
        fTxt = `e^(${a.toFixed(2)}t)sin(${om.toFixed(1)}t)`;
        FTxt = `${om.toFixed(1)} / ((s ${a >= 0 ? "−" : "+"} ${Math.abs(a).toFixed(2)})² + ${(om * om).toFixed(2)})`;
      } else if (mode === "step") {
        const tau = Math.abs(a) < 0.05 ? -0.05 : a;
        f = t => 1 - Math.exp(tau * t);
        poles = [[0, 0], [tau, 0]];
        roc = Math.max(0, tau);
        fTxt = `1 − e^(${tau.toFixed(2)}t)`;
        FTxt = `${(-tau).toFixed(2)} / [s(s ${tau >= 0 ? "−" : "+"} ${Math.abs(tau).toFixed(2)})]`;
      } else if (mode === "te") {
        f = t => t * Math.exp(a * t);
        poles = [[a, 0], [a, 0]];
        fTxt = `t e^(${a.toFixed(2)}t)`;
        FTxt = `1 / (s ${a >= 0 ? "−" : "+"} ${Math.abs(a).toFixed(2)})²`;
      }

      document.getElementById("lp-f-txt").textContent = fTxt;
      document.getElementById("lp-F-txt").textContent = FTxt;
      document.getElementById("lp-roc-lbl").textContent = `Re(s) > ${roc.toFixed(2)}`;
      document.getElementById("lp-stab-txt").textContent = a < -1e-3 ? "左半平面（衰减稳定）" : (a > 1e-3 ? "右半平面（指数发散）" : "虚轴临界");

      // Time plot
      {
        const { ctx, w, h } = setupCanvas(cT);
        const T = 8, pts = [];
        let maxY = 1.6;
        for (let i = 0; i <= 160; i++) {
          const ti = (T * i) / 160;
          const y = f(ti);
          pts.push([ti, y]);
          if (Math.abs(y) < 12) maxY = Math.max(maxY, Math.abs(y) * 1.15);
        }
        const tf = makeTransform(w, h, 0, T, -maxY, maxY);
        drawGrid(ctx, w, h, tf, 1);
        ctx.strokeStyle = PALETTE.blue; ctx.lineWidth = 2.2;
        ctx.beginPath();
        pts.forEach((p, i) => i === 0 ? ctx.moveTo(tf.toX(p[0]), tf.toY(p[1])) : ctx.lineTo(tf.toX(p[0]), tf.toY(p[1])));
        ctx.stroke();
      }
      // s-plane plot
      {
        const { ctx, w, h } = setupCanvas(cS);
        const tf = makeTransform(w, h, -2.6, 1.4, -7, 7);
        drawGrid(ctx, w, h, tf, 1);
        // ROC region
        ctx.fillStyle = "rgba(44,94,138,0.10)";
        ctx.fillRect(tf.toX(roc), 0, w - tf.toX(roc), h);
        ctx.strokeStyle = PALETTE.blue; ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(tf.toX(roc), 0); ctx.lineTo(tf.toX(roc), h); ctx.stroke();
        ctx.setLineDash([]);

        // Draw poles as X
        poles.forEach(([re, im]) => {
          const px = tf.toX(re), py = tf.toY(im);
          ctx.strokeStyle = re < -1e-3 ? PALETTE.green : PALETTE.red;
          ctx.lineWidth = 2.4;
          ctx.beginPath();
          ctx.moveTo(px - 6, py - 6); ctx.lineTo(px + 6, py + 6);
          ctx.moveTo(px - 6, py + 6); ctx.lineTo(px + 6, py - 6);
          ctx.stroke();
        });
      }
    }

    aEl.addEventListener("input", draw);
    wEl.addEventListener("input", draw);
    document.querySelectorAll("[data-lp]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-lp]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        mode = btn.dataset.lp;
        draw();
      });
    });
    return { draw };
  })();

  /* ---------- Lab 6: Stability ε-δ & Critical Counterexample ---------- */
  const lab6 = (() => {
    const canvas = document.getElementById("canvas-stability");
    if (!canvas) return null;
    const muEl = document.getElementById("st-mu"), epsEl = document.getElementById("st-eps"), delEl = document.getElementById("st-delta");
    const launchBtn = document.getElementById("st-launch"), resetBtn = document.getElementById("st-reset");
    let particles = [], trails = [], raf = null, running = false, maxR = 0;

    function initParticles() {
      const d = parseFloat(delEl.value);
      particles = []; trails = []; maxR = d;
      for (let i = 0; i < 12; i++) {
        const th = (2 * Math.PI * i) / 12;
        const p = [d * Math.cos(th), d * Math.sin(th)];
        particles.push(p);
        trails.push([p.slice()]);
      }
    }

    function draw() {
      const { ctx, w, h } = setupCanvas(canvas);
      const tf = makeTransform(w, h, -2.7, 2.7, -2.7, 2.7);
      drawGrid(ctx, w, h, tf, 1);
      const eps = parseFloat(epsEl.value), del = parseFloat(delEl.value), mu = parseFloat(muEl.value);
      document.getElementById("st-mu-val").textContent = mu.toFixed(1);
      document.getElementById("st-eps-val").textContent = eps.toFixed(1);
      document.getElementById("st-delta-val").textContent = del.toFixed(2);

      // Epsilon circle
      ctx.save();
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = PALETTE.red;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(tf.toX(0), tf.toY(0), eps * tf.sx, eps * tf.sy, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();

      // Delta circle
      ctx.strokeStyle = PALETTE.blue;
      ctx.fillStyle = "rgba(44,94,138,0.06)";
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(tf.toX(0), tf.toY(0), del * tf.sx, del * tf.sy, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

      // Trails & particles
      trails.forEach(tr => {
        ctx.strokeStyle = "rgba(46,111,94,0.35)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        tr.forEach((p, i) => i === 0 ? ctx.moveTo(tf.toX(p[0]), tf.toY(p[1])) : ctx.lineTo(tf.toX(p[0]), tf.toY(p[1])));
        ctx.stroke();
      });
      particles.forEach(p => {
        const r = Math.hypot(p[0], p[1]);
        ctx.fillStyle = r >= eps ? PALETTE.red : PALETTE.green;
        ctx.beginPath(); ctx.arc(tf.toX(p[0]), tf.toY(p[1]), 4.5, 0, Math.PI * 2); ctx.fill();
      });

      const breached = maxR >= eps;
      document.getElementById("st-maxr").textContent = maxR.toFixed(2);
      document.getElementById("st-breach").textContent = breached ? "是！已冲破 ε 圆" : "否";
      const vEl = document.getElementById("st-verdict");
      vEl.textContent = breached ? "越界（不稳定）" : (mu < 0 ? "向原点收敛（渐近稳定）" : "留在 ε 圆内");
      vEl.style.color = breached ? PALETTE.red : PALETTE.green;
    }

    function step() {
      if (!running) return;
      const mu = parseFloat(muEl.value);
      const dt = 0.035;
      particles.forEach((p, idx) => {
        if (Math.hypot(p[0], p[1]) > 4.5) return;
        const np = rk4(s => {
          const r2 = s[0] * s[0] + s[1] * s[1];
          return [-s[1] + mu * s[0] * r2, s[0] + mu * s[1] * r2];
        }, p, 0, dt);
        particles[idx] = np;
        trails[idx].push(np.slice());
        if (trails[idx].length > 140) trails[idx].shift();
        const r = Math.hypot(np[0], np[1]);
        if (r > maxR) maxR = r;
      });
      draw();
      raf = requestAnimationFrame(step);
    }

    launchBtn.addEventListener("click", () => {
      cancelAnimationFrame(raf); initParticles(); running = true; raf = requestAnimationFrame(step);
    });
    resetBtn.addEventListener("click", () => {
      running = false; cancelAnimationFrame(raf); initParticles(); draw();
    });
    [muEl, epsEl, delEl].forEach(el => el.addEventListener("input", () => {
      if (!running) initParticles();
      draw();
    }));
    document.querySelectorAll("[data-st]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-st]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const k = btn.dataset.st;
        muEl.value = k === "asym" ? -1 : (k === "center" ? 0 : 1);
        running = false; cancelAnimationFrame(raf); initParticles(); draw();
        running = true; raf = requestAnimationFrame(step);
      });
    });
    initParticles();
    return { draw };
  })();

  /* ---------- Lab 7: Lyapunov V-Function (2D Contours + Interactive 3D Energy Bowl) ---------- */
  const lab7 = (() => {
    const cMain = document.getElementById("canvas-lyap");
    const c3d = document.getElementById("canvas-lyap-3d");
    const cEn = document.getElementById("canvas-lyap-energy");
    if (!cMain) return null;

    const cEl = document.getElementById("ly-c");
    const playBtn = document.getElementById("ly-play"), resetBtn = document.getElementById("ly-reset");
    const reset3dBtn = document.getElementById("ly-reset-3d");
    const stageEl = document.getElementById("lyap-stage");
    const wrap2d = document.getElementById("lyap-wrap-2d");
    const wrap3d = document.getElementById("lyap-wrap-3d");

    let state = [2.15, 0.85];
    let hist = [], pathHist = [], playing = true, raf = null;
    let viewMode = "3d";
    let yaw = 0.66, pitch = 0.48;
    let dragging = false, lx = 0, ly = 0;

    function energy(th, om) { return 0.5 * om * om + (1 - Math.cos(th)); }
    function reset(th = 2.15, om = 0.85) {
      state = [th, om];
      const c = parseFloat(cEl.value);
      hist = [[0, energy(th, om), -c * om * om]];
      pathHist = [[th, om, energy(th, om)]];
    }

    // Refined textbook scientific colormap (deep slate-blue -> cool mist -> warm alabaster -> amber)
    function vColor(v, vMax, shade, spec = 0) {
      const t = Math.max(0, Math.min(1, v / vMax));
      let r, g, b;
      if (isNight()) {
        if (t < 0.45) {
          const u = t / 0.45;
          r = 22 + u * 34; g = 42 + u * 62; b = 78 + u * 84;
        } else if (t < 0.8) {
          const u = (t - 0.45) / 0.35;
          r = 56 + u * 110; g = 104 + u * 68; b = 162 + u * 18;
        } else {
          const u = (t - 0.8) / 0.2;
          r = 166 + u * 62; g = 172 + u * 22; b = 180 - u * 52;
        }
      } else {
        if (t < 0.45) {
          const u = t / 0.45;
          r = 38 + u * 62; g = 68 + u * 78; b = 114 + u * 78;
        } else if (t < 0.8) {
          const u = (t - 0.45) / 0.35;
          r = 100 + u * 118; g = 146 + u * 66; b = 192 + u * 12;
        } else {
          const u = (t - 0.8) / 0.2;
          r = 218 + u * 20; g = 212 - u * 28; b = 204 - u * 72;
        }
      }
      const k = 0.68 + 0.36 * shade;
      const sAdd = spec * (isNight() ? 42 : 34);
      return `rgb(${Math.round(Math.min(255, r * k + sAdd))},${Math.round(Math.min(255, g * k + sAdd))},${Math.round(Math.min(255, b * k + sAdd))})`;
    }

    function proj3(th, om, v, w, h) {
      const xn = th / 3.4;
      const yn = om / 2.6;
      const zn = (v - 2.2) / 2.6;
      const cy = Math.cos(yaw), sy = Math.sin(yaw);
      const cp = Math.cos(pitch), sp = Math.sin(pitch);
      const rx = xn * cy - yn * sy;
      const rz0 = xn * sy + yn * cy;
      const ry = zn * cp - rz0 * sp;
      const rz = zn * sp + rz0 * cp;
      const sc = Math.min(w, h) * 0.30;
      const persp = 1 / (1 - rz * 0.13);
      return [w * 0.5 + rx * sc * persp, h * 0.54 - ry * sc * persp, rz];
    }

    function draw3DSurface() {
      if (!c3d || viewMode === "2d") return;
      const tc = themeColors();
      const { ctx, w, h } = setupCanvas(c3d);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = tc.bg;
      ctx.fillRect(0, 0, w, h);

      const TH_MIN = -3.3, TH_MAX = 3.3, OM_MIN = -2.5, OM_MAX = 2.5;
      const V_MAX = 5.1;
      const N_TH = 26, N_OM = 20;

      // Floor grid at V = 0
      const floorPts = [
        proj3(TH_MIN, OM_MIN, 0, w, h),
        proj3(TH_MAX, OM_MIN, 0, w, h),
        proj3(TH_MAX, OM_MAX, 0, w, h),
        proj3(TH_MIN, OM_MAX, 0, w, h)
      ];
      ctx.save();
      ctx.fillStyle = tc.floorFill;
      ctx.strokeStyle = tc.cageLine;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(floorPts[0][0], floorPts[0][1]);
      for (let i = 1; i < 4; i++) ctx.lineTo(floorPts[i][0], floorPts[i][1]);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();

      // Axis labels on floor edges
      ctx.save();
      ctx.font = "italic 600 12px Georgia, serif";
      ctx.fillStyle = tc.ink;
      const thEnd = proj3(TH_MAX + 0.25, OM_MIN, 0, w, h);
      const omEnd = proj3(TH_MIN, OM_MAX + 0.25, 0, w, h);
      const vTop = proj3(TH_MIN, OM_MIN, V_MAX, w, h);
      const orig = proj3(TH_MIN, OM_MIN, 0, w, h);
      drawArrow(ctx, orig[0], orig[1], vTop[0], vTop[1], tc.axis, 1.3, 6);
      ctx.fillText("θ", thEnd[0], thEnd[1] + 4);
      ctx.fillText("ω", omEnd[0], omEnd[1] + 4);
      ctx.fillText("V", vTop[0] - 12, vTop[1] + 4);
      ctx.restore();

      // Build depth-sorted surface quads with Lambertian shading
      const quads = [];
      const dTh = (TH_MAX - TH_MIN) / N_TH;
      const dOm = (OM_MAX - OM_MIN) / N_OM;
      // Normalized light direction
      const lxD = -0.45, lyD = -0.35, lzD = 0.82;
      for (let i = 0; i < N_TH; i++) {
        for (let j = 0; j < N_OM; j++) {
          const t0 = TH_MIN + i * dTh, t1 = t0 + dTh;
          const o0 = OM_MIN + j * dOm, o1 = o0 + dOm;
          const v00 = Math.min(V_MAX, energy(t0, o0));
          const v10 = Math.min(V_MAX, energy(t1, o0));
          const v11 = Math.min(V_MAX, energy(t1, o1));
          const v01 = Math.min(V_MAX, energy(t0, o1));
          const p00 = proj3(t0, o0, v00, w, h);
          const p10 = proj3(t1, o0, v10, w, h);
          const p11 = proj3(t1, o1, v11, w, h);
          const p01 = proj3(t0, o1, v01, w, h);
          const avgZ = (p00[2] + p10[2] + p11[2] + p01[2]) * 0.25;
          const avgV = (v00 + v10 + v11 + v01) * 0.25;

          // Analytic surface normal (-dV/dth, -dV/dom, 1)
          const tm = (t0 + t1) * 0.5, om = (o0 + o1) * 0.5;
          const nx = -Math.sin(tm), ny = -om, nz = 1;
          const nLen = Math.hypot(nx, ny, nz);
          const nux = nx / nLen, nuy = ny / nLen, nuz = nz / nLen;
          const dot = Math.max(0, nux * lxD + nuy * lyD + nuz * lzD);
          // Soft Blinn-Phong half-vector specular
          const hx = lxD, hy = lyD, hz = lzD + 1;
          const hLen = Math.hypot(hx, hy, hz);
          const spec = Math.pow(Math.max(0, (nux * hx + nuy * hy + nuz * hz) / hLen), 12);

          // Crisp contour isolines etched onto the 3D surface
          const isIso = Math.abs((avgV % 0.70)) < 0.075;
          quads.push({
            z: avgZ,
            p: [p00, p10, p11, p01],
            fill: vColor(avgV, V_MAX, dot, spec),
            iso: isIso
          });
        }
      }
      quads.sort((a, b) => a.z - b.z);
      quads.forEach(q => {
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(q.p[0][0], q.p[0][1]);
        ctx.lineTo(q.p[1][0], q.p[1][1]);
        ctx.lineTo(q.p[2][0], q.p[2][1]);
        ctx.lineTo(q.p[3][0], q.p[3][1]);
        ctx.closePath();
        ctx.globalAlpha = 0.88;
        ctx.fillStyle = q.fill;
        ctx.fill();
        ctx.strokeStyle = q.iso
          ? (isNight() ? "rgba(255,255,255,0.28)" : "rgba(19,34,56,0.28)")
          : (isNight() ? "rgba(12,20,33,0.22)" : "rgba(255,255,255,0.18)");
        ctx.lineWidth = q.iso ? 0.9 : 0.4;
        ctx.stroke();
        ctx.restore();
      });

      // Floor projection of trajectory
      if (pathHist.length > 1) {
        ctx.save();
        ctx.strokeStyle = isNight() ? "rgba(255,255,255,0.35)" : "rgba(19,34,56,0.35)";
        ctx.lineWidth = 1.25;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        pathHist.forEach((pt, i) => {
          const q = proj3(pt[0], pt[1], 0, w, h);
          if (i === 0) ctx.moveTo(q[0], q[1]);
          else ctx.lineTo(q[0], q[1]);
        });
        ctx.stroke();
        ctx.restore();
      }

      // 3D Trajectory ribbon on the energy bowl
      if (pathHist.length > 1) {
        ctx.save();
        ctx.strokeStyle = isNight() ? "#ffffff" : "#132238";
        ctx.lineWidth = 3.2;
        ctx.lineCap = "round";
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        pathHist.forEach((pt, i) => {
          const q = proj3(pt[0], pt[1], Math.min(V_MAX, pt[2]) + 0.04, w, h);
          if (i === 0) ctx.moveTo(q[0], q[1]);
          else ctx.lineTo(q[0], q[1]);
        });
        ctx.stroke();
        ctx.strokeStyle = isNight() ? "#f6c177" : "#d97706";
        ctx.lineWidth = 1.9;
        ctx.globalAlpha = 1;
        ctx.stroke();
        ctx.restore();
      }

      // Equilibrium bottom marker (0, 0, 0)
      const eq = proj3(0, 0, 0, w, h);
      ctx.save();
      ctx.fillStyle = tc.green;
      ctx.strokeStyle = "#fff";
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(eq[0], eq[1], 4.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();

      // Current marble + vertical drop line
      const curV = Math.min(V_MAX, energy(state[0], state[1]));
      const qp = proj3(state[0], state[1], curV + 0.05, w, h);
      const qf = proj3(state[0], state[1], 0, w, h);
      ctx.save();
      ctx.strokeStyle = isNight() ? "#f6c177" : "#b45309";
      ctx.lineWidth = 1.2;
      ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(qp[0], qp[1]); ctx.lineTo(qf[0], qf[1]); ctx.stroke();
      ctx.restore();

      // Shaded amber marble
      ctx.save();
      const grad = ctx.createRadialGradient(qp[0] - 2.5, qp[1] - 2.5, 1, qp[0], qp[1], 7);
      grad.addColorStop(0, "#fff8e1");
      grad.addColorStop(0.35, "#f59e0b");
      grad.addColorStop(1, "#92400e");
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(qp[0], qp[1], 6.8, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#fff"; ctx.lineWidth = 1.5; ctx.stroke();
      ctx.restore();
    }

    function draw() {
      const c = parseFloat(cEl.value);
      const tc = themeColors();
      document.getElementById("ly-c-val").textContent = c.toFixed(2);
      const stEl = document.getElementById("ly-status");
      if (stEl) stEl.textContent = `c = ${c.toFixed(2)}`;

      // 2D Contour Plot
      if (viewMode !== "3d") {
        const { ctx, w, h } = setupCanvas(cMain);
        const tf = makeTransform(w, h, -3.5, 3.5, -2.8, 2.8);
        drawGrid(ctx, w, h, tf, 1);

        // Smooth pixel-resolution contour field (no blocky squares!)
        const cw = Math.max(120, Math.round(w));
        const ch = Math.max(90, Math.round(h));
        const off = document.createElement("canvas");
        off.width = cw; off.height = ch;
        const octx = off.getContext("2d");
        const img = octx.createImageData(cw, ch);
        const data = img.data;
        const night = isNight();
        for (let py = 0; py < ch; py++) {
          const om = tf.toWY(py);
          for (let px = 0; px < cw; px++) {
            const th = tf.toWX(px);
            const v = energy(th, om);
            const t = Math.min(1, v / 5.2);
            const mod = Math.abs((v % 0.65) - 0.325);
            const isLine = mod > 0.298;
            const idx = (py * cw + px) * 4;
            if (night) {
              const r = 16 + t * 48 + (isLine ? 22 : 0);
              const g = 28 + t * 56 + (isLine ? 26 : 0);
              const b = 50 + t * 62 + (isLine ? 34 : 0);
              data[idx] = r; data[idx + 1] = g; data[idx + 2] = b; data[idx + 3] = isLine ? 130 : 72;
            } else {
              const r = 246 - t * 28 - (isLine ? 32 : 0);
              const g = 244 - t * 20 - (isLine ? 28 : 0);
              const b = 238 - t * 6 - (isLine ? 18 : 0);
              data[idx] = r; data[idx + 1] = g; data[idx + 2] = b; data[idx + 3] = isLine ? 190 : 120;
            }
          }
        }
        octx.putImageData(img, 0, 0);
        ctx.drawImage(off, 0, 0, w, h);

        // Delicate directional vector-field overlay
        drawVectorField(ctx, tf, (th, om) => [om, -Math.sin(th) - c * om], 13, 11, 0.55);

        const traj = integrate2D((th, om) => [om, -Math.sin(th) - c * om], state[0], state[1], 0.04, 260, 8);
        ctx.strokeStyle = tc.blue; ctx.lineWidth = 2.2;
        ctx.beginPath();
        traj.forEach((p, i) => i === 0 ? ctx.moveTo(tf.toX(p[0]), tf.toY(p[1])) : ctx.lineTo(tf.toX(p[0]), tf.toY(p[1])));
        ctx.stroke();

        // Particle
        ctx.fillStyle = tc.amber; ctx.strokeStyle = isNight() ? "#0d1626" : "#fff"; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(tf.toX(state[0]), tf.toY(state[1]), 6.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }

      // 3D Energy Surface
      draw3DSurface();

      const V = energy(state[0], state[1]), dV = -c * state[1] * state[1];
      document.getElementById("ly-v-val").textContent = V.toFixed(3);
      document.getElementById("ly-dv-val").textContent = dV.toFixed(3);

      // Energy curve
      if (cEn) {
        const { ctx: ectx, w: ew, h: eh } = setupCanvas(cEn);
        const maxT = Math.max(8, hist.length * 0.04);
        const etf = makeTransform(ew, eh, 0, maxT, -3.0, 4.4);
        drawGrid(ectx, ew, eh, etf, 1);
        ectx.strokeStyle = tc.green; ectx.lineWidth = 2.1;
        ectx.beginPath();
        hist.forEach((p, i) => i === 0 ? ectx.moveTo(etf.toX(p[0]), etf.toY(p[1])) : ectx.lineTo(etf.toX(p[0]), etf.toY(p[1])));
        ectx.stroke();
        ectx.strokeStyle = tc.red; ectx.lineWidth = 1.65;
        ectx.beginPath();
        hist.forEach((p, i) => i === 0 ? ectx.moveTo(etf.toX(p[0]), etf.toY(p[2])) : ectx.lineTo(etf.toX(p[0]), etf.toY(p[2])));
        ectx.stroke();

        // Subtle inline legend
        ectx.save();
        ectx.font = "600 10px ui-monospace, Menlo, monospace";
        ectx.fillStyle = tc.green;
        ectx.fillText("— V(t)", 10, 16);
        ectx.fillStyle = tc.red;
        ectx.fillText("— V̇(t)", 62, 16);
        ectx.restore();
      }
    }

    function step() {
      if (!playing) return;
      const c = parseFloat(cEl.value);
      const dt = 0.04;
      state = rk4(s => [s[1], -Math.sin(s[0]) - c * s[1]], state, 0, dt);
      const t = hist.length * dt;
      const v = energy(state[0], state[1]);
      hist.push([t, v, -c * state[1] * state[1]]);
      pathHist.push([state[0], state[1], v]);
      if (hist.length > 260) hist.shift();
      if (pathHist.length > 220) pathHist.shift();
      draw();
      raf = requestAnimationFrame(step);
    }

    function applyViewMode(m) {
      viewMode = m;
      document.querySelectorAll("[data-lyview]").forEach(b => b.classList.toggle("active", b.dataset.lyview === m));
      if (stageEl) stageEl.classList.toggle("dual", m === "dual");
      if (wrap2d) wrap2d.classList.toggle("hidden-panel", m === "3d");
      if (wrap3d) wrap3d.classList.toggle("hidden-panel", m === "2d");
      draw();
    }

    document.querySelectorAll("[data-lyview]").forEach(btn => {
      btn.addEventListener("click", () => applyViewMode(btn.dataset.lyview));
    });

    if (reset3dBtn) {
      reset3dBtn.addEventListener("click", () => { yaw = 0.66; pitch = 0.48; draw(); });
    }

    if (c3d) {
      const onD = e => {
        dragging = true;
        const p = e.touches ? e.touches[0] : e;
        lx = p.clientX; ly = p.clientY;
      };
      const onM = e => {
        if (!dragging) return;
        e.preventDefault();
        const p = e.touches ? e.touches[0] : e;
        yaw += (p.clientX - lx) * 0.01;
        pitch = Math.max(0.08, Math.min(1.42, pitch + (p.clientY - ly) * 0.01));
        lx = p.clientX; ly = p.clientY;
        draw3DSurface();
      };
      const onU = () => { dragging = false; };
      c3d.addEventListener("mousedown", onD);
      window.addEventListener("mousemove", onM);
      window.addEventListener("mouseup", onU);
      c3d.addEventListener("touchstart", onD, { passive: true });
      c3d.addEventListener("touchmove", onM, { passive: false });
      window.addEventListener("touchend", onU);
    }

    playBtn.addEventListener("click", () => {
      playing = !playing;
      if (playing) raf = requestAnimationFrame(step);
      else cancelAnimationFrame(raf);
    });
    resetBtn.addEventListener("click", () => { reset(); draw(); });
    cEl.addEventListener("input", () => { reset(state[0], state[1]); draw(); });
    document.querySelectorAll("[data-ly]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-ly]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const k = btn.dataset.ly;
        cEl.value = k === "undamped" ? 0 : (k === "strong" ? 1.6 : 0.45);
        reset(); draw();
      });
    });
    cMain.addEventListener("click", e => {
      const { w, h } = setupCanvas(cMain);
      const tf = makeTransform(w, h, -3.5, 3.5, -2.8, 2.8);
      const [px, py] = getPointerPos(cMain, e);
      reset(tf.toWX(px), tf.toWY(py));
      draw();
    });
    reset();
    raf = requestAnimationFrame(step);
    return { draw };
  })();

  /* ---------- Lab 8: Limit Cycles & Nullclines ---------- */
  const lab8 = (() => {
    const canvas = document.getElementById("canvas-lc");
    if (!canvas) return null;
    const p1El = document.getElementById("lc-p1");
    const chkField = document.getElementById("lc-show-field");
    const chkNull = document.getElementById("lc-show-null");
    const chkDiv = document.getElementById("lc-show-div");
    const clearBtn = document.getElementById("lc-clear"), seedBtn = document.getElementById("lc-seed");

    let mode = "vdp";
    let userSeeds = [[0.4, 0.3], [2.6, 1.5]];

    const systems = {
      vdp: {
        name: "Van der Pol 振子", eq: "x' = y, y' = μ(1−x²)y − x",
        range: [-3.5, 3.5, -3.5, 3.5], pLbl: "μ", pMin: -1, pMax: 3, pVal: 1.2,
        f: (x, y, mu) => [y, mu * (1 - x * x) * y - x],
        div: (x, y, mu) => mu * (1 - x * x),
        sing: "(0,0) 不稳定焦点", cycle: "存在唯一稳定极限环", divTxt: "μ(1−x²) 变号!"
      },
      polar: {
        name: "极坐标极限环", eq: "r' = r(μ−r²), θ' = 1",
        range: [-2.6, 2.6, -2.6, 2.6], pLbl: "μ", pMin: -0.8, pMax: 2.2, pVal: 1.0,
        f: (x, y, mu) => { const r2 = x * x + y * y; return [x * (mu - r2) - y, y * (mu - r2) + x]; },
        div: (x, y, mu) => 2 * mu - 4 * (x * x + y * y),
        sing: "(0,0) 中心/焦点", cycle: "μ>0 时半径 √μ 稳定极限环", divTxt: "2μ − 4r² 变号"
      },
      semi: {
        name: "半稳定极限环", eq: "r' = r(r−1)², θ' = 1",
        range: [-2.5, 2.5, -2.5, 2.5], pLbl: "尺度", pMin: 0.5, pMax: 2.0, pVal: 1.0,
        f: (x, y, k) => { const r = Math.hypot(x, y); const dr = (r - 1) * (r - 1) * k; return [x * dr - y, y * dr + x]; },
        div: (x, y, k) => k * (4 * Math.hypot(x, y) - 6) * (Math.hypot(x, y) - 1),
        sing: "(0,0) 不稳定焦点", cycle: "r=1 半稳定极限环", divTxt: "圆内吸引、圆外排斥"
      },
      lv: {
        name: "Lotka–Volterra 生态", eq: "x'=x(1−y), y'=y(x−1)",
        range: [-0.2, 3.8, -0.2, 3.8], pLbl: "α", pMin: 0.4, pMax: 2.0, pVal: 1.0,
        f: (x, y, al) => [x * (al - y), y * (x - 1)],
        div: (x, y, al) => (al - y) + (x - 1),
        sing: "(0,0)鞍点, (1,α)中心", cycle: "一象限充满闭轨(无极限环)", divTxt: "有首次积分 H 守恒"
      }
    };

    function draw() {
      const sys = systems[mode];
      const p1 = parseFloat(p1El.value);
      document.getElementById("lc-p1-lbl").textContent = sys.pLbl;
      document.getElementById("lc-p1-val").textContent = p1.toFixed(1);
      document.getElementById("lc-eq-short").textContent = sys.eq;
      document.getElementById("lc-sys-name").textContent = sys.name;
      document.getElementById("lc-sing-info").textContent = sys.sing;
      document.getElementById("lc-cycle-info").textContent = sys.cycle;
      document.getElementById("lc-div-info").textContent = sys.divTxt;

      const { ctx, w, h } = setupCanvas(canvas);
      const tf = makeTransform(w, h, sys.range[0], sys.range[1], sys.range[2], sys.range[3]);
      drawGrid(ctx, w, h, tf, 1);

      if (chkDiv.checked) {
        const step = 10;
        for (let py = 0; py < h; py += step) {
          for (let px = 0; px < w; px += step) {
            const d = sys.div(tf.toWX(px), tf.toWY(py), p1);
            ctx.fillStyle = d < 0 ? "rgba(46,111,94,0.16)" : "rgba(166,75,62,0.16)";
            ctx.fillRect(px, py, step, step);
          }
        }
      }

      if (chkField.checked) {
        drawVectorField(ctx, tf, (x, y) => sys.f(x, y, p1), 15, 13, 0.72);
      }

      if (chkNull.checked) {
        ctx.save();
        ctx.setLineDash([5, 4]);
        ctx.lineWidth = 1.6;
        if (mode === "vdp") {
          ctx.strokeStyle = PALETTE.amber;
          ctx.beginPath(); ctx.moveTo(0, tf.toY(0)); ctx.lineTo(w, tf.toY(0)); ctx.stroke();
          ctx.strokeStyle = PALETTE.purple;
          ctx.beginPath();
          for (let i = 0; i <= 140; i++) {
            const x = tf.xmin + (tf.xmax - tf.xmin) * i / 140;
            if (Math.abs(1 - x * x) < 0.08) continue;
            const y = x / (p1 * (1 - x * x));
            if (Math.abs(y) > 4.5) continue;
            if (i === 0) ctx.moveTo(tf.toX(x), tf.toY(y));
            else ctx.lineTo(tf.toX(x), tf.toY(y));
          }
          ctx.stroke();
        } else if (mode === "lv") {
          ctx.strokeStyle = PALETTE.amber;
          ctx.beginPath(); ctx.moveTo(0, tf.toY(p1)); ctx.lineTo(w, tf.toY(p1)); ctx.stroke();
          ctx.strokeStyle = PALETTE.purple;
          ctx.beginPath(); ctx.moveTo(tf.toX(1), 0); ctx.lineTo(tf.toX(1), h); ctx.stroke();
        }
        ctx.restore();
      }

      // Draw exact reference circle for polar/semi
      if (mode === "polar" && p1 > 0) {
        const r = Math.sqrt(p1);
        ctx.save(); ctx.strokeStyle = PALETTE.green; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(tf.toX(0), tf.toY(0), r * tf.sx, r * tf.sy, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }
      if (mode === "semi") {
        ctx.save(); ctx.strokeStyle = PALETTE.amber; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(tf.toX(0), tf.toY(0), 1 * tf.sx, 1 * tf.sy, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      }

      // User trajectories
      const colors = [PALETTE.blue, PALETTE.green, PALETTE.red, PALETTE.purple, PALETTE.amber];
      userSeeds.forEach(([sx, sy], idx) => {
        const pts = integrate2D((x, y) => sys.f(x, y, p1), sx, sy, 0.025, 600, 10);
        ctx.strokeStyle = colors[idx % colors.length];
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        pts.forEach((p, i) => i === 0 ? ctx.moveTo(tf.toX(p[0]), tf.toY(p[1])) : ctx.lineTo(tf.toX(p[0]), tf.toY(p[1])));
        ctx.stroke();
        ctx.fillStyle = colors[idx % colors.length];
        ctx.beginPath(); ctx.arc(tf.toX(sx), tf.toY(sy), 4, 0, Math.PI * 2); ctx.fill();
      });
    }

    p1El.addEventListener("input", draw);
    [chkField, chkNull, chkDiv].forEach(el => el.addEventListener("change", draw));
    clearBtn.addEventListener("click", () => { userSeeds = []; draw(); });
    seedBtn.addEventListener("click", () => {
      if (mode === "lv") userSeeds = [[1.5, 1.0], [2.0, 1.5], [2.5, 2.2]];
      else if (mode === "semi") userSeeds = [[0.2, 0], [0.7, 0], [1.18, 0]];
      else userSeeds = [[0.25, 0.2], [2.5, 1.4], [-2.0, -1.0]];
      draw();
    });
    canvas.addEventListener("click", e => {
      const sys = systems[mode];
      const { w, h } = setupCanvas(canvas);
      const tf = makeTransform(w, h, sys.range[0], sys.range[1], sys.range[2], sys.range[3]);
      const [px, py] = getPointerPos(canvas, e);
      userSeeds.push([tf.toWX(px), tf.toWY(py)]);
      draw();
    });
    document.querySelectorAll("[data-lc]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-lc]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        mode = btn.dataset.lc;
        const sys = systems[mode];
        p1El.min = sys.pMin; p1El.max = sys.pMax; p1El.value = sys.pVal;
        userSeeds = mode === "lv" ? [[1.6, 1.2], [2.4, 2.0]] : (mode === "semi" ? [[0.3, 0], [1.18, 0]] : [[0.4, 0.3], [2.6, 1.5]]);
        draw();
      });
    });
    return { draw };
  })();

  /* ---------- Lab 4B: Transient Growth of Stable Defective Matrix ---------- */
  const lab4b = (() => {
    const canvas = document.getElementById("canvas-transient");
    if (!canvas) return null;
    const alphaEl = document.getElementById("tg-alpha");
    const lamEl = document.getElementById("tg-lam");
    const alphaVal = document.getElementById("tg-alpha-val");
    const lamVal = document.getElementById("tg-lam-val");
    const peakEl = document.getElementById("tg-peak");
    const tstarEl = document.getElementById("tg-tstar");
    const endEl = document.getElementById("tg-end");
    const badgeEl = document.getElementById("tg-badge");

    function specNorm2(lam, alpha, t) {
      const s = Math.abs(alpha * t);
      return Math.exp(lam * t) * 0.5 * (s + Math.sqrt(s * s + 4));
    }

    function draw() {
      const alpha = parseFloat(alphaEl.value);
      const lam = parseFloat(lamEl.value);
      alphaVal.textContent = alpha.toFixed(1);
      lamVal.textContent = lam.toFixed(1);

      const T = 6.0, steps = 240;
      const pts = [], expPts = [];
      let maxV = 1.0, tStar = 0.0;
      for (let i = 0; i <= steps; i++) {
        const t = (T * i) / steps;
        const nrm = specNorm2(lam, alpha, t);
        pts.push([t, nrm]);
        expPts.push([t, Math.exp(lam * t)]);
        if (nrm > maxV) { maxV = nrm; tStar = t; }
      }
      const endV = pts[pts.length - 1][1];
      peakEl.textContent = maxV.toFixed(3);
      tstarEl.textContent = tStar.toFixed(2);
      endEl.textContent = endV.toFixed(3);
      if (maxV > 1.02) {
        badgeEl.textContent = `瞬态放大 ${maxV.toFixed(2)}×`;
        badgeEl.style.color = PALETTE.red;
      } else {
        badgeEl.textContent = "单调衰减（无瞬态放大）";
        badgeEl.style.color = PALETTE.green;
      }

      const { ctx, w, h } = setupCanvas(canvas);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = "#fcfdff";
      ctx.fillRect(0, 0, w, h);

      const padL = 44, padR = 16, padT = 18, padB = 30;
      const pw = w - padL - padR, ph = h - padT - padB;
      const yMax = Math.max(1.4, maxV * 1.15);
      const toX = t => padL + (t / T) * pw;
      const toY = v => padT + ((yMax - v) / yMax) * ph;

      // Grid
      ctx.strokeStyle = PALETTE.grid;
      ctx.lineWidth = 1;
      for (let t = 0; t <= T; t += 1) {
        const px = toX(t);
        ctx.beginPath(); ctx.moveTo(px, padT); ctx.lineTo(px, padT + ph); ctx.stroke();
        ctx.fillStyle = PALETTE.muted; ctx.font = "11px sans-serif"; ctx.textAlign = "center";
        ctx.fillText(String(t), px, padT + ph + 15);
      }
      const yStep = yMax > 4 ? 1 : 0.5;
      for (let v = 0; v <= yMax; v += yStep) {
        const py = toY(v);
        ctx.beginPath(); ctx.moveTo(padL, py); ctx.lineTo(padL + pw, py); ctx.stroke();
        ctx.fillStyle = PALETTE.muted; ctx.font = "11px sans-serif"; ctx.textAlign = "right";
        ctx.fillText(v.toFixed(1), padL - 6, py + 4);
      }
      ctx.strokeStyle = PALETTE.axis;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(padL, padT, pw, ph);

      // Baseline y = 1.0
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = "rgba(166,75,62,0.4)";
      ctx.beginPath(); ctx.moveTo(padL, toY(1)); ctx.lineTo(padL + pw, toY(1)); ctx.stroke();
      ctx.restore();

      // Pure exponential exp(lam*t)
      ctx.save();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = PALETTE.gray;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      expPts.forEach((p, i) => {
        if (i === 0) ctx.moveTo(toX(p[0]), toY(p[1]));
        else ctx.lineTo(toX(p[0]), toY(p[1]));
      });
      ctx.stroke();
      ctx.restore();

      // Spectral norm curve
      ctx.save();
      ctx.strokeStyle = PALETTE.blue;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      pts.forEach((p, i) => {
        if (i === 0) ctx.moveTo(toX(p[0]), toY(p[1]));
        else ctx.lineTo(toX(p[0]), toY(p[1]));
      });
      ctx.stroke();
      ctx.restore();

      // Peak marker
      if (maxV > 1.01) {
        const px = toX(tStar), py = toY(maxV);
        ctx.fillStyle = PALETTE.red;
        ctx.beginPath(); ctx.arc(px, py, 4.8, 0, Math.PI * 2); ctx.fill();
        ctx.font = "bold 11px sans-serif";
        ctx.textAlign = tStar > 4.2 ? "right" : "left";
        ctx.fillText(`(${tStar.toFixed(2)}, ${maxV.toFixed(2)})`, px + (tStar > 4.2 ? -8 : 8), py - 4);
      }
      ctx.fillStyle = PALETTE.muted; ctx.font = "11px sans-serif"; ctx.textAlign = "center";
      ctx.fillText("时间 t", padL + pw * 0.5, h - 4);
    }

    alphaEl.addEventListener("input", draw);
    lamEl.addEventListener("input", draw);
    document.querySelectorAll("[data-tg]").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("[data-tg]").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        alphaEl.value = btn.dataset.tg;
        lamEl.value = -1.0;
        draw();
      });
    });

    return { draw };
  })();

  /* ---------- Interactive Quiz ---------- */
  const quizExplanations = [
    "由刘维尔公式 W(t) = W(0)exp(∫ tr A(s) ds)。因 tr A ≡ 0，指数因子恒为 1，故 det Φ(5) = 3。",
    "e^A·e^(−A) = e^0 = I 恒成立，故矩阵指数永远可逆；且 det(e^A) = e^(tr A)。e^(A+B)=e^A e^B 需满足 AB=BA。",
    "若尔当块 J=[0,1;0,0] 的基解矩阵为 e^(Jt)=[1,t;0,1]，任意非零 y₀ 都会引起 x(t)=x₀+y₀t 线性无界增长，因此不稳定。",
    "由 L[x']=sX(s)−x₀=AX(s) 解出 X(s)=(sI−A)⁻¹x₀，对比 x(t)=e^(At)x₀ 即得预解矩阵恒等式。",
    "纯虚特征值 Re(λ)=0 属于临界情形，线性近似定理失效！模块 6 的反例 x'=-y+μx(x²+y²), y'=x+μy(x²+y²) 已展示 μ=-1,0,+1 会导致完全不同的稳定性。",
    "计算散度 div(P,Q) = ∂(x³+y)/∂x + ∂(−x+y³)/∂y = 3x²+3y² ≥ 0，在整个平面上不变号且仅在原点为零，由 Bendixson 定理知不存在闭轨。"
  ];
  const quizQs = Array.from(document.querySelectorAll("#chapter-quiz .quiz-q"));
  let quizScores = new Array(quizQs.length).fill(0);

  function updateScore() {
    const s = quizScores.reduce((a, b) => a + b, 0);
    const el = document.getElementById("quiz-score-lbl");
    if (el) el.textContent = `当前得分：${s} / ${quizQs.length}`;
  }

  quizQs.forEach((qEl, idx) => {
    const ans = qEl.dataset.answer;
    const fb = qEl.querySelector(".quiz-feedback");
    qEl.querySelectorAll(".quiz-opt").forEach(btn => {
      btn.addEventListener("click", () => {
        qEl.querySelectorAll(".quiz-opt").forEach(b => b.classList.remove("correct", "wrong"));
        const chosen = btn.dataset.opt;
        if (chosen === ans) {
          btn.classList.add("correct");
          quizScores[idx] = 1;
          fb.className = "quiz-feedback show ok";
          fb.textContent = "回答正确！ " + quizExplanations[idx];
        } else {
          btn.classList.add("wrong");
          quizScores[idx] = 0;
          fb.className = "quiz-feedback show err";
          fb.textContent = `选错了（正确答案 ${ans}）。` + quizExplanations[idx];
        }
        updateScore();
      });
    });
  });

  const qReset = document.getElementById("quiz-reset-btn");
  if (qReset) qReset.addEventListener("click", () => {
    quizScores.fill(0);
    quizQs.forEach(qEl => {
      qEl.querySelectorAll(".quiz-opt").forEach(b => b.classList.remove("correct", "wrong"));
      const fb = qEl.querySelector(".quiz-feedback");
      fb.className = "quiz-feedback"; fb.textContent = "";
    });
    updateScore();
  });


  /* ---------- Init & Resize ---------- */
  function redrawAll() {
    if (lab1) lab1.draw();
    if (lab1b) lab1b.draw();
    if (lab2) lab2.draw();
    if (lab3) lab3.draw();
    if (lab4) lab4.draw();
    if (lab4b) lab4b.draw();
    if (lab5) lab5.draw();
    if (lab6) lab6.draw();
    if (lab7) lab7.draw();
    if (lab8) lab8.draw();
  }

  function initKaTeX() {
    if (typeof window.renderMathInElement === "function") {
      try {
        window.renderMathInElement(document.body, {
          delimiters: [
            { left: "$$", right: "$$", display: true },
            { left: "$", right: "$", display: false }
          ],
          throwOnError: false
        });
      } catch (_) {}
    }
  }

  window.addEventListener("load", () => {
    updateProgressUI();
    // Reading progress bar & Back-to-top button
  const rpBar = document.getElementById("reading-progress-bar");
  const bttBtn = document.getElementById("back-to-top");
  window.addEventListener("scroll", () => {
    const docH = document.documentElement.scrollHeight - window.innerHeight;
    if (rpBar && docH > 0) {
      rpBar.style.width = Math.min(100, Math.max(0, (window.scrollY / docH) * 100)).toFixed(2) + "%";
    }
    if (bttBtn) {
      bttBtn.classList.toggle("show", window.scrollY > 480);
    }
  }, { passive: true });
  if (bttBtn) {
    bttBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  }

  initKaTeX();
    redrawAll();
  });
  window.addEventListener("resize", () => {
    clearTimeout(window._odeResize);
    window._odeResize = setTimeout(redrawAll, 100);
  });
  // Initial kick
  updateProgressUI();
  setTimeout(() => { initKaTeX(); redrawAll(); }, 150);
})();

(() => {
  "use strict";

  const REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js-ready");

  /* =====================================================================
     1. 公共交互：移动端抽屉导航 / 顶部进度条 / 复制邮箱 / 代码复制 / 滚入渐显
     ===================================================================== */
  const navToggle = document.getElementById("nav-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");

  function setDrawer(open) {
    if (!navToggle || !mobileDrawer) return;
    navToggle.setAttribute("aria-expanded", String(open));
    mobileDrawer.hidden = !open;
  }

  if (navToggle && mobileDrawer) {
    navToggle.addEventListener("click", () => {
      setDrawer(navToggle.getAttribute("aria-expanded") !== "true");
    });
    mobileDrawer.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setDrawer(false)));
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") setDrawer(false); });
    window.addEventListener("resize", () => { if (window.innerWidth > 768) setDrawer(false); });
  }

  const scrollProgressEl = document.getElementById("scroll-progress");
  function updateScrollProgress() {
    if (!scrollProgressEl) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollProgressEl.style.transform = `scaleX(${Math.min(1, Math.max(0, window.scrollY / maxScroll)).toFixed(4)})`;
  }
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  window.addEventListener("resize", updateScrollProgress, { passive: true });
  updateScrollProgress();

  const copyEmailBtn = document.getElementById("copy-email-btn");
  const copyEmailLabel = document.getElementById("copy-email-label");
  if (copyEmailBtn && copyEmailLabel) {
    copyEmailBtn.addEventListener("click", async () => {
      const email = copyEmailBtn.dataset.email || "dieightai@agent.qq.com";
      try {
        await navigator.clipboard.writeText(email);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = email;
        ta.style.cssText = "position:fixed;opacity:0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      copyEmailLabel.textContent = "已复制邮箱 ✓";
      setTimeout(() => { copyEmailLabel.textContent = "复制邮箱"; }, 2200);
    });
  }

  document.querySelectorAll(".code-block").forEach((block) => {
    const codeEl = block.querySelector("code");
    if (!codeEl || block.querySelector(".copy-code-btn")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-code-btn";
    btn.textContent = "复制";
    btn.setAttribute("aria-label", "复制代码");
    btn.addEventListener("click", async () => {
      const text = codeEl.textContent || "";
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.cssText = "position:fixed;opacity:0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      btn.textContent = "已复制 ✓";
      btn.classList.add("is-copied");
      setTimeout(() => { btn.textContent = "复制"; btn.classList.remove("is-copied"); }, 1800);
    });
    block.appendChild(btn);
  });

  const reveals = document.querySelectorAll(".reveal");
  if (reveals.length) {
    if (REDUCED_MOTION || !("IntersectionObserver" in window)) {
      reveals.forEach((el) => el.classList.add("is-visible"));
    } else {
      const revObs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              revObs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -28px 0px" }
      );
      reveals.forEach((el, i) => {
        el.style.transitionDelay = `${Math.min(i % 6, 4) * 50}ms`;
        revObs.observe(el);
      });
    }
  }

  /* =====================================================================
     2. 首页全屏剧场引擎：5 幕连续滚动变形（00 简介 → 01 方块钟 → 02 黑洞星 → 03 终端黑洞 → 04 扑克）
     ===================================================================== */
  const experienceEl = document.getElementById("experience");
  const canvas2D = document.getElementById("stage-2d");
  const canvasGL = document.getElementById("stage-gl");
  const viewportEl = document.getElementById("cinema-viewport");
  if (!experienceEl || !canvas2D || !viewportEl) return;

  const ctx2D = canvas2D.getContext("2d");
  const trackEls = Array.from(document.querySelectorAll(".cinema-track"));
  const overlayEls = Array.from(document.querySelectorAll(".act-overlay"));
  const dockTabs = Array.from(document.querySelectorAll(".dock-tab"));
  const dockTelemetry = document.getElementById("dock-telemetry");
  const navChapterPill = document.getElementById("nav-chapter-pill");
  const navLinks = Array.from(document.querySelectorAll(".nav-links a"));
  const wtStyleBtn = document.getElementById("wt-style-btn");

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const easeOutBack = (t) => {
    const c1 = 1.70158, c3 = c1 + 1, x = clamp(t, 0, 1);
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };

  // 终端黑洞 5 套官方风格（与 blackhole.live-b.hlsl 的 BH_STYLE 0..4 完全一致）
  const WT_STYLES = [
    { name: "Gargantua", rgb: [245, 194, 130], hover: [255, 214, 162] },
    { name: "Frost",     rgb: [125, 211, 252], hover: [165, 228, 255] },
    { name: "Amethyst",  rgb: [167, 139, 250], hover: [196, 175, 255] },
    { name: "Eclipse",   rgb: [234, 138, 82],  hover: [250, 166, 114] },
    { name: "Aurora",    rgb: [52, 211, 153],  hover: [110, 231, 183] },
  ];

  const ACTS = [
    { id: "hero",              pill: "00 · 简介",     rgb: [94, 106, 210],  hover: [130, 143, 255] },
    { id: "chapter-blockcolc", pill: "01 · 方块钟",   rgb: [110, 231, 168], hover: [148, 244, 194] },
    { id: "chapter-blackhole", pill: "02 · 黑洞星",   rgb: [255, 122, 60],  hover: [255, 154, 102] },
    { id: "chapter-ghostty",   pill: "03 · 终端黑洞", rgb: [245, 194, 130], hover: [255, 214, 162] },
    { id: "chapter-poker",     pill: "04 · 德州扑克", rgb: [34, 197, 94],   hover: [74, 222, 128]  },
  ];
  const DEFAULT_RGB = [94, 106, 210];
  const DEFAULT_HOVER = [130, 143, 255];

  const state = {
    targetPos: 0,
    smoothPos: 0,
    activeAct: 0,
    localP: 0,
    pointerX: 0.5,
    pointerY: 0.48,
    smoothPX: 0.5,
    smoothPY: 0.48,
    pointerInside: false,
    // Act 1 · Blockcolc
    voxelBonus: 0,
    voxelBiome: 0,
    voxelBurst: 0,
    // Act 2 · MoM-BH*-1
    bhYawDrag: 0,
    bhPitchDrag: 0,
    bhPreset: 0,
    bhDragging: false,
    bhLastX: 0,
    bhLastY: 0,
    // Act 3 · Windows Terminal HLSL Blackhole
    wtStyle: 0,
    // Act 4 · dsh-token-poker
    pokerHandIdx: 0,
    pokerDealFlash: 0,
  };

  function syncWtStyleTheme() {
    const s = WT_STYLES[state.wtStyle];
    ACTS[3].rgb = s.rgb;
    ACTS[3].hover = s.hover;
    if (wtStyleBtn) wtStyleBtn.textContent = `风格：${s.name}`;
    computeScrollState();
  }

  /* ---------- 剧场按钮与全屏指针交互 ---------- */
  function jumpToAct(idx) {
    const el = trackEls[idx];
    if (!el) return;
    // 滚动到该幕纯净核心区（|pos - idx| ≈ 0，无相邻章节串味）
    const rect = el.getBoundingClientRect();
    const absTop = window.scrollY + rect.top;
    const offset = idx === 0 ? 0 : Math.max(0, el.offsetHeight * 0.14);
    window.scrollTo({ top: absTop + offset, behavior: REDUCED_MOTION ? "auto" : "smooth" });
  }

  dockTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const idx = Number(tab.dataset.act);
      if (!Number.isNaN(idx)) jumpToAct(idx);
    });
  });

  // 拦截图内锚点跳转（如顶部导航 / Hero 按钮）使其同样落到最舒服的观赏位置
  document.querySelectorAll('a[href^="#chapter-"], a[href="#hero"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href").slice(1);
      const idx = ACTS.findIndex((x) => x.id === id);
      if (idx >= 0) {
        e.preventDefault();
        setDrawer(false);
        jumpToAct(idx);
      }
    });
  });

  document.querySelectorAll("[data-stage-action]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const act = btn.dataset.stageAction;
      if (act === "voxel") {
        state.voxelBonus = (state.voxelBonus + 1) % 6;
        if (state.voxelBonus === 0) state.voxelBiome = 1 - state.voxelBiome;
        state.voxelBurst = 1.0;
      } else if (act === "bh-preset") {
        state.bhPreset = (state.bhPreset + 1) % 3;
      } else if (act === "wt-style") {
        state.wtStyle = (state.wtStyle + 1) % WT_STYLES.length;
        syncWtStyleTheme();
      } else if (act === "poker-deal") {
        state.pokerHandIdx = (state.pokerHandIdx + 1) % POKER_HANDS.length;
        state.pokerDealFlash = 1.0;
      }
    });
  });

  viewportEl.addEventListener("pointerenter", () => { state.pointerInside = true; });
  viewportEl.addEventListener("pointerleave", () => {
    state.pointerInside = false;
    state.bhDragging = false;
    viewportEl.classList.remove("is-dragging");
  });
  viewportEl.addEventListener("pointerdown", (e) => {
    if (e.target.closest("a, button")) return;
    if (state.activeAct === 2) {
      state.bhDragging = true;
      state.bhLastX = e.clientX;
      state.bhLastY = e.clientY;
      viewportEl.classList.add("is-dragging");
      try { viewportEl.setPointerCapture(e.pointerId); } catch {}
    }
  });
  viewportEl.addEventListener("pointermove", (e) => {
    const r = viewportEl.getBoundingClientRect();
    state.pointerX = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
    state.pointerY = clamp((e.clientY - r.top) / Math.max(1, r.height), 0, 1);
    if (state.bhDragging) {
      state.bhYawDrag -= (e.clientX - state.bhLastX) * 0.0065;
      state.bhPitchDrag = clamp(state.bhPitchDrag + (e.clientY - state.bhLastY) * 0.005, -0.5, 0.75);
      state.bhLastX = e.clientX;
      state.bhLastY = e.clientY;
    }
  });
  viewportEl.addEventListener("pointerup", () => {
    state.bhDragging = false;
    viewportEl.classList.remove("is-dragging");
  });

  function resizeCanvasHiDPI(canvas, maxDpr = 2) {
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const w = Math.max(2, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(2, Math.round(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    return { w, h, dpr };
  }

  /* =====================================================================
     3. 2D 全屏场景：Act 0 轨道网格 ↔ Act 1 方块钟 3D 体素海岛 + Act 4 德州扑克
     ===================================================================== */
  function drawHeroAndTransition(ctx, cw, ch, morphToIsland, now) {
    // morphToIsland: 0 = 纯 Hero 轨道星空, 1 = 倾斜收敛为海岛海面涟漪
    const t = REDUCED_MOTION ? 0 : now * 0.00045;
    const isMob = cw <= 768;
    const targetCx = isMob ? cw * 0.5 : cw * 0.62;
    const targetCy = isMob ? ch * 0.42 : ch * 0.58;
    const cx = lerp(cw * 0.5 + (state.smoothPX - 0.5) * 40, targetCx, morphToIsland);
    const cy = lerp(ch * 0.47 + (state.smoothPY - 0.5) * 28, targetCy, morphToIsland);

    // 精密点阵随进入 Act 1 渐隐
    if (morphToIsland < 0.96) {
      const gridAlpha = (1 - morphToIsland) * 0.45;
      const step = cw < 640 ? 44 : 56;
      ctx.fillStyle = "rgba(138, 143, 152, 0.22)";
      const maxD = Math.max(cw, ch) * 0.55;
      for (let x = (cw % step) * 0.5; x < cw; x += step) {
        for (let y = (ch % step) * 0.5; y < ch; y += step) {
          const dist = Math.hypot(x - cx, y - cy);
          if (dist > maxD) continue;
          ctx.globalAlpha = (1 - dist / maxD) * gridAlpha;
          ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6);
        }
      }
      ctx.globalAlpha = 1;
    }

    // 轨道环平滑变形为等距海面涟漪（有机衔接！）
    const baseR = Math.min(cw, ch) * lerp(0.36, 0.28, morphToIsland);
    const rings = [
      { r: baseR * 0.62, rot: t * 0.65, dash: [3, 9], a: 0.26 },
      { r: baseR * 0.96, rot: -t * 0.42, dash: [1, 0], a: 0.16 },
      { r: baseR * 1.32, rot: t * 0.26, dash: [5, 14], a: 0.20 },
    ];
    const rCol = [
      Math.round(lerp(94, 56, morphToIsland)),
      Math.round(lerp(106, 189, morphToIsland)),
      Math.round(lerp(210, 248, morphToIsland)),
    ];

    rings.forEach((ring, idx) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ring.rot * (1 - morphToIsland));
      ctx.beginPath();
      if (morphToIsland < 0.65) ctx.setLineDash(ring.dash);
      ctx.strokeStyle = `rgba(${rCol[0]}, ${rCol[1]}, ${rCol[2]}, ${ring.a * (1 - morphToIsland * 0.55)})`;
      ctx.lineWidth = 1;
      const ratioY = lerp(0.45 + idx * 0.08, 0.45, morphToIsland);
      const tilt = (idx * 0.22 - 0.2) * (1 - morphToIsland);
      ctx.ellipse(0, 0, ring.r * lerp(1, 1.4, morphToIsland), ring.r * ratioY, tilt, 0, Math.PI * 2);
      ctx.stroke();

      if (morphToIsland < 0.75) {
        const a = t * (1.2 + idx * 0.5) + idx * 2.1;
        const rx = Math.cos(a) * ring.r;
        const ry = Math.sin(a) * ring.r * ratioY;
        const px = rx * Math.cos(tilt) - ry * Math.sin(tilt);
        const py = rx * Math.sin(tilt) + ry * Math.cos(tilt);
        ctx.setLineDash([]);
        ctx.fillStyle = idx === 1
          ? `rgba(130, 143, 255, ${(1 - morphToIsland) * 0.9})`
          : `rgba(247, 248, 248, ${(1 - morphToIsland) * 0.7})`;
        ctx.beginPath();
        ctx.arc(px, py, idx === 1 ? 3.4 : 2.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    });
  }

  // Blockcolc 建筑体素蓝图（46 块等距 3D 体素）
  const TOWER_BLOCKS = (() => {
    const blocks = [];
    const add = (x, y, z, kind) => blocks.push({ x, y, z, kind });
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        add(x, y, 1, Math.abs(x) === 1 && Math.abs(y) === 1 ? "pillar" : "stone");
      }
    }
    for (let z = 2; z <= 3; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = -1; y <= 1; y++) {
          if (x === 0 && y === 0) continue;
          const isCorner = Math.abs(x) === 1 && Math.abs(y) === 1;
          add(x, y, z, isCorner ? "timber" : (!isCorner && z === 2 ? "window" : "wall"));
        }
      }
    }
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        add(x, y, 4, Math.abs(x) + Math.abs(y) === 2 ? "eave" : "stone");
      }
    }
    add(-1, 0, 5, "window"); add(1, 0, 5, "window"); add(0, -1, 5, "window"); add(0, 1, 5, "window"); add(0, 0, 5, "wall");
    add(-1, 0, 6, "roof"); add(1, 0, 6, "roof"); add(0, -1, 6, "roof"); add(0, 1, 6, "roof"); add(0, 0, 6, "roof");
    add(0, 0, 7, "beacon");
    return blocks;
  })();

  function drawIsoCube(ctx, ox, oy, gx, gy, gz, s, colors, alpha = 1) {
    const sx = ox + (gx - gy) * s * 0.866;
    const sy = oy + (gx + gy) * s * 0.5 - gz * s * 0.92;
    const dx = s * 0.866, dy = s * 0.5, h = s * 0.92;

    ctx.save();
    ctx.globalAlpha *= alpha;

    ctx.beginPath();
    ctx.moveTo(sx, sy - h);
    ctx.lineTo(sx + dx, sy + dy - h);
    ctx.lineTo(sx, sy + dy * 2 - h);
    ctx.lineTo(sx - dx, sy + dy - h);
    ctx.closePath();
    ctx.fillStyle = colors.top;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(sx - dx, sy + dy - h);
    ctx.lineTo(sx, sy + dy * 2 - h);
    ctx.lineTo(sx, sy + dy * 2);
    ctx.lineTo(sx - dx, sy + dy);
    ctx.closePath();
    ctx.fillStyle = colors.left;
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(sx + dx, sy + dy - h);
    ctx.lineTo(sx, sy + dy * 2 - h);
    ctx.lineTo(sx, sy + dy * 2);
    ctx.lineTo(sx + dx, sy + dy);
    ctx.closePath();
    ctx.fillStyle = colors.right;
    ctx.fill();

    ctx.strokeStyle = colors.edge || "rgba(255,255,255,0.08)";
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.moveTo(sx - dx, sy + dy - h);
    ctx.lineTo(sx, sy + dy * 2 - h);
    ctx.lineTo(sx + dx, sy + dy - h);
    ctx.stroke();

    ctx.restore();
  }

  function drawBlockcolcFull(ctx, cw, ch, p, visibility, now) {
    const t = REDUCED_MOTION ? 0 : now * 0.001;
    const isMob = cw <= 768;
    const isForest = state.voxelBiome === 1;

    // 氛围底光（全屏呼吸感）
    const ox = isMob ? cw * 0.5 : cw * 0.62;
    const oy = (isMob ? ch * 0.42 : ch * 0.58) + (1 - visibility) * 36;

    const bg = ctx.createRadialGradient(ox, oy - 40, 20, ox, oy, Math.max(cw, ch) * 0.78);
    bg.addColorStop(0, isForest ? "rgba(18, 42, 30, 0.92)" : "rgba(12, 38, 48, 0.92)");
    bg.addColorStop(0.55, isForest ? "rgba(6, 16, 11, 0.7)" : "rgba(5, 16, 22, 0.7)");
    bg.addColorStop(1, "rgba(1, 1, 2, 0)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cw, ch);

    // 海面涟漪
    for (let i = 0; i < 4; i++) {
      const r = Math.min(cw, ch) * (0.20 + i * 0.09) + Math.sin(t * 1.1 + i) * 5;
      ctx.beginPath();
      ctx.strokeStyle = isForest
        ? `rgba(110, 231, 168, ${(0.09 - i * 0.016) * visibility})`
        : `rgba(56, 189, 248, ${(0.12 - i * 0.022) * visibility})`;
      ctx.lineWidth = 1;
      ctx.ellipse(ox, oy + 20, r * 1.5, r * 0.64, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const cubeSize = clamp(Math.min(cw, ch) * (isMob ? 0.052 : 0.044), 13, 30) * lerp(0.84, 1.0, visibility);
    const rotAngle = (p - 0.5) * 0.48 + (state.smoothPX - 0.5) * 0.28;
    const cosR = Math.cos(rotAngle), sinR = Math.sin(rotAngle);
    const rotGrid = (x, y) => [x * cosR - y * sinR, x * sinR + y * cosR];

    const PAL = {
      water:  { top: "#0f3c4c", left: "#092935", right: "#061e27", edge: "rgba(125,211,252,0.16)" },
      sand:   { top: "#8c8062", left: "#6b6149", right: "#524a38", edge: "rgba(255,245,214,0.14)" },
      grass:  { top: isForest ? "#2f6b4b" : "#3a835a", left: "#224e37", right: "#183928", edge: "rgba(125,219,161,0.2)" },
      trunk:  { top: "#6e4e37", left: "#523826", right: "#3d291c" },
      leaf:   { top: "#48a36d", left: "#2f754d", right: "#215538", edge: "rgba(167,243,208,0.18)" },
      stone:  { top: "#4a5853", left: "#323d39", right: "#242c29", edge: "rgba(220,235,228,0.14)" },
      pillar: { top: "#5c6d67", left: "#3e4b47", right: "#2b3532", edge: "rgba(125,219,161,0.18)" },
      timber: { top: "#8a6648", left: "#694c34", right: "#4e3725" },
      wall:   { top: "#384641", left: "#28332f", right: "#1d2623" },
      window: { top: "#a7f3d0", left: "#fde047", right: "#f59e0b", edge: "rgba(254,249,195,0.48)" },
      eave:   { top: "#6ee7a8", left: "#34a873", right: "#21744e", edge: "rgba(209,250,229,0.3)" },
      roof:   { top: "#52c98d", left: "#2e8f61", right: "#1e6342", edge: "rgba(167,243,208,0.28)" },
      beacon: { top: "#ecfdf5", left: "#6ee7a8", right: "#34d399", edge: "rgba(255,255,255,0.7)" },
    };

    const drawList = [];
    for (let x = -3; x <= 3; x++) {
      for (let y = -3; y <= 3; y++) {
        const d = Math.hypot(x, y);
        if (d > 3.6) continue;
        let kind = "grass";
        if (!isForest && d > 2.75) kind = (x + y > 0) ? "sand" : "water";
        const [rx, ry] = rotGrid(x, y);
        const bob = kind === "water" ? Math.sin(t * 2 + x + y) * 0.08 : 0;
        drawList.push({ rx, ry, z: bob, kind, alpha: 1 });
      }
    }
    [[-2, 2], [2, -2], [-2, -2]].forEach(([tx, ty]) => {
      const [rx, ry] = rotGrid(tx, ty);
      drawList.push({ rx, ry, z: 1, kind: "trunk", alpha: 1 });
      drawList.push({ rx, ry, z: 2, kind: "leaf", alpha: 1 });
    });

    const buildProgress = clamp(0.16 + p * 0.84 + state.voxelBonus * 0.14, 0.16, 1.0);
    const activeCount = buildProgress * TOWER_BLOCKS.length;
    TOWER_BLOCKS.forEach((b, idx) => {
      if (idx > activeCount + 0.5) return;
      const localT = clamp(activeCount - idx, 0, 1);
      const drop = (1 - easeOutBack(localT)) * 3.2;
      const [rx, ry] = rotGrid(b.x, b.y);
      drawList.push({ rx, ry, z: b.z + Math.max(0, drop), kind: b.kind, alpha: clamp(localT * 1.4, 0, 1) });
    });

    drawList.sort((a, b) => (a.rx + a.ry) - (b.rx + b.ry) || a.z - b.z);
    drawList.forEach((it) => drawIsoCube(ctx, ox, oy, it.rx, it.ry, it.z, cubeSize, PAL[it.kind], it.alpha));

    if (buildProgress > 0.9) {
      const ga = ((buildProgress - 0.9) / 0.1) * (0.55 + 0.25 * Math.sin(t * 3));
      const by = oy - 7.4 * cubeSize * 0.92;
      const g = ctx.createRadialGradient(ox, by, 2, ox, by, cubeSize * 3.8);
      g.addColorStop(0, `rgba(110, 231, 168, ${ga})`);
      g.addColorStop(1, "rgba(110, 231, 168, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(ox, by, cubeSize * 3.8, 0, Math.PI * 2);
      ctx.fill();
    }

    if (state.voxelBurst > 0.01) {
      state.voxelBurst = Math.max(0, state.voxelBurst - 0.028);
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + t;
        const r = (1 - state.voxelBurst) * cubeSize * 4.6;
        ctx.fillStyle = `rgba(110, 231, 168, ${state.voxelBurst * 0.85})`;
        ctx.fillRect(ox + Math.cos(a) * r, oy - cubeSize * 4 + Math.sin(a) * r * 0.6, 3.2, 3.2);
      }
    }

    // 右上角极简专注计时环（避开左下浮层）
    const hudX = isMob ? cw - 54 : cw - 86;
    const hudY = isMob ? 104 : 114;
    const hudR = isMob ? 28 : 40;
    const minsLeft = Math.max(0, Math.round((1 - buildProgress) * 45));
    const secsLeft = buildProgress >= 0.99 ? 0 : Math.floor(((1 - buildProgress) * 45 * 60) % 60);
    const timeStr = `${String(minsLeft).padStart(2, "0")}:${String(secsLeft).padStart(2, "0")}`;

    ctx.save();
    ctx.beginPath();
    ctx.arc(hudX, hudY, hudR, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(10, 16, 13, 0.72)";
    ctx.fill();
    ctx.strokeStyle = "rgba(110, 231, 168, 0.18)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(hudX, hudY, hudR, -Math.PI * 0.5, -Math.PI * 0.5 + buildProgress * Math.PI * 2);
    ctx.strokeStyle = "#7ddba1";
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.fillStyle = "#f7f8f8";
    ctx.font = `600 ${isMob ? 11 : 14}px "JetBrains Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(timeStr, hudX, hudY - 2);
    ctx.fillStyle = "#7ddba1";
    ctx.font = `500 ${isMob ? 8.5 : 10}px "Inter", sans-serif`;
    ctx.fillText(isForest ? "林边聚落" : "海洋小岛", hudX, hudY + (isMob ? 11 : 14));
    ctx.restore();

    return `方块钟 · ${timeStr} · 建造 ${Math.round(buildProgress * 100)}%`;
  }

  /* ---------- Act 4 · dsh-token-poker 全屏翡翠牌桌 ---------- */
  const POKER_HANDS = [
    {
      hero: [{ r: "A", s: "♠", red: false }, { r: "K", s: "♠", red: false }],
      board: [
        { r: "Q", s: "♠", red: false }, { r: "10", s: "♠", red: false }, { r: "4", s: "♦", red: true },
        { r: "J", s: "♠", red: false }, { r: "2", s: "♣", red: false },
      ],
      ai: [{ r: "Q", s: "♥", red: true }, { r: "Q", s: "♦", red: true }],
      pot: 1280,
      aiThought: "成牌暗三条 Q · 估算胜率 71% → RAISE +320",
      verdict: "皇家同花顺 · +1,280 筹码",
    },
    {
      hero: [{ r: "9", s: "♥", red: true }, { r: "9", s: "♣", red: false }],
      board: [
        { r: "9", s: "♦", red: true }, { r: "K", s: "♥", red: true }, { r: "K", s: "♠", red: false },
        { r: "5", s: "♣", red: false }, { r: "2", s: "♦", red: true },
      ],
      ai: [{ r: "A", s: "♦", red: true }, { r: "K", s: "♣", red: false }],
      pot: 960,
      aiThought: "顶三条 K + A 踢脚 · 价值下注 CALL +240",
      verdict: "满堂红葫芦 (999KK) · +960 筹码",
    },
    {
      hero: [{ r: "A", s: "♦", red: true }, { r: "J", s: "♦", red: true }],
      board: [
        { r: "K", s: "♦", red: true }, { r: "7", s: "♦", red: true }, { r: "3", s: "♠", red: false },
        { r: "6", s: "♦", red: true }, { r: "Q", s: "♣", red: false },
      ],
      ai: [{ r: "K", s: "♠", red: false }, { r: "Q", s: "♠", red: false }],
      pot: 840,
      aiThought: "公共牌三张方块 · 河牌两对谨慎 CHECK",
      verdict: "坚果同花 (A♦) · +840 筹码",
    },
  ];

  function drawCard(ctx, cx, cy, w, h, card, flipT, highlight = false, liftT = 1) {
    const t = clamp(flipT, 0, 1);
    const scaleX = Math.max(0.08, Math.abs(Math.cos(t * Math.PI)));
    const showFace = t >= 0.5;

    ctx.save();
    ctx.translate(cx, cy - (1 - clamp(liftT, 0, 1)) * 18);
    ctx.scale(scaleX, 1);

    const x = -w * 0.5, y = -h * 0.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, 8);

    if (showFace) {
      ctx.fillStyle = "#f4f6f8";
      ctx.fill();
      ctx.strokeStyle = highlight ? "#eab308" : "#cbd5e1";
      ctx.lineWidth = highlight ? 2.5 : 1;
      ctx.stroke();

      ctx.fillStyle = card.red ? "#dc2626" : "#0f172a";
      ctx.font = `700 ${Math.round(w * 0.34)}px "Inter", sans-serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(card.r, x + 6, y + 5);

      ctx.font = `${Math.round(w * 0.44)}px "Inter", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(card.s, 0, 7);
    } else {
      ctx.fillStyle = "#11281e";
      ctx.fill();
      ctx.strokeStyle = "rgba(34, 197, 94, 0.55)";
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.strokeStyle = "rgba(34, 197, 94, 0.25)";
      ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
      ctx.fillStyle = "rgba(110, 231, 168, 0.5)";
      ctx.font = `600 ${Math.round(w * 0.24)}px "JetBrains Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("DS", 0, 0);
    }
    ctx.restore();
  }

  function drawPokerFull(ctx, cw, ch, p, visibility) {
    state.pokerDealFlash = Math.max(0, state.pokerDealFlash - 0.04);
    const hand = POKER_HANDS[state.pokerHandIdx % POKER_HANDS.length];
    const effectiveP = clamp(p * (1 - state.pokerDealFlash * 0.7), 0, 1);
    const isMob = cw <= 768;

    const cx = isMob ? cw * 0.5 : cw * 0.62;
    const cy = (isMob ? ch * 0.36 : ch * 0.48) + (1 - visibility) * 24;
    const rx = isMob ? cw * 0.43 : Math.min(cw * 0.31, 430);
    const ry = isMob ? ch * 0.21 : Math.min(ch * 0.30, 260);

    // 暗翡翠环境光
    const amb = ctx.createRadialGradient(cx, cy, 20, cx, cy, Math.max(cw, ch) * 0.72);
    amb.addColorStop(0, "rgba(16, 52, 36, 0.75)");
    amb.addColorStop(0.55, "rgba(6, 18, 12, 0.55)");
    amb.addColorStop(1, "rgba(1, 1, 2, 0)");
    ctx.fillStyle = amb;
    ctx.fillRect(0, 0, cw, ch);

    const felt = ctx.createRadialGradient(cx, cy, 12, cx, cy, rx);
    felt.addColorStop(0, "#123425");
    felt.addColorStop(0.75, "#0a2016");
    felt.addColorStop(1, "#06120d");

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = felt;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(34, 197, 94, 0.36)";
    ctx.stroke();

    ctx.beginPath();
    ctx.ellipse(cx, cy, rx - 12, ry - 12, 0, 0, Math.PI * 2);
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(234, 179, 8, 0.22)";
    ctx.stroke();
    ctx.restore();

    const cardW = clamp(rx * 0.16, 34, 62);
    const cardH = cardW * 1.42;

    const aiY = cy - ry * 0.72;
    const aiReveal = smoothstep(0.80, 0.95, effectiveP);
    drawCard(ctx, cx - cardW * 0.56, aiY, cardW * 0.85, cardH * 0.85, hand.ai[0], aiReveal, false, 1);
    drawCard(ctx, cx + cardW * 0.56, aiY, cardW * 0.85, cardH * 0.85, hand.ai[1], aiReveal, false, 1);

    const tagY = Math.max(72, aiY - cardH * 0.52 - 22);
    ctx.fillStyle = "rgba(12, 14, 16, 0.86)";
    ctx.beginPath();
    ctx.roundRect(cx - 86, tagY - 11, 172, 22, 11);
    ctx.fill();
    ctx.strokeStyle = "rgba(34, 197, 94, 0.45)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = "#86efac";
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("DSH LLM · AI 对手", cx, tagY);

    const stageTimes = [0.20, 0.27, 0.34, 0.52, 0.70];
    const gap = cardW + clamp(rx * 0.032, 6, 12);
    const startX = cx - gap * 2;
    const showdown = effectiveP > 0.82;

    hand.board.forEach((c, i) => {
      const flip = smoothstep(stageTimes[i], stageTimes[i] + 0.14, effectiveP);
      if (flip > 0.02) {
        drawCard(ctx, startX + i * gap, cy - 4, cardW, cardH, c, flip, showdown && i < 4, flip);
      } else {
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255,0.12)";
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(startX + i * gap - cardW * 0.5, cy - 4 - cardH * 0.5, cardW, cardH);
        ctx.restore();
      }
    });

    const potVal = Math.round(lerp(120, hand.pot, smoothstep(0.1, 0.82, effectiveP)));
    ctx.fillStyle = "rgba(234, 179, 8, 0.18)";
    ctx.beginPath();
    ctx.roundRect(cx - 60, cy + cardH * 0.5 + 10, 120, 24, 12);
    ctx.fill();
    ctx.strokeStyle = "rgba(234, 179, 8, 0.48)";
    ctx.stroke();
    ctx.fillStyle = "#fde047";
    ctx.font = '600 11.5px "JetBrains Mono", monospace';
    ctx.fillText(`POT ${potVal.toLocaleString()}`, cx, cy + cardH * 0.5 + 22);

    const heroY = cy + ry * 0.78;
    const heroFlip = smoothstep(0.02, 0.14, effectiveP);
    drawCard(ctx, cx - cardW * 0.58, heroY, cardW, cardH, hand.hero[0], Math.max(0.95, heroFlip), showdown, 1);
    drawCard(ctx, cx + cardW * 0.58, heroY, cardW, cardH, hand.hero[1], Math.max(0.95, heroFlip), showdown, 1);

    const msg = showdown
      ? `🏆 ${hand.verdict}`
      : effectiveP > 0.48
        ? `🤖 ${hand.aiThought}`
        : effectiveP > 0.22
          ? "Flop 已翻出 · 等待行动"
          : "Pre-Flop · 底牌就绪";

    const barW = Math.min(cw - 40, 360);
    const barY = isMob ? cy + ry + 34 : cy + ry + 42;
    ctx.fillStyle = showdown ? "rgba(234, 179, 8, 0.18)" : "rgba(12, 14, 16, 0.85)";
    ctx.beginPath();
    ctx.roundRect(cx - barW * 0.5, barY, barW, 26, 8);
    ctx.fill();
    ctx.strokeStyle = showdown ? "rgba(234, 179, 8, 0.55)" : "rgba(34, 197, 94, 0.36)";
    ctx.stroke();
    ctx.fillStyle = showdown ? "#fef08a" : "#d0d6e0";
    ctx.font = `500 ${isMob ? 10.5 : 11.5}px "JetBrains Mono", "PingFang SC", sans-serif`;
    ctx.fillText(msg, cx, barY + 13);

    const phase = showdown ? "SHOWDOWN" : effectiveP > 0.70 ? "RIVER" : effectiveP > 0.52 ? "TURN" : effectiveP > 0.22 ? "FLOP" : "PRE-FLOP";
    return `德州扑克 · ${phase} · POT ${potVal}`;
  }

  /* =====================================================================
     4. 单一 WebGL2 上下文双 Shader 引擎（Act 2 MoM-BH*-1 ↔ Act 3 真实 blackhole.live-b.hlsl 1:1 移植）
     ===================================================================== */
  let glEngine = null;
  let glFailed = false;
  let glLostBound = false;

  const VS_QUAD = `#version 300 es
precision highp float;
const vec2 V[3] = vec2[3](vec2(-1.,-1.), vec2(3.,-1.), vec2(-1.,3.));
void main(){ gl_Position = vec4(V[gl_VertexID], 0., 1.); }`;

  // Shader A: MoM-BH*-1 宇宙黎明气体红化黑洞
  const FS_MOM = `#version 300 es
precision highp float;
uniform vec2  uRes, uOffset;
uniform float uTime, uYaw, uPitch, uDist;
uniform int   uSteps;
uniform float uDiskT, uEnv, uRed, uExp, uAlpha;
out vec4 fragColor;

const float DISK_IN = 3.0;
const float DISK_OUT = 12.0;

float hash13(vec3 p){ p = fract(p*0.1031); p += dot(p, p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float vnoise3(vec3 p){
  vec3 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(mix(hash13(i), hash13(i+vec3(1,0,0)), f.x),
                 mix(hash13(i+vec3(0,1,0)), hash13(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(hash13(i+vec3(0,0,1)), hash13(i+vec3(1,0,1)), f.x),
                 mix(hash13(i+vec3(0,1,1)), hash13(i+vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm3(vec3 p){ return 0.5*vnoise3(p) + 0.25*vnoise3(p*2.11 + vec3(9.3)); }
vec3 blackbody(float T){
  T = clamp(T, 1000.0, 32000.0) * 0.01;
  float r = T <= 66.0 ? 255.0 : 329.6987*pow(T-60.0, -0.1332);
  float g = T <= 66.0 ? 99.4708*log(T) - 161.1195 : 288.1221*pow(T-60.0, -0.0755);
  float b = T >= 66.0 ? 255.0 : (T <= 19.0 ? 0.0 : 138.5177*log(T-10.0) - 305.0448);
  vec3 c = clamp(vec3(r,g,b)/255.0, 0.0, 1.0);
  return c*c;
}
vec3 bgStars(vec3 rd){
  vec3 col = vec3(0.0);
  vec3 p = rd * 90.0;
  vec3 id = floor(p), f = fract(p) - 0.5;
  float h = hash13(id);
  if (h > 0.9942) {
    float d = length(f);
    col += smoothstep(0.18, 0.0, d) * (0.6 + 1.5*pow(hash13(id+5.1), 3.0))
         * mix(vec3(0.65,0.75,1.0), vec3(1.0,0.8,0.58), hash13(id+2.7));
  }
  float band = fbm3(rd*2.4 + vec3(2.4));
  col += vec3(0.022, 0.032, 0.068) * band * band * 1.9;
  return col;
}
vec3 diskShade(vec3 hit, vec3 pDir, out float op){
  float r = length(hit.xz);
  float fade = smoothstep(DISK_OUT, DISK_OUT - 3.2, r);
  op = fade;
  float x = DISK_IN / r;
  float T = uDiskT * pow(x, 0.75) * pow(max(1.0 - sqrt(x), 0.0), 0.25) / 0.4878;
  float omega = 2.0 * pow(r, -1.5);
  float lr = log(r);
  float a0 = uTime * omega + 1.35 * lr;
  vec2 d2 = vec2(cos(a0), sin(a0));
  float n = fbm3(vec3(d2 * 1.5, lr * 8.5 - uTime * 0.08));
  n = 0.45 + 1.15 * smoothstep(0.28, 0.92, n);
  float gGrav = sqrt(max(1.0 - 1.0/r, 0.02));
  float beta = clamp(sqrt(0.5 / max(r - 1.0, 0.55)), 0.0, 0.94);
  vec3 vDir = vec3(-hit.z, 0.0, hit.x) / max(r, 1e-4);
  float gamma = inversesqrt(max(1.0 - beta*beta, 1e-4));
  float gDopp = 1.0 / (gamma * (1.0 - beta * dot(vDir, -pDir)));
  float g = clamp(gGrav * gDopp, 0.28, 2.5);
  vec3 c = blackbody(T * g) * pow(T / 6200.0, 4.0) * pow(g, 3.8) * n;
  c *= smoothstep(DISK_IN, DISK_IN + 0.55, r) * fade;
  return c;
}
vec3 aces(vec3 x){ return clamp((x*(2.51*x + 0.03)) / (x*(2.43*x + 0.59) + 0.14), 0.0, 1.0); }
void main(){
  vec2 uv = (gl_FragCoord.xy * 2.0 - uRes) / uRes.y - uOffset;
  float cy = cos(uYaw), sy = sin(uYaw), cp = cos(uPitch), sp = sin(uPitch);
  vec3 ro = uDist * vec3(cp*sy, sp, cp*cy);
  vec3 fwd = normalize(-ro);
  vec3 rgt = normalize(cross(fwd, vec3(0,1,0)));
  vec3 up  = cross(rgt, fwd);
  vec3 rd  = normalize(fwd * 1.38 + rgt * uv.x + up * uv.y);

  vec3 pos = ro, dir = rd;
  vec3 hv = cross(pos, dir);
  float h2 = dot(hv, hv);
  vec3 col = vec3(0.0), trans = vec3(1.0);
  bool captured = false;

  for (int i = 0; i < 160; i++) {
    if (i >= uSteps) break;
    float r = length(pos);
    float dt = clamp(0.11 * (r - 0.95), 0.025, 2.6);
    if (r < 28.0 && uEnv > 0.01) dt = min(dt, 1.25);
    if (r < 7.5) dt = min(dt, 0.42);
    if (r < 2.8) dt = min(dt, 0.18);
    vec3 acc = -1.5 * h2 * pos / pow(max(r*r, 0.25), 2.5);
    dir += acc * dt;
    vec3 nPos = pos + dir * dt;

    if (uDiskT > 10.0 && pos.y * nPos.y < 0.0) {
      float k = pos.y / (pos.y - nPos.y);
      vec3 hit = mix(pos, nPos, k);
      float hr = length(hit.xz);
      if (hr > DISK_IN && hr < DISK_OUT) {
        float op;
        vec3 dc = diskShade(hit, normalize(dir), op);
        col += trans * dc;
        trans *= (1.0 - 0.96 * op);
      }
    }

    if (uEnv > 0.01 && r > 3.4 && r < 28.0) {
      float rot = uTime * 0.045 * pow(3.4/r, 1.2);
      float ca = cos(rot), sa = sin(rot);
      vec3 q = vec3(ca*pos.x + sa*pos.z, pos.y, -sa*pos.x + ca*pos.z);
      float n = fbm3(q * 0.2);
      float prof = pow(3.4/r, 1.55) * exp(-(r - 3.4)/12.5);
      float yq = abs(pos.y) / (0.16 * r);
      prof *= (1.0 - 0.3 * abs(pos.y)/r) * (1.0 - 0.76 * exp(-yq*yq));
      float d = uEnv * prof * smoothstep(0.0, 0.3, r/28.0) * smoothstep(1.0, 0.62, r/28.0) * (0.28 + 1.7*max(n - 0.1, 0.0));
      if (d > 0.0005) {
        vec3 sigma = vec3(0.30, 0.62, 1.55) * uRed * 0.35 * d * (1.1 + 4.2*exp(-(r-3.4)/2.5));
        float phot = smoothstep(0.42, 0.85, r/28.0);
        vec3 emit = d * (vec3(1.0, 0.16, 0.05) * 0.13 * (1.0 + 0.85*phot) + vec3(1.0, 0.56, 0.28) * 0.05);
        col += trans * emit * dt;
        trans *= exp(-sigma * dt);
        if (max(max(trans.r, trans.g), trans.b) < 0.018) { captured = true; break; }
      }
    }
    pos = nPos;
    r = length(pos);
    if (r < 1.03) { captured = true; break; }
    if (r > 95.0 && dot(pos, dir) > 0.0) break;
  }

  if (!captured) col += trans * bgStars(normalize(dir));
  col = pow(aces(max(col, 0.0) * uExp), vec3(1.0 / 2.2));
  fragColor = vec4(col, uAlpha);
}`;

  // Shader B: 1:1 GLSL ES 3.00 移植自真实 blackhole.live-b.hlsl（含 5 套风格、48 步蛙跳测地线、色散透镜、光子环与底部保护区）
  const FS_WT = `#version 300 es
precision highp float;
uniform sampler2D uTermTex;
uniform vec2  uRes, uCenter;
uniform float uTime, uLevel, uAlpha;
uniform int   uStyle, uSteps;
out vec4 fragColor;

const float HOLE_RADIUS = 0.088;
const float LENS_DEPTH  = 13.0;
const float WORK_AREA   = 0.20;
const float B_CRIT      = 2.5980762;
const float DILATION_MIN = 0.25;

struct DiskLook {
  float temp, incl, roll, inner, outer, opac, dopp, beam,
        gain, contr, wind, speed, expo;
};

DiskLook getLook(int idx) {
  if (idx == 1) return DiskLook(16500.0, 1.16, -0.22, 2.4, 11.0, 0.65, 0.85, 2.5, 1.25, 1.65, 6.0, 4.0, 1.10);
  if (idx == 2) return DiskLook( 9500.0, 0.98,  0.48, 1.8, 10.0, 0.75, 0.55, 2.0, 1.60, 1.90, 8.0, 3.0, 1.10);
  if (idx == 3) return DiskLook( 3400.0, 1.54,  0.00, 2.0,  6.5, 0.65, 0.35, 1.8, 0.90, 1.00, 9.0, 2.0, 1.10);
  if (idx == 4) return DiskLook( 9800.0, 0.50, -0.60, 2.3,  9.0, 0.60, 0.80, 2.0, 1.25, 1.55, 4.0, 2.5, 1.05);
  return DiskLook(6200.0, 1.42, 0.13, 1.8, 9.0, 0.86, 0.65, 2.5, 1.55, 1.90, 7.0, 3.0, 1.20);
}

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float vnoiseWrapY(vec2 p, float perY) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float y0 = i.y - perY * floor(i.y / perY);
  float y1 = (i.y + 1.0) - perY * floor((i.y + 1.0) / perY);
  return mix(mix(hash21(vec2(i.x, y0)), hash21(vec2(i.x + 1.0, y0)), f.x),
             mix(hash21(vec2(i.x, y1)), hash21(vec2(i.x + 1.0, y1)), f.x), f.y);
}

vec2 mirrorUV(vec2 u) {
  vec2 m = mod(abs(u), 2.0);
  return 1.0 - abs(1.0 - m);
}

vec2 rot2(vec2 v, float a) {
  float c = cos(a), s = sin(a);
  return vec2(c * v.x - s * v.y, s * v.x + c * v.y);
}

vec3 blackbody(float T) {
  float t = clamp(T, 1500.0, 40000.0) / 100.0;
  float r, g, b;
  if (t <= 66.0) {
    r = 1.0;
    g = clamp(0.3900816 * log(t) - 0.6318414, 0.0, 1.0);
  } else {
    float warm = max(t - 60.0, 1e-4);
    r = clamp(1.292936 * pow(warm, -0.1332047), 0.0, 1.0);
    g = clamp(1.1298909 * pow(warm, -0.0755148), 0.0, 1.0);
  }
  if (t >= 66.0) b = 1.0;
  else if (t <= 19.0) b = 0.0;
  else b = clamp(0.5432068 * log(max(t - 10.0, 1e-4)) - 1.1962540, 0.0, 1.0);
  return vec3(r, g, b);
}

vec3 styleColor(vec3 thermal, float radius, float angle, float t) {
  if (uStyle == 1) return thermal * vec3(0.58, 0.86, 1.0);
  if (uStyle == 2) {
    float ribbon = 0.5 + 0.5 * sin(radius * 1.8 + angle * 2.0 - t * 0.4);
    return dot(thermal, vec3(0.28, 0.55, 0.17)) * mix(vec3(0.34, 0.22, 1.0), vec3(1.0, 0.34, 0.62), ribbon);
  }
  if (uStyle == 3) return thermal * vec3(1.0, 0.66, 0.40);
  if (uStyle == 4) {
    float ribbon = 0.5 + 0.5 * sin(radius * 1.3 - angle * 3.0 + t * 0.25);
    return dot(thermal, vec3(0.28, 0.55, 0.17)) * mix(vec3(0.14, 0.94, 0.68), vec3(0.42, 0.54, 1.0), ribbon);
  }
  return thermal;
}

void main() {
  // 对齐 DirectX HLSL TEXCOORD（uv.y = 0 在顶部）
  vec2 uv = vec2(gl_FragCoord.x / uRes.x, 1.0 - gl_FragCoord.y / uRes.y);
  float aspect = uRes.x / uRes.y;
  float yUp = 1.0 - uv.y;

  DiskLook L = getLook(uStyle);
  float rin  = max(L.inner, 1.6);
  float rout = max(L.outer, rin + 0.5);
  float context = clamp(uLevel, 0.08, 1.0);
  float I = mix(0.18, 1.0, context);
  float radius = mix(0.026, HOLE_RADIUS, pow(context, 0.85));
  float maxExt = min(0.30, 0.44 * aspect);
  radius = min(radius, maxExt * B_CRIT / rout);
  float rh = radius;
  float dil = mix(1.0, DILATION_MIN, I);
  float shield = smoothstep(WORK_AREA, WORK_AREA + 0.16, yUp);

  vec2 p = (uv - uCenter) * vec2(aspect, 1.0);
  float plen = length(p);
  float W = B_CRIT / max(rh, 1e-4);
  vec2 pr = rot2(vec2(p.x, -p.y), L.roll) * W;
  float b = length(pr);
  float win = exp(-pow(plen / (7.0 * rh), 2.0));
  float bmax = rout + 3.0;
  float Z0 = max(14.0, rout + 5.0);

  if (b >= bmax) {
    float u = Z0 * inversesqrt(Z0 * Z0 + b * b);
    float defl = (2.0 / (W * W)) / max(plen, 1e-4)
               * (1.29 * u + 0.07) * max(LENS_DEPTH - 2.14 * u + 0.75, 0.0)
               * win * shield;
    vec2 dir = p / max(plen, 1e-5);
    float ab = 0.035 * smoothstep(1.0, 2.0, b / bmax);
    vec2 suvR = mirrorUV(uCenter + (p - dir * defl * (1.0 - ab)) / vec2(aspect, 1.0));
    vec2 suvG = mirrorUV(uCenter + (p - dir * defl) / vec2(aspect, 1.0));
    vec2 suvB = mirrorUV(uCenter + (p - dir * defl * (1.0 + ab)) / vec2(aspect, 1.0));
    vec3 term = vec3(
      texture(uTermTex, suvR).r,
      texture(uTermTex, suvG).g,
      texture(uTermTex, suvB).b
    );
    fragColor = vec4(term, uAlpha);
    return;
  }

  vec3 x = vec3(pr, Z0);
  vec3 v = vec3(0.0, 0.0, -1.0);
  float h2 = dot(pr, pr);
  float ci = cos(L.incl), si = sin(L.incl);
  vec3 n  = vec3(0.0, si, ci);
  vec3 e2 = vec3(0.0, ci, -si);
  float sdir = L.speed < 0.0 ? -1.0 : 1.0;
  float spd  = abs(L.speed);

  vec3 emitc = vec3(0.0);
  float trans = 1.0;
  bool captured = false;
  float sPrev = dot(x, n);
  vec3 xPrev = x;

  for (int i = 0; i < 64; i++) {
    if (i >= uSteps) break;
    float r2 = dot(x, x);
    if (r2 < 1.0) { captured = true; break; }
    if (x.z < -Z0 && v.z < 0.0) break;
    if (r2 > 4.0 * Z0 * Z0) break;
    float r = sqrt(r2);
    float dt = clamp(0.16 * r, 0.03, 1.5);
    vec3 a = -1.5 * h2 * x / (r2 * r2 * r);
    v += a * (0.5 * dt);
    x += v * dt;
    r2 = dot(x, x);
    r = sqrt(r2);
    a = -1.5 * h2 * x / (r2 * r2 * r);
    v += a * (0.5 * dt);

    float s = dot(x, n);
    if (s * sPrev < 0.0 && trans > 0.02) {
      float tc = sPrev / (sPrev - s);
      vec3 xc = mix(xPrev, x, tc);
      float rc = length(xc);
      if (rc > rin && rc < rout) {
        float band = smoothstep(rin, rin * 1.25, rc) * (1.0 - smoothstep(rout * 0.70, rout, rc));
        float phi = atan(dot(xc, e2), xc.x);
        float turns = phi / 6.2831853;
        float kep = pow(rin / rc, 1.5);
        float gloc = sqrt(max(1.0 - 1.5 / rc, 0.02));
        float swirl = rc * L.wind * 0.12 - uTime * kep * spd * gloc * dil * sdir;
        float streaks = vnoiseWrapY(vec2(rc * 2.8, turns * 19.0 + swirl * 3.0), 19.0) * 0.65
                      + vnoiseWrapY(vec2(rc * 1.0, turns * 9.0 + swirl * 1.5 + 7.0), 9.0) * 0.35;
        streaks = 0.35 + L.contr * streaks * streaks;

        vec3 gasdir = normalize(cross(n, xc)) * sdir;
        float beta = clamp(inversesqrt(max(2.0 * (rc - 1.0), 0.2)), 0.0, 0.99);
        float g = gloc / max(1.0 + beta * dot(gasdir, normalize(v)), 0.05);
        g = mix(1.0, g, L.dopp);

        float xpr = max(1.0 - sqrt(rin / rc), 0.0);
        float tprof = pow(rin / rc, 0.75) * pow(xpr, 0.25) / 0.488;
        vec3 cbb = styleColor(blackbody(L.temp * tprof * g), rc, phi, uTime);
        float boost = pow(g, L.beam);

        float density = band * streaks;
        emitc += trans * cbb * (L.gain * 2.2 * density * tprof * tprof * boost);
        trans *= 1.0 - clamp(L.opac * density, 0.0, 1.0);
      }
    }
    sPrev = s;
    xPrev = x;
  }
  if (!captured && dot(x, x) < 4.0) captured = true;

  vec3 bg = vec3(0.0);
  if (!captured) {
    vec3 d = normalize(v);
    if (d.z < -0.05) {
      float tpl = (-LENS_DEPTH - x.z) / d.z;
      vec3 hp = x + d * tpl;
      vec2 q = rot2(hp.xy, -L.roll) / W;
      vec2 sp = vec2(q.x, -q.y);
      vec2 suv = mirrorUV(uCenter + (p + (sp - p) * win * shield) / vec2(aspect, 1.0));
      float toward = smoothstep(0.05, 0.35, -d.z);
      bg += texture(uTermTex, suv).rgb * toward;
    }
  }

  vec3 col = bg * trans + (vec3(1.0) - exp(-emitc * L.expo));
  float ring = exp(-abs(plen - rh) / max(rh * 0.018, 0.00015));
  float halo = exp(-pow((plen - rh) / max(rh * 0.12, 0.0003), 2.0));
  vec3 ringTint = styleColor(vec3(1.0, 0.82, 0.57), rin, 0.0, uTime);
  col += ringTint * (ring * 0.28 + halo * 0.035);
  col = mix(texture(uTermTex, uv).rgb, col, shield);
  fragColor = vec4(col, uAlpha);
}`;

  // 绘制高保真离屏 Windows Terminal 文本纹理（贴合真实预览图 gargantua.png）
  function buildTerminalCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");

    ctx.fillStyle = "#060911";
    ctx.fillRect(0, 0, w, h);

    // 极柔和深海蓝微光底色
    const g = ctx.createRadialGradient(w * 0.5, h * 0.4, 20, w * 0.5, h * 0.5, Math.max(w, h) * 0.7);
    g.addColorStop(0, "rgba(18, 28, 48, 0.22)");
    g.addColorStop(1, "rgba(6, 9, 17, 0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const isMob = w < 700;
    const fs = Math.round(clamp(w * (isMob ? 0.031 : 0.0155), 12, 22));
    const lh = fs * 1.62;
    const leftX = Math.round(w * (isMob ? 0.06 : 0.065));
    let y = Math.round(h * (isMob ? 0.13 : 0.15));

    ctx.font = `400 ${fs}px "JetBrains Mono", "Consolas", monospace`;
    ctx.textBaseline = "top";
    ctx.textAlign = "left";

    const lines = [
      { txt: "PS C:\\project> wt --pixel-shader blackhole.hlsl", col: "#c4d0e4" },
      { txt: "  Ghostty Blackhole / native Windows Terminal (D3D11)", col: "#5b6d8a" },
      { txt: "", col: "" },
      { txt: "  Context window        62% used    N_STEPS = 48", col: "#8ca0bc" },
      { txt: "  5-hour allowance      39% used    B_CRIT  = 2.598 rs", col: "#8ca0bc" },
      { txt: "  Focus phase           14:22 / 25:00 · Schwarzschild", col: "#8ca0bc" },
      { txt: "", col: "" },
      { txt: "  > Build something worth looking at.", col: "#dce5f4" },
      { txt: "", col: "" },
      { txt: "  + leapfrog geodesic integrator · r_photon = 1.5 r_s", col: "#528c74" },
      { txt: "  + 5 disk styles: Gargantua / Frost / Amethyst / Eclipse / Aurora", col: "#528c74" },
      { txt: "  + chromatic weak-field lensing & Einstein mirror image", col: "#528c74" },
    ];

    lines.forEach((line) => {
      if (line.txt) {
        ctx.fillStyle = line.col;
        ctx.fillText(line.txt, leftX, y);
      }
      y += lh;
    });

    // 右侧辅助代码片段，让黑洞周围文字密度更丰富、引力弯曲更明显
    if (!isMob) {
      const rightX = Math.round(w * 0.56);
      let ry = Math.round(h * 0.18);
      const codeLines = [
        "// blackhole.live-b.hlsl",
        "float3 a = -1.5 * h2 * x / (r2 * r2 * r);",
        "v += a * (0.5 * dt);  x += v * dt;",
        "float g = gloc / (1.0 + beta * dot(gasdir, v));",
        "float3 cbb = styleColor(blackbody(T * g));",
        "float ring = exp(-abs(plen - rh) / (rh * 0.018));",
        "col = lerp(shaderTexture.Sample(uv), col, shield);",
      ];
      ctx.fillStyle = "#3f4f69";
      codeLines.forEach((ln) => {
        ctx.fillText(ln, rightX, ry);
        ry += lh * 1.25;
      });
    }

    // 底部 WORK_AREA 保护输入区（桌面端放在右侧半幅，避让左下浮层标题）
    const sepY = Math.round(h * 0.80);
    const promptX = isMob ? leftX : Math.round(w * 0.48);
    ctx.strokeStyle = "rgba(92, 112, 145, 0.28)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(promptX, sepY);
    ctx.lineTo(w - leftX, sepY);
    ctx.stroke();

    ctx.fillStyle = "#c8d4e8";
    ctx.fillText("> Your prompt stays readable here_", promptX, sepY + fs * 1.0);
    ctx.fillStyle = "#53647f";
    ctx.fillText("  native HLSL / D3D11 / WORK_AREA shield active", promptX, sepY + fs * 2.5);

    return c;
  }

  function ensureGLEngine() {
    if (glEngine && !glEngine.gl.isContextLost()) return glEngine;
    if (glFailed || !canvasGL) return null;

    if (!glLostBound) {
      glLostBound = true;
      canvasGL.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        glEngine = null;
        canvasGL.style.opacity = "0";
      });
      canvasGL.addEventListener("webglcontextrestored", () => {
        glFailed = false;
        glEngine = null;
      });
    }

    const gl = canvasGL.getContext("webgl2", {
      antialias: false,
      alpha: true,
      premultipliedAlpha: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    if (!gl || gl.isContextLost()) { glFailed = true; return null; }

    function compile(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
      return s;
    }
    function link(vsSrc, fsSrc) {
      const vs = compile(gl.VERTEX_SHADER, vsSrc);
      const fs = compile(gl.FRAGMENT_SHADER, fsSrc);
      if (!vs || !fs) return null;
      const p = gl.createProgram();
      gl.attachShader(p, vs);
      gl.attachShader(p, fs);
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
      return p;
    }

    const progMoM = link(VS_QUAD, FS_MOM);
    const progWT = link(VS_QUAD, FS_WT);
    if (!progMoM || !progWT) { glFailed = true; return null; }

    const U = (p, n) => gl.getUniformLocation(p, n);
    const uMoM = {
      uRes: U(progMoM, "uRes"), uOffset: U(progMoM, "uOffset"), uTime: U(progMoM, "uTime"),
      uYaw: U(progMoM, "uYaw"), uPitch: U(progMoM, "uPitch"), uDist: U(progMoM, "uDist"),
      uSteps: U(progMoM, "uSteps"), uDiskT: U(progMoM, "uDiskT"), uEnv: U(progMoM, "uEnv"),
      uRed: U(progMoM, "uRed"), uExp: U(progMoM, "uExp"), uAlpha: U(progMoM, "uAlpha"),
    };
    const uWT = {
      uTermTex: U(progWT, "uTermTex"), uRes: U(progWT, "uRes"), uCenter: U(progWT, "uCenter"),
      uTime: U(progWT, "uTime"), uLevel: U(progWT, "uLevel"), uAlpha: U(progWT, "uAlpha"),
      uStyle: U(progWT, "uStyle"), uSteps: U(progWT, "uSteps"),
    };

    const termTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, termTex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    glEngine = { gl, progMoM, progWT, uMoM, uWT, termTex, termW: 0, termH: 0 };
    return glEngine;
  }

  function updateTerminalTexture(eng, cw, ch) {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const tw = Math.min(1600, Math.max(320, Math.round(cw * dpr)));
    const th = Math.min(1000, Math.max(240, Math.round(ch * dpr)));
    if (eng.termW === tw && eng.termH === th) return;
    eng.termW = tw;
    eng.termH = th;
    const termCanvas = buildTerminalCanvas(tw, th);
    const { gl } = eng;
    gl.bindTexture(gl.TEXTURE_2D, eng.termTex);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, termCanvas);
  }

  function renderWebGLActs(wMoM, wWT, pMoM, pWT, now, cw, ch) {
    const eng = ensureGLEngine();
    if (!eng || !canvasGL) return "";
    const { gl, progMoM, progWT, uMoM, uWT } = eng;

    // 控制全屏像素总量，保证流畅帧率与细腻画质
    const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
    const scale = cw > 1100 ? 0.66 : 0.72;
    const w = Math.min(1280, Math.max(2, Math.round(cw * dpr * scale)));
    const h = Math.min(820, Math.max(2, Math.round(ch * dpr * scale)));
    if (canvasGL.width !== w || canvasGL.height !== h) {
      canvasGL.width = w;
      canvasGL.height = h;
    }

    const t = REDUCED_MOTION ? 1.5 : now * 0.001;
    const isMob = cw <= 768;

    gl.viewport(0, 0, w, h);
    gl.disable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);

    let telemetry = "";

    // Pass 1 · Act 2 MoM-BH*-1
    if (wMoM > 0.005) {
      const dist = lerp(46, 25, pMoM);
      const yaw = 0.65 + pMoM * 0.95 + (REDUCED_MOTION ? 0 : t * 0.07) + state.bhYawDrag;
      const pitch = clamp(lerp(0.20, 0.42, pMoM) + state.bhPitchDrag, -0.75, 1.15);

      let diskT = 5900;
      let env = lerp(0.32, 1.15, pMoM) * smoothstep(0.0, 0.55, wMoM); // 淡出切向终端黑洞时先褪去红茧
      let red = lerp(0.85, 1.35, pMoM);
      let exp = 1.08;
      if (state.bhPreset === 1) { diskT = 7600; env = 0.0; red = 0.0; exp = 0.78; }
      else if (state.bhPreset === 2) { diskT = 0.0; env = 0.0; red = 0.0; exp = 1.8; }

      gl.useProgram(progMoM);
      gl.uniform2f(uMoM.uRes, w, h);
      gl.uniform2f(uMoM.uOffset, isMob ? 0.0 : 0.22, isMob ? 0.24 : 0.03);
      gl.uniform1f(uMoM.uTime, t);
      gl.uniform1f(uMoM.uYaw, yaw);
      gl.uniform1f(uMoM.uPitch, pitch);
      gl.uniform1f(uMoM.uDist, dist);
      gl.uniform1i(uMoM.uSteps, 92);
      gl.uniform1f(uMoM.uDiskT, diskT);
      gl.uniform1f(uMoM.uEnv, env);
      gl.uniform1f(uMoM.uRed, red);
      gl.uniform1f(uMoM.uExp, exp);
      gl.uniform1f(uMoM.uAlpha, wMoM);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      const pName = state.bhPreset === 0 ? "红化包层" : state.bhPreset === 1 ? "经典吸积盘" : "纯引力透镜";
      if (state.activeAct === 2) telemetry = `MoM-BH*-1 · r = ${dist.toFixed(1)} rs · ${pName}`;
    }

    // Pass 2 · Act 3 Windows Terminal blackhole.live-b.hlsl（1:1 真实物理 + 真实终端纹理）
    if (wWT > 0.005) {
      updateTerminalTexture(eng, cw, ch);
      const baseCx = isMob ? 0.52 : 0.62;
      const baseCy = isMob ? 0.36 : 0.44;
      const cx = state.pointerInside && !isMob
        ? clamp(lerp(baseCx, state.smoothPX, 0.35), 0.34, 0.82)
        : baseCx + Math.sin(t * 0.42) * 0.04;
      const cy = state.pointerInside && !isMob
        ? clamp(lerp(baseCy, state.smoothPY, 0.35), 0.22, 0.62)
        : baseCy + Math.cos(t * 0.35) * 0.03;
      const level = lerp(0.32, 0.92, pWT);

      gl.useProgram(progWT);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, eng.termTex);
      gl.uniform1i(uWT.uTermTex, 0);
      gl.uniform2f(uWT.uRes, w, h);
      gl.uniform2f(uWT.uCenter, cx, cy);
      gl.uniform1f(uWT.uTime, t);
      gl.uniform1f(uWT.uLevel, level);
      gl.uniform1f(uWT.uAlpha, wWT);
      gl.uniform1i(uWT.uStyle, state.wtStyle);
      gl.uniform1i(uWT.uSteps, 48);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (state.activeAct === 3) telemetry = `HLSL · ${WT_STYLES[state.wtStyle].name} · N_STEPS=48`;
    }

    return telemetry;
  }

  /* =====================================================================
     5. 滚动进度映射 + 主题色平滑插值 + 浮层编排 + 主循环
     ===================================================================== */
  function computeScrollState() {
    const vh = window.innerHeight;
    const rects = trackEls.map((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top, height: Math.max(1, r.height), mid: r.top + r.height * 0.45 };
    });

    const anchor = vh * 0.45;
    let pos = 0;
    if (anchor <= rects[0].mid) {
      pos = 0;
    } else if (anchor >= rects[rects.length - 1].mid) {
      pos = rects.length - 1;
    } else {
      for (let i = 0; i < rects.length - 1; i++) {
        if (anchor >= rects[i].mid && anchor <= rects[i + 1].mid) {
          pos = i + (anchor - rects[i].mid) / Math.max(1, rects[i + 1].mid - rects[i].mid);
          break;
        }
      }
    }

    const activeAct = clamp(Math.round(pos), 0, ACTS.length - 1);
    const rAct = rects[activeAct];
    const localP = clamp((anchor - rAct.top) / Math.max(1, rAct.height), 0, 1);

    state.targetPos = pos;
    state.localP = localP;
    state.activeAct = activeAct;

    // 决定整站所在区段与动态主题色
    const skillsEl = document.getElementById("skills");
    const blogEl = document.getElementById("blog");
    let navGroup = activeAct === 0 ? "hero" : "showcase";
    let pillText = ACTS[activeAct].pill;
    let rgb = DEFAULT_RGB;
    let hover = DEFAULT_HOVER;

    if (skillsEl && skillsEl.getBoundingClientRect().top <= vh * 0.45) {
      if (blogEl && blogEl.getBoundingClientRect().top <= vh * 0.5) {
        navGroup = "blog";
        pillText = "06 · 博客";
      } else {
        navGroup = "skills";
        pillText = "05 · 技术栈";
      }
    } else {
      const lo = clamp(Math.floor(pos), 0, ACTS.length - 1);
      const hi = clamp(lo + 1, 0, ACTS.length - 1);
      const f = pos - lo;
      rgb = [
        Math.round(lerp(ACTS[lo].rgb[0], ACTS[hi].rgb[0], f)),
        Math.round(lerp(ACTS[lo].rgb[1], ACTS[hi].rgb[1], f)),
        Math.round(lerp(ACTS[lo].rgb[2], ACTS[hi].rgb[2], f)),
      ];
      hover = [
        Math.round(lerp(ACTS[lo].hover[0], ACTS[hi].hover[0], f)),
        Math.round(lerp(ACTS[lo].hover[1], ACTS[hi].hover[1], f)),
        Math.round(lerp(ACTS[lo].hover[2], ACTS[hi].hover[2], f)),
      ];
    }

    const lum = (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) / 255;
    const rootStyle = document.documentElement.style;
    rootStyle.setProperty("--accent", `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`);
    rootStyle.setProperty("--accent-rgb", `${rgb[0]}, ${rgb[1]}, ${rgb[2]}`);
    rootStyle.setProperty("--accent-hover", `rgb(${hover[0]}, ${hover[1]}, ${hover[2]})`);
    rootStyle.setProperty("--on-accent", lum > 0.60 ? "#06130b" : "#ffffff");

    if (navChapterPill && navChapterPill.textContent !== pillText) navChapterPill.textContent = pillText;
    navLinks.forEach((a) => a.classList.toggle("is-active", a.dataset.nav === navGroup));
    dockTabs.forEach((t, i) => t.classList.toggle("is-active", i === activeAct));
    viewportEl.classList.toggle("has-corner-act", activeAct > 0);
    viewportEl.classList.toggle("is-draggable", activeAct === 2);
  }

  window.addEventListener("scroll", computeScrollState, { passive: true });
  window.addEventListener("resize", computeScrollState, { passive: true });
  computeScrollState();

  let lastNow = performance.now();

  function tick(now) {
    const dt = Math.min(Math.max((now - lastNow) / 1000, 0.001), 0.15);
    lastNow = now;

    const expRect = experienceEl.getBoundingClientRect();
    const visible = expRect.bottom > -120 && expRect.top < window.innerHeight + 120;

    if (visible) {
      const damping = REDUCED_MOTION ? 1 : (1 - Math.exp(-dt * 11));
      state.smoothPos += (state.targetPos - state.smoothPos) * damping;
      if (Math.abs(state.targetPos - state.smoothPos) < 0.0008) state.smoothPos = state.targetPos;

      state.smoothPX = lerp(state.smoothPX, state.pointerX, 0.08);
      state.smoothPY = lerp(state.smoothPY, state.pointerY, 0.08);

      const pos = clamp(state.smoothPos, 0, ACTS.length - 1);

      // 平滑驱动 5 个悬浮文字层（进出带轻微垂直视差与透明融合）
      overlayEls.forEach((el, i) => {
        const d = pos - i;
        const opacity = 1 - smoothstep(0.16, 0.50, Math.abs(d));
        const shiftY = REDUCED_MOTION ? 0 : -d * 32;
        el.style.opacity = opacity.toFixed(3);
        el.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
        const interactive = opacity > 0.45;
        el.classList.toggle("is-active", interactive);
        el.setAttribute("aria-hidden", String(!interactive));
      });

      // 计算各视觉层权重（核心区 100% 纯净无串味，章节交界处平滑交叉渐变）
      const wHero   = smoothstep(0.28, 0.72, 1 - pos);
      const wVoxel  = smoothstep(0.28, 0.72, 1 - Math.abs(pos - 1));
      const wMoM    = smoothstep(0.28, 0.72, 1 - Math.abs(pos - 2));
      const wWT     = smoothstep(0.28, 0.72, 1 - Math.abs(pos - 3));
      const wPoker  = smoothstep(0.28, 0.72, 1 - Math.abs(pos - 4));

      const { w, h, dpr } = resizeCanvasHiDPI(canvas2D, 2);
      const cw = w / dpr;
      const ch = h / dpr;
      ctx2D.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx2D.fillStyle = "#010102";
      ctx2D.fillRect(0, 0, cw, ch);

      let telemetry = "SCROLL · 向下滑动展开作品";

      // Act 0 → Act 1 无缝形变：轨道网格平缓过渡成海岛海面
      if (pos < 1.95) {
        const morph = clamp(pos, 0, 1);
        if (wHero > 0.01 || (morph > 0 && morph < 1)) {
          ctx2D.save();
          ctx2D.globalAlpha = clamp(1 - smoothstep(0.95, 1.45, pos), 0, 1);
          drawHeroAndTransition(ctx2D, cw, ch, morph, now);
          ctx2D.restore();
        }
        if (wVoxel > 0.01) {
          ctx2D.save();
          ctx2D.globalAlpha = wVoxel;
          const pVoxel = state.activeAct === 1 ? state.localP : (pos < 1 ? 0.15 : 0.95);
          const tv = drawBlockcolcFull(ctx2D, cw, ch, pVoxel, wVoxel, now);
          ctx2D.restore();
          if (state.activeAct === 1) telemetry = tv;
        }
      }

      // Act 4 全屏德州扑克
      if (wPoker > 0.01) {
        ctx2D.save();
        ctx2D.globalAlpha = wPoker;
        const pPoker = state.activeAct === 4 ? state.localP : 0.25;
        const tp = drawPokerFull(ctx2D, cw, ch, pPoker, wPoker);
        ctx2D.restore();
        if (state.activeAct === 4) telemetry = tp;
      }

      // Act 2 + Act 3 单一 WebGL2 全屏画布（黑洞星 ↔ 真实 HLSL 终端黑洞）
      const glTotal = Math.max(wMoM, wWT);
      if (canvasGL) {
        if (glTotal > 0.008 && !glFailed) {
          canvasGL.style.opacity = "1";
          const pMoM = state.activeAct === 2 ? state.localP : (pos < 2 ? 0.12 : 0.92);
          const pWT  = state.activeAct === 3 ? state.localP : (pos < 3 ? 0.22 : 0.88);
          const glTel = renderWebGLActs(wMoM, wWT, pMoM, pWT, now, cw, ch);
          if (glTel) telemetry = glTel;
        } else {
          canvasGL.style.opacity = "0";
        }
      }

      if (dockTelemetry && telemetry) dockTelemetry.textContent = telemetry;
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
})();

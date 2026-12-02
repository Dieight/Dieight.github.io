(() => {
  "use strict";

  const REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.documentElement.classList.add("js-ready");

  /* =====================================================================
     1. 公共交互：移动端抽屉导航 / 顶部进度条 / 复制邮箱 / 代码块复制 / 渐显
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
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setDrawer(!isOpen);
    });
    mobileDrawer.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => setDrawer(false));
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") setDrawer(false);
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 768) setDrawer(false);
    });
  }

  // 全局顶部阅读进度条
  const scrollProgressEl = document.getElementById("scroll-progress");
  function updateScrollProgress() {
    if (!scrollProgressEl) return;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
    scrollProgressEl.style.transform = `scaleX(${ratio.toFixed(4)})`;
  }
  window.addEventListener("scroll", updateScrollProgress, { passive: true });
  window.addEventListener("resize", updateScrollProgress, { passive: true });
  updateScrollProgress();

  // 一键复制邮箱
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
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      copyEmailLabel.textContent = "已复制邮箱 ✓";
      setTimeout(() => {
        copyEmailLabel.textContent = "复制邮箱";
      }, 2200);
    });
  }

  // 博客文章代码块一键复制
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
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
      }
      btn.textContent = "已复制 ✓";
      btn.classList.add("is-copied");
      setTimeout(() => {
        btn.textContent = "复制";
        btn.classList.remove("is-copied");
      }, 1800);
    });
    block.appendChild(btn);
  });

  // 渐进式滚入显示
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
        { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
      );
      reveals.forEach((el, i) => {
        el.style.transitionDelay = `${Math.min(i % 6, 4) * 55}ms`;
        revObs.observe(el);
      });
    }
  }

  /* =====================================================================
     2. 首页专属：Hero 精密轨道背景 + 滚动驱动吸顶多项目舞台
     ===================================================================== */
  const stageCanvas = document.getElementById("stage-canvas");
  const showcaseEl = document.getElementById("showcase");
  if (!stageCanvas || !showcaseEl) return;

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const easeOutBack = (t) => {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    const x = clamp(t, 0, 1);
    return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  };

  /* ---------- Hero 精密点阵与轨道画布 ---------- */
  const heroEl = document.getElementById("hero");
  const heroCanvas = document.getElementById("hero-canvas");
  const heroCtx = heroCanvas ? heroCanvas.getContext("2d") : null;
  const heroPointer = { x: 0.5, y: 0.45, tx: 0.5, ty: 0.45 };

  if (heroEl) {
    heroEl.addEventListener("pointermove", (e) => {
      const r = heroEl.getBoundingClientRect();
      heroPointer.tx = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
      heroPointer.ty = clamp((e.clientY - r.top) / Math.max(1, r.height), 0, 1);
    });
  }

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

  function drawHero(now) {
    if (!heroCanvas || !heroCtx || !heroEl) return;
    const rect = heroEl.getBoundingClientRect();
    if (rect.bottom < -40) return; // 滚出视口暂停渲染

    const { w, h, dpr } = resizeCanvasHiDPI(heroCanvas, 1.75);
    const ctx = heroCtx;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cw = w / dpr;
    const ch = h / dpr;
    ctx.clearRect(0, 0, cw, ch);

    heroPointer.x = lerp(heroPointer.x, heroPointer.tx, 0.06);
    heroPointer.y = lerp(heroPointer.y, heroPointer.ty, 0.06);

    const exitP = clamp(-rect.top / Math.max(1, rect.height * 0.75), 0, 1);
    const cx = cw * 0.5 + (heroPointer.x - 0.5) * 34;
    const cy = ch * 0.46 + (heroPointer.y - 0.5) * 24 - exitP * 40;
    const t = REDUCED_MOTION ? 0 : now * 0.00045;

    // 精密建筑网格点阵
    const step = cw < 640 ? 44 : 52;
    ctx.fillStyle = "rgba(138, 143, 152, 0.16)";
    for (let x = (cw % step) * 0.5; x < cw; x += step) {
      for (let y = (ch % step) * 0.5; y < ch; y += step) {
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.hypot(dx, dy);
        if (dist > Math.max(cw, ch) * 0.58) continue;
        const fade = Math.max(0, 1 - dist / (Math.max(cw, ch) * 0.55));
        ctx.globalAlpha = fade * 0.45 * (1 - exitP * 0.6);
        ctx.fillRect(x - 0.75, y - 0.75, 1.5, 1.5);
      }
    }
    ctx.globalAlpha = 1;

    // 3 条同心轨道环，随滚动收敛缩放
    const baseR = Math.min(cw, ch) * 0.34 * (1 - exitP * 0.22);
    const rings = [
      { r: baseR * 0.62, rot: t * 0.7, dash: [3, 9], alpha: 0.24 },
      { r: baseR * 0.94, rot: -t * 0.45, dash: [1, 0], alpha: 0.14 },
      { r: baseR * 1.28, rot: t * 0.28, dash: [5, 14], alpha: 0.18 },
    ];

    rings.forEach((ring, idx) => {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ring.rot);
      ctx.beginPath();
      ctx.setLineDash(ring.dash);
      ctx.strokeStyle = `rgba(94, 106, 210, ${ring.alpha * (1 - exitP * 0.5)})`;
      ctx.lineWidth = 1;
      ctx.ellipse(0, 0, ring.r, ring.r * (0.44 + idx * 0.08), idx * 0.22 - 0.2, 0, Math.PI * 2);
      ctx.stroke();

      // 轨道卫星节点
      const a = t * (1.2 + idx * 0.5) + idx * 2.1;
      const rx = Math.cos(a) * ring.r;
      const ry = Math.sin(a) * ring.r * (0.44 + idx * 0.08);
      const tilt = idx * 0.22 - 0.2;
      const px = rx * Math.cos(tilt) - ry * Math.sin(tilt);
      const py = rx * Math.sin(tilt) + ry * Math.cos(tilt);
      ctx.setLineDash([]);
      ctx.fillStyle = idx === 1 ? "rgba(130, 143, 255, 0.85)" : "rgba(247, 248, 248, 0.7)";
      ctx.beginPath();
      ctx.arc(px, py, idx === 1 ? 3.2 : 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  /* ---------- 章节配置与动态主题色 ---------- */
  const CHAPTERS = [
    {
      id: "chapter-blockcolc",
      pill: "01 · 方块钟",
      filename: "blockcolc.voxel",
      rgb: [110, 231, 168],
      hoverRgb: [148, 244, 194],
      hint: "滑动逐层盖楼 · 点右侧按钮可即时模拟一轮专注",
      actionText: "+1 专注轮",
      openText: "下载 APK ↗",
      openHref: "https://github.com/Dieight/blockcolc/releases",
      external: true,
    },
    {
      id: "chapter-blackhole",
      pill: "02 · 黑洞星",
      filename: "mom-bh-1.webgl2",
      rgb: [255, 122, 60],
      hoverRgb: [255, 154, 102],
      hint: "真实 WebGL2 实时渲染 · 滑动逼近红化包层 · 可拖拽旋转",
      actionText: "切换预设",
      openText: "全屏渲染器 →",
      openHref: "blackhole/index.html",
      external: false,
    },
    {
      id: "chapter-ghostty",
      pill: "03 · 终端黑洞",
      filename: "wt-blackhole.hlsl",
      rgb: [129, 140, 248],
      hoverRgb: [165, 180, 252],
      hint: "在画布上移动鼠标牵引引力透镜 · 滑动演化视界半径",
      actionText: "番茄脉冲",
      openText: "移植笔记 →",
      openHref: "blog/porting-glsl-to-hlsl.html",
      external: false,
    },
    {
      id: "chapter-poker",
      pill: "04 · 德州扑克",
      filename: "dsh-poker.table",
      rgb: [34, 197, 94],
      hoverRgb: [74, 222, 128],
      hint: "滑动推进 Pre-Flop → River 牌局与 AI 推理 · 可点再发一手",
      actionText: "再发一手",
      openText: "查看仓库 ↗",
      openHref: "https://github.com/Dieight/dsh-token-poker",
      external: true,
    },
  ];
  const DEFAULT_RGB = [94, 106, 210];
  const DEFAULT_HOVER_RGB = [130, 143, 255];

  const chapterEls = CHAPTERS.map((c) => document.getElementById(c.id));
  const stageCtx = stageCanvas.getContext("2d");
  const stageGLCanvas = document.getElementById("stage-gl");
  const stageViewport = document.getElementById("stage-viewport");
  const stageFilename = document.getElementById("stage-filename");
  const stageScrubFill = document.getElementById("stage-scrub-fill");
  const stageTelemetry = document.getElementById("stage-telemetry");
  const stageHint = document.getElementById("stage-hint");
  const stageActionBtn = document.getElementById("stage-action-btn");
  const stageOpenBtn = document.getElementById("stage-open-btn");
  const navChapterPill = document.getElementById("nav-chapter-pill");
  const stageTabs = Array.from(document.querySelectorAll(".stage-tab"));
  const railDots = Array.from(document.querySelectorAll(".rail-dot"));
  const navLinks = Array.from(document.querySelectorAll(".nav-links a"));

  const state = {
    targetPos: 0,
    smoothPos: 0,
    activeIdx: 0,
    localP: 0,
    pointerX: 0.5,
    pointerY: 0.5,
    pointerInside: false,
    // 章节 0: 方块钟交互状态
    voxelBonus: 0,
    voxelBiome: 0, // 0: 海洋小岛, 1: 林边聚落
    voxelBurst: 0,
    // 章节 1: 黑洞 WebGL2 交互状态
    bhYawDrag: 0,
    bhPitchDrag: 0,
    bhPreset: 0, // 0: 论文红茧, 1: 经典吸积盘, 2: 纯引力
    bhDragging: false,
    bhLastX: 0,
    bhLastY: 0,
    // 章节 2: 终端黑洞交互状态
    wtPulse: 0,
    // 章节 3: 德州扑克交互状态
    pokerHandIdx: 0,
    pokerDealFlash: 0,
  };

  /* ---------- 舞台快捷跳转与交互控制 ---------- */
  function scrollToElement(selector) {
    const el = document.querySelector(selector);
    if (!el) return;
    el.scrollIntoView({ behavior: REDUCED_MOTION ? "auto" : "smooth", block: "start" });
  }

  stageTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const idx = Number(tab.dataset.goto);
      if (!Number.isNaN(idx) && CHAPTERS[idx]) {
        scrollToElement("#" + CHAPTERS[idx].id);
      }
    });
  });

  railDots.forEach((dot) => {
    dot.addEventListener("click", () => {
      if (dot.dataset.target) scrollToElement(dot.dataset.target);
    });
  });

  if (stageActionBtn) {
    stageActionBtn.addEventListener("click", () => {
      const idx = state.activeIdx;
      if (idx === 0) {
        state.voxelBonus = (state.voxelBonus + 1) % 6;
        if (state.voxelBonus === 0) state.voxelBiome = 1 - state.voxelBiome;
        state.voxelBurst = 1.0;
      } else if (idx === 1) {
        state.bhPreset = (state.bhPreset + 1) % 3;
      } else if (idx === 2) {
        state.wtPulse = 1.0;
      } else if (idx === 3) {
        state.pokerHandIdx = (state.pokerHandIdx + 1) % POKER_HANDS.length;
        state.pokerDealFlash = 1.0;
      }
    });
  }

  if (stageViewport) {
    stageViewport.addEventListener("pointerenter", () => {
      state.pointerInside = true;
    });
    stageViewport.addEventListener("pointerleave", () => {
      state.pointerInside = false;
      state.bhDragging = false;
      stageViewport.classList.remove("is-dragging");
    });
    stageViewport.addEventListener("pointerdown", (e) => {
      if (state.activeIdx === 1) {
        state.bhDragging = true;
        state.bhLastX = e.clientX;
        state.bhLastY = e.clientY;
        stageViewport.classList.add("is-dragging");
        try { stageViewport.setPointerCapture(e.pointerId); } catch {}
      } else if (state.activeIdx === 3) {
        state.pokerHandIdx = (state.pokerHandIdx + 1) % POKER_HANDS.length;
        state.pokerDealFlash = 1.0;
      } else if (state.activeIdx === 0) {
        state.voxelBonus = (state.voxelBonus + 1) % 6;
        state.voxelBurst = 1.0;
      }
    });
    stageViewport.addEventListener("pointermove", (e) => {
      const r = stageViewport.getBoundingClientRect();
      state.pointerX = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1);
      state.pointerY = clamp((e.clientY - r.top) / Math.max(1, r.height), 0, 1);
      if (state.bhDragging) {
        state.bhYawDrag -= (e.clientX - state.bhLastX) * 0.007;
        state.bhPitchDrag = clamp(state.bhPitchDrag + (e.clientY - state.bhLastY) * 0.005, -0.5, 0.75);
        state.bhLastX = e.clientX;
        state.bhLastY = e.clientY;
      }
    });
    stageViewport.addEventListener("pointerup", () => {
      state.bhDragging = false;
      stageViewport.classList.remove("is-dragging");
    });
  }

  /* =====================================================================
     3. 场景 0：Blockcolc · 3D 等距体素海岛与专注建造高塔
     ===================================================================== */
  // 精选 46 块建筑体素：石砌底座 → 柱廊与暖光窗 → 观景二层 → 亭顶与薄荷光塔尖
  const TOWER_BLOCKS = (() => {
    const blocks = [];
    const add = (x, y, z, kind) => blocks.push({ x, y, z, kind });

    // 地基石阶 (z = 1)
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        add(x, y, 1, Math.abs(x) === 1 && Math.abs(y) === 1 ? "pillar" : "stone");
      }
    }
    // 一层主厅 + 发光窗 (z = 2, 3)
    for (let z = 2; z <= 3; z++) {
      for (let x = -1; x <= 1; x++) {
        for (let y = -1; y <= 1; y++) {
          if (x === 0 && y === 0) continue;
          const isCorner = Math.abs(x) === 1 && Math.abs(y) === 1;
          const isWin = !isCorner && z === 2;
          add(x, y, z, isCorner ? "timber" : isWin ? "window" : "wall");
        }
      }
    }
    // 飞檐露台 (z = 4)
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        add(x, y, 4, Math.abs(x) + Math.abs(y) === 2 ? "eave" : "stone");
      }
    }
    // 二层书阁 (z = 5)
    add(-1, 0, 5, "window");
    add(1, 0, 5, "window");
    add(0, -1, 5, "window");
    add(0, 1, 5, "window");
    add(0, 0, 5, "wall");
    // 屋檐与塔顶 (z = 6, 7)
    add(-1, 0, 6, "roof");
    add(1, 0, 6, "roof");
    add(0, -1, 6, "roof");
    add(0, 1, 6, "roof");
    add(0, 0, 6, "roof");
    add(0, 0, 7, "beacon");

    return blocks;
  })();

  function drawIsoCube(ctx, ox, oy, gx, gy, gz, s, colors, alpha = 1) {
    const sx = ox + (gx - gy) * s * 0.866;
    const sy = oy + (gx + gy) * s * 0.5 - gz * s * 0.92;
    const dx = s * 0.866;
    const dy = s * 0.5;
    const h = s * 0.92;

    ctx.save();
    ctx.globalAlpha *= alpha;

    // 顶面
    ctx.beginPath();
    ctx.moveTo(sx, sy - h);
    ctx.lineTo(sx + dx, sy + dy - h);
    ctx.lineTo(sx, sy + dy * 2 - h);
    ctx.lineTo(sx - dx, sy + dy - h);
    ctx.closePath();
    ctx.fillStyle = colors.top;
    ctx.fill();

    // 左侧面
    ctx.beginPath();
    ctx.moveTo(sx - dx, sy + dy - h);
    ctx.lineTo(sx, sy + dy * 2 - h);
    ctx.lineTo(sx, sy + dy * 2);
    ctx.lineTo(sx - dx, sy + dy);
    ctx.closePath();
    ctx.fillStyle = colors.left;
    ctx.fill();

    // 右侧面
    ctx.beginPath();
    ctx.moveTo(sx + dx, sy + dy - h);
    ctx.lineTo(sx, sy + dy * 2 - h);
    ctx.lineTo(sx, sy + dy * 2);
    ctx.lineTo(sx + dx, sy + dy);
    ctx.closePath();
    ctx.fillStyle = colors.right;
    ctx.fill();

    // 极细高光棱线
    ctx.strokeStyle = colors.edge || "rgba(255,255,255,0.08)";
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(sx - dx, sy + dy - h);
    ctx.lineTo(sx, sy + dy * 2 - h);
    ctx.lineTo(sx + dx, sy + dy - h);
    ctx.stroke();

    ctx.restore();
  }

  function drawBlockcolc(ctx, cw, ch, p, now) {
    const t = REDUCED_MOTION ? 0 : now * 0.001;
    const isForest = state.voxelBiome === 1;

    // 背景氛围：深邃海岛夜色 / 林边暗绿
    const bg = ctx.createRadialGradient(cw * 0.5, ch * 0.44, 10, cw * 0.5, ch * 0.5, Math.max(cw, ch) * 0.75);
    bg.addColorStop(0, isForest ? "#112219" : "#0b1e24");
    bg.addColorStop(0.55, isForest ? "#08120d" : "#061116");
    bg.addColorStop(1, "#030506");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cw, ch);

    // 海面涟漪 / 林边光晕
    const ox = cw * 0.54;
    const oy = ch * 0.62;
    for (let i = 0; i < 4; i++) {
      const r = (Math.min(cw, ch) * (0.24 + i * 0.095)) + Math.sin(t * 1.1 + i) * 4;
      ctx.beginPath();
      ctx.strokeStyle = isForest
        ? `rgba(110, 231, 168, ${0.08 - i * 0.015})`
        : `rgba(56, 189, 248, ${0.11 - i * 0.02})`;
      ctx.lineWidth = 1;
      ctx.ellipse(ox, oy + 14, r * 1.45, r * 0.66, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const cubeSize = clamp(Math.min(cw, ch) * 0.058, 12, 24);
    const rotAngle = (p - 0.5) * 0.42 + (state.pointerInside ? (state.pointerX - 0.5) * 0.3 : 0);
    const cosR = Math.cos(rotAngle);
    const sinR = Math.sin(rotAngle);

    const rotGrid = (x, y) => [x * cosR - y * sinR, x * sinR + y * cosR];

    // 构建岛屿底座与建筑方块，统一做画家算法排序
    const drawList = [];

    const PAL = {
      water:  { top: "#0f3c4c", left: "#092935", right: "#061e27", edge: "rgba(125,211,252,0.14)" },
      sand:   { top: "#8c8062", left: "#6b6149", right: "#524a38", edge: "rgba(255,245,214,0.12)" },
      grass:  { top: isForest ? "#2f6b4b" : "#3a835a", left: "#224e37", right: "#183928", edge: "rgba(125,219,161,0.18)" },
      trunk:  { top: "#6e4e37", left: "#523826", right: "#3d291c" },
      leaf:   { top: "#48a36d", left: "#2f754d", right: "#215538", edge: "rgba(167,243,208,0.16)" },
      stone:  { top: "#4a5853", left: "#323d39", right: "#242c29", edge: "rgba(220,235,228,0.12)" },
      pillar: { top: "#5c6d67", left: "#3e4b47", right: "#2b3532", edge: "rgba(125,219,161,0.15)" },
      timber: { top: "#8a6648", left: "#694c34", right: "#4e3725" },
      wall:   { top: "#384641", left: "#28332f", right: "#1d2623" },
      window: { top: "#a7f3d0", left: "#fde047", right: "#f59e0b", edge: "rgba(254,249,195,0.45)" },
      eave:   { top: "#6ee7a8", left: "#34a873", right: "#21744e", edge: "rgba(209,250,229,0.28)" },
      roof:   { top: "#52c98d", left: "#2e8f61", right: "#1e6342", edge: "rgba(167,243,208,0.26)" },
      beacon: { top: "#ecfdf5", left: "#6ee7a8", right: "#34d399", edge: "rgba(255,255,255,0.65)" },
    };

    // 岛屿地形 (z = 0)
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

    // 岛屿角落小树
    const trees = [[-2, 2], [2, -2], [-2, -2]];
    trees.forEach(([tx, ty]) => {
      const [rx, ry] = rotGrid(tx, ty);
      drawList.push({ rx, ry, z: 1, kind: "trunk", alpha: 1 });
      drawList.push({ rx, ry, z: 2, kind: "leaf", alpha: 1 });
    });

    // 滚动进度 + 手动专注轮控制塔楼建造进度
    const buildProgress = clamp(0.14 + p * 0.86 + state.voxelBonus * 0.14, 0.14, 1.0);
    const total = TOWER_BLOCKS.length;
    const activeCount = buildProgress * total;

    TOWER_BLOCKS.forEach((b, idx) => {
      if (idx > activeCount + 0.5) return;
      const localT = clamp(activeCount - idx, 0, 1);
      const drop = (1 - easeOutBack(localT)) * 3.2;
      const [rx, ry] = rotGrid(b.x, b.y);
      drawList.push({
        rx,
        ry,
        z: b.z + Math.max(0, drop),
        kind: b.kind,
        alpha: clamp(localT * 1.4, 0, 1),
      });
    });

    // 严格画家排序：先按 (rx + ry) 从后往前，再按 z 从底往上
    drawList.sort((a, b) => (a.rx + a.ry) - (b.rx + b.ry) || a.z - b.z);

    drawList.forEach((item) => {
      drawIsoCube(ctx, ox, oy, item.rx, item.ry, item.z, cubeSize, PAL[item.kind], item.alpha);
    });

    // 塔顶灯塔辉光
    if (buildProgress > 0.92) {
      const glowAlpha = (buildProgress - 0.92) / 0.08 * (0.55 + 0.25 * Math.sin(t * 3));
      const bx = ox;
      const by = oy - 7.4 * cubeSize * 0.92;
      const glow = ctx.createRadialGradient(bx, by, 2, bx, by, cubeSize * 3.4);
      glow.addColorStop(0, `rgba(110, 231, 168, ${glowAlpha})`);
      glow.addColorStop(1, "rgba(110, 231, 168, 0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(bx, by, cubeSize * 3.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 点击「+1 专注轮」时的建造粒子迸发
    if (state.voxelBurst > 0.01) {
      state.voxelBurst = Math.max(0, state.voxelBurst - 0.03);
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + t;
        const r = (1 - state.voxelBurst) * cubeSize * 4.2;
        ctx.fillStyle = `rgba(110, 231, 168, ${state.voxelBurst * 0.85})`;
        ctx.fillRect(ox + Math.cos(a) * r, oy - cubeSize * 4 + Math.sin(a) * r * 0.6, 3, 3);
      }
    }

    // 左上角 Blockcolc 极简专注计时环 HUD
    const hudX = cw < 420 ? 52 : 76;
    const hudY = cw < 420 ? 52 : 74;
    const hudR = cw < 420 ? 28 : 38;
    const minsLeft = Math.max(0, Math.round((1 - buildProgress) * 45));
    const secsLeft = buildProgress >= 0.99 ? 0 : Math.floor(((1 - buildProgress) * 45 * 60) % 60);
    const timeStr = `${String(minsLeft).padStart(2, "0")}:${String(secsLeft).padStart(2, "0")}`;

    ctx.save();
    ctx.beginPath();
    ctx.arc(hudX, hudY, hudR, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(12, 18, 14, 0.78)";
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
    ctx.font = `600 ${cw < 420 ? 11 : 14}px "JetBrains Mono", monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(timeStr, hudX, hudY - 2);
    ctx.fillStyle = "#7ddba1";
    ctx.font = `500 ${cw < 420 ? 8.5 : 10}px "Inter", sans-serif`;
    ctx.fillText(isForest ? "林边聚落" : "海洋小岛", hudX, hudY + (cw < 420 ? 11 : 14));
    ctx.restore();

    return `${timeStr} · 建造 ${Math.round(buildProgress * 100)}%`;
  }

  /* =====================================================================
     4. 场景 1：Black-Hole-Star · 真实 WebGL2 相对论黑洞舞台（懒加载 + 自动恢复 + 2D 兜底）
     ===================================================================== */
  let bhGL = null;
  let bhGLFailed = false;
  let bhGLLostBound = false;

  const BH_VS = `#version 300 es
precision highp float;
const vec2 V[3] = vec2[3](vec2(-1.,-1.), vec2(3.,-1.), vec2(-1.,3.));
void main(){ gl_Position = vec4(V[gl_VertexID], 0., 1.); }`;

  const BH_FS = `#version 300 es
precision highp float;
uniform vec2  uRes;
uniform float uTime, uYaw, uPitch, uDist;
uniform int   uSteps;
uniform float uDiskT, uEnv, uRed, uExp;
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
float fbm3(vec3 p){
  return 0.5*vnoise3(p) + 0.25*vnoise3(p*2.11 + vec3(9.3));
}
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
  vec3 p = rd * 85.0;
  vec3 id = floor(p), f = fract(p) - 0.5;
  float h = hash13(id);
  if (h > 0.9945) {
    float d = length(f);
    col += smoothstep(0.18, 0.0, d) * (0.6 + 1.4*pow(hash13(id+5.1), 3.0))
         * mix(vec3(0.65,0.75,1.0), vec3(1.0,0.8,0.58), hash13(id+2.7));
  }
  float band = fbm3(rd*2.5 + vec3(2.4));
  col += vec3(0.025, 0.036, 0.072) * band * band * 1.9;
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
vec3 aces(vec3 x){
  return clamp((x*(2.51*x + 0.03)) / (x*(2.43*x + 0.59) + 0.14), 0.0, 1.0);
}
void main(){
  vec2 uv = (gl_FragCoord.xy * 2.0 - uRes) / uRes.y;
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
  vec2 q = gl_FragCoord.xy / uRes - 0.5;
  col *= 1.0 - 0.35 * dot(q, q);
  fragColor = vec4(col, 1.0);
}`;

  function ensureBlackHoleGL() {
    if (bhGL && !bhGL.gl.isContextLost()) return bhGL;
    if (bhGLFailed || !stageGLCanvas) return null;

    if (!bhGLLostBound) {
      bhGLLostBound = true;
      stageGLCanvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        bhGL = null;
        stageGLCanvas.style.opacity = "0";
      });
      stageGLCanvas.addEventListener("webglcontextrestored", () => {
        bhGLFailed = false;
        bhGL = null;
      });
    }

    const gl = stageGLCanvas.getContext("webgl2", {
      antialias: false,
      alpha: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
    });
    if (!gl || gl.isContextLost()) {
      bhGLFailed = true;
      return null;
    }

    function compile(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) return null;
      return s;
    }
    const vs = compile(gl.VERTEX_SHADER, BH_VS);
    const fs = compile(gl.FRAGMENT_SHADER, BH_FS);
    if (!vs || !fs) { bhGLFailed = true; return null; }
    const prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { bhGLFailed = true; return null; }

    const u = {
      uRes: gl.getUniformLocation(prog, "uRes"),
      uTime: gl.getUniformLocation(prog, "uTime"),
      uYaw: gl.getUniformLocation(prog, "uYaw"),
      uPitch: gl.getUniformLocation(prog, "uPitch"),
      uDist: gl.getUniformLocation(prog, "uDist"),
      uSteps: gl.getUniformLocation(prog, "uSteps"),
      uDiskT: gl.getUniformLocation(prog, "uDiskT"),
      uEnv: gl.getUniformLocation(prog, "uEnv"),
      uRed: gl.getUniformLocation(prog, "uRed"),
      uExp: gl.getUniformLocation(prog, "uExp"),
    };

    bhGL = { gl, prog, u };
    return bhGL;
  }

  function renderBlackHoleGL(p, now) {
    const ctxGL = ensureBlackHoleGL();
    if (!ctxGL || !stageGLCanvas) return false;
    const { gl, prog, u } = ctxGL;
    // 兼顾清晰度与高帧率
    const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
    const w = Math.max(2, Math.round(stageGLCanvas.clientWidth * dpr * 0.65));
    const h = Math.max(2, Math.round(stageGLCanvas.clientHeight * dpr * 0.65));
    if (stageGLCanvas.width !== w || stageGLCanvas.height !== h) {
      stageGLCanvas.width = w;
      stageGLCanvas.height = h;
    }

    const t = REDUCED_MOTION ? 1.5 : now * 0.001;
    const dist = lerp(45, 25, p);
    const yaw = 0.6 + p * 0.95 + (REDUCED_MOTION ? 0 : t * 0.08) + state.bhYawDrag;
    const pitch = clamp(lerp(0.20, 0.42, p) + state.bhPitchDrag, -0.75, 1.15);

    let diskT = 5900;
    let env = lerp(0.32, 1.15, p);
    let red = lerp(0.8, 1.35, p);
    let exp = 1.08;
    if (state.bhPreset === 1) {
      diskT = 7600; env = 0.0; red = 0.0; exp = 0.78;
    } else if (state.bhPreset === 2) {
      diskT = 0.0; env = 0.0; red = 0.0; exp = 1.8;
    }

    gl.viewport(0, 0, w, h);
    gl.disable(gl.DEPTH_TEST);
    gl.useProgram(prog);
    gl.uniform2f(u.uRes, w, h);
    gl.uniform1f(u.uTime, t);
    gl.uniform1f(u.uYaw, yaw);
    gl.uniform1f(u.uPitch, pitch);
    gl.uniform1f(u.uDist, dist);
    gl.uniform1i(u.uSteps, 96);
    gl.uniform1f(u.uDiskT, diskT);
    gl.uniform1f(u.uEnv, env);
    gl.uniform1f(u.uRed, red);
    gl.uniform1f(u.uExp, exp);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    const presetName = state.bhPreset === 0 ? "红化包层" : state.bhPreset === 1 ? "经典吸积盘" : "纯引力透镜";
    return `r = ${dist.toFixed(1)} rs · ${presetName}`;
  }

  function drawBlackHoleFallback(ctx, cw, ch, p, now) {
    const cx = cw * 0.5;
    const cy = ch * 0.5;
    const s = Math.min(cw, ch) * lerp(0.22, 0.31, p);
    ctx.fillStyle = "#040202";
    ctx.fillRect(0, 0, cw, ch);

    const halo = ctx.createRadialGradient(cx, cy, s * 0.35, cx, cy, s * 2.1);
    halo.addColorStop(0, "rgba(255, 118, 52, 0.42)");
    halo.addColorStop(0.55, "rgba(180, 48, 18, 0.22)");
    halo.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, cw, ch);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-0.18 + p * 0.22);
    ctx.beginPath();
    ctx.strokeStyle = "rgba(255, 198, 140, 0.85)";
    ctx.lineWidth = s * 0.16;
    ctx.ellipse(0, 0, s * 1.45, s * 0.38, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.beginPath();
    ctx.fillStyle = "#020101";
    ctx.arc(cx, cy, s * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 190, 120, 0.8)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    return `z = 7.7569 · r = ${lerp(45, 25, p).toFixed(1)} rs`;
  }

  /* =====================================================================
     5. 场景 2：Ghostty Blackhole for Windows · 引力透镜扭曲终端
     ===================================================================== */
  const HLSL_LINES = [
    "// Windows Terminal · blackhole.hlsl (sm_5_0)",
    "static const int   N_STEPS    = 48;",
    "static const float B_CRIT     = 2.598076;",
    "static const float DISK_BEAM  = 3.5;",
    "cbuffer PixelShaderSettings : register(b0) {",
    "  float  Time; float  Scale; float2 Resolution;",
    "};",
    "float3 geodesicAcc(float3 pos, float h2) {",
    "  float r2 = max(dot(pos, pos), 0.25);",
    "  return -1.5 * h2 * pos * pow(r2, -2.5);",
    "}",
    "float4 main(float4 pos:SV_POSITION, float2 uv:TEXCOORD):SV_Target {",
    "  float3 dir = normalize(float3(uv * 2.0 - 1.0, 1.35));",
    "  for (int i = 0; i < N_STEPS; i++) {",
    "    dir += geodesicAcc(p, h2) * dt; p += dir * dt;",
    "  }",
    "  return float4(aces(lensingTerm + accretionDisk), 1.0);",
    "}",
  ];

  function drawGhosttyTerminal(ctx, cw, ch, p, now) {
    const t = REDUCED_MOTION ? 0 : now * 0.001;
    state.wtPulse = Math.max(0, state.wtPulse - 0.02);

    ctx.fillStyle = "#05060b";
    ctx.fillRect(0, 0, cw, ch);

    // 终端标题栏
    const barH = 30;
    ctx.fillStyle = "#0e1018";
    ctx.fillRect(0, 0, cw, barH);
    ctx.strokeStyle = "#232533";
    ctx.beginPath();
    ctx.moveTo(0, barH);
    ctx.lineTo(cw, barH);
    ctx.stroke();

    // Windows Terminal Tab 标签
    ctx.fillStyle = "#181b28";
    ctx.fillRect(10, 5, 168, barH - 5);
    ctx.fillStyle = "#818cf8";
    ctx.fillRect(10, 5, 168, 2);
    ctx.fillStyle = "#e2e8f0";
    ctx.font = '500 11px "JetBrains Mono", monospace';
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText("pwsh · blackhole.hlsl", 22, 18);

    // 黑洞引力中心（鼠标可自由牵引，否则缓慢漂移）
    const bx = state.pointerInside
      ? lerp(cw * 0.18, cw * 0.84, state.pointerX)
      : cw * (0.58 + Math.sin(t * 0.55) * 0.09);
    const by = state.pointerInside
      ? lerp(barH + 40, ch - 46, state.pointerY)
      : ch * (0.53 + Math.cos(t * 0.42) * 0.06);

    const rs = clamp(Math.min(cw, ch) * lerp(0.075, 0.165, p) + state.wtPulse * 14, 18, 66);
    const einsteinR = rs * 1.95;

    // 轻微光子晕背景
    const glow = ctx.createRadialGradient(bx, by, rs * 0.7, bx, by, einsteinR * 2.1);
    glow.addColorStop(0, "rgba(129, 140, 248, 0.34)");
    glow.addColorStop(0.45, "rgba(56, 189, 248, 0.14)");
    glow.addColorStop(1, "rgba(5, 6, 11, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, barH, cw, ch - barH);

    // 逐字符引力透镜偏折渲染终端代码
    const fontSize = cw < 420 ? 9.5 : 11.5;
    const charW = fontSize * 0.62;
    const lineH = (ch - barH - 36) / HLSL_LINES.length;
    ctx.font = `${fontSize}px "JetBrains Mono", monospace`;
    ctx.textBaseline = "middle";

    for (let li = 0; li < HLSL_LINES.length; li++) {
      const line = HLSL_LINES[li];
      const baseY = barH + 16 + li * lineH;
      const isComment = line.trim().startsWith("//");

      for (let ci = 0; ci < line.length; ci++) {
        const chChar = line[ci];
        if (chChar === " ") continue;
        const baseX = 18 + ci * charW;
        if (baseX > cw - 12) break;

        const dx = baseX - bx;
        const dy = baseY - by;
        const dist = Math.hypot(dx, dy);

        // 坠入事件视界阴影的字符被吞没
        if (dist < rs * 0.94) continue;

        // 爱因斯坦环径向偏折 + 光子球切向拉伸感
        const deflect = (einsteinR * einsteinR) / (dist + rs * 0.35) * 0.42;
        const nx = dx / Math.max(dist, 0.001);
        const ny = dy / Math.max(dist, 0.001);
        const px = baseX + nx * deflect;
        const py = baseY + ny * deflect;

        const ringProx = Math.exp(-Math.pow((dist - rs * 1.48) / (rs * 0.55), 2));
        if (ringProx > 0.25) {
          ctx.fillStyle = `rgba(186, 230, 253, ${0.45 + ringProx * 0.55})`;
        } else if (isComment) {
          ctx.fillStyle = "rgba(138, 143, 152, 0.52)";
        } else if (ci < 14) {
          ctx.fillStyle = "rgba(129, 140, 248, 0.82)";
        } else {
          ctx.fillStyle = "rgba(208, 214, 224, 0.66)";
        }
        ctx.fillText(chChar, px, py);
      }
    }

    // 倾斜吸积丝带 + 锐利光子环 + 事件视界阴影
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(-0.24);
    const diskGrad = ctx.createLinearGradient(-rs * 2.5, 0, rs * 2.5, 0);
    diskGrad.addColorStop(0, "rgba(56, 189, 248, 0)");
    diskGrad.addColorStop(0.25, "rgba(165, 180, 252, 0.85)");
    diskGrad.addColorStop(0.5, "rgba(255, 240, 210, 0.95)");
    diskGrad.addColorStop(0.75, "rgba(129, 140, 248, 0.45)");
    diskGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
    ctx.strokeStyle = diskGrad;
    ctx.lineWidth = Math.max(2.5, rs * 0.14);
    ctx.beginPath();
    ctx.ellipse(0, 0, rs * 2.35, rs * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 事件视界纯黑核心 + 1.5 rs 光子环
    ctx.beginPath();
    ctx.arc(bx, by, rs * 0.96, 0, Math.PI * 2);
    ctx.fillStyle = "#010103";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(bx, by, rs * 1.03, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(224, 231, 255, 0.88)";
    ctx.lineWidth = 1.6;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(bx, by, rs * 1.24, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(129, 140, 248, 0.36)";
    ctx.lineWidth = 1;
    ctx.stroke();

    // 底部终端状态条
    ctx.fillStyle = "rgba(14, 16, 24, 0.92)";
    ctx.fillRect(0, ch - 24, cw, 24);
    ctx.fillStyle = "#8a8f98";
    ctx.font = '400 10.5px "JetBrains Mono", monospace';
    ctx.fillText(`PIXEL SHADER · HLSL · N_STEPS=48 · r_s=${Math.round(rs)}px`, 12, ch - 11);

    return `N_STEPS=48 · 视界 ${Math.round(rs)}px`;
  }

  /* =====================================================================
     6. 场景 3：dsh-token-poker · 虚拟筹码德州扑克与 LLM 决策流
     ===================================================================== */
  const POKER_HANDS = [
    {
      hero: [{ r: "A", s: "♠", red: false }, { r: "K", s: "♠", red: false }],
      board: [
        { r: "Q", s: "♠", red: false },
        { r: "10", s: "♠", red: false },
        { r: "4", s: "♦", red: true },
        { r: "J", s: "♠", red: false },
        { r: "2", s: "♣", red: false },
      ],
      ai: [{ r: "Q", s: "♥", red: true }, { r: "Q", s: "♦", red: true }],
      pot: 1280,
      aiThought: "成牌暗三条 Q · 估算胜率 71% → RAISE +320",
      verdict: "皇家同花顺 · +1,280 筹码",
    },
    {
      hero: [{ r: "9", s: "♥", red: true }, { r: "9", s: "♣", red: false }],
      board: [
        { r: "9", s: "♦", red: true },
        { r: "K", s: "♥", red: true },
        { r: "K", s: "♠", red: false },
        { r: "5", s: "♣", red: false },
        { r: "2", s: "♦", red: true },
      ],
      ai: [{ r: "A", s: "♦", red: true }, { r: "K", s: "♣", red: false }],
      pot: 960,
      aiThought: "顶三条 K + A 踢脚 · 价值下注 CALL +240",
      verdict: "满堂红葫芦 (999KK) · +960 筹码",
    },
    {
      hero: [{ r: "A", s: "♦", red: true }, { r: "J", s: "♦", red: true }],
      board: [
        { r: "K", s: "♦", red: true },
        { r: "7", s: "♦", red: true },
        { r: "3", s: "♠", red: false },
        { r: "6", s: "♦", red: true },
        { r: "Q", s: "♣", red: false },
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
    ctx.translate(cx, cy - (1 - clamp(liftT, 0, 1)) * 14);
    ctx.scale(scaleX, 1);

    const r = 6;
    const x = -w * 0.5;
    const y = -h * 0.5;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);

    if (showFace) {
      ctx.fillStyle = "#f4f6f8";
      ctx.fill();
      ctx.strokeStyle = highlight ? "#eab308" : "#cbd5e1";
      ctx.lineWidth = highlight ? 2 : 1;
      ctx.stroke();

      ctx.fillStyle = card.red ? "#dc2626" : "#0f172a";
      ctx.font = `700 ${Math.round(w * 0.34)}px "Inter", sans-serif`;
      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.fillText(card.r, x + 5, y + 4);

      ctx.font = `${Math.round(w * 0.44)}px "Inter", sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(card.s, 0, 6);
    } else {
      ctx.fillStyle = "#11281e";
      ctx.fill();
      ctx.strokeStyle = "rgba(34, 197, 94, 0.55)";
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.strokeStyle = "rgba(34, 197, 94, 0.25)";
      ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
      ctx.fillStyle = "rgba(110, 231, 168, 0.45)";
      ctx.font = `600 ${Math.round(w * 0.26)}px "JetBrains Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("DS", 0, 0);
    }
    ctx.restore();
  }

  function drawPokerTable(ctx, cw, ch, p, now) {
    state.pokerDealFlash = Math.max(0, state.pokerDealFlash - 0.04);
    const hand = POKER_HANDS[state.pokerHandIdx % POKER_HANDS.length];
    const effectiveP = clamp(p * (1 - state.pokerDealFlash * 0.7), 0, 1);

    ctx.fillStyle = "#040806";
    ctx.fillRect(0, 0, cw, ch);

    // 暗色翡翠牌桌椭圆
    const cx = cw * 0.5;
    const cy = ch * 0.5;
    const rx = cw * 0.42;
    const ry = ch * 0.34;

    const felt = ctx.createRadialGradient(cx, cy, 10, cx, cy, rx);
    felt.addColorStop(0, "#102d20");
    felt.addColorStop(0.72, "#0a1f16");
    felt.addColorStop(1, "#06120d");

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.fillStyle = felt;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "rgba(34, 197, 94, 0.32)";
    ctx.stroke();

    // 桌内装饰细金线
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx - 10, ry - 10, 0, 0, Math.PI * 2);
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(234, 179, 8, 0.2)";
    ctx.stroke();
    ctx.restore();

    const cardW = clamp(cw * 0.088, 30, 48);
    const cardH = cardW * 1.42;

    // 顶部 AI 座位（DSH LLM Agent）
    const aiY = cy - ry * 0.72;
    const aiReveal = smoothstep(0.82, 0.96, effectiveP);
    drawCard(ctx, cx - cardW * 0.56, aiY, cardW * 0.85, cardH * 0.85, hand.ai[0], aiReveal, false, 1);
    drawCard(ctx, cx + cardW * 0.56, aiY, cardW * 0.85, cardH * 0.85, hand.ai[1], aiReveal, false, 1);

    // AI 状态标签
    ctx.fillStyle = "rgba(15, 16, 17, 0.88)";
    ctx.beginPath();
    ctx.roundRect(cx - 82, Math.max(8, aiY - cardH * 0.55 - 24), 164, 22, 11);
    ctx.fill();
    ctx.strokeStyle = "rgba(34, 197, 94, 0.42)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = "#86efac";
    ctx.font = '500 10.5px "JetBrains Mono", monospace';
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("DSH LLM · AI 对手", cx, Math.max(19, aiY - cardH * 0.55 - 13));

    // 中央 5 张公共牌（随滚动从 Flop → Turn → River 依次翻牌）
    const stageTimes = [0.22, 0.29, 0.36, 0.54, 0.72];
    const gap = cardW + clamp(cw * 0.014, 5, 10);
    const startX = cx - gap * 2;
    const showdown = effectiveP > 0.84;

    hand.board.forEach((c, i) => {
      const flip = smoothstep(stageTimes[i], stageTimes[i] + 0.14, effectiveP);
      if (flip > 0.02) {
        drawCard(ctx, startX + i * gap, cy - 4, cardW, cardH, c, flip, showdown && i < 4, flip);
      } else {
        ctx.save();
        ctx.strokeStyle = "rgba(255,255,255,0.1)";
        ctx.setLineDash([3, 3]);
        ctx.strokeRect(startX + i * gap - cardW * 0.5, cy - 4 - cardH * 0.5, cardW, cardH);
        ctx.restore();
      }
    });

    // 底池筹码指示
    const potVal = Math.round(lerp(120, hand.pot, smoothstep(0.1, 0.82, effectiveP)));
    ctx.fillStyle = "rgba(234, 179, 8, 0.16)";
    ctx.beginPath();
    ctx.roundRect(cx - 56, cy + cardH * 0.5 + 8, 112, 22, 11);
    ctx.fill();
    ctx.strokeStyle = "rgba(234, 179, 8, 0.45)";
    ctx.stroke();
    ctx.fillStyle = "#fde047";
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText(`POT ${potVal.toLocaleString()}`, cx, cy + cardH * 0.5 + 19);

    // 底部玩家手牌
    const heroY = cy + ry * 0.78;
    const heroFlip = smoothstep(0.02, 0.14, effectiveP);
    drawCard(ctx, cx - cardW * 0.58, heroY, cardW, cardH, hand.hero[0], Math.max(0.95, heroFlip), showdown, 1);
    drawCard(ctx, cx + cardW * 0.58, heroY, cardW, cardH, hand.hero[1], Math.max(0.95, heroFlip), showdown, 1);

    // 底部 AI 思考流 / 摊牌结果提示条
    const msg = showdown
      ? `🏆 ${hand.verdict}`
      : effectiveP > 0.5
        ? `🤖 ${hand.aiThought}`
        : effectiveP > 0.24
          ? "Flop 已翻出 · 等待行动"
          : "Pre-Flop · 底牌就绪";

    const barW = Math.min(cw - 24, 340);
    ctx.fillStyle = showdown ? "rgba(234, 179, 8, 0.16)" : "rgba(15, 16, 17, 0.88)";
    ctx.beginPath();
    ctx.roundRect(cx - barW * 0.5, ch - 34, barW, 24, 6);
    ctx.fill();
    ctx.strokeStyle = showdown ? "rgba(234, 179, 8, 0.55)" : "rgba(34, 197, 94, 0.35)";
    ctx.stroke();
    ctx.fillStyle = showdown ? "#fef08a" : "#d0d6e0";
    ctx.font = `500 ${cw < 420 ? 10 : 11}px "JetBrains Mono", "PingFang SC", sans-serif`;
    ctx.fillText(msg, cx, ch - 22);

    const phase = showdown ? "SHOWDOWN" : effectiveP > 0.72 ? "RIVER" : effectiveP > 0.54 ? "TURN" : effectiveP > 0.24 ? "FLOP" : "PRE-FLOP";
    return `${phase} · POT ${potVal}`;
  }

  /* =====================================================================
     7. 滚动位置计算 + 主题色插值 + 主渲染循环
     ===================================================================== */
  function computeScrollState() {
    const vh = window.innerHeight;
    const isMobileStage = window.innerWidth <= 960;
    const anchorY = isMobileStage ? vh * 0.55 : vh * 0.44;

    // 计算当前在 4 个章节中的连续位置 [0, 3] 以及章节内进度 [0, 1]
    const centers = chapterEls.map((el) => {
      const r = el.getBoundingClientRect();
      return { top: r.top, bottom: r.bottom, height: Math.max(1, r.height), mid: r.top + r.height * 0.5 };
    });

    let pos = 0;
    if (anchorY <= centers[0].mid) {
      pos = 0;
    } else if (anchorY >= centers[centers.length - 1].mid) {
      pos = centers.length - 1;
    } else {
      for (let i = 0; i < centers.length - 1; i++) {
        if (anchorY >= centers[i].mid && anchorY <= centers[i + 1].mid) {
          pos = i + (anchorY - centers[i].mid) / Math.max(1, centers[i + 1].mid - centers[i].mid);
          break;
        }
      }
    }

    const activeIdx = clamp(Math.round(pos), 0, CHAPTERS.length - 1);
    const activeRect = centers[activeIdx];
    const localP = clamp((anchorY - activeRect.top) / Math.max(1, activeRect.height), 0, 1);

    state.targetPos = pos;
    state.localP = localP;

    // 决定整站所在大区（Hero / Showcase 0..3 / Skills / Blog / Contact）
    const skillsEl = document.getElementById("skills");
    const blogEl = document.getElementById("blog");
    const showcaseRect = showcaseEl.getBoundingClientRect();
    let sectionKey = "hero";
    let pillText = "00 · 简介";
    let themeRGB = DEFAULT_RGB;
    let themeHover = DEFAULT_HOVER_RGB;

    if (showcaseRect.top > vh * 0.55) {
      sectionKey = "hero";
      pillText = "00 · 简介";
    } else if (skillsEl && skillsEl.getBoundingClientRect().top <= vh * 0.45) {
      if (blogEl && blogEl.getBoundingClientRect().top <= vh * 0.5) {
        sectionKey = "blog";
        pillText = "06 · 博客";
      } else {
        sectionKey = "skills";
        pillText = "05 · 技术栈";
      }
    } else {
      sectionKey = String(activeIdx);
      pillText = CHAPTERS[activeIdx].pill;
      // 在相邻两个章节间线性插值主题 RGB
      const lo = clamp(Math.floor(pos), 0, CHAPTERS.length - 1);
      const hi = clamp(lo + 1, 0, CHAPTERS.length - 1);
      const f = pos - lo;
      themeRGB = [
        Math.round(lerp(CHAPTERS[lo].rgb[0], CHAPTERS[hi].rgb[0], f)),
        Math.round(lerp(CHAPTERS[lo].rgb[1], CHAPTERS[hi].rgb[1], f)),
        Math.round(lerp(CHAPTERS[lo].rgb[2], CHAPTERS[hi].rgb[2], f)),
      ];
      themeHover = [
        Math.round(lerp(CHAPTERS[lo].hoverRgb[0], CHAPTERS[hi].hoverRgb[0], f)),
        Math.round(lerp(CHAPTERS[lo].hoverRgb[1], CHAPTERS[hi].hoverRgb[1], f)),
        Math.round(lerp(CHAPTERS[lo].hoverRgb[2], CHAPTERS[hi].hoverRgb[2], f)),
      ];
    }

    // 应用平滑主题色变量（根据感知亮度自动切换主按钮前景色保证高对比度）
    const rootStyle = document.documentElement.style;
    const lum = (0.299 * themeRGB[0] + 0.587 * themeRGB[1] + 0.114 * themeRGB[2]) / 255;
    rootStyle.setProperty("--accent", `rgb(${themeRGB[0]}, ${themeRGB[1]}, ${themeRGB[2]})`);
    rootStyle.setProperty("--accent-rgb", `${themeRGB[0]}, ${themeRGB[1]}, ${themeRGB[2]}`);
    rootStyle.setProperty("--accent-hover", `rgb(${themeHover[0]}, ${themeHover[1]}, ${themeHover[2]})`);
    rootStyle.setProperty("--on-accent", lum > 0.62 ? "#05140c" : "#ffffff");

    if (navChapterPill && navChapterPill.textContent !== pillText) {
      navChapterPill.textContent = pillText;
    }

    // 同步导航栏、右侧导轨、舞台标签与章节激活态
    const navGroup = sectionKey === "hero" || sectionKey === "skills" || sectionKey === "blog" ? sectionKey : "showcase";
    navLinks.forEach((a) => a.classList.toggle("is-active", a.dataset.nav === navGroup));
    railDots.forEach((d) => d.classList.toggle("is-active", d.dataset.rail === sectionKey));

    if (activeIdx !== state.activeIdx) {
      state.activeIdx = activeIdx;
      syncStageChrome(activeIdx);
    }
  }

  function syncStageChrome(idx) {
    const cfg = CHAPTERS[idx];
    chapterEls.forEach((el, i) => el && el.classList.toggle("is-active", i === idx));
    stageTabs.forEach((tab, i) => tab.classList.toggle("is-active", i === idx));

    if (stageFilename) stageFilename.textContent = cfg.filename;
    if (stageHint) stageHint.textContent = cfg.hint;
    if (stageActionBtn) stageActionBtn.textContent = cfg.actionText;
    if (stageOpenBtn) {
      stageOpenBtn.textContent = cfg.openText;
      stageOpenBtn.href = cfg.openHref;
      if (cfg.external) {
        stageOpenBtn.target = "_blank";
        stageOpenBtn.rel = "noopener noreferrer";
      } else {
        stageOpenBtn.removeAttribute("target");
        stageOpenBtn.removeAttribute("rel");
      }
    }
    if (stageViewport) {
      stageViewport.classList.toggle("is-draggable", idx === 1);
    }
  }

  syncStageChrome(0);
  window.addEventListener("scroll", computeScrollState, { passive: true });
  window.addEventListener("resize", computeScrollState, { passive: true });
  computeScrollState();

  function drawSceneByIndex(ctx, idx, cw, ch, p, now) {
    if (idx === 0) return drawBlockcolc(ctx, cw, ch, p, now);
    if (idx === 1) return bhGL ? "" : drawBlackHoleFallback(ctx, cw, ch, p, now);
    if (idx === 2) return drawGhosttyTerminal(ctx, cw, ch, p, now);
    return drawPokerTable(ctx, cw, ch, p, now);
  }

  let lastNow = performance.now();

  function tick(now) {
    const dt = Math.min(Math.max((now - lastNow) / 1000, 0.001), 0.15);
    lastNow = now;

    // 1. 仅在 Hero 可见时渲染首屏背景
    drawHero(now);

    // 2. 仅在 Showcase 处于视口附近时渲染吸顶舞台
    const showRect = showcaseEl.getBoundingClientRect();
    const stageVisible = showRect.bottom > -120 && showRect.top < window.innerHeight + 120;

    if (stageVisible) {
      const damping = REDUCED_MOTION ? 1 : (1 - Math.exp(-dt * 12));
      state.smoothPos += (state.targetPos - state.smoothPos) * damping;
      if (Math.abs(state.targetPos - state.smoothPos) < 0.001) {
        state.smoothPos = state.targetPos;
      }

      if (stageScrubFill) {
        stageScrubFill.style.transform = `scaleX(${clamp(state.localP, 0.04, 1).toFixed(3)})`;
      }

      const { w, h, dpr } = resizeCanvasHiDPI(stageCanvas, 2);
      const cw = w / dpr;
      const ch = h / dpr;
      stageCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stageCtx.clearRect(0, 0, cw, ch);

      const pos = clamp(state.smoothPos, 0, CHAPTERS.length - 1);
      const lo = Math.floor(pos);
      const hi = Math.min(CHAPTERS.length - 1, lo + 1);
      const frac = pos - lo;
      const blend = smoothstep(0.18, 0.82, frac);

      // 计算 WebGL2 黑洞层权重（靠近第 1 章时懒初始化并平滑淡入淡出）
      const glProx = smoothstep(0.16, 0.84, 1 - Math.abs(pos - 1));
      const useGL = glProx > 0.01 && !!ensureBlackHoleGL();
      const glWeight = useGL ? glProx : 0;
      let telemetryText = "";

      if (lo === hi || blend < 0.01) {
        const pUse = lo === state.activeIdx ? state.localP : 0.5;
        if (!(lo === 1 && useGL)) {
          telemetryText = drawSceneByIndex(stageCtx, lo, cw, ch, pUse, now);
        }
      } else if (blend > 0.99) {
        const pUse = hi === state.activeIdx ? state.localP : 0.5;
        if (!(hi === 1 && useGL)) {
          telemetryText = drawSceneByIndex(stageCtx, hi, cw, ch, pUse, now);
        }
      } else {
        // 平滑交叉淡入淡出过渡
        if (!(lo === 1 && useGL)) {
          stageCtx.save();
          stageCtx.globalAlpha = 1 - blend;
          const tA = drawSceneByIndex(stageCtx, lo, cw, ch, lo === state.activeIdx ? state.localP : 0.92, now);
          stageCtx.restore();
          if (lo === state.activeIdx) telemetryText = tA;
        }
        if (!(hi === 1 && useGL)) {
          stageCtx.save();
          stageCtx.globalAlpha = blend;
          const tB = drawSceneByIndex(stageCtx, hi, cw, ch, hi === state.activeIdx ? state.localP : 0.08, now);
          stageCtx.restore();
          if (hi === state.activeIdx) telemetryText = tB;
        }
      }

      if (stageGLCanvas) {
        stageGLCanvas.style.opacity = glWeight.toFixed(3);
        if (useGL) {
          const glTel = renderBlackHoleGL(state.activeIdx === 1 ? state.localP : 0.5, now);
          if (state.activeIdx === 1 && glTel) telemetryText = glTel;
        }
      }

      if (stageTelemetry && telemetryText) {
        stageTelemetry.textContent = telemetryText;
      }
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
})();

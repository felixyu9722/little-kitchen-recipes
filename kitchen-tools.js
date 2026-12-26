// Felix Yu · Little Kitchen Team — 可爱厨师实时时钟 + 喵大厨随身工具箱
// 包含：1) 顶部可爱厨师日期时间  2) 多任务响铃倒计时器  3) 温度&烘焙单位换算  4) 烤盘面积换算(支持一键套用)  5) 屏幕常亮 Wake Lock
(function () {
  const CSS = `
    /* 1. 顶部可爱厨师日期时钟 */
    .chef-clock-widget {
      display: inline-flex;
      align-items: center;
      gap: 11px;
      background: #2F2823;
      border: 1.5px solid rgba(232, 173, 38, 0.55);
      border-radius: 14px;
      padding: 6px 14px 6px 10px;
      color: #FBF7F0;
      box-shadow: 0 4px 14px rgba(0, 0, 0, 0.28);
      user-select: none;
    }
    .chef-clock-icon {
      width: 38px;
      height: 38px;
      border-radius: 50%;
      background: linear-gradient(135deg, #F5C542, #D9921E);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 21px;
      box-shadow: inset 0 2px 4px rgba(255,255,255,0.45);
      animation: chefBob 3.2s ease-in-out infinite;
      flex-shrink: 0;
    }
    @keyframes chefBob {
      0%, 100% { transform: translateY(0) rotate(-3deg); }
      50% { transform: translateY(-2.5px) rotate(3deg); }
    }
    .chef-clock-meta {
      display: flex;
      flex-direction: column;
      line-height: 1.25;
    }
    .chef-clock-greet {
      font-size: 11.5px;
      color: #E8AD26;
      font-weight: 700;
      letter-spacing: 0.02em;
    }
    .chef-clock-main {
      display: flex;
      align-items: baseline;
      gap: 8px;
      flex-wrap: wrap;
    }
    .chef-clock-date {
      font-size: 12.5px;
      color: #E6DAC8;
      font-weight: 600;
    }
    .chef-clock-time {
      font-family: ui-monospace, "Cascadia Mono", Consolas, monospace;
      font-size: 16px;
      font-weight: 800;
      color: #FFFDF7;
      letter-spacing: 0.04em;
    }

    /* 2. 右下角悬浮喵大厨工具箱按钮（暖金蜂蜜色调，告别黑色） */
    .kt-fab {
      position: fixed;
      right: 22px;
      bottom: 22px;
      z-index: 9500;
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: linear-gradient(135deg, #F5C344 0%, #D98A1F 100%);
      color: #2A1C0E;
      border: 2.5px solid #FFF7E4;
      border-radius: 999px;
      padding: 11px 19px;
      font-size: 14px;
      font-weight: 800;
      cursor: pointer;
      box-shadow: 0 10px 26px rgba(185, 118, 22, 0.42), 0 3px 8px rgba(35, 30, 27, 0.18);
      transition: transform 0.2s ease, box-shadow 0.2s ease, filter 0.2s ease;
    }
    .kt-fab:hover {
      transform: translateY(-3px) scale(1.04);
      filter: brightness(1.04);
      box-shadow: 0 14px 32px rgba(185, 118, 22, 0.52), 0 4px 10px rgba(35, 30, 27, 0.22);
    }
    .kt-fab-badge {
      background: #C93B2B;
      color: #fff;
      font-family: ui-monospace, Consolas, monospace;
      font-size: 12px;
      padding: 2px 8px;
      border-radius: 999px;
      display: none;
    }
    .kt-fab-badge.show { display: inline-block; }

    /* 3. 悬浮工具箱抽屉面板 */
    .kt-panel {
      position: fixed;
      right: 22px;
      bottom: 82px;
      width: min(390px, calc(100vw - 28px));
      max-height: min(600px, calc(100vh - 110px));
      background: #FAF5EC;
      border: 2px solid #E8AD26;
      border-radius: 20px;
      box-shadow: 0 24px 60px rgba(24, 18, 14, 0.42);
      z-index: 9501;
      display: none;
      flex-direction: column;
      overflow: hidden;
      font-family: "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
      color: #26201C;
    }
    .kt-panel.open { display: flex; animation: ktSlideUp 0.22s ease-out; }
    @keyframes ktSlideUp {
      from { opacity: 0; transform: translateY(14px) scale(0.97); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    .kt-head {
      background: #231E1B;
      color: #FBF7F0;
      padding: 13px 16px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      border-bottom: 2px solid #E8AD26;
    }
    .kt-head-title {
      font-size: 15px;
      font-weight: 800;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .kt-head-actions {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .kt-awake-btn {
      border: 1px solid rgba(232, 173, 38, 0.55);
      background: #312A25;
      color: #E7DCCB;
      font-size: 11.5px;
      font-weight: 700;
      padding: 4px 9px;
      border-radius: 999px;
      cursor: pointer;
    }
    .kt-awake-btn.on {
      background: #4A7836;
      border-color: #6EA456;
      color: #fff;
    }
    .kt-close {
      border: none;
      background: transparent;
      color: #CFC3B4;
      font-size: 18px;
      cursor: pointer;
      padding: 2px 6px;
      line-height: 1;
    }
    .kt-close:hover { color: #E8AD26; }

    .kt-tabs {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      background: #EFE6D6;
      padding: 6px;
      gap: 6px;
      border-bottom: 1px solid #E3D6C1;
    }
    .kt-tab {
      border: none;
      background: transparent;
      padding: 8px 4px;
      border-radius: 10px;
      font-size: 12.5px;
      font-weight: 700;
      color: #6C5F54;
      cursor: pointer;
      transition: all 0.16s;
    }
    .kt-tab.active {
      background: #231E1B;
      color: #E8AD26;
      box-shadow: 0 3px 8px rgba(0, 0, 0, 0.15);
    }

    .kt-body {
      padding: 15px;
      overflow-y: auto;
      flex: 1;
    }
    .kt-pane { display: none; }
    .kt-pane.active { display: block; }

    /* 通用表单小控件 */
    .kt-card {
      background: #FFFFFF;
      border: 1px solid #E6DAC8;
      border-radius: 14px;
      padding: 13px;
      margin-bottom: 12px;
    }
    .kt-label {
      font-size: 12px;
      font-weight: 700;
      color: #6C5F54;
      margin-bottom: 6px;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .kt-row {
      display: flex;
      gap: 8px;
      align-items: center;
      margin-bottom: 8px;
    }
    .kt-input, .kt-select {
      width: 100%;
      padding: 8px 10px;
      border: 1.5px solid #DFD2BE;
      border-radius: 9px;
      font-size: 13.5px;
      color: #26201C;
      background: #FFFDF9;
      outline: none;
    }
    .kt-input:focus, .kt-select:focus { border-color: #B97B16; }

    .kt-presets {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 10px;
    }
    .kt-chip {
      border: 1px solid #DFD2BE;
      background: #FAF5EC;
      color: #4A3D33;
      padding: 5px 10px;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .kt-chip:hover {
      background: #E8AD26;
      border-color: #E8AD26;
      color: #231E1B;
    }
    .kt-btn {
      border: none;
      background: #231E1B;
      color: #E8AD26;
      font-size: 13px;
      font-weight: 700;
      padding: 8px 14px;
      border-radius: 10px;
      cursor: pointer;
      white-space: nowrap;
    }
    .kt-btn:hover { background: #9E6431; color: #fff; }
    .kt-btn-soft {
      border: 1px solid #D9C9B2;
      background: #F4EBDD;
      color: #26201C;
      font-size: 12px;
      font-weight: 700;
      padding: 5px 10px;
      border-radius: 8px;
      cursor: pointer;
    }
    .kt-btn-soft:hover { background: #E8AD26; border-color: #E8AD26; }

    /* 倒计时卡片 */
    .kt-timer-item {
      background: #FFFDF9;
      border: 1.5px solid #E6DAC8;
      border-radius: 13px;
      padding: 11px 12px;
      margin-bottom: 9px;
    }
    .kt-timer-item.done {
      border-color: #C93B2B;
      background: #FFF3F1;
      animation: ktRingPulse 0.8s ease-in-out infinite;
    }
    @keyframes ktRingPulse {
      0%, 100% { box-shadow: 0 0 0 0 rgba(201, 59, 43, 0.35); }
      50% { box-shadow: 0 0 0 6px rgba(201, 59, 43, 0); }
    }
    .kt-timer-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 6px;
    }
    .kt-timer-name { font-size: 13.5px; font-weight: 800; }
    .kt-timer-digits {
      font-family: ui-monospace, Consolas, monospace;
      font-size: 20px;
      font-weight: 800;
      color: #9E6431;
    }
    .kt-timer-item.done .kt-timer-digits { color: #C93B2B; }
    .kt-progress-track {
      height: 6px;
      background: #EDE3D3;
      border-radius: 999px;
      overflow: hidden;
      margin-bottom: 8px;
    }
    .kt-progress-bar {
      height: 100%;
      background: linear-gradient(90deg, #4A7836, #E8AD26);
      width: 100%;
      transition: width 0.4s linear;
    }
    .kt-timer-btns {
      display: flex;
      gap: 6px;
      justify-content: flex-end;
    }

    .kt-result-box {
      background: #EAF3E5;
      border: 1px solid #C8DEC0;
      color: #26421B;
      border-radius: 11px;
      padding: 10px 12px;
      font-size: 13.5px;
      font-weight: 700;
      text-align: center;
      margin-top: 8px;
    }
    .kt-note {
      font-size: 11.5px;
      color: #7D6E61;
      margin-top: 6px;
    }

    @media (max-width: 640px) {
      .chef-clock-widget {
        width: 100%;
        padding: 6px 12px 6px 8px;
        gap: 9px;
        border-radius: 12px;
        border-width: 1px;
        border-color: rgba(232, 173, 38, 0.3);
        background: rgba(255, 255, 255, 0.05);
        box-shadow: none;
      }
      .chef-clock-icon { width: 32px; height: 32px; font-size: 17px; }
      .chef-clock-meta { flex: 1; min-width: 0; }
      .chef-clock-greet { font-size: 11px; }
      .chef-clock-main {
        justify-content: space-between;
        flex-wrap: nowrap;
        gap: 8px;
      }
      .chef-clock-time { font-size: 14.5px; }
      .chef-clock-date { font-size: 11.5px; white-space: nowrap; }
      .kt-fab {
        right: 14px;
        bottom: calc(14px + env(safe-area-inset-bottom, 0px));
        padding: 8px 13px;
        font-size: 12.5px;
        border-width: 2px;
        box-shadow: 0 6px 18px rgba(185, 118, 22, 0.36), 0 2px 6px rgba(35, 30, 27, 0.16);
      }
      .kt-panel {
        right: 12px;
        bottom: calc(64px + env(safe-area-inset-bottom, 0px));
        width: calc(100vw - 24px);
        max-height: 76vh;
      }
    }

    /* 4. 食谱页：一键打印 & 分享按钮栏 */
    .recipe-quick-actions {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      margin-top: 14px;
    }
    .rqa-btn {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      border: 1.5px solid #DFD2BE;
      background: #FFFDF9;
      color: #26201C;
      font-size: 12.5px;
      font-weight: 700;
      padding: 6px 13px;
      border-radius: 999px;
      cursor: pointer;
      transition: all 0.16s;
    }
    .rqa-btn:hover {
      background: #E8AD26;
      border-color: #E8AD26;
      color: #231E1B;
    }

    /* 5. 纯净打印 / 输出 PDF 样式（完整版 + 简易 1 页厨房卡模式） */
    @media print {
      @page { margin: 12mm; size: A4; }
      body { background: #fff !important; color: #000 !important; font-size: 11pt !important; line-height: 1.5 !important; }
      .topbar, .kt-fab, .kt-panel, .bgm-player, .timer-btn, .recipe-quick-actions, .my-note-actions, .scaler-box, .ref-videos, footer {
        display: none !important;
      }
      .container { max-width: 100% !important; padding: 0 !important; }
      .layout { display: block !important; }
      .split-pane {
        max-height: none !important;
        overflow: visible !important;
        position: static !important;
        padding: 0 !important;
      }
      .hero, .card, .alert-card {
        box-shadow: none !important;
        border: 1px solid #ccc !important;
        padding: 12px 14px !important;
        margin-bottom: 12px !important;
        break-inside: avoid;
      }
      .mold-accordion { border: 1px solid #ccc !important; margin-bottom: 10px !important; }

      /* 简易厨房版（print-simple）：浓缩成 1 页 A4，只留标题 + 当前换算配料 + 简明步骤，去大图与长解说 */
      body.print-simple .hero {
        grid-template-columns: 1fr !important;
        padding: 8px 12px !important;
        margin-bottom: 10px !important;
        border: none !important;
        border-bottom: 2px solid #231E1B !important;
        border-radius: 0 !important;
      }
      body.print-simple .hero-img,
      body.print-simple .hero-desc,
      body.print-simple .hero-kicker,
      body.print-simple .tip-box,
      body.print-simple .note-banner,
      body.print-simple .mold-accordion,
      body.print-simple .my-note-wrap,
      body.print-simple .timeline-bar,
      body.print-simple table,
      body.print-simple .card:has(table),
      body.print-simple .card:has(.timeline-bar),
      body.print-simple .card:has(.ref-videos) {
        display: none !important;
      }
      body.print-simple .hero h1 { font-size: 18pt !important; margin-bottom: 2px !important; }
      body.print-simple .hero-en { font-size: 10pt !important; margin-bottom: 6px !important; }
      body.print-simple .stats { grid-template-columns: repeat(4, 1fr) !important; gap: 6px !important; }
      body.print-simple .stat { padding: 4px 6px !important; }
      body.print-simple .stat-label { font-size: 8.5pt !important; }
      body.print-simple .stat-val { font-size: 9.5pt !important; }
      body.print-simple .layout {
        display: grid !important;
        grid-template-columns: 36% 62% !important;
        gap: 12px !important;
        align-items: start !important;
      }
      body.print-simple .card,
      body.print-simple .alert-card {
        padding: 8px 10px !important;
        margin-bottom: 8px !important;
      }
      body.print-simple .card h2,
      body.print-simple .alert-card h2 { font-size: 12pt !important; margin-bottom: 6px !important; }
      body.print-simple .ing-item { padding: 3px 0 !important; font-size: 9.5pt !important; }
      body.print-simple .ing-name-en,
      body.print-simple .ing-alt-unit { font-size: 8pt !important; }
      body.print-simple .watchout-list { gap: 4px !important; }
      body.print-simple .watchout-list li { padding: 4px 7px !important; font-size: 8.8pt !important; }
      body.print-simple .step-card { padding: 6px 8px !important; margin-bottom: 6px !important; break-inside: avoid; }
      body.print-simple .step-title { font-size: 10.5pt !important; }
      body.print-simple .step-body { font-size: 9.2pt !important; margin-bottom: 0 !important; }
    }
  `;

  const styleEl = document.createElement("style");
  styleEl.textContent = CSS;
  document.head.appendChild(styleEl);

  /* =========================================================
   * 1. 可爱厨师实时日期时钟（自动挂载到 #chefClockMount）
   * ========================================================= */
  const clockMount = document.getElementById("chefClockMount");
  if (clockMount) {
    clockMount.innerHTML = `
      <div class="chef-clock-widget" title="Felix Yu · Little Kitchen 实时时钟">
        <div class="chef-clock-icon" id="chefClockIcon">👨‍🍳</div>
        <div class="chef-clock-meta">
          <div class="chef-clock-greet" id="chefClockGreet">小厨师开火啦</div>
          <div class="chef-clock-main">
            <span class="chef-clock-date" id="chefClockDate"></span>
            <span class="chef-clock-time" id="chefClockTime">00:00:00</span>
          </div>
        </div>
      </div>
    `;
    const iconEl = document.getElementById("chefClockIcon");
    const greetEl = document.getElementById("chefClockGreet");
    const dateEl = document.getElementById("chefClockDate");
    const timeEl = document.getElementById("chefClockTime");
    const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

    function updateChefClock() {
      const isEn = window.getKitchenLang && window.getKitchenLang() === "en";
      const now = new Date();
      const h = now.getHours();
      const m = String(now.getMinutes()).padStart(2, "0");
      const s = String(now.getSeconds()).padStart(2, "0");
      const hh = String(h).padStart(2, "0");

      let icon = "👨‍🍳";
      let greet = isEn ? "Little Chef Ready · Cook & Share" : "小厨师开工啦 · Cook & Share";
      if (h >= 5 && h < 11) { icon = "🥐"; greet = isEn ? "Good Morning · Baking Time" : "早安小厨师 · 烘焙好时光"; }
      else if (h >= 11 && h < 14) { icon = "🍳"; greet = isEn ? "Lunchtime · Kitchen Firing Up" : "午间开火 · 香气四溢"; }
      else if (h >= 14 && h < 17) { icon = "🧁"; greet = isEn ? "Afternoon Tea · Happy Baking" : "下午茶点 · 揉面放松中"; }
      else if (h >= 17 && h < 22) { icon = "🍲"; greet = isEn ? "Dinner Time · Warm & Cozy" : "晚餐飘香 · 暖胃时刻"; }
      else { icon = "🐱"; greet = isEn ? "Late Night · Cat Chef On Duty" : "深夜小厨房 · 喵大厨值班"; }

      iconEl.textContent = icon;
      greetEl.textContent = greet;
      if (isEn) {
        dateEl.textContent = now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
      } else {
        dateEl.textContent = `${now.getFullYear()}年${now.getMonth() + 1}月${now.getDate()}日 ${weekdays[now.getDay()]}`;
      }
      timeEl.textContent = `${hh}:${m}:${s}`;
    }
    updateChefClock();
    setInterval(updateChefClock, 1000);
    window.addEventListener("felix-lang-change", updateChefClock);
  }

  /* =========================================================
   * 2. Web Audio 清脆厨房叮铃铃音效（纯离线）
   * ========================================================= */
  function playKitchenBell() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const notes = [1046.5, 1318.5, 1568.0, 2093.0]; // C6 E6 G6 C7 清脆闹铃
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = freq;
        const start = ctx.currentTime + idx * 0.16;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.22, start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.55);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.58);
      });
    } catch (_) {}
  }
  window.playKitchenBell = playKitchenBell;

  /* =========================================================
   * 2.5 食谱页自动注入「📄 简易版打印/PDF」+「🖨️ 完整版打印/PDF」+「🔗 分享链接」
   * ========================================================= */
  const heroStats = document.querySelector(".hero .stats");
  if (heroStats) {
    const bar = document.createElement("div");
    bar.className = "recipe-quick-actions";
    bar.innerHTML = `
      <button type="button" class="rqa-btn" id="rqaPrintSimpleBtn" title="浓缩为 1 页 A4 简易厨房卡（打印窗选“另存为 PDF”即可输出 PDF）">📄 简易版打印 / PDF</button>
      <button type="button" class="rqa-btn" id="rqaPrintFullBtn" title="含成品图、模具建议、原理解说与替代食材（打印窗选“另存为 PDF”即可导出）">🖨️ 完整版打印 / PDF</button>
      <button type="button" class="rqa-btn" id="rqaShareBtn">🔗 分享链接 Share</button>
    `;
    heroStats.insertAdjacentElement("afterend", bar);

    function triggerPrint(isSimple) {
      document.body.classList.toggle("print-simple", isSimple);
      if (!isSimple) {
        document.querySelectorAll("details.mold-accordion").forEach(d => { d.open = true; });
      }
      const cleanup = () => {
        document.body.classList.remove("print-simple");
        window.removeEventListener("afterprint", cleanup);
      };
      window.addEventListener("afterprint", cleanup);
      window.print();
      setTimeout(cleanup, 1500);
    }

    document.getElementById("rqaPrintSimpleBtn").addEventListener("click", () => triggerPrint(true));
    document.getElementById("rqaPrintFullBtn").addEventListener("click", () => triggerPrint(false));

    const shareBtn = document.getElementById("rqaShareBtn");
    shareBtn.addEventListener("click", async () => {
      const shareData = {
        title: document.title,
        text: `推荐一道好做的食谱：${document.title}`,
        url: window.location.href
      };
      if (navigator.share) {
        try { await navigator.share(shareData); return; } catch (_) {}
      }
      try {
        await navigator.clipboard.writeText(window.location.href);
        shareBtn.textContent = "✅ 已复制链接！";
        setTimeout(() => { shareBtn.textContent = "🔗 分享链接 Share"; }, 2200);
      } catch (_) {
        prompt("请复制下方食谱链接分享给朋友：", window.location.href);
      }
    });
  }

  /* =========================================================
   * 3. 悬浮「喵大厨随身工具箱」DOM 挂载
   * ========================================================= */
  const fab = document.createElement("button");
  fab.className = "kt-fab";
  fab.type = "button";
  fab.innerHTML = `<span>🐾 小厨工具箱</span><span class="kt-fab-badge" id="ktFabBadge"></span>`;

  const panel = document.createElement("div");
  panel.className = "kt-panel";
  panel.innerHTML = `
    <div class="kt-head">
      <div class="kt-head-title">🍅 喵大厨随身工具箱</div>
      <div class="kt-head-actions">
        <button type="button" class="kt-awake-btn" id="ktAwakeBtn" title="做饭时防止屏幕自动熄灭">💡 防息屏: 关</button>
        <button type="button" class="kt-close" id="ktCloseBtn" aria-label="关闭">✕</button>
      </div>
    </div>

    <div class="kt-tabs">
      <button type="button" class="kt-tab active" data-pane="timer">⏱ 倒计时</button>
      <button type="button" class="kt-tab" data-pane="unit">⚖️ 单位换算</button>
      <button type="button" class="kt-tab" data-pane="pan">📐 烤盘换算</button>
    </div>

    <div class="kt-body">
      <!-- TAB 1: 可爱多任务倒计时器 -->
      <div class="kt-pane active" id="ktPane-timer">
        <div class="kt-card">
          <div class="kt-label">
            <span>新建厨房倒计时 · Chef Timer</span>
            <button type="button" class="kt-btn-soft" id="ktTestBell">🔊 试听铃声</button>
          </div>
          <div class="kt-row">
            <input class="kt-input" id="ktTimerLabel" type="text" placeholder="任务名（如：烤蒜、发酵、烘烤）" />
          </div>
          <div class="kt-row">
            <input class="kt-input" id="ktTimerMin" type="number" min="0" max="600" value="20" style="width:90px;text-align:center;font-weight:700;" />
            <span style="font-size:13px;font-weight:700;">分</span>
            <input class="kt-input" id="ktTimerSec" type="number" min="0" max="59" value="0" style="width:76px;text-align:center;font-weight:700;" />
            <span style="font-size:13px;font-weight:700;">秒</span>
            <button type="button" class="kt-btn" id="ktAddTimerBtn" style="margin-left:auto;">＋ 开始</button>
          </div>
          <div class="kt-presets" id="ktTimerPresets">
            <button type="button" class="kt-chip" data-min="5" data-name="快速提醒">5分</button>
            <button type="button" class="kt-chip" data-min="10" data-name="酵母激活">10分</button>
            <button type="button" class="kt-chip" data-min="15" data-name="最后松弛">15分</button>
            <button type="button" class="kt-chip" data-min="20" data-name="烤蒜/烘烤">20分</button>
            <button type="button" class="kt-chip" data-min="30" data-name="首次静置">30分</button>
            <button type="button" class="kt-chip" data-min="35" data-name="温暖发酵">35分</button>
          </div>
        </div>
        <div id="ktTimerList"></div>
      </div>

      <!-- TAB 2: 温度 & 烘焙单位换算 -->
      <div class="kt-pane" id="ktPane-unit">
        <div class="kt-card">
          <div class="kt-label"><span>🌡️ 烤箱温度互转 · Oven Temp</span></div>
          <div class="kt-row">
            <input class="kt-input" id="ktTempC" type="number" value="200" style="text-align:center;font-weight:700;" />
            <span style="font-weight:800;">°C</span>
            <span style="color:#9E6431;font-weight:800;">⇄</span>
            <input class="kt-input" id="ktTempF" type="number" value="392" style="text-align:center;font-weight:700;" />
            <span style="font-weight:800;">°F</span>
          </div>
          <div class="kt-presets" id="ktTempPresets">
            <button type="button" class="kt-chip" data-c="180">180°C</button>
            <button type="button" class="kt-chip" data-c="200">200°C 烤蒜</button>
            <button type="button" class="kt-chip" data-c="220">220°C</button>
            <button type="button" class="kt-chip" data-c="230">230°C 佛卡夏</button>
          </div>
        </div>

        <div class="kt-card">
          <div class="kt-label"><span>🥄 烘焙常用单位换算 · Baking Units</span></div>
          <div class="kt-row">
            <input class="kt-input" id="ktUnitVal" type="number" min="0" step="0.25" value="1" style="width:92px;font-weight:700;" />
            <select class="kt-select" id="ktUnitType">
              <option value="cup">杯 (US Cup · 240ml)</option>
              <option value="tbsp">汤匙 (tbsp · 15ml)</option>
              <option value="tsp">茶匙 (tsp · 5ml)</option>
              <option value="oz">盎司 (oz · 28.35g)</option>
            </select>
          </div>
          <div class="kt-row">
            <select class="kt-select" id="ktUnitIng">
              <option value="water">水 / 牛奶 (Water / Milk)</option>
              <option value="flour">中筋/高筋面粉 (Flour · ~125g/cup)</option>
              <option value="sugar">细砂糖 (Sugar · ~200g/cup)</option>
              <option value="oil">橄榄油 (Olive Oil · ~216g/cup)</option>
              <option value="butter">黄油 (Butter · ~227g/cup)</option>
            </select>
          </div>
          <div class="kt-result-box" id="ktUnitResult">1 cup 水 = 240 ml / 240 g</div>
        </div>
      </div>

      <!-- TAB 3: 烤盘/模具尺寸换算（含深度容积 & 底面积） -->
      <div class="kt-pane" id="ktPane-pan">
        <div class="kt-card">
          <div class="kt-label">
            <span>换算模式 · Calc Mode</span>
            <select class="kt-select" id="ktPanMode" style="width:auto;padding:4px 8px;font-size:11.5px;font-weight:700;">
              <option value="volume">📦 按容积（含深度）</option>
              <option value="area">📏 仅按底面积（同厚度）</option>
            </select>
          </div>

          <div class="kt-label" style="margin-top:8px;"><span>原配方烤盘/模具 · Original Pan (cm)</span></div>
          <div class="kt-row">
            <select class="kt-select" id="ktPanOrigShape" style="width:94px;flex-shrink:0;">
              <option value="rect">方/长盘</option>
              <option value="round">圆形模</option>
            </select>
            <input class="kt-input" id="ktPanOrigA" type="number" step="0.5" value="33" title="长或直径(cm)" placeholder="长/直径" />
            <span id="ktPanOrigX">×</span>
            <input class="kt-input" id="ktPanOrigB" type="number" step="0.5" value="23" title="宽(cm)" placeholder="宽" />
            <span>×</span>
            <input class="kt-input" id="ktPanOrigH" type="number" step="0.5" value="2.5" title="深度/高度(cm)" placeholder="深" />
          </div>

          <div class="kt-label" style="margin-top:10px;"><span>我家实际烤盘/模具 · My Pan (cm)</span></div>
          <div class="kt-row">
            <select class="kt-select" id="ktPanMyShape" style="width:94px;flex-shrink:0;">
              <option value="rect">方/长盘</option>
              <option value="round">圆形模</option>
            </select>
            <input class="kt-input" id="ktPanMyA" type="number" step="0.5" value="20" title="长或直径(cm)" placeholder="长/直径" />
            <span id="ktPanMyX">×</span>
            <input class="kt-input" id="ktPanMyB" type="number" step="0.5" value="20" title="宽(cm)" placeholder="宽" />
            <span>×</span>
            <input class="kt-input" id="ktPanMyH" type="number" step="0.5" value="5" title="深度/高度(cm)" placeholder="深" />
          </div>

          <div class="kt-presets" id="ktPanPresets" style="margin-top:8px;">
            <button type="button" class="kt-chip" data-shape="rect" data-a="33" data-b="23" data-h="2.5">33×23×2.5 浅盘</button>
            <button type="button" class="kt-chip" data-shape="rect" data-a="20" data-b="20" data-h="5">20×20×5 方模</button>
            <button type="button" class="kt-chip" data-shape="round" data-a="20" data-b="20" data-h="7">8寸圆模 20×7</button>
            <button type="button" class="kt-chip" data-shape="round" data-a="15" data-b="15" data-h="7">6寸圆模 15×7</button>
            <button type="button" class="kt-chip" data-shape="rect" data-a="20" data-b="10" data-h="7">磅蛋糕 20×10×7</button>
          </div>

          <div class="kt-result-box" id="ktPanResult">容积倍率：1.05×</div>
          <div id="ktPanApplyWrap" style="margin-top:10px;text-align:center;display:none;">
            <button type="button" class="kt-btn" id="ktPanApplyBtn">✨ 一键套用到本页配方</button>
          </div>
          <div class="kt-note" id="ktPanNote">提示：容积 = 长×宽×深（或 πr²×高），可精准换算不同深度的烤盘与蛋糕模；点击上方预设可快速填入“我家烤盘”。</div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(fab);
  document.body.appendChild(panel);

  /* 展开/收起 & Tab 切换 */
  fab.addEventListener("click", () => panel.classList.toggle("open"));
  document.getElementById("ktCloseBtn").addEventListener("click", () => panel.classList.remove("open"));
  panel.querySelectorAll(".kt-tab").forEach(tab => {
    tab.addEventListener("click", () => {
      panel.querySelectorAll(".kt-tab").forEach(t => t.classList.toggle("active", t === tab));
      panel.querySelectorAll(".kt-pane").forEach(p => p.classList.toggle("active", p.id === "ktPane-" + tab.dataset.pane));
    });
  });

  /* =========================================================
   * 4. 屏幕常亮 Wake Lock
   * ========================================================= */
  let wakeLock = null;
  const awakeBtn = document.getElementById("ktAwakeBtn");
  awakeBtn.addEventListener("click", async () => {
    if (wakeLock) {
      try { await wakeLock.release(); } catch (_) {}
      wakeLock = null;
      awakeBtn.classList.remove("on");
      awakeBtn.textContent = "💡 防息屏: 关";
      return;
    }
    if (!("wakeLock" in navigator)) {
      awakeBtn.textContent = "💡 浏览器不支持";
      setTimeout(() => { awakeBtn.textContent = "💡 防息屏: 关"; }, 2200);
      return;
    }
    try {
      wakeLock = await navigator.wakeLock.request("screen");
      awakeBtn.classList.add("on");
      awakeBtn.textContent = "💡 防息屏: 开";
      wakeLock.addEventListener("release", () => {
        wakeLock = null;
        awakeBtn.classList.remove("on");
        awakeBtn.textContent = "💡 防息屏: 关";
      });
    } catch (_) {
      awakeBtn.textContent = "💡 需手动开启";
      setTimeout(() => { awakeBtn.textContent = "💡 防息屏: 关"; }, 2000);
    }
  });

  /* =========================================================
   * 5. 多任务倒计时器逻辑
   * ========================================================= */
  let timers = [];
  let timerIdSeq = 1;
  const timerListEl = document.getElementById("ktTimerList");
  const fabBadge = document.getElementById("ktFabBadge");

  function fmtSec(total) {
    const m = String(Math.floor(total / 60)).padStart(2, "0");
    const s = String(total % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  function renderTimers() {
    const activeRunning = timers.filter(t => t.running && t.remaining > 0).sort((a, b) => a.remaining - b.remaining);
    if (activeRunning.length > 0) {
      fabBadge.textContent = `⏳ ${fmtSec(activeRunning[0].remaining)}`;
      fabBadge.classList.add("show");
    } else if (timers.some(t => t.done)) {
      fabBadge.textContent = "🔔 时间到!";
      fabBadge.classList.add("show");
    } else {
      fabBadge.classList.remove("show");
    }

    if (!timers.length) {
      timerListEl.innerHTML = `<div class="kt-note" style="text-align:center;padding:10px 0;">还没有运行中的计时器，点上方快捷分钟数即可开始 🍅</div>`;
      return;
    }

    timerListEl.innerHTML = timers.map(t => {
      const pct = t.total > 0 ? Math.max(0, (t.remaining / t.total) * 100) : 0;
      return `
        <div class="kt-timer-item ${t.done ? "done" : ""}" data-id="${t.id}">
          <div class="kt-timer-top">
            <span class="kt-timer-name">${t.done ? "🔔 " : "🍅 "}${t.name}</span>
            <span class="kt-timer-digits">${t.done ? "00:00" : fmtSec(t.remaining)}</span>
          </div>
          <div class="kt-progress-track">
            <div class="kt-progress-bar" style="width:${pct.toFixed(1)}%"></div>
          </div>
          <div class="kt-timer-btns">
            ${t.done ? "" : `<button type="button" class="kt-btn-soft" data-act="toggle">${t.running ? "⏸ 暂停" : "▶ 继续"}</button>`}
            <button type="button" class="kt-btn-soft" data-act="reset">↺ 重置</button>
            <button type="button" class="kt-btn-soft" data-act="del">✕ 删除</button>
          </div>
        </div>
      `;
    }).join("");

    timerListEl.querySelectorAll(".kt-timer-item").forEach(card => {
      const id = Number(card.dataset.id);
      const t = timers.find(x => x.id === id);
      if (!t) return;
      card.querySelectorAll("button").forEach(btn => {
        btn.addEventListener("click", () => {
          const act = btn.dataset.act;
          if (act === "toggle") t.running = !t.running;
          if (act === "reset") { t.remaining = t.total; t.done = false; t.running = true; }
          if (act === "del") timers = timers.filter(x => x.id !== id);
          renderTimers();
        });
      });
    });
  }

  function addTimer(name, mins, secs) {
    const total = Math.max(1, Math.round(mins * 60 + secs));
    timers.unshift({
      id: timerIdSeq++,
      name: name || `小厨计时 #${timerIdSeq - 1}`,
      total,
      remaining: total,
      running: true,
      done: false
    });
    renderTimers();
  }

  setInterval(() => {
    let changed = false;
    timers.forEach(t => {
      if (t.running && !t.done) {
        t.remaining = Math.max(0, t.remaining - 1);
        changed = true;
        if (t.remaining === 0) {
          t.running = false;
          t.done = true;
          playKitchenBell();
        }
      }
    });
    if (changed) renderTimers();
  }, 1000);

  document.getElementById("ktAddTimerBtn").addEventListener("click", () => {
    const label = document.getElementById("ktTimerLabel").value.trim();
    const m = Number(document.getElementById("ktTimerMin").value) || 0;
    const s = Number(document.getElementById("ktTimerSec").value) || 0;
    if (m <= 0 && s <= 0) return;
    addTimer(label || `${m} 分钟提醒`, m, s);
    document.getElementById("ktTimerLabel").value = "";
  });

  document.getElementById("ktTimerPresets").querySelectorAll(".kt-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      addTimer(chip.dataset.name, Number(chip.dataset.min), 0);
    });
  });

  document.getElementById("ktTestBell").addEventListener("click", playKitchenBell);
  renderTimers();

  /* =========================================================
   * 6. 温度 & 烘焙单位换算
   * ========================================================= */
  const tempC = document.getElementById("ktTempC");
  const tempF = document.getElementById("ktTempF");
  tempC.addEventListener("input", () => {
    const c = parseFloat(tempC.value);
    if (!isNaN(c)) tempF.value = Math.round(c * 9 / 5 + 32);
  });
  tempF.addEventListener("input", () => {
    const f = parseFloat(tempF.value);
    if (!isNaN(f)) tempC.value = Math.round((f - 32) * 5 / 9);
  });
  document.getElementById("ktTempPresets").querySelectorAll(".kt-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      const c = Number(chip.dataset.c);
      tempC.value = c;
      tempF.value = Math.round(c * 9 / 5 + 32);
    });
  });

  const unitVal = document.getElementById("ktUnitVal");
  const unitType = document.getElementById("ktUnitType");
  const unitIng = document.getElementById("ktUnitIng");
  const unitRes = document.getElementById("ktUnitResult");

  const DENSITY = { water: 1.0, flour: 125 / 240, sugar: 200 / 240, oil: 216 / 240, butter: 227 / 240 };
  const ML_MAP = { cup: 240, tbsp: 15, tsp: 5 };

  function updateUnitCalc() {
    const v = Math.max(0, parseFloat(unitVal.value) || 0);
    const u = unitType.value;
    const ing = unitIng.value;
    if (u === "oz") {
      const g = v * 28.3495;
      unitRes.textContent = `${v} oz ≈ ${g.toFixed(1)} g`;
      return;
    }
    const ml = v * ML_MAP[u];
    const g = ml * DENSITY[ing];
    unitRes.textContent = `${v} ${u} ≈ ${Math.round(ml)} ml / 约 ${g.toFixed(1)} g`;
  }
  [unitVal, unitType, unitIng].forEach(el => el.addEventListener("input", updateUnitCalc));
  updateUnitCalc();

  /* =========================================================
   * 7. 烤盘/模具尺寸换算（支持长×宽×深容积 + 底面积 + 快捷预设 + 自动识别本页基准粉量）
   * ========================================================= */
  const panMode = document.getElementById("ktPanMode");
  const oShape = document.getElementById("ktPanOrigShape");
  const oA = document.getElementById("ktPanOrigA");
  const oB = document.getElementById("ktPanOrigB");
  const oH = document.getElementById("ktPanOrigH");
  const oX = document.getElementById("ktPanOrigX");
  const mShape = document.getElementById("ktPanMyShape");
  const mA = document.getElementById("ktPanMyA");
  const mB = document.getElementById("ktPanMyB");
  const mH = document.getElementById("ktPanMyH");
  const mX = document.getElementById("ktPanMyX");
  const panRes = document.getElementById("ktPanResult");
  const panNote = document.getElementById("ktPanNote");
  const applyWrap = document.getElementById("ktPanApplyWrap");
  const applyBtn = document.getElementById("ktPanApplyBtn");
  const pageFlourInput = document.getElementById("flourInput");

  // 自动读取当前食谱页的基准面粉克数（如佛卡夏 500g、杂果蛋糕 250g、潘娜托尼 300g）
  const baseFlourForPan = pageFlourInput ? (Number(pageFlourInput.defaultValue || pageFlourInput.value) || 500) : 500;
  let lastSuggestedFlour = baseFlourForPan;

  function calcArea(shape, a, b) {
    if (shape === "round") return Math.PI * Math.pow(a / 2, 2);
    return a * b;
  }

  function updatePanCalc() {
    oB.style.display = oShape.value === "round" ? "none" : "block";
    oX.style.display = oShape.value === "round" ? "none" : "inline";
    mB.style.display = mShape.value === "round" ? "none" : "block";
    mX.style.display = mShape.value === "round" ? "none" : "inline";

    const useVol = panMode.value === "volume";
    const h1 = Math.max(0.5, parseFloat(oH.value) || 1);
    const h2 = Math.max(0.5, parseFloat(mH.value) || 1);

    const a1 = calcArea(oShape.value, parseFloat(oA.value) || 1, parseFloat(oB.value) || 1);
    const a2 = calcArea(mShape.value, parseFloat(mA.value) || 1, parseFloat(mB.value) || 1);

    const m1 = useVol ? (a1 * h1) : a1;
    const m2 = useVol ? (a2 * h2) : a2;
    const ratio = m2 / Math.max(1, m1);

    lastSuggestedFlour = Math.max(50, Math.round((baseFlourForPan * ratio) / 5) * 5);

    if (useVol) {
      panRes.innerHTML = `容积倍率：<strong>${ratio.toFixed(2)}×</strong>（${Math.round(m1)}ml → ${Math.round(m2)}ml）<br/>基准 ${baseFlourForPan}g → 建议 <strong>${lastSuggestedFlour}g</strong> 面粉`;
      panNote.textContent = "提示：已按容积（长×宽×深 / πr²×高）换算，适合不同深度的烤盘与蛋糕模；点击预设可快填“我家烤盘”。";
    } else {
      panRes.innerHTML = `底面积倍率：<strong>${ratio.toFixed(2)}×</strong><br/>基准 ${baseFlourForPan}g → 建议 <strong>${lastSuggestedFlour}g</strong> 面粉`;
      panNote.textContent = "提示：仅按底面积换算（忽略深度），适合烤佛卡夏/披萨等需要保持原厚度的配方。";
    }
    if (pageFlourInput) applyWrap.style.display = "block";
  }

  [panMode, oShape, oA, oB, oH, mShape, mA, mB, mH].forEach(el => el.addEventListener("input", updatePanCalc));

  document.getElementById("ktPanPresets").querySelectorAll(".kt-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      mShape.value = chip.dataset.shape;
      mA.value = chip.dataset.a;
      mB.value = chip.dataset.b;
      mH.value = chip.dataset.h;
      updatePanCalc();
    });
  });

  if (applyBtn && pageFlourInput) {
    applyBtn.addEventListener("click", () => {
      pageFlourInput.value = lastSuggestedFlour;
      pageFlourInput.dispatchEvent(new Event("input", { bubbles: true }));
      panel.classList.remove("open");
    });
  }
  updatePanCalc();
})();

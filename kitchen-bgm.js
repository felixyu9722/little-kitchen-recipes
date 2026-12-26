// Felix Yu · Little Kitchen Team — 左下角自动播放背景音乐播放器（4 首循环 + 跨页续播）
(function () {
  const scriptSrc = (document.currentScript && document.currentScript.src) || "";
  const baseUrl = scriptSrc ? scriptSrc.replace(/[^/\\]+$/, "") : "";

  const PLAYLIST = [
    { title: "Morning at the Bakery",  zh: "清晨烘焙坊", file: "assets/audio/morning-at-the-bakery.mp3" },
    { title: "Sweet Morning Pastries", zh: "甜蜜早安点心", file: "assets/audio/sweet-morning-pastries.mp3" },
    { title: "Golden-Afternoon Calm",  zh: "金色午后时光", file: "assets/audio/golden-afternoon-calm.mp3" },
    { title: "Fireside Winter",        zh: "炉火冬日暖歌", file: "assets/audio/fireside-winter.mp3" }
  ];

  const STORAGE_KEY = "felix_kitchen_bgm_state_v1";
  const DEFAULT_VOL = 0.16;

  const CSS = `
    .bgm-player {
      position: fixed;
      left: 20px;
      bottom: 20px;
      z-index: 9490;
      display: inline-flex;
      align-items: center;
      gap: 9px;
      background: rgba(255, 250, 240, 0.95);
      backdrop-filter: blur(8px);
      border: 2px solid #E8AD26;
      border-radius: 999px;
      padding: 6px 12px 6px 7px;
      box-shadow: 0 10px 26px rgba(35, 30, 27, 0.18), 0 2px 6px rgba(232, 173, 38, 0.25);
      font-family: "PingFang SC", "Microsoft YaHei", system-ui, sans-serif;
      color: #26201C;
      user-select: none;
      max-width: calc(100vw - 175px);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .bgm-player:hover {
      transform: translateY(-2px);
      box-shadow: 0 14px 32px rgba(35, 30, 27, 0.24);
    }
    .bgm-disc {
      width: 34px;
      height: 34px;
      border-radius: 50%;
      background: radial-gradient(circle at center, #FAF5EC 0 22%, #231E1B 23% 44%, #3D332B 45% 78%, #E8AD26 79% 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 14px;
      flex-shrink: 0;
      cursor: pointer;
      border: 1.5px solid #D9921E;
    }
    .bgm-player.playing .bgm-disc {
      animation: bgmSpin 7s linear infinite;
    }
    @keyframes bgmSpin {
      from { transform: rotate(0deg); }
      to   { transform: rotate(360deg); }
    }
    .bgm-info {
      display: flex;
      flex-direction: column;
      line-height: 1.2;
      min-width: 0;
      max-width: 148px;
    }
    .bgm-title {
      font-size: 12px;
      font-weight: 800;
      color: #26201C;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bgm-sub {
      font-size: 10.5px;
      font-weight: 600;
      color: #9E6431;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .bgm-player.waiting .bgm-sub {
      color: #C93B2B;
      animation: bgmPulse 1.6s ease-in-out infinite;
    }
    @keyframes bgmPulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.45; }
    }
    .bgm-controls {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      flex-shrink: 0;
    }
    .bgm-btn {
      width: 28px;
      height: 28px;
      border-radius: 50%;
      border: 1px solid #E5D4B8;
      background: #FFFDF9;
      color: #26201C;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      transition: background 0.16s, border-color 0.16s, transform 0.12s;
    }
    .bgm-btn:hover {
      background: #E8AD26;
      border-color: #E8AD26;
      color: #231E1B;
      transform: scale(1.06);
    }
    .bgm-btn.primary {
      background: linear-gradient(135deg, #F5C344, #D98A1F);
      border-color: #D98A1F;
      color: #261A0E;
    }
    @media (max-width: 640px) {
      .bgm-player {
        left: 12px;
        bottom: 14px;
        padding: 5px 9px 5px 6px;
        gap: 6px;
        max-width: calc(100vw - 148px);
      }
      .bgm-disc { width: 30px; height: 30px; font-size: 12px; }
      .bgm-info { max-width: 96px; }
      .bgm-title { font-size: 11px; }
      .bgm-sub { font-size: 10px; }
      .bgm-btn { width: 25px; height: 25px; font-size: 11px; }
      .bgm-btn-mute { display: none; }
    }
    @media print {
      .bgm-player { display: none !important; }
    }
  `;

  const styleEl = document.createElement("style");
  styleEl.textContent = CSS;
  document.head.appendChild(styleEl);

  // 读取跨页状态
  let state = { index: 0, time: 0, pausedByUser: false, muted: false };
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (saved && typeof saved.index === "number") {
      state.index = ((saved.index % PLAYLIST.length) + PLAYLIST.length) % PLAYLIST.length;
      state.time = Number(saved.time) || 0;
      state.pausedByUser = Boolean(saved.pausedByUser);
      state.muted = Boolean(saved.muted);
    }
  } catch (_) {}

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        index: state.index,
        time: audio.currentTime || 0,
        pausedByUser: state.pausedByUser,
        muted: state.muted
      }));
    } catch (_) {}
  }

  const audio = new Audio();
  audio.preload = "auto";
  audio.volume = DEFAULT_VOL;
  audio.muted = state.muted;

  const widget = document.createElement("div");
  widget.className = "bgm-player";
  widget.innerHTML = `
    <div class="bgm-disc" id="bgmDisc" title="点击播放/暂停背景音乐">🎵</div>
    <div class="bgm-info">
      <div class="bgm-title" id="bgmTitle"></div>
      <div class="bgm-sub" id="bgmSub"></div>
    </div>
    <div class="bgm-controls">
      <button type="button" class="bgm-btn primary" id="bgmPlayBtn" title="播放/暂停">▶</button>
      <button type="button" class="bgm-btn" id="bgmNextBtn" title="下一首">⏭</button>
      <button type="button" class="bgm-btn bgm-btn-mute" id="bgmMuteBtn" title="静音/取消静音">🔊</button>
    </div>
  `;
  document.body.appendChild(widget);

  const discEl = document.getElementById("bgmDisc");
  const titleEl = document.getElementById("bgmTitle");
  const subEl = document.getElementById("bgmSub");
  const playBtn = document.getElementById("bgmPlayBtn");
  const nextBtn = document.getElementById("bgmNextBtn");
  const muteBtn = document.getElementById("bgmMuteBtn");

  let fadeTimer = null;
  let waitingForGesture = false;

  function fadeInVolume(targetVol) {
    clearInterval(fadeTimer);
    audio.volume = 0.02;
    fadeTimer = setInterval(() => {
      if (audio.paused) { clearInterval(fadeTimer); return; }
      const next = Math.min(targetVol, audio.volume + 0.02);
      audio.volume = next;
      if (next >= targetVol) clearInterval(fadeTimer);
    }, 65);
  }

  function updateUI() {
    const isEn = window.getKitchenLang && window.getKitchenLang() === "en";
    const track = PLAYLIST[state.index];
    titleEl.textContent = `${state.index + 1}/${PLAYLIST.length} ${isEn ? track.title : track.zh}`;
    titleEl.title = track.title;

    if (!audio.paused) {
      widget.classList.add("playing");
      widget.classList.remove("waiting");
      playBtn.textContent = "⏸";
      subEl.textContent = isEn ? "Playing · Bakery BGM" : track.title;
    } else if (waitingForGesture && !state.pausedByUser) {
      widget.classList.remove("playing");
      widget.classList.add("waiting");
      playBtn.textContent = "▶";
      subEl.textContent = isEn ? "Tap anywhere for music" : "轻触任意处开启音乐";
    } else {
      widget.classList.remove("playing", "waiting");
      playBtn.textContent = "▶";
      subEl.textContent = isEn ? "Paused · Click to play" : "已暂停 · 点击播放";
    }
    muteBtn.textContent = audio.muted ? "🔇" : "🔊";
  }
  window.addEventListener("felix-lang-change", updateUI);

  function loadTrack(idx, seekSec) {
    state.index = ((idx % PLAYLIST.length) + PLAYLIST.length) % PLAYLIST.length;
    const track = PLAYLIST[state.index];
    audio.src = baseUrl + track.file;
    if (seekSec > 0) {
      audio.addEventListener("loadedmetadata", function onMeta() {
        audio.removeEventListener("loadedmetadata", onMeta);
        if (seekSec < audio.duration - 2) {
          try { audio.currentTime = seekSec; } catch (_) {}
        }
      });
    }
    updateUI();
  }

  function tryPlay(withFade) {
    const p = audio.play();
    if (p && typeof p.then === "function") {
      p.then(() => {
        waitingForGesture = false;
        if (withFade && !audio.muted) fadeInVolume(DEFAULT_VOL);
        updateUI();
      }).catch(() => {
        // 浏览器拦截了自动播放，等待用户首次点击/触控后自动启动
        waitingForGesture = true;
        updateUI();
      });
    }
  }

  function togglePlay() {
    if (audio.paused) {
      state.pausedByUser = false;
      waitingForGesture = false;
      tryPlay(true);
    } else {
      state.pausedByUser = true;
      audio.pause();
      updateUI();
    }
    saveState();
  }

  function nextTrack() {
    state.pausedByUser = false;
    state.time = 0;
    loadTrack(state.index + 1, 0);
    tryPlay(true);
    saveState();
  }

  playBtn.addEventListener("click", (e) => { e.stopPropagation(); togglePlay(); });
  discEl.addEventListener("click", (e) => { e.stopPropagation(); togglePlay(); });
  nextBtn.addEventListener("click", (e) => { e.stopPropagation(); nextTrack(); });
  muteBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    audio.muted = !audio.muted;
    state.muted = audio.muted;
    updateUI();
    saveState();
  });

  // 播完自动切换下一首循环
  audio.addEventListener("ended", () => {
    state.time = 0;
    loadTrack(state.index + 1, 0);
    tryPlay(false);
    saveState();
  });

  // 每 3 秒与离开页面前保存进度，实现切页无缝续播
  setInterval(() => { if (!audio.paused) saveState(); }, 3000);
  window.addEventListener("beforeunload", saveState);

  // 若浏览器阻止首次自动播放，监听首次任意点击/按键立即淡入开启
  function unlockOnFirstGesture() {
    if (waitingForGesture && !state.pausedByUser && audio.paused) {
      tryPlay(true);
    }
    if (!audio.paused || state.pausedByUser) {
      document.removeEventListener("pointerdown", unlockOnFirstGesture, true);
      document.removeEventListener("keydown", unlockOnFirstGesture, true);
    }
  }
  document.addEventListener("pointerdown", unlockOnFirstGesture, true);
  document.addEventListener("keydown", unlockOnFirstGesture, true);

  // 初始化并尝试自动播放
  loadTrack(state.index, state.time);
  if (!state.pausedByUser) {
    tryPlay(true);
  } else {
    updateUI();
  }
})();

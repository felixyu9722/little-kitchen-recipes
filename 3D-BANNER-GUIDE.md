# 双层 3D 视差横幅 + 点击漂浮图标特效 · 复用手册

> 本套效果已同步注册为你的 Antigravity 全局技能：`3d-parallax-banner`（`C:\Users\GOH\.gemini\config\skills\3d-parallax-banner\SKILL.md`）。  
> 以后在任何新项目里，直接对 Antigravity 说 **“用 3d-parallax-banner 技能给这个页面加 3D 横幅”** 即可自动套用；也可以直接从本文件手动复制代码到任意 HTML 页面。

---

## 一、素材准备清单
1. **无文字背景图**：宽幅横图（建议比例 `2.4:1` ~ `2.7:1`，如 `Warmly Lit Culinary Kitchen Countertop.png`）。
2. **透明底前景立体字/标题图**：带透明通道的 PNG（如 `Felix Yu Little Kitchen Logo.png`）。
3. **（可选）左下角悬浮品牌头像**：方形或竖版头像图（如 `Felix Yu’s Cat Chef Kitchen.png`）。

---

## 二、3D 视差横幅完整代码（直接复制可用）

### 1. HTML
```html
<section class="banner-section">
  <div class="banner-stage">
    <div class="banner-3d" id="banner3D">
      <div class="banner-bg"></div>
      <div class="banner-vignette"></div>
      <img class="banner-logo-3d" src="你的透明底立体标题.png" alt="3D Title" />
    </div>
    <!-- 可选：左下角悬浮圆形 Logo -->
    <div class="banner-logo-badge" title="Brand Logo">
      <img src="你的头像Logo.png" alt="Brand Logo" />
    </div>
  </div>
</section>
```

### 2. CSS
```css
.banner-stage {
  max-width: 1120px;
  margin: 0 auto;
  position: relative;
  perspective: 1100px;
}

.banner-3d {
  position: relative;
  width: 100%;
  aspect-ratio: 2.65 / 1;
  min-height: 220px;
  max-height: 390px;
  border-radius: 20px;
  overflow: hidden;
  border: 2px solid rgba(232, 173, 38, 0.5);
  box-shadow: 0 22px 48px rgba(0, 0, 0, 0.48);
  background: #1A1512;
  transform-style: preserve-3d;
  transition: transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
  will-change: transform;
}

.banner-bg {
  position: absolute;
  inset: -4%;
  background: url("你的无字背景图.png") center/cover no-repeat;
  transform: translate3d(var(--bg-x, 0px), var(--bg-y, 0px), -20px) scale(1.06);
  transition: transform 0.22s ease-out;
  will-change: transform;
}

.banner-vignette {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    circle at var(--light-x, 50%) var(--light-y, 40%),
    rgba(255, 224, 150, 0.14) 0%,
    rgba(20, 14, 10, 0.18) 55%,
    rgba(16, 11, 8, 0.45) 100%
  );
  pointer-events: none;
}

.banner-logo-3d {
  position: absolute;
  width: 68%;
  max-width: 740px;
  top: 50%;
  left: 50%;
  transform: translate3d(calc(-50% + var(--fg-x, 0px)), calc(-50% + var(--fg-y, 0px)), 55px);
  filter:
    drop-shadow(var(--sh-x, 0px) var(--sh-y, 12px) 16px rgba(0, 0, 0, 0.68))
    drop-shadow(0 3px 6px rgba(0, 0, 0, 0.45));
  transition: transform 0.18s ease-out, filter 0.18s ease-out;
  pointer-events: none;
  user-select: none;
  will-change: transform, filter;
  animation: bannerFloat3D 4.8s ease-in-out infinite;
}

.banner-3d.is-tilting .banner-logo-3d {
  animation: none;
}

@keyframes bannerFloat3D {
  0%, 100% { transform: translate3d(-50%, -50%, 55px) scale(1); }
  50% { transform: translate3d(-50%, calc(-50% - 6px), 65px) scale(1.015); }
}

/* 可选：左下角悬浮圆形头像 */
.banner-logo-badge {
  position: absolute;
  left: 24px;
  bottom: -36px;
  width: 128px;
  height: 128px;
  border-radius: 50%;
  border: 4px solid #E8AD26;
  box-shadow: 0 12px 30px rgba(0, 0, 0, 0.55);
  overflow: hidden;
  background: #fff;
  z-index: 8;
  transition: transform 0.25s ease;
}

.banner-logo-badge:hover {
  transform: scale(1.06) rotate(-2deg);
}

.banner-logo-badge img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 18%;
  display: block;
}

@media (max-width: 720px) {
  .banner-3d { aspect-ratio: 16 / 8; min-height: 175px; }
  .banner-logo-3d { width: 82%; }
  .banner-logo-badge { width: 88px; height: 88px; left: 14px; bottom: -26px; border-width: 3px; }
}

@media (prefers-reduced-motion: reduce) {
  .banner-logo-3d { animation: none; }
}
```

### 3. JavaScript（3D 视差倾斜 + 光影跟随）
```js
(function () {
  const banner = document.getElementById("banner3D");
  if (!banner || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  banner.addEventListener("mousemove", (e) => {
    const rect = banner.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;

    banner.classList.add("is-tilting");
    banner.style.transform = `rotateX(${(-ny * 5.5).toFixed(2)}deg) rotateY(${(nx * 7).toFixed(2)}deg)`;
    banner.style.setProperty("--bg-x", `${(-nx * 18).toFixed(1)}px`);
    banner.style.setProperty("--bg-y", `${(-ny * 12).toFixed(1)}px`);
    banner.style.setProperty("--fg-x", `${(nx * 20).toFixed(1)}px`);
    banner.style.setProperty("--fg-y", `${(ny * 14).toFixed(1)}px`);
    banner.style.setProperty("--sh-x", `${(-nx * 16).toFixed(1)}px`);
    banner.style.setProperty("--sh-y", `${(12 - ny * 12).toFixed(1)}px`);
    banner.style.setProperty("--light-x", `${((nx + 0.5) * 100).toFixed(1)}%`);
    banner.style.setProperty("--light-y", `${((ny + 0.5) * 100).toFixed(1)}%`);
  });

  banner.addEventListener("mouseleave", () => {
    banner.classList.remove("is-tilting");
    banner.style.transform = "rotateX(0deg) rotateY(0deg)";
    banner.style.setProperty("--bg-x", "0px");
    banner.style.setProperty("--bg-y", "0px");
    banner.style.setProperty("--fg-x", "0px");
    banner.style.setProperty("--fg-y", "0px");
    banner.style.setProperty("--sh-x", "0px");
    banner.style.setProperty("--sh-y", "12px");
    banner.style.setProperty("--light-x", "50%");
    banner.style.setProperty("--light-y", "40%");
  });
})();
```

---

## 三、点击空白处弹出图标特效（可直接引用 `kitchen-fx.js`）
在任意页面 `</body>` 前引入：
```html
<script src="kitchen-fx.js"></script>
```
如需更换其他主题的漂浮图标，只需改 `kitchen-fx.js` 第一行数组：
- **厨房/烘焙主题**：`["🍳", "🔪", "🥄", "🥣", "🧂", "🥖", "🧄", "🌿", "🍅", "🔥", "🧁", "🐾"]`
- **咖啡/甜品主题**：`["☕", "🥐", "🍰", "🍪", "🍓", "✨"]`
- **东方水墨/节庆主题**：`["🏮", "🌸", "🎋", "✨", "🖌️", "🧧"]`

---

## 四、常用微调参数速查
| 想调整的效果 | 修改位置 | 建议值 |
|---|---|---|
| 前景标题大小 | `.banner-logo-3d { width }` | `60%` ~ `78%` |
| 3D 倾斜幅度 | JS `rotateX / rotateY` | 柔和 `3.5 / 4.5` · 标准 `5.5 / 7` · 强烈 `8 / 10` |
| 景深视差强度 | JS `--bg-x/y` 与 `--fg-x/y` | 保持正负号相反，数值越大层次越强 |
| 边框与暖光色调 | `.banner-3d` 边框 & `.banner-vignette` | 换成对应网站的主题色即可 |

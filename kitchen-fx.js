// Felix Yu · Little Kitchen Team — 点击空白处弹出厨房小工具动画特效
(function () {
  const KITCHEN_ITEMS = ["🍳", "🔪", "🥄", "🥣", "🧂", "🥖", "🧄", "🌿", "🍅", "🔥", "🧁", "🐾"];
  const INTERACTIVE_SELECTOR = "a, button, input, textarea, select, label, [role='button'], .kt-panel, .kt-fab, .chef-clock-widget, .bgm-player";

  const style = document.createElement("style");
  style.textContent = `
    .kitchen-pop-particle {
      position: fixed;
      left: 0;
      top: 0;
      pointer-events: none;
      user-select: none;
      z-index: 9999;
      font-size: 24px;
      line-height: 1;
      will-change: transform, opacity;
      filter: drop-shadow(0 3px 6px rgba(35, 30, 27, 0.22));
      animation: kitchenPopFloat 950ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes kitchenPopFloat {
      0% {
        opacity: 0;
        transform: translate(calc(var(--sx) - 50%), calc(var(--sy) - 50%)) scale(0.35) rotate(0deg);
      }
      18% {
        opacity: 1;
        transform: translate(calc(var(--sx) + var(--mx) * 0.35 - 50%), calc(var(--sy) + var(--my) * 0.45 - 50%)) scale(1.18) rotate(calc(var(--rot) * 0.45));
      }
      100% {
        opacity: 0;
        transform: translate(calc(var(--sx) + var(--mx) - 50%), calc(var(--sy) + var(--my) - 50%)) scale(0.85) rotate(var(--rot));
      }
    }
  `;
  document.head.appendChild(style);

  document.addEventListener("click", function (e) {
    if (e.target && e.target.closest && e.target.closest(INTERACTIVE_SELECTOR)) {
      return;
    }
    const count = 3 + Math.floor(Math.random() * 2); // 每次弹出 3~4 个厨房小工具
    for (let i = 0; i < count; i++) {
      const el = document.createElement("span");
      el.className = "kitchen-pop-particle";
      el.textContent = KITCHEN_ITEMS[Math.floor(Math.random() * KITCHEN_ITEMS.length)];

      const angle = (-Math.PI / 2) + (Math.random() - 0.5) * 1.9;
      const dist = 48 + Math.random() * 58;
      const mx = Math.cos(angle) * dist;
      const my = Math.sin(angle) * dist - 14;
      const rot = ((Math.random() - 0.5) * 56).toFixed(1) + "deg";
      const size = 20 + Math.floor(Math.random() * 10);

      el.style.fontSize = size + "px";
      el.style.setProperty("--sx", e.clientX + "px");
      el.style.setProperty("--sy", e.clientY + "px");
      el.style.setProperty("--mx", mx.toFixed(1) + "px");
      el.style.setProperty("--my", my.toFixed(1) + "px");
      el.style.setProperty("--rot", rot);
      el.style.animationDelay = (i * 35) + "ms";

      document.body.appendChild(el);
      el.addEventListener("animationend", () => el.remove(), { once: true });
    }
  });
})();

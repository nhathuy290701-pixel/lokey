(() => {
  /* 0. Danh sách Menu chuẩn dùng chung toàn site (URL sạch không đuôi .html) */
  const SITE_NAV_ITEMS = [
    { href: "./", nav: "home", label: "Trang chủ", shortLabel: "Home", icon: "✦" },
    { href: "trick", nav: "trick", label: "Trick", shortLabel: "Trick", icon: "⚡" },
    { href: "posts", nav: "posts", label: "Post", shortLabel: "Post", icon: "◈" },
    { href: "chat", nav: "chat", label: "Chat", shortLabel: "Chat", icon: "💬" }
  ];

  const page = document.body.dataset.page || "home";

  /* Cấu hình Firebase dùng chung cho Auth, Reactions & Chat */
  const firebaseConfig = {
    apiKey: "AIzaSyCAqY8s4Hnb_cgbKH4vdhK7NU-MjPzjUBk",
    authDomain: "lokey-chat.firebaseapp.com",
    databaseURL: "https://lokey-chat-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "lokey-chat",
    storageBucket: "lokey-chat.firebasestorage.app",
    messagingSenderId: "547725981640",
    appId: "1:547725981640:web:371f9064778af0633db2fd",
    measurementId: "G-W8WSRDJE74"
  };

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
  }

  /* Tự động chèn nền vũ trụ nếu trang chưa có */
  if (!document.querySelector(".space-bg")) {
    const spaceBg = document.createElement("div");
    spaceBg.className = "space-bg";
    spaceBg.setAttribute("aria-hidden", "true");
    spaceBg.innerHTML = `
      <span class="nebula neb-1"></span>
      <span class="nebula neb-2"></span>
      <span class="nebula neb-3"></span>
      <span class="starfield"></span>
    `;
    document.body.prepend(spaceBg);
  }

  /* Tự động dựng Header chuẩn nếu trang dùng <div id="appHeader"></div> */
  const headerMount = document.getElementById("appHeader");
  if (headerMount && !document.querySelector(".site-header")) {
    const navHtml = SITE_NAV_ITEMS.map(
      (item) => `<a href="${item.href}" class="nav-link" data-nav="${item.nav}">${item.label}</a>`
    ).join("");

    headerMount.outerHTML = `
      <header class="site-header">
        <div class="container nav-bar">
          <a href="./" class="brand" aria-label="LoKey Trang chủ">
            <span class="brand-dots" aria-hidden="true">
              <span></span><span></span><span></span>
            </span>
            <span class="brand-text">LoKey</span>
          </a>

          <div class="nav-right">
            <nav aria-label="Điều hướng chính">${navHtml}</nav>

            <div class="header-auth-slot" id="headerAuthSlot">
              <a href="login" class="header-login-btn" id="headerLoginBtn">Đăng nhập</a>
            </div>

            <button
              type="button"
              class="theme-switch"
              id="themeToggle"
              role="switch"
              aria-checked="false"
              aria-label="Chuyển chế độ giao diện sáng hoặc tối"
              title="Chuyển chế độ Tối / Sáng"
            >
              <span class="switch-track">
                <span class="switch-icon icon-moon" aria-hidden="true">🌙</span>
                <span class="switch-icon icon-sun" aria-hidden="true">☀️</span>
                <span class="switch-thumb"></span>
              </span>
            </button>
          </div>
        </div>
      </header>
    `;
  }

  /* Tự động dựng Footer chuẩn nếu trang dùng <div id="appFooter"></div> */
  const footerMount = document.getElementById("appFooter");
  if (footerMount && !document.querySelector(".site-footer")) {
    footerMount.outerHTML = `
      <footer class="site-footer">
        <div class="container">© 2026 LoKey — Sẵn sàng triển khai trên GitHub Pages</div>
      </footer>
    `;
  }

  /* Style chung cho Floating Reactions, Threaded Reply, @ Picker & Focus / Zen Mode */
  if (!document.getElementById("lokeyExtendedFeaturesStyle")) {
    const extStyle = document.createElement("style");
    extStyle.id = "lokeyExtendedFeaturesStyle";
    extStyle.textContent = `
      .lokey-float-layer {
        position: fixed;
        inset: 0;
        pointer-events: none;
        overflow: hidden;
        z-index: 120;
      }

      .lokey-floating-emoji {
        position: fixed;
        font-size: 22px;
        line-height: 1;
        will-change: transform, opacity;
        animation: lokeyFloatUp var(--dur, 1350ms) cubic-bezier(0.18, 0.85, 0.32, 1) forwards;
        filter: drop-shadow(0 6px 14px rgba(0, 0, 0, 0.35));
      }

      @keyframes lokeyFloatUp {
        0% {
          opacity: 0;
          transform: translate3d(-50%, 0, 0) scale(0.65) rotate(0deg);
        }
        16% {
          opacity: 1;
          transform: translate3d(calc(-50% + var(--drift-x, 0px) * 0.25), -24px, 0) scale(1.14) rotate(var(--rot, 8deg));
        }
        100% {
          opacity: 0;
          transform: translate3d(calc(-50% + var(--drift-x, 0px)), calc(-1 * var(--rise-y, 170px)), 0) scale(0.92) rotate(var(--rot, 14deg));
        }
      }

      .chat-msg {
        position: relative;
      }

      .chat-msg.is-highlighted {
        outline: 1px solid rgba(129, 140, 248, 0.75);
        box-shadow: 0 0 0 4px rgba(99, 102, 241, 0.16);
        transition: box-shadow 0.25s ease, outline-color 0.25s ease;
      }

      .chat-msg-head {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }

      .chat-reply-btn {
        margin-left: auto;
        border: 0;
        background: transparent;
        color: inherit;
        opacity: 0.62;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        padding: 2px 6px;
        border-radius: 6px;
        transition: opacity 0.16s ease, background-color 0.16s ease;
      }

      .chat-reply-btn:hover {
        opacity: 1;
        background: rgba(148, 163, 184, 0.16);
      }

      .chat-quote-box {
        margin-bottom: 6px;
        padding: 6px 10px;
        border-left: 2.5px solid rgba(129, 140, 248, 0.85);
        border-radius: 8px;
        background: rgba(15, 23, 42, 0.34);
        font-size: 12px;
        line-height: 1.35;
        cursor: pointer;
      }

      :root[data-theme="light"] .chat-quote-box {
        background: rgba(148, 163, 184, 0.14);
      }

      .chat-quote-author {
        font-weight: 700;
        margin-bottom: 2px;
        opacity: 0.9;
      }

      .chat-quote-text {
        opacity: 0.78;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .lokey-reply-composer-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 8px 12px;
        margin-bottom: 8px;
        border-radius: 12px;
        background: rgba(99, 102, 241, 0.14);
        border: 1px solid rgba(129, 140, 248, 0.32);
        font-size: 12px;
      }

      .lokey-reply-alert-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 9px 12px;
        margin-bottom: 8px;
        border-radius: 12px;
        background: rgba(56, 189, 248, 0.14);
        border: 1px solid rgba(56, 189, 248, 0.38);
        font-size: 12px;
        cursor: pointer;
      }

      .lokey-reply-composer-info {
        min-width: 0;
        flex: 1;
      }

      .lokey-reply-composer-label {
        font-weight: 700;
        color: #c7d2fe;
      }

      :root[data-theme="light"] .lokey-reply-composer-label {
        color: #3730a3;
      }

      .lokey-reply-composer-snippet {
        opacity: 0.78;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .lokey-reply-cancel-btn {
        border: 0;
        background: rgba(148, 163, 184, 0.18);
        color: inherit;
        border-radius: 8px;
        padding: 4px 8px;
        font-size: 11px;
        font-weight: 600;
        cursor: pointer;
        flex-shrink: 0;
      }

      .lokey-at-btn {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-width: 38px;
        height: 38px;
        padding: 0 10px;
        border-radius: 11px;
        border: 1px solid rgba(148, 163, 184, 0.28);
        background: rgba(15, 23, 42, 0.55);
        color: inherit;
        font-size: 15px;
        font-weight: 700;
        cursor: pointer;
        flex-shrink: 0;
        transition: transform 0.14s ease, border-color 0.18s ease, background-color 0.18s ease;
      }

      :root[data-theme="light"] .lokey-at-btn {
        background: rgba(255, 255, 255, 0.8);
      }

      .lokey-at-btn:hover {
        border-color: rgba(129, 140, 248, 0.6);
        transform: translateY(-1px);
      }

      .lokey-at-badge {
        position: absolute;
        top: -5px;
        right: -5px;
        min-width: 17px;
        height: 17px;
        padding: 0 4px;
        border-radius: 999px;
        background: #ef4444;
        color: #ffffff;
        font-size: 10px;
        font-weight: 700;
        line-height: 17px;
        text-align: center;
      }

      .lokey-at-popover {
        position: relative;
        margin-bottom: 8px;
        padding: 8px;
        border-radius: 12px;
        background: rgba(15, 23, 42, 0.92);
        border: 1px solid rgba(129, 140, 248, 0.36);
        backdrop-filter: blur(14px);
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        max-height: 150px;
        overflow-y: auto;
      }

      :root[data-theme="light"] .lokey-at-popover {
        background: rgba(255, 255, 255, 0.96);
      }

      .lokey-at-chip {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 5px 10px;
        border-radius: 999px;
        border: 1px solid rgba(148, 163, 184, 0.24);
        background: rgba(99, 102, 241, 0.14);
        color: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        max-width: 100%;
      }

      .lokey-at-chip span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        max-width: 210px;
      }

      .lokey-zen-toggle-btn {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        padding: 6px 12px;
        border-radius: 999px;
        border: 1px solid rgba(148, 163, 184, 0.28);
        background: rgba(15, 23, 42, 0.55);
        color: inherit;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        backdrop-filter: blur(10px);
        transition: transform 0.15s ease, background-color 0.2s ease, border-color 0.2s ease;
      }

      :root[data-theme="light"] .lokey-zen-toggle-btn {
        background: rgba(255, 255, 255, 0.75);
      }

      .lokey-zen-toggle-btn:hover {
        transform: translateY(-1px);
        border-color: rgba(129, 140, 248, 0.55);
      }

      body.lokey-zen-mode .site-header,
      body.lokey-zen-mode .site-footer,
      body.lokey-zen-mode .space-bg,
      body.lokey-zen-mode .lokey-bottom-bar {
        opacity: 0;
        pointer-events: none;
        visibility: hidden;
        transition: opacity 0.22s ease;
      }

      body.lokey-zen-mode {
        padding-top: 24px !important;
        padding-bottom: 48px !important;
      }

      body.lokey-zen-mode .container,
      body.lokey-zen-mode article,
      body.lokey-zen-mode main {
        max-width: 740px !important;
      }

      .lokey-zen-exit-float {
        position: fixed;
        right: 18px;
        bottom: 18px;
        z-index: 130;
        display: none;
      }

      body.lokey-zen-mode .lokey-zen-exit-float {
        display: inline-flex;
      }
    `;
    document.head.appendChild(extStyle);
  }

  const floatLayer = document.createElement("div");
  floatLayer.className = "lokey-float-layer";
  floatLayer.setAttribute("aria-hidden", "true");
  document.body.appendChild(floatLayer);

  function spawnFloatingEmoji(emoji, originEl, burstCount = 1) {
    if (!emoji) return;
    const rect = originEl ? originEl.getBoundingClientRect() : null;
    const baseX = rect ? rect.left + rect.width / 2 : window.innerWidth * 0.5;
    const baseY = rect ? rect.top + rect.height / 2 : window.innerHeight * 0.7;

    for (let i = 0; i < burstCount; i += 1) {
      const el = document.createElement("span");
      el.className = "lokey-floating-emoji";
      el.textContent = emoji;

      const jitterX = (Math.random() - 0.5) * (burstCount > 1 ? 46 : 16);
      const driftX = (Math.random() - 0.5) * 90;
      const riseY = 135 + Math.random() * 90;
      const rot = (Math.random() - 0.5) * 34;
      const dur = 1150 + Math.round(Math.random() * 450);

      el.style.left = `${(baseX + jitterX).toFixed(1)}px`;
      el.style.top = `${baseY.toFixed(1)}px`;
      el.style.setProperty("--drift-x", `${driftX.toFixed(1)}px`);
      el.style.setProperty("--rise-y", `${riseY.toFixed(0)}px`);
      el.style.setProperty("--rot", `${rot.toFixed(1)}deg`);
      el.style.setProperty("--dur", `${dur}ms`);

      floatLayer.appendChild(el);
      setTimeout(() => el.remove(), dur + 80);
    }
  }

  /* 0.5. Chế độ Mobile App-like: Bottom Navigation Bar + Cử chỉ vuốt một tay */
  function initMobileAppExperience() {
    if (!document.getElementById("lokeyMobileAppStyle")) {
      const styleEl = document.createElement("style");
      styleEl.id = "lokeyMobileAppStyle";
      styleEl.textContent = `
        .lokey-bottom-bar,
        .lokey-swipe-pill,
        .lokey-ptr-indicator {
          display: none;
        }

        @media (max-width: 768px) {
          body {
            padding-bottom: calc(74px + env(safe-area-inset-bottom, 0px)) !important;
            overscroll-behavior-y: contain;
          }

          .site-header .nav-right nav {
            display: none !important;
          }

          .site-footer {
            margin-bottom: 12px;
          }

          .lokey-bottom-bar {
            position: fixed;
            left: 12px;
            right: 12px;
            bottom: calc(10px + env(safe-area-inset-bottom, 0px));
            z-index: 90;
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 4px;
            padding: 6px;
            border-radius: 20px;
            background: rgba(13, 18, 32, 0.84);
            border: 1px solid rgba(148, 163, 184, 0.2);
            backdrop-filter: blur(18px) saturate(160%);
            -webkit-backdrop-filter: blur(18px) saturate(160%);
            box-shadow:
              0 14px 34px rgba(2, 6, 23, 0.55),
              inset 0 1px 0 rgba(255, 255, 255, 0.08);
          }

          :root[data-theme="light"] .lokey-bottom-bar {
            background: rgba(248, 251, 255, 0.88);
            border-color: rgba(100, 116, 139, 0.2);
            box-shadow:
              0 12px 28px rgba(15, 23, 42, 0.12),
              inset 0 1px 0 rgba(255, 255, 255, 0.8);
          }

          .lokey-bottom-item {
            position: relative;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 2px;
            min-height: 48px;
            border-radius: 14px;
            text-decoration: none;
            color: rgba(203, 213, 225, 0.72);
            font-size: 11px;
            font-weight: 600;
            letter-spacing: 0.01em;
            transition: transform 0.16s ease, color 0.2s ease, background-color 0.2s ease;
            -webkit-tap-highlight-color: transparent;
          }

          :root[data-theme="light"] .lokey-bottom-item {
            color: rgba(51, 65, 85, 0.72);
          }

          .lokey-bottom-item:active {
            transform: scale(0.93);
          }

          .lokey-bottom-icon {
            font-size: 16px;
            line-height: 1.1;
          }

          .lokey-bottom-item.is-active {
            color: #f8fafc;
            background: linear-gradient(135deg, rgba(99, 102, 241, 0.34), rgba(56, 189, 248, 0.22));
            box-shadow: inset 0 0 0 1px rgba(129, 140, 248, 0.42);
          }

          :root[data-theme="light"] .lokey-bottom-item.is-active {
            color: #1e293b;
            background: linear-gradient(135deg, rgba(99, 102, 241, 0.16), rgba(56, 189, 248, 0.18));
            box-shadow: inset 0 0 0 1px rgba(99, 102, 241, 0.32);
          }

          .lokey-swipe-pill {
            position: fixed;
            top: 50%;
            transform: translateY(-50%) scale(0.85);
            z-index: 95;
            display: flex;
            align-items: center;
            gap: 6px;
            padding: 8px 13px;
            border-radius: 999px;
            background: rgba(15, 23, 42, 0.88);
            border: 1px solid rgba(129, 140, 248, 0.45);
            color: #f8fafc;
            font-size: 12px;
            font-weight: 600;
            pointer-events: none;
            opacity: 0;
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            transition: opacity 0.14s ease, transform 0.14s ease;
          }

          :root[data-theme="light"] .lokey-swipe-pill {
            background: rgba(255, 255, 255, 0.92);
            color: #0f172a;
          }

          .lokey-swipe-pill.is-left {
            left: 14px;
          }

          .lokey-swipe-pill.is-right {
            right: 14px;
          }

          .lokey-swipe-pill.is-visible {
            opacity: 1;
            transform: translateY(-50%) scale(1);
          }

          .lokey-ptr-indicator {
            position: fixed;
            top: 12px;
            left: 50%;
            transform: translate(-50%, -60px);
            z-index: 96;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            padding: 6px 14px;
            border-radius: 999px;
            background: rgba(15, 23, 42, 0.9);
            border: 1px solid rgba(148, 163, 184, 0.3);
            color: #e2e8f0;
            font-size: 12px;
            font-weight: 600;
            pointer-events: none;
            backdrop-filter: blur(12px);
            transition: transform 0.18s ease, opacity 0.18s ease;
            opacity: 0;
          }

          :root[data-theme="light"] .lokey-ptr-indicator {
            background: rgba(255, 255, 255, 0.94);
            color: #1e293b;
          }

          body[data-page="chat"] #chatMessages,
          body[data-page="chat"] .chat-messages {
            min-height: 52vh !important;
            max-height: calc(100dvh - 245px) !important;
          }
        }
      `;
      document.head.appendChild(styleEl);
    }

    if (!document.querySelector(".lokey-bottom-bar")) {
      const bottomBar = document.createElement("nav");
      bottomBar.className = "lokey-bottom-bar";
      bottomBar.setAttribute("aria-label", "Điều hướng nhanh di động");
      bottomBar.innerHTML = SITE_NAV_ITEMS.map((item) => {
        const isActive = page === item.nav;
        return `
          <a href="${item.href}" class="lokey-bottom-item${isActive ? " is-active" : ""}" data-bottom-nav="${item.nav}">
            <span class="lokey-bottom-icon" aria-hidden="true">${item.icon}</span>
            <span>${item.shortLabel}</span>
          </a>
        `;
      }).join("");
      document.body.appendChild(bottomBar);
    }

    const swipePill = document.createElement("div");
    swipePill.className = "lokey-swipe-pill";
    swipePill.setAttribute("aria-hidden", "true");
    document.body.appendChild(swipePill);

    const ptrPill = document.createElement("div");
    ptrPill.className = "lokey-ptr-indicator";
    ptrPill.setAttribute("aria-hidden", "true");
    ptrPill.textContent = "↻ Thả để tải lại";
    document.body.appendChild(ptrPill);

    const currentIdx = SITE_NAV_ITEMS.findIndex((it) => it.nav === page);
    let touchStartX = 0;
    let touchStartY = 0;
    let swipeMode = null;
    let deltaX = 0;
    let deltaY = 0;

    function isInteractiveZone(target) {
      if (!target) return false;
      return Boolean(
        target.closest(
          "input, textarea, select, button, .chat-emoji-picker, .lokey-at-popover, .lokey-modal-backdrop, [data-no-swipe]"
        )
      );
    }

    document.addEventListener(
      "touchstart",
      (e) => {
        if (window.innerWidth > 768 || e.touches.length !== 1) {
          swipeMode = "ignored";
          return;
        }
        if (isInteractiveZone(e.target)) {
          swipeMode = "ignored";
          return;
        }
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        deltaX = 0;
        deltaY = 0;
        swipeMode = null;
      },
      { passive: true }
    );

    document.addEventListener(
      "touchmove",
      (e) => {
        if (swipeMode === "ignored" || e.touches.length !== 1) return;
        deltaX = e.touches[0].clientX - touchStartX;
        deltaY = e.touches[0].clientY - touchStartY;

        if (!swipeMode) {
          if (Math.abs(deltaX) > 16 && Math.abs(deltaX) > Math.abs(deltaY) * 1.35) {
            swipeMode = "horizontal";
          } else if (deltaY > 18 && window.scrollY <= 0 && Math.abs(deltaY) > Math.abs(deltaX) * 1.4) {
            swipeMode = "pull";
          } else if (Math.abs(deltaY) > 16) {
            swipeMode = "ignored";
          }
        }

        if (swipeMode === "horizontal") {
          const targetIdx =
            page === "post"
              ? deltaX > 0
                ? 2
                : -1
              : currentIdx >= 0
                ? deltaX < 0
                  ? currentIdx + 1
                  : currentIdx - 1
                : -1;

          const targetItem = SITE_NAV_ITEMS[targetIdx];
          if (targetItem && Math.abs(deltaX) > 28) {
            swipePill.classList.remove("is-left", "is-right");
            if (deltaX > 0) {
              swipePill.classList.add("is-left", "is-visible");
              swipePill.textContent = `← ${targetItem.label}`;
            } else {
              swipePill.classList.add("is-right", "is-visible");
              swipePill.textContent = `${targetItem.label} →`;
            }
          } else {
            swipePill.classList.remove("is-visible");
          }
        } else if (swipeMode === "pull") {
          const pullDist = Math.min(84, Math.max(0, deltaY));
          if (pullDist > 24) {
            ptrPill.style.opacity = "1";
            ptrPill.style.transform = `translate(-50%, ${Math.round(pullDist * 0.55)}px)`;
            ptrPill.textContent = pullDist >= 72 ? "↻ Thả tay để làm mới" : "↓ Kéo xuống làm mới";
          }
        }
      },
      { passive: true }
    );

    document.addEventListener(
      "touchend",
      () => {
        swipePill.classList.remove("is-visible");
        ptrPill.style.opacity = "0";
        ptrPill.style.transform = "translate(-50%, -60px)";

        if (swipeMode === "horizontal" && Math.abs(deltaX) >= 82) {
          if (page === "post" && deltaX > 0) {
            if (window.history.length > 1) {
              window.history.back();
            } else {
              window.location.href = "posts";
            }
          } else if (currentIdx >= 0) {
            const nextIdx = deltaX < 0 ? currentIdx + 1 : currentIdx - 1;
            const nextItem = SITE_NAV_ITEMS[nextIdx];
            if (nextItem) {
              window.location.href = nextItem.href;
            }
          }
        } else if (swipeMode === "pull" && deltaY >= 76 && window.scrollY <= 0) {
          window.location.reload();
        }

        swipeMode = null;
        deltaX = 0;
        deltaY = 0;
      },
      { passive: true }
    );
  }

  initMobileAppExperience();

  /* 0.6. Chế độ tập trung đọc (Focus / Zen Mode) cho trang bài viết */
  function initFocusZenMode() {
    if (page !== "post") return;

    const ZEN_KEY = "lokey-zen-mode";
    let zenEnabled = localStorage.getItem(ZEN_KEY) === "on";

    const exitFloatBtn = document.createElement("button");
    exitFloatBtn.type = "button";
    exitFloatBtn.className = "lokey-zen-toggle-btn lokey-zen-exit-float";
    exitFloatBtn.textContent = "✕ Thoát tập trung";
    document.body.appendChild(exitFloatBtn);

    const headerBtn = document.createElement("button");
    headerBtn.type = "button";
    headerBtn.className = "lokey-zen-toggle-btn";
    headerBtn.id = "lokeyZenToggleBtn";

    function syncZenUI() {
      document.body.classList.toggle("lokey-zen-mode", zenEnabled);
      headerBtn.textContent = zenEnabled ? "✦ Đang tập trung" : "✦ Tập trung đọc";
      headerBtn.setAttribute("aria-pressed", String(zenEnabled));
    }

    function toggleZen() {
      zenEnabled = !zenEnabled;
      localStorage.setItem(ZEN_KEY, zenEnabled ? "on" : "off");
      syncZenUI();
    }

    headerBtn.addEventListener("click", toggleZen);
    exitFloatBtn.addEventListener("click", toggleZen);

    const articleTarget =
      document.getElementById("articleTitle")?.parentElement ||
      document.querySelector("article, main .container, main");

    if (articleTarget && !document.getElementById("lokeyZenToggleBtn")) {
      const bar = document.createElement("div");
      bar.style.marginBottom = "14px";
      bar.style.display = "flex";
      bar.style.justifyContent = "flex-end";
      bar.appendChild(headerBtn);
      articleTarget.prepend(bar);
    }

    syncZenUI();
  }

  initFocusZenMode();

  /* 1. Đổi chế độ Tối vũ trụ <-> Sáng sương lam + lưu lựa chọn */
  const toggleBtn = document.getElementById("themeToggle");
  const root = document.documentElement;

  function applyTheme(theme) {
    if (theme === "light") {
      root.setAttribute("data-theme", "light");
      if (toggleBtn) toggleBtn.setAttribute("aria-checked", "true");
    } else {
      root.removeAttribute("data-theme");
      if (toggleBtn) toggleBtn.setAttribute("aria-checked", "false");
    }
  }

  const savedTheme = localStorage.getItem("lokey-theme");
  if (savedTheme === "light") {
    applyTheme("light");
  }

  if (toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const isLight = root.getAttribute("data-theme") === "light";
      const nextTheme = isLight ? "dark" : "light";
      applyTheme(nextTheme);
      localStorage.setItem("lokey-theme", nextTheme);
    });
  }

  /* 2. Nổi bật mục đang chọn trên Header */
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  if (page === "post" || page === "login") {
    navLinks.forEach((link) => link.classList.remove("active"));
  } else {
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.dataset.nav === page);
    });
  }

  /* Tự động nạp Firebase SDK (App + Auth + Database) */
  function loadScriptOnce(src) {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }
      const s = document.createElement("script");
      s.src = src;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error(`Không tải được ${src}`));
      document.head.appendChild(s);
    });
  }

  async function ensureFirebaseReady() {
    if (!window.firebase) {
      await loadScriptOnce("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
    }
    if (!window.firebase.auth) {
      await loadScriptOnce("https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js");
    }
    if ((page === "home" || page === "chat") && !window.firebase.database) {
      await loadScriptOnce("https://www.gstatic.com/firebasejs/10.12.2/firebase-database-compat.js");
    }
    if (!window.firebase.apps.length) {
      window.firebase.initializeApp(firebaseConfig);
    }
    return window.firebase.app();
  }

  function getFirebaseApp() {
    if (!window.firebase || !window.firebase.apps.length) return null;
    return window.firebase.app();
  }

  function getDisplayName(user) {
    if (!user) return "";
    if (user.displayName && user.displayName.trim()) {
      return user.displayName.trim().slice(0, 32);
    }
    if (user.email) {
      return user.email.split("@")[0].slice(0, 32);
    }
    return "Thành viên";
  }

  function getCurrentRelativeReturnUrl() {
    const rawSegment = window.location.pathname.split("/").pop() || "";
    const cleanSegment = rawSegment.replace(/\.html$/i, "");
    const route = !cleanSegment || cleanSegment === "index" ? "./" : cleanSegment;
    return `${route}${window.location.search || ""}`;
  }

  function buildLoginUrl() {
    const ret = getCurrentRelativeReturnUrl();
    if (ret === "login" || ret.startsWith("login?")) return "login";
    return `login?redirect=${encodeURIComponent(ret)}`;
  }

  /* 3. Hộp thoại thông báo đẩy giữa màn hình (Đồng ý / Hủy bỏ) */
  function createLoginPromptModal() {
    const backdrop = document.createElement("div");
    backdrop.className = "lokey-modal-backdrop";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "lokeyModalTitle");

    backdrop.innerHTML = `
      <div class="lokey-modal-card">
        <div class="lokey-modal-badge">
          <span class="feed-pulse" aria-hidden="true"></span>
          <span>YÊU CẦU TÀI KHOẢN</span>
        </div>
        <h2 class="lokey-modal-title" id="lokeyModalTitle">Đăng nhập để tiếp tục</h2>
        <p class="lokey-modal-desc" id="lokeyModalDesc">
          Bạn cần đăng nhập tài khoản LoKey để thực hiện tương tác này. Chuyển sang trang đăng nhập ngay bây giờ?
        </p>
        <div class="lokey-modal-actions">
          <button type="button" class="btn-ghost" id="lokeyModalCancel">Hủy bỏ</button>
          <button type="button" class="btn-primary" id="lokeyModalConfirm">Đồng ý</button>
        </div>
      </div>
    `;

    document.body.appendChild(backdrop);

    const descEl = backdrop.querySelector("#lokeyModalDesc");
    const cancelBtn = backdrop.querySelector("#lokeyModalCancel");
    const confirmBtn = backdrop.querySelector("#lokeyModalConfirm");

    function closeModal() {
      backdrop.classList.remove("is-open");
    }

    cancelBtn.addEventListener("click", closeModal);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && backdrop.classList.contains("is-open")) {
        closeModal();
      }
    });

    confirmBtn.addEventListener("click", () => {
      window.location.href = buildLoginUrl();
    });

    return {
      open(customMessage) {
        if (descEl && customMessage) {
          descEl.textContent = customMessage;
        }
        backdrop.classList.add("is-open");
        confirmBtn.focus();
      }
    };
  }

  const loginModal = createLoginPromptModal();

  /* 4. Nút Login / Tài khoản trên Header mọi trang */
  function ensureHeaderAuthSlot() {
    let slot = document.getElementById("headerAuthSlot");
    if (!slot) {
      const navRight = document.querySelector(".site-header .nav-right");
      const themeToggle = document.getElementById("themeToggle");
      if (navRight) {
        slot = document.createElement("div");
        slot.className = "header-auth-slot";
        slot.id = "headerAuthSlot";
        if (themeToggle) {
          navRight.insertBefore(slot, themeToggle);
        } else {
          navRight.appendChild(slot);
        }
      }
    }
    return slot;
  }

  ensureHeaderAuthSlot();
  let globalUser = null;
  const authListeners = [];

  function onGlobalAuthChange(cb) {
    authListeners.push(cb);
    cb(globalUser);
  }

  function renderHeaderAuth(user) {
    const slot = ensureHeaderAuthSlot();
    if (!slot) return;

    if (user) {
      slot.innerHTML = `
        <div class="header-user-pill">
          <span class="header-user-name" title="${escapeHtml(user.email || "")}">${escapeHtml(
            getDisplayName(user)
          )}</span>
          <button type="button" class="header-logout-mini" id="headerLogoutBtn">Thoát</button>
        </div>
      `;
      const logoutMini = document.getElementById("headerLogoutBtn");
      if (logoutMini) {
        logoutMini.addEventListener("click", async () => {
          const app = getFirebaseApp();
          if (app && window.firebase.auth) {
            await window.firebase.auth().signOut();
          }
        });
      }
    } else {
      const isLoginPage = page === "login";
      slot.innerHTML = `
        <a href="${buildLoginUrl()}" class="header-login-btn${isLoginPage ? " is-active" : ""}">Đăng nhập</a>
      `;
    }
  }

  renderHeaderAuth(null);

  const firebaseReadyPromise = ensureFirebaseReady()
    .then((app) => {
      if (app && window.firebase.auth) {
        window.firebase.auth().onAuthStateChanged((user) => {
          globalUser = user;
          renderHeaderAuth(user);
          authListeners.forEach((fn) => fn(user));
        });
      }
      return app;
    })
    .catch((err) => {
      console.error("Lỗi khởi tạo Firebase:", err);
      return null;
    });

  /* 5. Trang đăng nhập / đăng ký riêng (login) */
  if (page === "login") {
    const tabLoginBtn = document.getElementById("tabLoginMode");
    const tabRegisterBtn = document.getElementById("tabRegisterMode");
    const nameField = document.getElementById("authNameField");
    const nameInput = document.getElementById("authDisplayNameInput");
    const emailInput = document.getElementById("authEmailInput");
    const passInput = document.getElementById("authPassInput");
    const submitBtn = document.getElementById("authSubmitBtn");
    const googleBtn = document.getElementById("authGoogleBtn");
    const mainForm = document.getElementById("authMainForm");
    const feedbackEl = document.getElementById("authFeedback");
    const alreadyBox = document.getElementById("authAlreadyBox");
    const alreadyText = document.getElementById("authAlreadyText");
    const backHomeBtn = document.getElementById("authBackHomeBtn");
    const pageLogoutBtn = document.getElementById("authPageLogoutBtn");

    const params = new URLSearchParams(window.location.search);
    const rawRedirect = (params.get("redirect") || "./").replace(/\.html(?=$|\?)/i, "");
    const safeRedirect =
      rawRedirect && !rawRedirect.startsWith("http") && !rawRedirect.startsWith("//")
        ? rawRedirect === "index"
          ? "./"
          : rawRedirect
        : "./";

    if (backHomeBtn) backHomeBtn.href = safeRedirect;

    let isRegisterMode = false;

    function setFeedback(text, isSuccess = false) {
      if (!feedbackEl) return;
      feedbackEl.textContent = text || "";
      feedbackEl.classList.toggle("is-success", isSuccess);
    }

    function setMode(register) {
      isRegisterMode = register;
      setFeedback("");
      if (tabLoginBtn) {
        tabLoginBtn.classList.toggle("is-active", !register);
        tabLoginBtn.setAttribute("aria-selected", String(!register));
      }
      if (tabRegisterBtn) {
        tabRegisterBtn.classList.toggle("is-active", register);
        tabRegisterBtn.setAttribute("aria-selected", String(register));
      }
      if (nameField) nameField.hidden = !register;
      if (passInput) {
        passInput.setAttribute("autocomplete", register ? "new-password" : "current-password");
      }
      if (submitBtn) {
        submitBtn.textContent = register ? "Tạo tài khoản mới" : "Đăng nhập ngay";
      }
    }

    if (tabLoginBtn) tabLoginBtn.addEventListener("click", () => setMode(false));
    if (tabRegisterBtn) tabRegisterBtn.addEventListener("click", () => setMode(true));

    onGlobalAuthChange((user) => {
      if (!alreadyBox) return;
      if (user) {
        alreadyBox.hidden = false;
        if (alreadyText) {
          alreadyText.textContent = `Bạn đang đăng nhập với tên ${getDisplayName(user)} (${user.email || ""}).`;
        }
      } else {
        alreadyBox.hidden = true;
      }
    });

    if (pageLogoutBtn) {
      pageLogoutBtn.addEventListener("click", async () => {
        const app = await firebaseReadyPromise;
        if (app && window.firebase.auth) {
          await window.firebase.auth().signOut();
          setFeedback("Đã đăng xuất.", true);
        }
      });
    }

    if (googleBtn) {
      googleBtn.addEventListener("click", async () => {
        const app = await firebaseReadyPromise;
        if (!app || !window.firebase.auth) return;
        setFeedback("");
        try {
          const provider = new window.firebase.auth.GoogleAuthProvider();
          await window.firebase.auth().signInWithPopup(provider);
          setFeedback("Đăng nhập Google thành công! Đang chuyển hướng...", true);
          setTimeout(() => {
            window.location.href = safeRedirect;
          }, 500);
        } catch (err) {
          setFeedback(err.message || "Không thể đăng nhập bằng Google.");
        }
      });
    }

    if (mainForm) {
      mainForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const app = await firebaseReadyPromise;
        if (!app || !window.firebase.auth) return;
        setFeedback("");

        const email = (emailInput && emailInput.value.trim()) || "";
        const pass = (passInput && passInput.value) || "";
        const displayName = (nameInput && nameInput.value.trim()) || "";

        try {
          const auth = window.firebase.auth();
          if (isRegisterMode) {
            const cred = await auth.createUserWithEmailAndPassword(email, pass);
            if (displayName && cred.user) {
              await cred.user.updateProfile({ displayName: displayName.slice(0, 32) });
            }
            setFeedback("Tạo tài khoản thành công! Đang chuyển hướng...", true);
          } else {
            await auth.signInWithEmailAndPassword(email, pass);
            setFeedback("Đăng nhập thành công! Đang chuyển hướng...", true);
          }
          setTimeout(() => {
            window.location.href = safeRedirect;
          }, 550);
        } catch (err) {
          setFeedback(err.message || "Có lỗi xác thực xảy ra.");
        }
      });
    }
  }

  /* 6. Hộp Feed (4 phần) + Box nổi Bài viết mới nhất (6 phần) + Floating Reactions */
  let renderHomeLatestSpotlight = null;

  if (page === "home") {
    const feedDateEl = document.getElementById("homeFeedDate");
    const feedContentEl = document.getElementById("homeFeedContent");
    const feedNavEl = document.getElementById("homeFeedNav");
    const feedCounterEl = document.getElementById("homeFeedCounter");
    const feedPrevBtn = document.getElementById("feedPrevBtn");
    const feedNextBtn = document.getElementById("feedNextBtn");
    const reactionsWrapEl = document.getElementById("homeFeedReactions");

    const feedContainer =
      (feedContentEl && feedContentEl.closest(".feed-box, .home-feed-card, article, section")) ||
      (reactionsWrapEl && reactionsWrapEl.closest(".feed-box, .home-feed-card, article, section"));

    let spotlightEl = document.getElementById("homeLatestSpotlight");
    if (feedContainer && feedContainer.parentElement) {
      let splitWrap = feedContainer.closest(".home-top-split");
      if (!splitWrap) {
        splitWrap = document.createElement("div");
        splitWrap.className = "home-top-split";
        feedContainer.parentElement.insertBefore(splitWrap, feedContainer);
        splitWrap.appendChild(feedContainer);
      }

      if (!spotlightEl) {
        spotlightEl = document.createElement("a");
        spotlightEl.id = "homeLatestSpotlight";
        spotlightEl.className = "latest-spotlight-box";
        spotlightEl.href = "post?id=1";
      }

      if (spotlightEl.parentElement !== splitWrap) {
        splitWrap.appendChild(spotlightEl);
      }
    }

    renderHomeLatestSpotlight = (latestPost) => {
      if (!spotlightEl) return;
      if (!latestPost) {
        spotlightEl.href = "posts";
        spotlightEl.innerHTML = `
          <span class="spotlight-badge">BÀI VIẾT MỚI NHẤT</span>
          <div>
            <h2 class="spotlight-title">Chưa có bài viết mới</h2>
            <p class="spotlight-summary">Thêm bài viết trên Pages CMS để hiển thị tại đây.</p>
          </div>
          <div class="spotlight-meta"></div>
        `;
        return;
      }

      spotlightEl.href = `post?id=${encodeURIComponent(latestPost.id)}`;
      spotlightEl.innerHTML = `
        <span class="spotlight-badge">BÀI VIẾT MỚI NHẤT</span>
        <div>
          <h2 class="spotlight-title">${escapeHtml(latestPost.title)}</h2>
          <p class="spotlight-summary">${escapeHtml(latestPost.summary)}</p>
        </div>
        <div class="spotlight-meta">
          <span class="category-tag">${escapeHtml(
            latestPost.category || (latestPost.kind === "trick" ? "Trick" : "Post")
          )}</span>
          <span class="dot">·</span>
          <time>${escapeHtml(latestPost.date || "")}</time>
        </div>
      `;
    };

    const REACTION_KEYS = ["like", "love", "haha", "sad", "fire"];
    const REACTION_EMOJIS = {
      like: "👍",
      love: "❤️",
      haha: "😂",
      sad: "😢",
      fire: "🔥"
    };

    let feedItems = [
      {
        id: "f1",
        date: "05/12/2026",
        content:
          "Chào mừng đến với LoKey. Một góc nhỏ ghi lại những mẹo nhanh, dòng suy nghĩ ngẫu hứng và những cuộc trò chuyện nhẹ nhàng trong không gian tối."
      }
    ];
    let currentFeedIdx = 0;
    let activeReactionRef = null;
    let activeReactionListener = null;
    let latestReactionsMap = {};

    function renderReactionStats(uidToReactMap) {
      if (!reactionsWrapEl) return;
      latestReactionsMap = uidToReactMap || {};

      const counts = { like: 0, love: 0, haha: 0, sad: 0, fire: 0 };
      Object.values(latestReactionsMap).forEach((rk) => {
        if (Object.prototype.hasOwnProperty.call(counts, rk)) {
          counts[rk] += 1;
        }
      });

      const myChoice = globalUser ? latestReactionsMap[globalUser.uid] || null : null;

      REACTION_KEYS.forEach((key) => {
        const pill = reactionsWrapEl.querySelector(`.react-pill[data-react="${key}"]`);
        const countEl = reactionsWrapEl.querySelector(`[data-count-for="${key}"]`);
        if (countEl) countEl.textContent = String(counts[key]);
        if (pill) pill.classList.toggle("is-reacted", myChoice === key);
      });
    }

    onGlobalAuthChange(() => {
      renderReactionStats(latestReactionsMap);
    });

    async function bindFeedReactions(feedId) {
      if (activeReactionRef && activeReactionListener) {
        activeReactionRef.off("value", activeReactionListener);
      }

      renderReactionStats({});

      const app = await firebaseReadyPromise;
      if (!app || !window.firebase.database) return;

      activeReactionRef = window.firebase.database().ref(`lokey/feed_reactions/${feedId}`);
      activeReactionListener = (snap) => {
        renderReactionStats(snap.val() || {});
      };
      activeReactionRef.on("value", activeReactionListener, (err) => {
        console.error("Lỗi đọc cảm xúc từ Firebase:", err);
      });
    }

    function renderCurrentFeed() {
      const item = feedItems[currentFeedIdx] || feedItems[0];
      if (!item) return;

      if (feedDateEl) feedDateEl.textContent = item.date || "";
      if (feedContentEl) feedContentEl.textContent = item.content || "";

      if (feedNavEl) {
        feedNavEl.hidden = feedItems.length <= 1;
      }
      if (feedCounterEl) {
        feedCounterEl.textContent = `${currentFeedIdx + 1}/${feedItems.length}`;
      }

      bindFeedReactions(item.id);
    }

    if (feedPrevBtn) {
      feedPrevBtn.addEventListener("click", () => {
        if (feedItems.length <= 1) return;
        currentFeedIdx = (currentFeedIdx - 1 + feedItems.length) % feedItems.length;
        renderCurrentFeed();
      });
    }

    if (feedNextBtn) {
      feedNextBtn.addEventListener("click", () => {
        if (feedItems.length <= 1) return;
        currentFeedIdx = (currentFeedIdx + 1) % feedItems.length;
        renderCurrentFeed();
      });
    }

    if (reactionsWrapEl) {
      let isReacting = false;
      let holdTimer = null;
      let holdBurstInterval = null;
      let didHoldBurst = false;

      function getPillEmoji(pill, key) {
        const iconSpan = pill.querySelector("span:first-child");
        const txt = iconSpan && iconSpan.textContent ? iconSpan.textContent.trim() : "";
        return txt || REACTION_EMOJIS[key] || "✨";
      }

      function clearHoldTimers() {
        if (holdTimer) {
          clearTimeout(holdTimer);
          holdTimer = null;
        }
        if (holdBurstInterval) {
          clearInterval(holdBurstInterval);
          holdBurstInterval = null;
        }
      }

      reactionsWrapEl.addEventListener("pointerdown", (e) => {
        const pill = e.target.closest(".react-pill");
        if (!pill) return;
        const key = pill.dataset.react;
        if (!REACTION_KEYS.includes(key)) return;
        const emoji = getPillEmoji(pill, key);
        didHoldBurst = false;

        clearHoldTimers();
        holdTimer = setTimeout(() => {
          didHoldBurst = true;
          spawnFloatingEmoji(emoji, pill, 4);
          holdBurstInterval = setInterval(() => {
            spawnFloatingEmoji(emoji, pill, 3);
          }, 190);
        }, 280);
      });

      ["pointerup", "pointercancel", "pointerleave"].forEach((evtName) => {
        reactionsWrapEl.addEventListener(evtName, clearHoldTimers);
      });

      reactionsWrapEl.addEventListener("click", async (e) => {
        const pill = e.target.closest(".react-pill");
        if (!pill || isReacting) return;

        const key = pill.dataset.react;
        if (!REACTION_KEYS.includes(key)) return;

        if (didHoldBurst) {
          didHoldBurst = false;
          return;
        }

        if (!globalUser) {
          loginModal.open(
            "Bạn cần đăng nhập tài khoản LoKey để thả cảm xúc cho bài viết này. Chuyển sang trang đăng nhập ngay?"
          );
          return;
        }

        const currentItem = feedItems[currentFeedIdx] || feedItems[0];
        const app = await firebaseReadyPromise;
        if (!currentItem || !app || !window.firebase.database) return;

        isReacting = true;
        const userReactRef = window.firebase
          .database()
          .ref(`lokey/feed_reactions/${currentItem.id}/${globalUser.uid}`);

        const prevChoice = latestReactionsMap[globalUser.uid] || null;
        const nextChoice = prevChoice === key ? null : key;

        try {
          if (nextChoice) {
            await userReactRef.set(nextChoice);
            spawnFloatingEmoji(getPillEmoji(pill, key), pill, 2);
          } else {
            await userReactRef.remove();
          }
        } catch (err) {
          console.error("Lỗi cập nhật cảm xúc trên Firebase:", err);
        } finally {
          isReacting = false;
        }
      });
    }

    (async () => {
      try {
        const res = await fetch("data/feed.json", { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data && Array.isArray(data.items) && data.items.length) {
            feedItems = data.items.map((it, idx) => ({
              id: String(it.id || `f${idx + 1}`),
              date: it.date || "",
              content: it.content || ""
            }));
          }
        }
      } catch {
        /* Giữ feed mặc định nếu chưa có data/feed.json */
      }
      currentFeedIdx = feedItems.length > 0 ? feedItems.length - 1 : 0;
      renderCurrentFeed();
    })();
  }

  /* 7. Nạp danh sách bài viết tự động từ data/posts/index.json + fallback 1..30 */
  const DEFAULT_POST_IDS = Array.from({ length: 30 }, (_, i) => String(i + 1));

  function parseDateVN(dateStr) {
    if (!dateStr) return 0;
    const parts = dateStr.split("/").map(Number);
    if (parts.length === 3) {
      return new Date(parts[2], parts[1] - 1, parts[0]).getTime() || 0;
    }
    return 0;
  }

  async function fetchAllPosts() {
    const idSet = new Set(DEFAULT_POST_IDS);

    try {
      const idxRes = await fetch("data/posts/index.json", { cache: "no-store" });
      if (idxRes.ok) {
        const idxData = await idxRes.json();
        if (idxData && Array.isArray(idxData.ids)) {
          idxData.ids.forEach((rawId) => {
            const cleanId = String(rawId || "").trim();
            if (cleanId) idSet.add(cleanId);
          });
        }
      }
    } catch {
      /* Dùng dải mặc định nếu chưa có data/posts/index.json */
    }

    const urlId = new URLSearchParams(window.location.search).get("id");
    if (urlId && urlId.trim()) {
      idSet.add(urlId.trim());
    }

    const results = await Promise.all(
      Array.from(idSet).map(async (id) => {
        try {
          const res = await fetch(`data/posts/${encodeURIComponent(id)}.json`, {
            cache: "no-store"
          });
          if (!res.ok) return null;
          const item = await res.json();
          return {
            ...item,
            id: String(item.id || id),
            kind: (item.kind || "post").toLowerCase()
          };
        } catch {
          return null;
        }
      })
    );

    return results
      .filter(Boolean)
      .sort((a, b) => parseDateVN(b.date) - parseDateVN(a.date) || Number(b.id) - Number(a.id));
  }

  function renderCardHtml(item) {
    return `
      <a href="post?id=${encodeURIComponent(item.id)}" class="post-card">
        <h2 class="post-title">${escapeHtml(item.title)}</h2>
        <p class="post-summary">${escapeHtml(item.summary)}</p>
        <div class="card-meta">
          <span class="category-tag">${escapeHtml(item.category || (item.kind === "trick" ? "Trick" : "Post"))}</span>
          <span class="dot">·</span>
          <time class="date">${escapeHtml(item.date || "")}</time>
        </div>
      </a>
    `;
  }

  /* 8. Hiệu ứng nghiêng 3D, ánh sáng, gợn sóng & mờ cận */
  function attachSpatialEffects(grids) {
    if (!grids.length) return;

    function triggerRipple(card, x, y) {
      card.style.setProperty("--ripple-x", `${x.toFixed(1)}px`);
      card.style.setProperty("--ripple-y", `${y.toFixed(1)}px`);
      card.style.setProperty("--ripple-scale", "0.2");
      card.style.setProperty("--ripple-opacity", "0.92");

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          card.style.setProperty("--ripple-scale", "2.6");
          card.style.setProperty("--ripple-opacity", "0");
        });
      });
    }

    grids.forEach((grid) => {
      const cards = Array.from(grid.querySelectorAll(".post-card"));

      cards.forEach((card) => {
        let lastRippleTime = 0;

        card.addEventListener("pointerenter", (e) => {
          grid.classList.add("has-focus");
          card.classList.add("is-active");

          const rect = card.getBoundingClientRect();
          triggerRipple(card, e.clientX - rect.left, e.clientY - rect.top);
          lastRippleTime = performance.now();
        });

        card.addEventListener("pointermove", (e) => {
          if (e.pointerType === "touch") return;

          const rect = card.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;

          const nx = x / rect.width - 0.5;
          const ny = y / rect.height - 0.5;

          const maxTilt =
            parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--tilt-max")) || 7.5;

          const rotateY = (nx * maxTilt * 2).toFixed(2);
          const rotateX = (-ny * maxTilt * 2).toFixed(2);

          const shadowX = (-nx * 26).toFixed(1);
          const shadowY = (20 - ny * 18).toFixed(1);

          card.style.setProperty("--mx", `${x.toFixed(1)}px`);
          card.style.setProperty("--my", `${y.toFixed(1)}px`);
          card.style.setProperty("--tilt-x", `${rotateX}deg`);
          card.style.setProperty("--tilt-y", `${rotateY}deg`);
          card.style.setProperty("--shadow-x", `${shadowX}px`);
          card.style.setProperty("--shadow-y", `${shadowY}px`);

          const now = performance.now();
          if (now - lastRippleTime > 360) {
            triggerRipple(card, x, y);
            lastRippleTime = now;
          }
        });

        card.addEventListener("pointerdown", (e) => {
          const rect = card.getBoundingClientRect();
          triggerRipple(card, e.clientX - rect.left, e.clientY - rect.top);
          lastRippleTime = performance.now();
        });

        card.addEventListener("pointerleave", () => {
          card.classList.remove("is-active");
          card.style.removeProperty("--tilt-x");
          card.style.removeProperty("--tilt-y");
          card.style.removeProperty("--shadow-x");
          card.style.removeProperty("--shadow-y");
          card.style.setProperty("--ripple-opacity", "0");

          if (!cards.some((c) => c.matches(":hover"))) {
            grid.classList.remove("has-focus");
          }
        });
      });

      grid.addEventListener("pointerleave", () => {
        grid.classList.remove("has-focus");
        cards.forEach((c) => {
          c.classList.remove("is-active");
          c.style.removeProperty("--tilt-x");
          c.style.removeProperty("--tilt-y");
          c.style.removeProperty("--shadow-x");
          c.style.removeProperty("--shadow-y");
          c.style.setProperty("--ripple-opacity", "0");
        });
      });
    });
  }

  /* Chuẩn hóa tự động mọi thẻ <a href="...html"> còn sót trong HTML sang URL sạch */
  document.querySelectorAll("a[href]").forEach((anchor) => {
    const href = anchor.getAttribute("href");
    if (!href || href.startsWith("http") || href.startsWith("//") || href.startsWith("#")) return;
    if (href === "index.html") {
      anchor.setAttribute("href", "./");
    } else if (/^[a-z0-9_-]+\.html($|\?|#)/i.test(href)) {
      anchor.setAttribute("href", href.replace(/\.html(?=$|\?|#)/i, ""));
    }
  });

  /* Khởi tạo dữ liệu bài viết theo từng trang */
  (async () => {
    const allPosts = await fetchAllPosts();

    if (page === "home") {
      if (typeof renderHomeLatestSpotlight === "function") {
        renderHomeLatestSpotlight(allPosts[0] || null);
      }

      const recentGrid = document.getElementById("homeRecentGrid");
      if (recentGrid) {
        const latestTwo = allPosts.slice(0, 2);
        recentGrid.innerHTML = latestTwo.map(renderCardHtml).join("");
      }
    }

    if (page === "trick" || page === "posts") {
      const targetKind = page === "trick" ? "trick" : "post";
      const listGrid = document.getElementById("spatialGrid");
      if (listGrid) {
        const filtered = allPosts.filter((p) => p.kind === targetKind);
        listGrid.innerHTML = filtered.length
          ? filtered.map(renderCardHtml).join("")
          : `<p class="post-summary">Chưa có mục nào trong khu vực này.</p>`;
      }
    }

    if (page === "post") {
      const params = new URLSearchParams(window.location.search);
      const id = params.get("id") || "1";
      const found = allPosts.find((p) => p.id === id) || allPosts[0];

      if (found) {
        const titleEl = document.getElementById("articleTitle");
        const catEl = document.getElementById("articleCat");
        const dateEl = document.getElementById("articleDate");
        const bodyEl = document.getElementById("articleBody");

        if (titleEl) titleEl.textContent = found.title;
        if (catEl) catEl.textContent = found.category || (found.kind === "trick" ? "Trick" : "Post");
        if (dateEl) dateEl.textContent = found.date || "";
        if (bodyEl) {
          if (Array.isArray(found.paragraphs)) {
            bodyEl.innerHTML = found.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
          } else {
            bodyEl.innerHTML = found.paragraphs || `<p>${escapeHtml(found.summary)}</p>`;
          }
        }
        document.title = `${found.title} — LoKey`;
      }
    }

    const activeGrids = Array.from(document.querySelectorAll(".post-grid, .category-grid"));
    attachSpatialEffects(activeGrids);
  })();

  /* 9. Phòng chat thời gian thực + Threaded Reply + @ Picker + Bền vững chưa đọc */
  if (page === "chat") {
    if (!document.getElementById("lokeyChatSubtleScrollStyle")) {
      const st = document.createElement("style");
      st.id = "lokeyChatSubtleScrollStyle";
      st.textContent = `
        body[data-page="chat"] .container,
        body[data-page="chat"] .chat-shell,
        body[data-page="chat"] .chat-card,
        body[data-page="chat"] .chat-wrapper {
          max-width: 1280px !important;
          width: 100% !important;
        }
        body[data-page="chat"] #chatOnlineStatus,
        body[data-page="chat"] .chat-status-bar,
        body[data-page="chat"] .chat-topbar,
        body[data-page="chat"] .chat-header {
          width: 100% !important;
          max-width: 100% !important;
        }
        body[data-page="chat"] #chatMessages,
        body[data-page="chat"] .chat-messages {
          width: 100% !important;
          max-width: 100% !important;
          min-height: 460px;
          max-height: 62vh;
          scrollbar-width: thin;
          scrollbar-color: rgba(148, 163, 184, 0.22) transparent;
        }
        body[data-page="chat"] #chatMessages::-webkit-scrollbar,
        body[data-page="chat"] .chat-messages::-webkit-scrollbar {
          width: 5px;
          height: 5px;
        }
        body[data-page="chat"] #chatMessages::-webkit-scrollbar-track,
        body[data-page="chat"] .chat-messages::-webkit-scrollbar-track {
          background: transparent;
        }
        body[data-page="chat"] #chatMessages::-webkit-scrollbar-thumb,
        body[data-page="chat"] .chat-messages::-webkit-scrollbar-thumb {
          background: rgba(148, 163, 184, 0.22);
          border-radius: 999px;
        }
        body[data-page="chat"] #chatMessages:hover::-webkit-scrollbar-thumb,
        body[data-page="chat"] .chat-messages:hover::-webkit-scrollbar-thumb {
          background: rgba(148, 163, 184, 0.38);
        }
        :root[data-theme="light"] body[data-page="chat"] #chatMessages,
        :root[data-theme="light"] body[data-page="chat"] .chat-messages {
          scrollbar-color: rgba(71, 85, 105, 0.2) transparent;
        }
        :root[data-theme="light"] body[data-page="chat"] #chatMessages::-webkit-scrollbar-thumb,
        :root[data-theme="light"] body[data-page="chat"] .chat-messages::-webkit-scrollbar-thumb {
          background: rgba(71, 85, 105, 0.2);
        }
      `;
      document.head.appendChild(st);
    }

    const messagesEl = document.getElementById("chatMessages");
    const formEl = document.getElementById("chatForm");
    const inputEl = document.getElementById("chatMessageInput");
    const noteEl = document.getElementById("chatModeNote");
    const statusEl = document.getElementById("chatOnlineStatus");
    const userSummaryEl = document.getElementById("chatUserSummary");

    if (noteEl) {
      noteEl.textContent = "";
      noteEl.style.display = "none";
      noteEl.remove();
    }

    if (userSummaryEl) {
      userSummaryEl.textContent = "";
      userSummaryEl.style.display = "none";
      userSummaryEl.remove();
    }

    const chatBox =
      (messagesEl && messagesEl.closest(".chat-card, .chat-box, .chat-panel, .chat-container, .chat-shell, section, article")) ||
      null;
    if (chatBox) {
      chatBox.style.maxWidth = "none";
      chatBox.style.width = "100%";
      if (chatBox.parentElement) {
        chatBox.parentElement.style.maxWidth = "1280px";
        chatBox.parentElement.style.width = "100%";
      }
    }
    if (statusEl) {
      statusEl.style.width = "100%";
      statusEl.style.maxWidth = "100%";
    }

    let activeReplyTarget = null;
    let latestIncomingReplyMsg = null;
    let unreadReplyCount = 0;

    function getSeenSetKey(uid) {
      return `lokey-seen-replies-${uid || "guest"}`;
    }

    function readSeenReplyIds(uid) {
      if (!uid) return new Set();
      try {
        const raw = localStorage.getItem(getSeenSetKey(uid));
        const arr = raw ? JSON.parse(raw) : [];
        return new Set(Array.isArray(arr) ? arr.map(String) : []);
      } catch {
        return new Set();
      }
    }

    function writeSeenReplyIds(uid, setObj) {
      if (!uid) return;
      try {
        const trimmed = Array.from(setObj).slice(-250);
        localStorage.setItem(getSeenSetKey(uid), JSON.stringify(trimmed));
      } catch {
        /* Bỏ qua nếu bộ nhớ đầy */
      }
    }

    const replyBarEl = document.createElement("div");
    replyBarEl.className = "lokey-reply-composer-bar";
    replyBarEl.hidden = true;
    replyBarEl.innerHTML = `
      <div class="lokey-reply-composer-info">
        <div class="lokey-reply-composer-label" id="lokeyReplyTargetAuthor"></div>
        <div class="lokey-reply-composer-snippet" id="lokeyReplyTargetText"></div>
      </div>
      <button type="button" class="lokey-reply-cancel-btn" id="lokeyReplyCancelBtn">Hủy</button>
    `;

    const replyAlertBar = document.createElement("div");
    replyAlertBar.className = "lokey-reply-alert-bar";
    replyAlertBar.hidden = true;
    replyAlertBar.innerHTML = `
      <div class="lokey-reply-composer-info">
        <div class="lokey-reply-composer-label" id="lokeyIncomingReplyTitle"></div>
        <div class="lokey-reply-composer-snippet" id="lokeyIncomingReplyText"></div>
      </div>
      <button type="button" class="lokey-reply-cancel-btn" id="lokeyIncomingReplyDismiss">Đã xem</button>
    `;

    const atPopoverEl = document.createElement("div");
    atPopoverEl.className = "lokey-at-popover";
    atPopoverEl.hidden = true;

    const atToggleBtn = document.createElement("button");
    atToggleBtn.type = "button";
    atToggleBtn.className = "lokey-at-btn";
    atToggleBtn.id = "chatAtToggleBtn";
    atToggleBtn.title = "Nhắc hoặc trả lời nhanh";
    atToggleBtn.innerHTML = `@<span class="lokey-at-badge" id="lokeyAtUnreadBadge" hidden>0</span>`;

    if (messagesEl && messagesEl.parentElement) {
      messagesEl.parentElement.insertBefore(replyAlertBar, messagesEl);
    }

    if (formEl) {
      formEl.parentElement.insertBefore(atPopoverEl, formEl);
      formEl.parentElement.insertBefore(replyBarEl, formEl);
      const submitBtnEl = formEl.querySelector('button[type="submit"]');
      if (submitBtnEl) {
        formEl.insertBefore(atToggleBtn, submitBtnEl);
      } else {
        formEl.appendChild(atToggleBtn);
      }
    }

    function updateAtBadge(count) {
      const badgeEl = document.getElementById("lokeyAtUnreadBadge");
      if (!badgeEl) return;
      if (count > 0) {
        badgeEl.hidden = false;
        badgeEl.textContent = count > 99 ? "99+" : String(count);
      } else {
        badgeEl.hidden = true;
        badgeEl.textContent = "0";
      }
    }

    function syncIncomingReplyAlert(list) {
      const titleEl = document.getElementById("lokeyIncomingReplyTitle");
      const textEl = document.getElementById("lokeyIncomingReplyText");

      if (!globalUser || !Array.isArray(list) || !list.length) {
        latestIncomingReplyMsg = null;
        unreadReplyCount = 0;
        replyAlertBar.hidden = true;
        updateAtBadge(0);
        return;
      }

      const seenSet = readSeenReplyIds(globalUser.uid);
      const unreadReplies = list.filter(
        (m) =>
          m &&
          m.id &&
          m.uid !== globalUser.uid &&
          m.replyTo &&
          m.replyTo.uid === globalUser.uid &&
          !seenSet.has(String(m.id))
      );

      unreadReplyCount = unreadReplies.length;
      updateAtBadge(unreadReplyCount);

      if (!unreadReplies.length) {
        latestIncomingReplyMsg = null;
        replyAlertBar.hidden = true;
        return;
      }

      latestIncomingReplyMsg = unreadReplies[unreadReplies.length - 1];
      replyAlertBar.hidden = false;
      if (titleEl) {
        titleEl.textContent =
          unreadReplies.length > 1
            ? `@ ${unreadReplies.length} lượt trả lời chưa đọc · ${latestIncomingReplyMsg.author || "Thành viên"}`
            : `@ ${latestIncomingReplyMsg.author || "Thành viên"} đã trả lời tin nhắn của bạn`;
      }
      if (textEl) {
        textEl.textContent = latestIncomingReplyMsg.text || "";
      }
    }

    function markUnreadRepliesAsSeen() {
      if (!globalUser || !Array.isArray(messages)) return;
      const seenSet = readSeenReplyIds(globalUser.uid);
      messages.forEach((m) => {
        if (m && m.id && m.uid !== globalUser.uid && m.replyTo && m.replyTo.uid === globalUser.uid) {
          seenSet.add(String(m.id));
        }
      });
      writeSeenReplyIds(globalUser.uid, seenSet);
      syncIncomingReplyAlert(messages);
    }

    replyAlertBar.addEventListener("click", (e) => {
      if (e.target.closest("#lokeyIncomingReplyDismiss")) {
        markUnreadRepliesAsSeen();
        return;
      }

      if (latestIncomingReplyMsg && messagesEl) {
        const targetId = latestIncomingReplyMsg.id || "";
        const targetEl = messagesEl.querySelector(`.chat-msg[data-msg-id="${CSS.escape(targetId)}"]`);
        if (targetEl) {
          targetEl.scrollIntoView({ behavior: "smooth", block: "center" });
          targetEl.classList.add("is-highlighted");
          setTimeout(() => targetEl.classList.remove("is-highlighted"), 1400);
        }
        markUnreadRepliesAsSeen();
      }
    });

    function insertMentionAtCursor(mentionText) {
      if (!inputEl) return;
      const maxLen = Number(inputEl.maxLength) || 500;
      const token = `@${mentionText.trim()} `;
      const cur = inputEl.value;
      if (cur.length + token.length > maxLen) return;
      const start = typeof inputEl.selectionStart === "number" ? inputEl.selectionStart : cur.length;
      const end = typeof inputEl.selectionEnd === "number" ? inputEl.selectionEnd : cur.length;
      inputEl.value = cur.slice(0, start) + token + cur.slice(end);
      const nextPos = start + token.length;
      inputEl.focus();
      inputEl.setSelectionRange(nextPos, nextPos);
    }

    function renderAtPopover() {
      if (!atPopoverEl) return;
      const recentOthers = [];
      const seenUids = new Set();

      for (let i = messages.length - 1; i >= 0 && recentOthers.length < 8; i -= 1) {
        const m = messages[i];
        if (!m || !m.author) continue;
        if (globalUser && m.uid === globalUser.uid) continue;
        const key = m.uid || m.author;
        if (seenUids.has(key)) continue;
        seenUids.add(key);
        recentOthers.push(m);
      }

      const chipsHtml = [];

      if (latestIncomingReplyMsg && unreadReplyCount > 0) {
        chipsHtml.push(`
          <button type="button" class="lokey-at-chip" data-at-action="jump-unread">
            <span>🔔 Xem ${unreadReplyCount} trả lời chưa đọc</span>
          </button>
        `);
      }

      recentOthers.forEach((m) => {
        chipsHtml.push(`
          <button
            type="button"
            class="lokey-at-chip"
            data-at-action="mention"
            data-at-name="${escapeHtml(m.author)}"
            data-at-uid="${escapeHtml(m.uid || "")}"
            data-at-id="${escapeHtml(m.id || "")}"
            data-at-text="${escapeHtml(m.text || "")}"
          >
            <span>@${escapeHtml(m.author)}</span>
          </button>
        `);
      });

      atPopoverEl.innerHTML = chipsHtml.length
        ? chipsHtml.join("")
        : `<span class="lokey-reply-composer-snippet">Chưa có thành viên khác trong phòng.</span>`;
    }

    function setReplyTarget(target) {
      activeReplyTarget = target || null;
      const authorEl = document.getElementById("lokeyReplyTargetAuthor");
      const textEl = document.getElementById("lokeyReplyTargetText");
      if (!activeReplyTarget) {
        replyBarEl.hidden = true;
        if (authorEl) authorEl.textContent = "";
        if (textEl) textEl.textContent = "";
        return;
      }
      replyBarEl.hidden = false;
      if (authorEl) authorEl.textContent = `↩ Đang trả lời ${activeReplyTarget.author}`;
      if (textEl) textEl.textContent = activeReplyTarget.text;
      if (inputEl && globalUser) inputEl.focus();
    }

    const cancelReplyBtn = document.getElementById("lokeyReplyCancelBtn");
    if (cancelReplyBtn) {
      cancelReplyBtn.addEventListener("click", () => setReplyTarget(null));
    }

    atToggleBtn.addEventListener("click", () => {
      if (!globalUser) {
        promptChatLogin();
        return;
      }
      renderAtPopover();
      atPopoverEl.hidden = !atPopoverEl.hidden;
      if (!atPopoverEl.hidden && emojiPickerEl) {
        emojiPickerEl.hidden = true;
        if (emojiToggleEl) emojiToggleEl.setAttribute("aria-expanded", "false");
      }
    });

    atPopoverEl.addEventListener("click", (e) => {
      const chip = e.target.closest(".lokey-at-chip");
      if (!chip) return;
      const action = chip.dataset.atAction;

      if (action === "jump-unread") {
        atPopoverEl.hidden = true;
        replyAlertBar.click();
        return;
      }

      if (action === "mention") {
        const authorName = chip.dataset.atName || "Thành viên";
        setReplyTarget({
          id: chip.dataset.atId || "",
          uid: chip.dataset.atUid || "",
          author: authorName,
          text: chip.dataset.atText || ""
        });
        insertMentionAtCursor(authorName);
        atPopoverEl.hidden = true;
      }
    });

    const emojiToggleEl = document.getElementById("chatEmojiToggle");
    const emojiPickerEl = document.getElementById("chatEmojiPicker");
    const emojiTabsEl = document.getElementById("chatEmojiTabs");
    const emojiGridEl = document.getElementById("chatEmojiGrid");

    const EMOJI_GROUPS = [
      {
        id: "smileys",
        label: "😀 Biểu cảm",
        icons: [
          "😀", "😃", "😄", "😁", "😆", "😅", "🤣", "😂",
          "🙂", "🙃", "😉", "😊", "😇", "🥰", "😍", "🤩",
          "😘", "😗", "😋", "😛", "😜", "🤪", "😝", "🤑",
          "🤗", "🤭", "🤫", "🤔", "🫡", "🤐", "🤨", "😐",
          "😑", "😶", "😏", "😒", "🙄", "😬", "😌", "😔",
          "😪", "🤤", "😴", "😷", "🤒", "🤕", "🤢", "🤮",
          "🤧", "🥵", "🥶", "🥴", "😵", "🤯", "🤠", "🥳",
          "🥸", "😎", "🤓", "🧐", "😕", "😟", "🙁", "😮",
          "😯", "😲", "😳", "🥺", "🥹", "😦", "😧", "😨",
          "😰", "😥", "😢", "😭", "😱", "😖", "😣", "😞",
          "😓", "😩", "😫", "🥱", "😤", "😡", "😠", "🤬"
        ]
      },
      {
        id: "gestures",
        label: "👍 Cử chỉ & Tim",
        icons: [
          "👍", "👎", "👌", "🤌", "🤏", "✌️", "🤞", "🫰",
          "🤟", "🤘", "🤙", "👈", "👉", "👆", "👇", "☝️",
          "👋", "🤚", "🖐️", "✋", "🖖", "🫱", "🫲", "👏",
          "🙌", "🫶", "👐", "🤲", "🤝", "🙏", "✍️", "💪",
          "❤️", "🧡", "💛", "💚", "💙", "💜", "🖤", "🤍",
          "🤎", "💔", "❤️‍🔥", "💕", "💞", "💓", "💗", "💖",
          "💘", "💝", "💯", "💢", "💥", "💫", "💦", "💨"
        ]
      },
      {
        id: "space",
        label: "🌌 Vũ trụ & Tech",
        icons: [
          "🚀", "🛸", "🛰️", "🌌", "🪐", "🌍", "🌎", "🌏",
          "🌕", "🌖", "🌗", "🌘", "🌑", "🌒", "🌓", "🌔",
          "🌙", "⭐", "🌟", "✨", "⚡", "☄️", "🔥", "🌈",
          "💻", "🖥️", "⌨️", "🖱️", "📱", "📲", "💾", "💿",
          "🔌", "🔋", "📡", "🤖", "👾", "🎮", "🕹️", "🎧",
          "📷", "🎥", "🔬", "🔭", "⚙️", "🛠️", "🔧", "🧪"
        ]
      },
      {
        id: "life",
        label: "☕ Đời sống & Vui",
        icons: [
          "☕", "🍵", "🧋", "🥤", "🍺", "🍻", "🥂", "🍷",
          "🍕", "🍔", "🍟", "🌭", "🍿", "🍜", "🍣", "🍱",
          "🍩", "🍪", "🎂", "🍰", "🍫", "🍬", "🍉", "🍓",
          "🎵", "🎶", "🎸", "🎹", "🎤", "🎬", "🎨", "📚",
          "✏️", "📌", "📎", "💡", "🔔", "📣", "🏆", "🥇",
          "🎯", "🎲", "♟️", "⚽", "🏀", "🏎️", "✈️", "🏝️"
        ]
      },
      {
        id: "symbols",
        label: "✅ Ký hiệu",
        icons: [
          "✅", "❌", "⭕", "❗", "❓", "‼️", "⁉️", "⚠️",
          "🚫", "⛔", "♻️", "✳️", "❇️", "💠", "🔷", "🔶",
          "🔹", "🔸", "🔺", "🔻", "▪️", "▫️", "◾", "◽",
          "▶️", "⏸️", "⏹️", "⏩", "⏪", "🔁", "🔀", "🔄",
          "⬆️", "⬇️", "⬅️", "➡️", "↗️", "↘️", "↙️", "↖️"
        ]
      }
    ];

    let activeEmojiGroupId = EMOJI_GROUPS[0].id;
    let dbRef = null;
    let messages = [];

    function formatTime(ts) {
      const d = new Date(ts || Date.now());
      return d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
    }

    function promptChatLogin() {
      loginModal.open(
        "Bạn cần đăng nhập tài khoản LoKey để gửi tin nhắn trong phòng chat. Chuyển sang trang đăng nhập ngay?"
      );
    }

    function renderEmojiGroup(groupId) {
      activeEmojiGroupId = groupId;
      const group = EMOJI_GROUPS.find((g) => g.id === groupId) || EMOJI_GROUPS[0];

      if (emojiTabsEl) {
        emojiTabsEl.innerHTML = EMOJI_GROUPS.map(
          (g) => `
            <button
              type="button"
              class="emoji-tab-btn${g.id === group.id ? " is-active" : ""}"
              data-group="${g.id}"
            >${g.label}</button>
          `
        ).join("");
      }

      if (emojiGridEl) {
        emojiGridEl.innerHTML = group.icons
          .map(
            (icon) =>
              `<button type="button" class="emoji-item-btn" data-icon="${icon}" title="Chèn ${icon}">${icon}</button>`
          )
          .join("");
        emojiGridEl.scrollTop = 0;
      }
    }

    function renderMessages(list) {
      if (!messagesEl) return;
      messagesEl.innerHTML = list
        .map((m) => {
          const isSelf = Boolean(globalUser && m.uid && m.uid === globalUser.uid);
          const msgId = escapeHtml(m.id || "");
          const replyHtml =
            m.replyTo && m.replyTo.text
              ? `
                <div class="chat-quote-box" data-jump-to="${escapeHtml(m.replyTo.id || "")}" title="Nhấn để xem tin nhắn gốc">
                  <div class="chat-quote-author">↩ ${escapeHtml(m.replyTo.author || "Thành viên")}</div>
                  <div class="chat-quote-text">${escapeHtml(m.replyTo.text)}</div>
                </div>
              `
              : "";

          return `
            <div class="chat-msg${isSelf ? " is-self" : ""}" data-msg-id="${msgId}">
              <div class="chat-msg-head">
                <span class="chat-author">${escapeHtml(m.author || "Thành viên")}</span>
                <span>·</span>
                <span>${formatTime(m.time)}</span>
                <button
                  type="button"
                  class="chat-reply-btn"
                  data-reply-id="${msgId}"
                  data-reply-uid="${escapeHtml(m.uid || "")}"
                  data-reply-author="${escapeHtml(m.author || "Thành viên")}"
                  data-reply-text="${escapeHtml(m.text || "")}"
                >↩ Trả lời</button>
              </div>
              ${replyHtml}
              <div class="chat-msg-text">${escapeHtml(m.text)}</div>
            </div>
          `;
        })
        .join("");
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    if (messagesEl) {
      messagesEl.addEventListener("click", (e) => {
        const replyBtn = e.target.closest(".chat-reply-btn");
        if (replyBtn) {
          if (!globalUser) {
            promptChatLogin();
            return;
          }
          setReplyTarget({
            id: replyBtn.dataset.replyId || "",
            uid: replyBtn.dataset.replyUid || "",
            author: replyBtn.dataset.replyAuthor || "Thành viên",
            text: replyBtn.dataset.replyText || ""
          });
          return;
        }

        const quoteBox = e.target.closest(".chat-quote-box");
        if (quoteBox) {
          const targetId = quoteBox.dataset.jumpTo;
          if (!targetId) return;
          const targetMsg = messagesEl.querySelector(`.chat-msg[data-msg-id="${CSS.escape(targetId)}"]`);
          if (targetMsg) {
            targetMsg.scrollIntoView({ behavior: "smooth", block: "center" });
            targetMsg.classList.add("is-highlighted");
            setTimeout(() => targetMsg.classList.remove("is-highlighted"), 1300);
          }
        }
      });
    }

    onGlobalAuthChange((user) => {
      if (inputEl) {
        inputEl.placeholder = user
          ? "Nhập tin nhắn và nhấn Enter..."
          : "Bấm vào đây để đăng nhập và trò chuyện...";
      }
      if (!user) {
        setReplyTarget(null);
        atPopoverEl.hidden = true;
        if (emojiPickerEl) {
          emojiPickerEl.hidden = true;
          if (emojiToggleEl) emojiToggleEl.setAttribute("aria-expanded", "false");
        }
      }
      renderMessages(messages);
      syncIncomingReplyAlert(messages);
    });

    renderEmojiGroup(activeEmojiGroupId);

    if (inputEl) {
      inputEl.addEventListener("focus", (e) => {
        if (!globalUser) {
          e.target.blur();
          promptChatLogin();
        }
      });
    }

    if (emojiToggleEl && emojiPickerEl) {
      emojiToggleEl.addEventListener("click", () => {
        if (!globalUser) {
          promptChatLogin();
          return;
        }
        const willOpen = emojiPickerEl.hidden;
        emojiPickerEl.hidden = !willOpen;
        emojiToggleEl.setAttribute("aria-expanded", String(willOpen));
        if (willOpen) atPopoverEl.hidden = true;
      });
    }

    if (emojiTabsEl) {
      emojiTabsEl.addEventListener("click", (e) => {
        const tabBtn = e.target.closest(".emoji-tab-btn");
        if (!tabBtn) return;
        renderEmojiGroup(tabBtn.dataset.group);
      });
    }

    if (emojiGridEl) {
      emojiGridEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".emoji-item-btn");
        if (!btn || !inputEl) return;
        if (!globalUser) {
          promptChatLogin();
          return;
        }

        const icon = btn.dataset.icon || "";
        const maxLen = Number(inputEl.maxLength) || 500;
        const currentVal = inputEl.value;
        if (currentVal.length + icon.length > maxLen) return;

        const start = typeof inputEl.selectionStart === "number" ? inputEl.selectionStart : currentVal.length;
        const end = typeof inputEl.selectionEnd === "number" ? inputEl.selectionEnd : currentVal.length;

        inputEl.value = currentVal.slice(0, start) + icon + currentVal.slice(end);
        const nextPos = start + icon.length;
        inputEl.focus();
        inputEl.setSelectionRange(nextPos, nextPos);
      });
    }

    firebaseReadyPromise.then((app) => {
      if (!app || !window.firebase.database) return;
      dbRef = window.firebase.database().ref("lokey/room/messages");

      if (statusEl) {
        statusEl.textContent = "Real-time trực tuyến";
      }

      dbRef.limitToLast(120).on("value", (snap) => {
        const val = snap.val() || {};
        messages = Object.entries(val)
          .map(([id, item]) => ({ ...item, id }))
          .sort((a, b) => (a.time || 0) - (b.time || 0));
        renderMessages(messages);
        syncIncomingReplyAlert(messages);
      });

      if (formEl && inputEl) {
        formEl.addEventListener("submit", async (e) => {
          e.preventDefault();
          if (!globalUser || !dbRef) {
            promptChatLogin();
            return;
          }
          const text = inputEl.value.trim();
          if (!text) return;

          const newMsg = {
            uid: globalUser.uid,
            author: getDisplayName(globalUser),
            text,
            time: Date.now()
          };

          if (activeReplyTarget && activeReplyTarget.text) {
            newMsg.replyTo = {
              id: activeReplyTarget.id || "",
              uid: activeReplyTarget.uid || "",
              author: activeReplyTarget.author || "Thành viên",
              text: String(activeReplyTarget.text).slice(0, 140)
            };
          }

          try {
            await dbRef.push(newMsg);
            inputEl.value = "";
            setReplyTarget(null);
            atPopoverEl.hidden = true;
            if (emojiPickerEl) {
              emojiPickerEl.hidden = true;
              if (emojiToggleEl) emojiToggleEl.setAttribute("aria-expanded", "false");
            }
            inputEl.focus();
          } catch (err) {
            console.error("Không gửi được tin nhắn:", err);
          }
        });
      }
    });
  }
})();

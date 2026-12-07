(() => {
  /* 0. Danh sách Menu chuẩn dùng chung toàn site */
  const SITE_NAV_ITEMS = [
    { href: "index.html", nav: "home", label: "Trang chủ" },
    { href: "trick.html", nav: "trick", label: "Trick" },
    { href: "posts.html", nav: "posts", label: "Post" },
    { href: "chat.html", nav: "chat", label: "Chat" }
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
          <a href="index.html" class="brand" aria-label="LoKey Trang chủ">
            <span class="brand-dots" aria-hidden="true">
              <span></span><span></span><span></span>
            </span>
            <span class="brand-text">LoKey</span>
          </a>

          <div class="nav-right">
            <nav aria-label="Điều hướng chính">${navHtml}</nav>

            <div class="header-auth-slot" id="headerAuthSlot">
              <a href="login.html" class="header-login-btn" id="headerLoginBtn">Đăng nhập</a>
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
    const file = window.location.pathname.split("/").pop() || "index.html";
    return `${file}${window.location.search || ""}`;
  }

  function buildLoginUrl() {
    const ret = getCurrentRelativeReturnUrl();
    if (ret.startsWith("login.html")) return "login.html";
    return `login.html?redirect=${encodeURIComponent(ret)}`;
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

  /* 5. Trang đăng nhập / đăng ký riêng (login.html) */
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
    const rawRedirect = params.get("redirect") || "index.html";
    const safeRedirect =
      rawRedirect && !rawRedirect.startsWith("http") && !rawRedirect.startsWith("//")
        ? rawRedirect
        : "index.html";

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

  /* 6. Hộp Feed (4 phần) + Box nổi Bài viết mới nhất (6 phần) + Đèn kéo tỏa sáng từ đầu bóng */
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
        spotlightEl.href = "post.html?id=1";
      }

      if (spotlightEl.parentElement !== splitWrap) {
        splitWrap.appendChild(spotlightEl);
      }
    }

    if (feedContainer && !feedContainer.querySelector(".lamp-pull-wrap")) {
      const pullWrap = document.createElement("div");
      pullWrap.className = "lamp-pull-wrap";
      pullWrap.setAttribute("role", "button");
      pullWrap.setAttribute("tabindex", "0");
      pullWrap.setAttribute("aria-label", "Kéo đầu bóng mọi phía trong tầm với để bật tắt và chiếu đèn Feed");
      pullWrap.innerHTML = `
        <span class="lamp-socket-cap" aria-hidden="true"></span>
        <span class="lamp-pivot-arm" aria-hidden="true">
          <span class="lamp-pull-cord"></span>
          <span class="lamp-pull-knob"></span>
        </span>
      `;
      feedContainer.appendChild(pullWrap);

      const pivotArm = pullWrap.querySelector(".lamp-pivot-arm");
      const knobEl = pullWrap.querySelector(".lamp-pull-knob");

      const MAX_REACH = 36;
      const BASE_CORD = 34;

      let lampOn = localStorage.getItem("lokey-feed-lamp") === "on";
      let curDx = 0;
      let curDy = 0;

      function syncLightOriginFromBulb() {
        if (!knobEl || !feedContainer) return;
        const boxRect = feedContainer.getBoundingClientRect();
        const knobRect = knobEl.getBoundingClientRect();
        if (!boxRect.width || !boxRect.height) return;

        const cx = knobRect.left + knobRect.width / 2 - boxRect.left;
        const cy = knobRect.top + knobRect.height / 2 - boxRect.top;

        feedContainer.style.setProperty("--bulb-lx", `${cx.toFixed(1)}px`);
        feedContainer.style.setProperty("--bulb-ly", `${cy.toFixed(1)}px`);
      }

      function applyCordPose(dx, dy) {
        curDx = dx;
        curDy = dy;
        const dist = Math.hypot(dx, dy);
        const extraCord = Math.max(0, dy);

        /* dx > 0 (kéo phải) -> đầu dưới dây phải nghiêng sang phải (rotate > 0)
           dx < 0 (kéo trái)  -> đầu dưới dây phải nghiêng sang trái (rotate < 0) */
        const angleRad = Math.atan2(dx, Math.max(14, BASE_CORD + Math.max(0, dy)));
        const angleDeg = Math.max(-42, Math.min(42, (angleRad * 180) / Math.PI));

        if (pivotArm) {
          pivotArm.style.setProperty("--dx", `${(dx * 0.55).toFixed(1)}px`);
          pivotArm.style.setProperty("--dy", `${(dy * 0.25).toFixed(1)}px`);
          pivotArm.style.setProperty("--angle", `${angleDeg.toFixed(1)}deg`);
          pivotArm.style.setProperty("--cord-len", `${(BASE_CORD + extraCord * 0.65).toFixed(1)}px`);
        }

        const pullRatio = Math.min(1, dist / MAX_REACH);
        feedContainer.style.setProperty("--bulb-spread", `${(240 + pullRatio * 95).toFixed(0)}px`);
        requestAnimationFrame(syncLightOriginFromBulb);
      }

      function syncLampState() {
        feedContainer.classList.toggle("is-lamp-on", lampOn);
        pullWrap.setAttribute("aria-pressed", String(lampOn));
        applyCordPose(0, 0);
      }

      syncLampState();
      window.addEventListener("resize", syncLightOriginFromBulb);

      function toggleLamp() {
        lampOn = !lampOn;
        localStorage.setItem("lokey-feed-lamp", lampOn ? "on" : "off");
        syncLampState();
      }

      let startX = null;
      let startY = null;
      let maxMoved = 0;

      pullWrap.addEventListener("pointerdown", (e) => {
        startX = e.clientX;
        startY = e.clientY;
        maxMoved = 0;
        pullWrap.classList.add("is-dragging");
        pullWrap.setPointerCapture(e.pointerId);
      });

      pullWrap.addEventListener("pointermove", (e) => {
        if (startX === null || startY === null) return;
        const rawDx = e.clientX - startX;
        const rawDy = e.clientY - startY;
        const dist = Math.hypot(rawDx, rawDy);
        maxMoved = Math.max(maxMoved, dist);

        if (dist > MAX_REACH && dist > 0) {
          const scale = MAX_REACH / dist;
          applyCordPose(rawDx * scale, rawDy * scale);
        } else {
          applyCordPose(rawDx, rawDy);
        }
      });

      function releasePull() {
        if (startX === null || startY === null) return;
        const pulledEnough = Math.hypot(curDx, curDy) >= 12 || maxMoved < 4;
        startX = null;
        startY = null;
        pullWrap.classList.remove("is-dragging");
        applyCordPose(0, 0);
        if (pulledEnough) {
          toggleLamp();
        }
      }

      pullWrap.addEventListener("pointerup", releasePull);
      pullWrap.addEventListener("pointercancel", releasePull);
      pullWrap.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleLamp();
        }
      });
    }

    renderHomeLatestSpotlight = (latestPost) => {
      if (!spotlightEl) return;
      if (!latestPost) {
        spotlightEl.href = "posts.html";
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

      spotlightEl.href = `post.html?id=${encodeURIComponent(latestPost.id)}`;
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

      reactionsWrapEl.addEventListener("click", async (e) => {
        const pill = e.target.closest(".react-pill");
        if (!pill || isReacting) return;

        const key = pill.dataset.react;
        if (!REACTION_KEYS.includes(key)) return;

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
      <a href="post.html?id=${encodeURIComponent(item.id)}" class="post-card">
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

  /* 9. Phòng chat thời gian thực */
  if (page === "chat") {
    const messagesEl = document.getElementById("chatMessages");
    const formEl = document.getElementById("chatForm");
    const inputEl = document.getElementById("chatMessageInput");
    const noteEl = document.getElementById("chatModeNote");
    const statusEl = document.getElementById("chatOnlineStatus");
    const userSummaryEl = document.getElementById("chatUserSummary");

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
          return `
            <div class="chat-msg${isSelf ? " is-self" : ""}">
              <div class="chat-msg-head">
                <span class="chat-author">${escapeHtml(m.author || "Thành viên")}</span>
                <span>·</span>
                <span>${formatTime(m.time)}</span>
              </div>
              <div class="chat-msg-text">${escapeHtml(m.text)}</div>
            </div>
          `;
        })
        .join("");
      messagesEl.scrollTop = messagesEl.scrollHeight;
    }

    onGlobalAuthChange((user) => {
      if (userSummaryEl) {
        userSummaryEl.textContent = user
          ? `${getDisplayName(user)} (${user.email || ""})`
          : "Chế độ khách (Đăng nhập để gửi tin nhắn)";
      }
      if (inputEl) {
        inputEl.placeholder = user
          ? "Nhập tin nhắn và nhấn Enter..."
          : "Bấm vào đây để đăng nhập và trò chuyện...";
      }
      if (!user && emojiPickerEl) {
        emojiPickerEl.hidden = true;
        if (emojiToggleEl) emojiToggleEl.setAttribute("aria-expanded", "false");
      }
      renderMessages(messages);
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

      if (noteEl) {
        noteEl.textContent = "Phòng trò chuyện trực tuyến theo thời gian thực.";
      }
      if (statusEl) {
        statusEl.textContent = "Real-time trực tuyến";
      }

      dbRef.limitToLast(120).on("value", (snap) => {
        const val = snap.val() || {};
        messages = Object.values(val).sort((a, b) => (a.time || 0) - (b.time || 0));
        renderMessages(messages);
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

          try {
            await dbRef.push(newMsg);
            inputEl.value = "";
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

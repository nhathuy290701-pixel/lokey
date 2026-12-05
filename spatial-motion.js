(() => {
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

  /* 2. Nổi bật mục đang chọn trên Header (tắt nổi bật khi đang ở trong trang bài viết) */
  const page = document.body.dataset.page || "home";
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));

  if (page === "post") {
    navLinks.forEach((link) => link.classList.remove("active"));
  } else {
    navLinks.forEach((link) => {
      link.classList.toggle("active", link.dataset.nav === page);
    });
  }

  /* Cấu hình Firebase dùng chung cho Feed Reactions & Phòng Chat */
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

  function getFirebaseApp() {
    if (!window.firebase) return null;
    if (!window.firebase.apps.length) {
      window.firebase.initializeApp(firebaseConfig);
    }
    return window.firebase.app();
  }

  /* 3. Hộp Feed chìm trên Trang chủ + thả cảm xúc thời gian thực */
  if (page === "home") {
    const feedDateEl = document.getElementById("homeFeedDate");
    const feedContentEl = document.getElementById("homeFeedContent");
    const feedNavEl = document.getElementById("homeFeedNav");
    const feedCounterEl = document.getElementById("homeFeedCounter");
    const feedPrevBtn = document.getElementById("feedPrevBtn");
    const feedNextBtn = document.getElementById("feedNextBtn");
    const reactionsWrapEl = document.getElementById("homeFeedReactions");

    const REACTION_KEYS = ["like", "love", "haha", "sad", "fire"];
    let feedItems = [
      {
        id: "f1",
        date: "05/12/2026",
        content: "Chào mừng đến với LoKey. Một góc nhỏ ghi lại những mẹo nhanh, dòng suy nghĩ ngẫu hứng và những cuộc trò chuyện nhẹ nhàng trong không gian tối."
      }
    ];
    let currentFeedIdx = 0;
    let activeReactionRef = null;
    let activeReactionListener = null;

    function getUserReactionsMap() {
      try {
        return JSON.parse(localStorage.getItem("lokey-feed-reacts") || "{}");
      } catch {
        return {};
      }
    }

    function setUserReactionForFeed(feedId, reactionKeyOrNull) {
      const map = getUserReactionsMap();
      if (reactionKeyOrNull) {
        map[feedId] = reactionKeyOrNull;
      } else {
        delete map[feedId];
      }
      localStorage.setItem("lokey-feed-reacts", JSON.stringify(map));
    }

    function syncActiveReactionClass(feedId) {
      if (!reactionsWrapEl) return;
      const myChoice = getUserReactionsMap()[feedId] || null;
      REACTION_KEYS.forEach((key) => {
        const pill = reactionsWrapEl.querySelector(`.react-pill[data-react="${key}"]`);
        if (pill) pill.classList.toggle("is-reacted", myChoice === key);
      });
    }

    function updateReactionUI(feedId, countsObj) {
      if (!reactionsWrapEl) return;
      REACTION_KEYS.forEach((key) => {
        const countEl = reactionsWrapEl.querySelector(`[data-count-for="${key}"]`);
        const val = Math.max(0, Number((countsObj && countsObj[key]) || 0));
        if (countEl) countEl.textContent = String(val);
      });
      syncActiveReactionClass(feedId);
    }

    function bindFeedReactions(feedId) {
      if (activeReactionRef && activeReactionListener) {
        activeReactionRef.off("value", activeReactionListener);
      }

      updateReactionUI(feedId, {});

      const app = getFirebaseApp();
      if (!app || !window.firebase.database) return;

      activeReactionRef = window.firebase.database().ref(`lokey/feed_reactions/${feedId}`);
      activeReactionListener = (snap) => {
        updateReactionUI(feedId, snap.val() || {});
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

        const currentItem = feedItems[currentFeedIdx] || feedItems[0];
        if (!currentItem) return;

        const feedId = currentItem.id;
        const app = getFirebaseApp();
        if (!app || !window.firebase.database) {
          console.warn("Firebase Database chưa sẵn sàng.");
          return;
        }

        isReacting = true;
        const prevChoice = getUserReactionsMap()[feedId] || null;
        const nextChoice = prevChoice === key ? null : key;

        setUserReactionForFeed(feedId, nextChoice);
        syncActiveReactionClass(feedId);

        const baseRef = window.firebase.database().ref(`lokey/feed_reactions/${feedId}`);

        try {
          if (prevChoice) {
            await baseRef.child(prevChoice).transaction((cur) => Math.max(0, (Number(cur) || 0) - 1));
          }
          if (nextChoice) {
            await baseRef.child(nextChoice).transaction((cur) => (Number(cur) || 0) + 1);
          }
        } catch (err) {
          console.error("Lỗi cập nhật cảm xúc trên Firebase:", err);
          setUserReactionForFeed(feedId, prevChoice);
          syncActiveReactionClass(feedId);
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
      currentFeedIdx = 0;
      renderCurrentFeed();
    })();
  }

  /* 4. Nạp danh sách bài viết từ data/posts/ (cho Pages CMS + GitHub) */
  const POST_IDS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];

  function parseDateVN(dateStr) {
    if (!dateStr) return 0;
    const parts = dateStr.split("/").map(Number);
    if (parts.length === 3) {
      return new Date(parts[2], parts[1] - 1, parts[0]).getTime() || 0;
    }
    return 0;
  }

  async function fetchAllPosts() {
    const results = await Promise.all(
      POST_IDS.map(async (id) => {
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

  function escapeHtml(str) {
    const div = document.createElement("div");
    div.textContent = str || "";
    return div.innerHTML;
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

  /* 5. Hiệu ứng nghiêng 3D, ánh sáng, gợn sóng & mờ cận */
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

  /* 6. Phòng chat thời gian thực qua Firebase Auth (Google + Email/Password) & Realtime DB */
  if (page === "chat") {
    const messagesEl = document.getElementById("chatMessages");
    const formEl = document.getElementById("chatForm");
    const inputEl = document.getElementById("chatMessageInput");
    const sendBtnEl = document.getElementById("chatSendBtn");
    const noteEl = document.getElementById("chatModeNote");
    const statusEl = document.getElementById("chatOnlineStatus");

    const authBoxEl = document.getElementById("chatAuthBox");
    const userSummaryEl = document.getElementById("chatUserSummary");
    const googleBtnEl = document.getElementById("googleLoginBtn");
    const emailFormEl = document.getElementById("emailAuthForm");
    const emailInputEl = document.getElementById("authEmail");
    const passInputEl = document.getElementById("authPassword");
    const registerBtnEl = document.getElementById("registerEmailBtn");
    const logoutBtnEl = document.getElementById("logoutBtn");
    const errorEl = document.getElementById("chatAuthError");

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
    let currentUser = null;
    let dbRef = null;
    let messages = [];

    function formatTime(ts) {
      const d = new Date(ts || Date.now());
      return d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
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

    function setAuthError(msg) {
      if (errorEl) errorEl.textContent = msg || "";
    }

    function renderEmojiGroup(groupId) {
      activeEmojiGroupId = groupId;
      const group = EMOJI_GROUPS.find((g) => g.id === groupId) || EMOJI_GROUPS[0];
      const isDisabled = !currentUser;

      if (emojiTabsEl) {
        emojiTabsEl.innerHTML = EMOJI_GROUPS.map(
          (g) => `
            <button
              type="button"
              class="emoji-tab-btn${g.id === group.id ? " is-active" : ""}"
              data-group="${g.id}"
              ${isDisabled ? "disabled" : ""}
            >${g.label}</button>
          `
        ).join("");
      }

      if (emojiGridEl) {
        emojiGridEl.innerHTML = group.icons
          .map(
            (icon) =>
              `<button type="button" class="emoji-item-btn" data-icon="${icon}" title="Chèn ${icon}" ${
                isDisabled ? "disabled" : ""
              }>${icon}</button>`
          )
          .join("");
        emojiGridEl.scrollTop = 0;
      }
    }

    function setEmojiDisabled(disabled) {
      if (emojiToggleEl) emojiToggleEl.disabled = disabled;
      if (emojiTabsEl) {
        emojiTabsEl.querySelectorAll(".emoji-tab-btn").forEach((btn) => {
          btn.disabled = disabled;
        });
      }
      if (emojiGridEl) {
        emojiGridEl.querySelectorAll(".emoji-item-btn").forEach((btn) => {
          btn.disabled = disabled;
        });
      }
      if (disabled && emojiPickerEl) {
        emojiPickerEl.hidden = true;
        if (emojiToggleEl) emojiToggleEl.setAttribute("aria-expanded", "false");
      }
    }

    function renderMessages(list) {
      if (!messagesEl) return;
      messagesEl.innerHTML = list
        .map((m) => {
          const isSelf = Boolean(currentUser && m.uid && m.uid === currentUser.uid);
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

    function updateAuthUI(user) {
      currentUser = user;
      const loggedIn = Boolean(user);

      if (authBoxEl) authBoxEl.style.display = loggedIn ? "none" : "flex";
      if (logoutBtnEl) logoutBtnEl.style.display = loggedIn ? "inline-flex" : "none";

      if (userSummaryEl) {
        userSummaryEl.textContent = loggedIn
          ? `${getDisplayName(user)} (${user.email || ""})`
          : "Chưa đăng nhập";
      }

      if (inputEl) {
        inputEl.disabled = !loggedIn;
        inputEl.placeholder = loggedIn
          ? "Nhập tin nhắn và nhấn Enter..."
          : "Đăng nhập để nhập tin nhắn...";
      }
      if (sendBtnEl) sendBtnEl.disabled = !loggedIn;

      setEmojiDisabled(!loggedIn);
      renderEmojiGroup(activeEmojiGroupId);
      renderMessages(messages);
    }

    renderEmojiGroup(activeEmojiGroupId);
    setEmojiDisabled(true);

    if (emojiToggleEl && emojiPickerEl) {
      emojiToggleEl.addEventListener("click", () => {
        if (!currentUser || emojiToggleEl.disabled) return;
        const willOpen = emojiPickerEl.hidden;
        emojiPickerEl.hidden = !willOpen;
        emojiToggleEl.setAttribute("aria-expanded", String(willOpen));
      });
    }

    if (emojiTabsEl) {
      emojiTabsEl.addEventListener("click", (e) => {
        const tabBtn = e.target.closest(".emoji-tab-btn");
        if (!tabBtn || tabBtn.disabled) return;
        renderEmojiGroup(tabBtn.dataset.group);
      });
    }

    if (emojiGridEl) {
      emojiGridEl.addEventListener("click", (e) => {
        const btn = e.target.closest(".emoji-item-btn");
        if (!btn || btn.disabled || !inputEl) return;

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

    const app = getFirebaseApp();
    if (app) {
      const auth = window.firebase.auth();
      dbRef = window.firebase.database().ref("lokey/room/messages");

      if (noteEl) {
        noteEl.textContent = "Đã kết nối phòng chat trực tuyến. Đăng nhập Google hoặc Email/Mật khẩu để gửi tin nhắn.";
      }
      if (statusEl) {
        statusEl.textContent = "Real-time trực tuyến";
      }

      dbRef.limitToLast(120).on("value", (snap) => {
        const val = snap.val() || {};
        messages = Object.values(val).sort((a, b) => (a.time || 0) - (b.time || 0));
        renderMessages(messages);
      });

      auth.onAuthStateChanged((user) => {
        updateAuthUI(user);
      });

      if (googleBtnEl) {
        googleBtnEl.addEventListener("click", async () => {
          setAuthError("");
          try {
            const provider = new window.firebase.auth.GoogleAuthProvider();
            await auth.signInWithPopup(provider);
          } catch (err) {
            setAuthError(err.message || "Không thể đăng nhập bằng Google.");
          }
        });
      }

      if (emailFormEl) {
        emailFormEl.addEventListener("submit", async (e) => {
          e.preventDefault();
          setAuthError("");
          const email = (emailInputEl && emailInputEl.value.trim()) || "";
          const pass = (passInputEl && passInputEl.value) || "";
          try {
            await auth.signInWithEmailAndPassword(email, pass);
          } catch (err) {
            setAuthError(err.message || "Sai email hoặc mật khẩu.");
          }
        });
      }

      if (registerBtnEl) {
        registerBtnEl.addEventListener("click", async () => {
          setAuthError("");
          const email = (emailInputEl && emailInputEl.value.trim()) || "";
          const pass = (passInputEl && passInputEl.value) || "";
          if (!email || pass.length < 6) {
            setAuthError("Nhập email hợp lệ và mật khẩu ít nhất 6 ký tự để tạo tài khoản.");
            return;
          }
          try {
            await auth.createUserWithEmailAndPassword(email, pass);
          } catch (err) {
            setAuthError(err.message || "Không thể tạo tài khoản mới.");
          }
        });
      }

      if (logoutBtnEl) {
        logoutBtnEl.addEventListener("click", async () => {
          setAuthError("");
          await auth.signOut();
        });
      }

      if (formEl && inputEl) {
        formEl.addEventListener("submit", async (e) => {
          e.preventDefault();
          if (!currentUser || !dbRef) {
            setAuthError("Bạn cần đăng nhập trước khi gửi tin nhắn.");
            return;
          }
          const text = inputEl.value.trim();
          if (!text) return;

          const newMsg = {
            uid: currentUser.uid,
            author: getDisplayName(currentUser),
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
            setAuthError(err.message || "Không gửi được tin nhắn.");
          }
        });
      }
    }
  }
})();

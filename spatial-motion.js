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

  /* 3. Nạp danh sách bài viết từ data/posts/ (cho Pages CMS + GitHub) */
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

  /* 4. Hiệu ứng nghiêng 3D, ánh sáng, gợn sóng & mờ cận */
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

  /* 5. Phòng chat thời gian thực qua Firebase Realtime Database */
  if (page === "chat") {
    const messagesEl = document.getElementById("chatMessages");
    const formEl = document.getElementById("chatForm");
    const inputEl = document.getElementById("chatMessageInput");
    const nickEl = document.getElementById("chatNickname");
    const noteEl = document.getElementById("chatModeNote");
    const statusEl = document.getElementById("chatOnlineStatus");

    const clientId =
      sessionStorage.getItem("lokey-client-id") ||
      `u_${Math.random().toString(36).slice(2, 9)}`;
    sessionStorage.setItem("lokey-client-id", clientId);

    if (nickEl) {
      nickEl.value = localStorage.getItem("lokey-nick") || "Khách";
      nickEl.addEventListener("input", () => {
        localStorage.setItem("lokey-nick", nickEl.value.trim() || "Khách");
      });
    }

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

    const useFirebase = Boolean(
      firebaseConfig &&
      window.firebase &&
      firebaseConfig.databaseURL
    );

    const STORAGE_KEY = "lokey-room-messages-v1";
    const channel =
      typeof BroadcastChannel !== "undefined"
        ? new BroadcastChannel("lokey-realtime-chat")
        : null;

    let messages = [];

    function formatTime(ts) {
      const d = new Date(ts || Date.now());
      return d.toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" });
    }

    function renderMessages(list) {
      if (!messagesEl) return;
      messagesEl.innerHTML = list
        .map((m) => {
          const isSelf = m.senderId === clientId;
          return `
            <div class="chat-msg${isSelf ? " is-self" : ""}">
              <div class="chat-msg-head">
                <span class="chat-author">${escapeHtml(m.author || "Khách")}</span>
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

    function loadLocalMessages() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
      } catch {
        return [];
      }
    }

    function saveLocalMessages(list) {
      const trimmed = list.slice(-120);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    }

    let dbRef = null;

    if (useFirebase) {
      if (!window.firebase.apps.length) {
        window.firebase.initializeApp(firebaseConfig);
      }
      dbRef = window.firebase.database().ref("lokey/room/messages");
      if (noteEl) {
        noteEl.textContent = "Đang kết nối thời gian thực qua Firebase Realtime Database cho nhiều người cùng tham gia.";
      }
      if (statusEl) {
        statusEl.textContent = "Real-time trực tuyến";
      }

      dbRef.limitToLast(120).on("value", (snap) => {
        const val = snap.val() || {};
        messages = Object.values(val).sort((a, b) => (a.time || 0) - (b.time || 0));
        renderMessages(messages);
      });
    } else {
      messages = loadLocalMessages();
      if (!messages.length) {
        messages = [
          {
            id: "welcome-1",
            senderId: "system",
            author: "LoKey",
            text: "Chào mừng vào phòng chat. Mở thêm tab chat.html để thử gửi tin nhắn trực tiếp giữa các tab.",
            time: Date.now()
          }
        ];
        saveLocalMessages(messages);
      }
      renderMessages(messages);

      if (channel) {
        channel.addEventListener("message", (ev) => {
          if (ev.data && ev.data.type === "new_msg" && ev.data.payload) {
            messages = loadLocalMessages();
            renderMessages(messages);
          }
        });
      }

      window.addEventListener("storage", (ev) => {
        if (ev.key === STORAGE_KEY) {
          messages = loadLocalMessages();
          renderMessages(messages);
        }
      });
    }

    if (formEl && inputEl) {
      formEl.addEventListener("submit", (e) => {
        e.preventDefault();
        const text = inputEl.value.trim();
        if (!text) return;

        const author = (nickEl && nickEl.value.trim()) || "Khách";
        const newMsg = {
          id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          senderId: clientId,
          author,
          text,
          time: Date.now()
        };

        if (useFirebase && dbRef) {
          dbRef.push(newMsg);
        } else {
          messages = [...loadLocalMessages(), newMsg];
          saveLocalMessages(messages);
          renderMessages(messages);
          if (channel) {
            channel.postMessage({ type: "new_msg", payload: newMsg });
          }
        }

        inputEl.value = "";
        inputEl.focus();
      });
    }
  }
})();
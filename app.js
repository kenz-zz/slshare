const DEFAULT_AVATAR = "https://tr.rbxcdn.com/30DAY-AvatarHeadshot-Default-Png/150/150/AvatarHeadshot/Png/noFilter";
const DEFAULT_BANNER = "https://placehold.co/1280x420/1b2438/60a5fa?text=slshare.xyz+Banner";

const DEFAULT_PROFILE = {
  displayName: "Guest Builder",
  username: "guest_builder",
  bio: "Berbagi script Luau & AssetID Roblox.",
  linkBio: "https://slshare.xyz",
  avatar: DEFAULT_AVATAR,
  banner: DEFAULT_BANNER
};

const SEED_POSTS = [
  {
    id: "post-demo-1",
    title: "LiquidGlass Shiftlock & Wallhop Controller",
    description: "Modul kontrol kamera & pergerakan untuk Roblox.\nMendukung sentuhan layar maupun keyboard serta mudah disesuaikan.",
    category: "Script",
    tags: ["#guikeren", "#obby", "#studiolite", "#luau"],
    thumbnails: [
      "https://placehold.co/1280x720/172554/60a5fa?text=Thumbnail+1:+Shiftlock",
      "https://placehold.co/1280x720/064e3b/34d399?text=Thumbnail+2:+Wallhop",
      "https://placehold.co/1280x720/4c1d95/c084fc?text=Thumbnail+3:+Config"
    ],
    ambientGlow: "rgba(96, 165, 250, 0.65)",
    tutorialUrl: "https://www.youtube.com",
    websiteUrl: "",
    scripts: [
      {
        locationLabel: "ReplicatedStorage",
        code: `-- Letakkan ModuleScript ini di ReplicatedStorage\nlocal Settings = {\n  Smoothness = 0.2,\n  MaxWallhop = 3,\n  Tag = "slshare"\n}\nreturn Settings`
      }
    ],
    assets: [
      { label: "UI Click", id: "9119713951" }
    ],
    author: "Guest Builder",
    authorHandle: "guest_builder",
    createdAt: "2 Des 2026",
    views: 215,
    likes: 34,
    favorites: 18,
    comments: [
      {
        id: "cm-1",
        author: "Guest Builder",
        time: "12m lalu",
        text: "Bisa langsung dipakai di project obby.",
        likes: 2,
        replies: [
          { author: "RBLX_User", time: "4m lalu", text: "Siap, sudah dicoba!" }
        ]
      }
    ]
  }
];

function getPostsData() {
  const raw = localStorage.getItem("slshare_posts_v4");
  if (!raw) {
    localStorage.setItem("slshare_posts_v4", JSON.stringify(SEED_POSTS));
    return SEED_POSTS;
  }
  return JSON.parse(raw);
}

function savePostsData(list) {
  localStorage.setItem("slshare_posts_v4", JSON.stringify(list));
}

function getProfileData() {
  const raw = localStorage.getItem("slshare_profile_v4");
  return raw ? { ...DEFAULT_PROFILE, ...JSON.parse(raw) } : { ...DEFAULT_PROFILE };
}

function saveProfileData(prof) {
  localStorage.setItem("slshare_profile_v4", JSON.stringify(prof));
}

function getInteractions() {
  return JSON.parse(
    localStorage.getItem("slshare_interactions_v4") ||
      '{"likedPosts":[],"favoritedPosts":[],"likedComments":[]}'
  );
}

function saveInteractions(inter) {
  localStorage.setItem("slshare_interactions_v4", JSON.stringify(inter));
}

function esc(v = "") {
  return String(v).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[c]));
}

function highlightCode(code = "") {
  const kw = /\b(local|function|return|if|then|else|elseif|end|for|while|do|in|or|and|not|true|false|nil)\b/g;
  const str = /(".*?"|'.*?'|\[\[[\s\S]*?\]\])/g;
  const com = /(--[^\n]*)/g;
  const num = /\b(\d+(?:\.\d+)?)\b/g;

  const bag = [];
  const put = (m, cls) => {
    const key = `%%SYN_${bag.length}%%`;
    bag.push(`<span class="${cls}">${esc(m)}</span>`);
    return key;
  };

  let res = String(code)
    .replace(com, (m) => put(m, "syn-com"))
    .replace(str, (m) => put(m, "syn-str"));

  res = esc(res)
    .replace(kw, `<span class="syn-kw">$1</span>`)
    .replace(num, `<span class="syn-num">$1</span>`);

  bag.forEach((html, i) => {
    res = res.replace(`%%SYN_${i}%%`, html);
  });
  return res;
}

function cropTo16x9(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const tw = 1280;
      const th = 720;
      const tr = tw / th;
      const sr = img.width / img.height;

      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (sr > tr) {
        sw = img.height * tr;
        sx = (img.width - sw) / 2;
      } else if (sr < tr) {
        sh = img.width / tr;
        sy = (img.height - sh) / 2;
      }

      const canvas = document.createElement("canvas");
      canvas.width = tw;
      canvas.height = th;
      canvas.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, tw, th);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.86));
    };
    img.onerror = reject;
    img.src = url;
  });
}

function getAmbientGlowFromImage(dataUrl) {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const c = document.createElement("canvas");
        c.width = 16;
        c.height = 9;
        const ctx = c.getContext("2d");
        ctx.drawImage(img, 0, 0, 16, 9);
        const d = ctx.getImageData(0, 0, 16, 9).data;
        let r = 0, g = 0, b = 0, n = 0;
        for (let i = 0; i < d.length; i += 4) {
          r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
        }
        resolve(`rgba(${Math.round(r / n)}, ${Math.round(g / n)}, ${Math.round(b / n)}, 0.72)`);
      } catch {
        resolve("rgba(59, 130, 246, 0.62)");
      }
    };
    img.onerror = () => resolve("rgba(59, 130, 246, 0.62)");
    img.src = dataUrl;
  });
}

/* GSAP interaktif bolak-balik saat scroll ke atas & ke bawah + Lenis */
function initInteractiveGsapAndLenis() {
  if (window.Lenis) {
    const lenis = new window.Lenis({ smoothWheel: true, duration: 1.05 });
    const tick = (time) => {
      lenis.raf(time);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    if (window.gsap && window.ScrollTrigger) {
      lenis.on("scroll", window.ScrollTrigger.update);
    }
  }

  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    window.gsap.from(".navbar", { y: -14, opacity: 0, duration: 0.5, ease: "power3.out" });
  }
}

function applyScrollReveals(selector) {
  if (!window.gsap || !window.ScrollTrigger) return;
  window.ScrollTrigger.getAll().forEach((st) => st.kill());
  window.gsap.utils.toArray(selector).forEach((el) => {
    window.gsap.fromTo(
      el,
      { y: 22, opacity: 0.25, scale: 0.985 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.5,
        ease: "power2.out",
        clearProps: "transform",
        scrollTrigger: {
          trigger: el,
          start: "top 92%",
          end: "top 20%",
          toggleActions: "play reverse play reverse"
        }
      }
    );
  });
}

function syncProfileHeaderBadges() {
  const prof = getProfileData();
  document.querySelectorAll("#menuDisplayName").forEach((el) => (el.textContent = prof.displayName));
  document.querySelectorAll("#menuHandleText").forEach((el) => (el.textContent = `@${prof.username}`));
  document.querySelectorAll("#menuAvatarImg").forEach((el) => (el.src = prof.avatar || DEFAULT_AVATAR));
}

document.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem("slshare_theme_v4") || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);

  const themeStateEl = document.getElementById("menuThemeState");
  if (themeStateEl) themeStateEl.textContent = savedTheme === "dark" ? "Gelap" : "Terang";

  syncProfileHeaderBadges();

  const navbar = document.getElementById("mainNavbar");
  const openSearchBtn = document.getElementById("openSearchBtn");
  const closeSearchBtn = document.getElementById("closeSearchBtn");
  const searchInput = document.getElementById("searchInput");
  const openNotifBtn = document.getElementById("openNotifBtn");
  const closeNotifBtn = document.getElementById("closeNotifBtn");
  const notifModal = document.getElementById("notifModal");
  const openBurgerBtn = document.getElementById("openBurgerBtn");
  const burgerDropdown = document.getElementById("burgerDropdown");
  const menuThemeBtn = document.getElementById("menuThemeBtn");

  openSearchBtn?.addEventListener("click", () => {
    burgerDropdown?.classList.remove("open");
    navbar?.classList.add("search-active");
    setTimeout(() => searchInput?.focus(), 140);
  });

  closeSearchBtn?.addEventListener("click", () => {
    navbar?.classList.remove("search-active");
    if (searchInput) {
      searchInput.value = "";
      searchInput.dispatchEvent(new Event("input"));
    }
  });

  openNotifBtn?.addEventListener("click", () => {
    burgerDropdown?.classList.remove("open");
    notifModal?.classList.add("open");
    if (window.gsap) window.gsap.fromTo(".notif-panel", { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: 0.25 });
  });

  closeNotifBtn?.addEventListener("click", () => notifModal?.classList.remove("open"));
  notifModal?.addEventListener("click", (e) => {
    if (e.target === notifModal) notifModal.classList.remove("open");
  });

  openBurgerBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    burgerDropdown?.classList.toggle("open");
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest("#burgerDropdown") && !e.target.closest("#openBurgerBtn")) {
      burgerDropdown?.classList.remove("open");
    }
  });

  menuThemeBtn?.addEventListener("click", () => {
    const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("slshare_theme_v4", next);
    if (themeStateEl) themeStateEl.textContent = next === "dark" ? "Gelap" : "Terang";
  });

  initInteractiveGsapAndLenis();

  if (document.getElementById("postGrid")) initHomePage();
  if (document.getElementById("uploadForm")) initUploadPage();
  if (document.getElementById("postDetailView")) initPostPage();
  if (document.getElementById("profileMainContent")) initProfilePage();

  if (window.lucide) window.lucide.createIcons();
});

/* ================= HOME ================= */
function initHomePage() {
  const grid = document.getElementById("postGrid");
  const searchInput = document.getElementById("searchInput");
  const chips = document.querySelectorAll(".filter-chip");
  let activeCat = "ALL";
  let q = "";

  grid.innerHTML = Array.from({ length: 4 })
    .map(() => `
      <div class="post-card" style="padding:12px; gap:10px;">
        <div class="skeleton-box" style="aspect-ratio:16/9; width:100%;"></div>
        <div class="skeleton-box" style="height:16px; width:65%;"></div>
        <div class="skeleton-box" style="height:22px; width:90%;"></div>
      </div>
    `)
    .join("");

  setTimeout(() => {
    function renderFeed() {
      const posts = getPostsData().filter((p) => {
        const matchCat = activeCat === "ALL" || p.category === activeCat;
        const term = q.toLowerCase();
        const matchTerm =
          !term ||
          p.title.toLowerCase().includes(term) ||
          p.category.toLowerCase().includes(term) ||
          (p.tags || []).some((t) => t.toLowerCase().includes(term));
        return matchCat && matchTerm;
      });

      if (!posts.length) {
        grid.innerHTML = `<p style="color:var(--text-secondary); grid-column:1/-1; text-align:center; padding:32px;">Tidak ada postingan.</p>`;
        return;
      }

      grid.innerHTML = posts
        .map((p) => {
          const thumb = (p.thumbnails && p.thumbnails[0]) || "https://placehold.co/1280x720/1b2438/60a5fa?text=slshare.xyz";
          const tagsHtml = (p.tags || []).slice(0, 2).map((t) => `<span class="tag-chip">${esc(t)}</span>`).join("");
          return `
            <a href="post.html?id=${esc(p.id)}" class="post-card">
              <div class="home-thumb-container">
                <img src="${thumb}" alt="${esc(p.title)}" class="home-thumb-img" loading="lazy" />
                <div class="home-ambient-glow" style="--ambient-color:${esc(p.ambientGlow || "rgba(59,130,246,0.62)")};"></div>
              </div>
              <div class="card-body">
                <div class="meta-inline">
                  <span class="cat-badge">${esc(p.category)}</span>
                  ${tagsHtml}
                </div>
                <h3 class="card-title">${esc(p.title)}</h3>
                <div class="card-footer">
                  <span>@${esc(p.authorHandle || p.author)}</span>
                  <span>${esc(p.createdAt)}</span>
                </div>
              </div>
            </a>
          `;
        })
        .join("");

      applyScrollReveals(".post-card");
      if (window.lucide) window.lucide.createIcons();
    }

    chips.forEach((btn) => {
      btn.addEventListener("click", () => {
        chips.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeCat = btn.dataset.cat;
        renderFeed();
      });
    });

    searchInput?.addEventListener("input", (e) => {
      q = e.target.value;
      renderFeed();
    });

    renderFeed();
  }, 260);
}

/* ================= UPLOAD ================= */
function initUploadPage() {
  const skel = document.getElementById("uploadSkeleton");
  const panel = document.getElementById("uploadFormPanel");

  setTimeout(() => {
    if (skel) skel.style.display = "none";
    if (panel) panel.style.display = "block";
    applyScrollReveals(".glass-subcard");
  }, 240);

  const dropArea = document.getElementById("thumbDropArea");
  const thumbInput = document.getElementById("thumbInput");
  const previewGrid = document.getElementById("thumbPreviewGrid");
  const upCategory = document.getElementById("upCategory");
  const websiteFieldWrap = document.getElementById("websiteFieldWrap");
  const scriptListWrap = document.getElementById("scriptListWrap");
  const assetListWrap = document.getElementById("assetListWrap");
  const upTags = document.getElementById("upTags");

  let thumbsList = [];

  function drawPreviews() {
    previewGrid.innerHTML = thumbsList
      .map((src, i) => `
        <div class="thumb-mini-card">
          <img src="${src}" alt="Thumb ${i + 1}" />
          <button type="button" class="circle-btn remove-thumb-btn" data-i="${i}" style="position:absolute; top:5px; right:5px; width:24px; height:24px;">
            <i data-lucide="x" size="12"></i>
          </button>
        </div>
      `)
      .join("");

    previewGrid.querySelectorAll(".remove-thumb-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        thumbsList.splice(Number(btn.dataset.i), 1);
        drawPreviews();
      });
    });
    if (window.lucide) window.lucide.createIcons();
  }

  dropArea.addEventListener("click", () => thumbInput.click());
  thumbInput.addEventListener("change", async (e) => {
    for (const file of Array.from(e.target.files || [])) {
      thumbsList.push(await cropTo16x9(file));
    }
    drawPreviews();
    thumbInput.value = "";
  });

  document.querySelectorAll(".rec-tag").forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = btn.dataset.tag;
      if (!upTags.value.includes(t)) upTags.value = `${upTags.value} ${t}`.trim();
    });
  });

  upCategory.addEventListener("change", () => {
    websiteFieldWrap.style.display = upCategory.value === "Website" ? "block" : "none";
  });

  function addScriptRow(loc = "ReplicatedStorage", code = "") {
    const div = document.createElement("div");
    div.className = "glass-subcard sc-item-row";
    div.innerHTML = `
      <div style="display:flex; gap:8px; margin-bottom:8px;">
        <input type="text" class="glass-input sc-loc" placeholder="Label (cth: ReplicatedStorage)" value="${esc(loc)}" />
        <button type="button" class="btn-secondary-glass del-item-btn"><i data-lucide="trash-2" size="14"></i></button>
      </div>
      <textarea class="glass-input mono-text sc-code" placeholder="-- Kode script...">${esc(code)}</textarea>
    `;
    div.querySelector(".del-item-btn").addEventListener("click", () => div.remove());
    scriptListWrap.appendChild(div);
    if (window.lucide) window.lucide.createIcons();
  }

  function addAssetRow(label = "", idVal = "") {
    const div = document.createElement("div");
    div.className = "glass-subcard as-item-row";
    div.innerHTML = `
      <div style="display:flex; gap:8px;">
        <input type="text" class="glass-input as-label" placeholder="Nama asset" value="${esc(label)}" />
        <input type="text" class="glass-input mono-text as-id" placeholder="AssetID" value="${esc(idVal)}" />
        <button type="button" class="btn-secondary-glass del-item-btn"><i data-lucide="trash-2" size="14"></i></button>
      </div>
    `;
    div.querySelector(".del-item-btn").addEventListener("click", () => div.remove());
    assetListWrap.appendChild(div);
    if (window.lucide) window.lucide.createIcons();
  }

  addScriptRow("ReplicatedStorage", "");
  addAssetRow("", "");

  document.getElementById("addScriptFieldBtn").addEventListener("click", () => addScriptRow("ServerScriptService", ""));
  document.getElementById("addAssetFieldBtn").addEventListener("click", () => addAssetRow("", ""));

  document.getElementById("uploadForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const prof = getProfileData();
    const tags = upTags.value.split(/[\s,]+/).filter(Boolean).map((t) => (t.startsWith("#") ? t : `#${t}`));
    const scripts = Array.from(document.querySelectorAll(".sc-item-row"))
      .map((row) => ({
        locationLabel: row.querySelector(".sc-loc").value.trim() || "Script",
        code: row.querySelector(".sc-code").value.trim()
      }))
      .filter((s) => s.code);

    const assets = Array.from(document.querySelectorAll(".as-item-row"))
      .map((row) => ({
        label: row.querySelector(".as-label").value.trim() || "AssetID",
        id: row.querySelector(".as-id").value.trim()
      }))
      .filter((a) => a.id);

    const thumbs = thumbsList.length ? thumbsList : ["https://placehold.co/1280x720/1b2438/60a5fa?text=slshare.xyz"];
    const ambientGlow = await getAmbientGlowFromImage(thumbs[0]);

    const newPost = {
      id: "post-" + Date.now(),
      title: document.getElementById("upTitle").value.trim(),
      description: document.getElementById("upDesc").value.trim(),
      category: upCategory.value,
      tags: tags.length ? tags : ["#roblox"],
      thumbnails: thumbs,
      ambientGlow,
      tutorialUrl: document.getElementById("upTutorial").value.trim(),
      websiteUrl: upCategory.value === "Website" ? document.getElementById("upWebsite").value.trim() : "",
      scripts,
      assets,
      author: prof.displayName,
      authorHandle: prof.username,
      createdAt: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
      views: 1,
      likes: 0,
      favorites: 0,
      comments: []
    };

    const posts = getPostsData();
    posts.unshift(newPost);
    savePostsData(posts);
    window.location.href = `post.html?id=${newPost.id}`;
  });
}

/* ================= POST DETAIL (10s CAROUSEL, COUNTDOWN, COMMENT SHEET) ================= */
function initPostPage() {
  const view = document.getElementById("postDetailView");
  const lightboxModal = document.getElementById("lightboxModal");
  const lightboxImg = document.getElementById("lightboxPreviewImg");
  const closeLightboxBtn = document.getElementById("closeLightboxBtn");

  const commentBackdrop = document.getElementById("commentSheetBackdrop");
  const commentSheet = document.getElementById("commentBottomSheet");
  const commentDragZone = document.getElementById("commentDragZone");
  const openCommentSheetBtn = document.getElementById("openCommentSheetBtn");
  const closeCommentSheetBtn = document.getElementById("closeCommentSheetBtn");
  const commentSheetTitle = document.getElementById("commentSheetTitle");
  const commentSheetList = document.getElementById("commentSheetList");
  const sheetCommentForm = document.getElementById("sheetCommentForm");
  const sheetCommentInput = document.getElementById("sheetCommentInput");
  const replyingIndicator = document.getElementById("replyingIndicator");
  const replyingTargetText = document.getElementById("replyingTargetText");
  const cancelReplyBtn = document.getElementById("cancelReplyBtn");

  view.innerHTML = `
    <div class="skeleton-box" style="aspect-ratio:16/9; width:100%; margin-bottom:14px;"></div>
    <div class="skeleton-box" style="height:24px; width:70%; margin-bottom:10px;"></div>
    <div class="skeleton-box" style="height:90px; width:100%;"></div>
  `;

  setTimeout(() => {
    const id = new URLSearchParams(window.location.search).get("id");
    const posts = getPostsData();
    const postIdx = posts.findIndex((p) => p.id === id);

    if (postIdx === -1) {
      view.innerHTML = `<p>Postingan tidak ditemukan. <a href="index.html" style="color:var(--accent);">Kembali</a></p>`;
      return;
    }

    const post = posts[postIdx];
    post.views = (post.views || 0) + 1;
    savePostsData(posts);

    const thumbs = post.thumbnails && post.thumbnails.length ? post.thumbnails : ["https://placehold.co/1280x720/1b2438/60a5fa?text=slshare.xyz"];
    let currentSlide = 0;
    let timerRaf = null;
    let slideStartTime = performance.now();
    const SLIDE_DURATION = 10000;
    let descExpanded = false;
    let replyToCommentIdx = null;

    function openLightbox(src) {
      if (!lightboxModal || !lightboxImg) return;
      lightboxImg.src = src;
      lightboxModal.classList.add("open");
      document.body.style.overflow = "hidden";
    }

    function closeLightbox() {
      if (!lightboxModal) return;
      lightboxModal.classList.remove("open");
      document.body.style.overflow = "";
    }

    closeLightboxBtn?.addEventListener("click", closeLightbox);
    lightboxModal?.addEventListener("click", (e) => {
      if (e.target === lightboxModal) closeLightbox();
    });

    function startCountdownLoop() {
      cancelAnimationFrame(timerRaf);
      slideStartTime = performance.now();
      if (thumbs.length <= 1) return;

      const step = (now) => {
        const elapsed = now - slideStartTime;
        const pct = Math.min(100, (elapsed / SLIDE_DURATION) * 100);
        const activeFill = view.querySelector(`.pill-dot-btn[data-dot="${currentSlide}"] .pill-countdown-fill`);
        if (activeFill) activeFill.style.width = `${pct}%`;

        if (elapsed >= SLIDE_DURATION) {
          goToSlide(currentSlide + 1);
          return;
        }
        timerRaf = requestAnimationFrame(step);
      };
      timerRaf = requestAnimationFrame(step);
    }

    function goToSlide(nextIdx) {
      currentSlide = (nextIdx + thumbs.length) % thumbs.length;
      const imgEl = document.getElementById("carouselImgEl");
      if (imgEl) {
        imgEl.style.opacity = "0.25";
        imgEl.style.transform = "scale(0.985)";
        setTimeout(() => {
          imgEl.src = thumbs[currentSlide];
          imgEl.style.opacity = "1";
          imgEl.style.transform = "scale(1)";
        }, 120);
      }
      view.querySelectorAll(".pill-dot-btn").forEach((btn, i) => {
        btn.classList.toggle("active", i === currentSlide);
        const fill = btn.querySelector(".pill-countdown-fill");
        if (fill) fill.style.width = "0%";
      });
      startCountdownLoop();
    }

    function renderCommentsSheet() {
      const inter = getInteractions();
      const comments = post.comments || [];
      commentSheetTitle.textContent = `${comments.length} Komentar`;

      if (!comments.length) {
        commentSheetList.innerHTML = `<p style="font-size:0.82rem; color:var(--text-secondary); text-align:center; padding:18px 0;">Belum ada komentar.</p>`;
        return;
      }

      commentSheetList.innerHTML = comments
        .map((c, cIdx) => {
          const cid = c.id || `${post.id}-c-${cIdx}`;
          const isLiked = inter.likedComments.includes(cid);
          return `
            <div class="comment-card-item">
              <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:var(--text-secondary); margin-bottom:4px;">
                <strong style="color:var(--text-primary);">@${esc(c.author)}</strong>
                <span>${esc(c.time)}</span>
              </div>
              <div style="font-size:0.86rem; line-height:1.45;">${esc(c.text)}</div>
              <div style="display:flex; gap:8px; margin-top:8px;">
                <button type="button" class="btn-secondary-glass cm-like-btn ${isLiked ? "active" : ""}" data-cidx="${cIdx}" style="padding:4px 9px; font-size:0.73rem;">
                  <i data-lucide="thumbs-up" size="12"></i> <span>${c.likes || 0}</span>
                </button>
                <button type="button" class="btn-secondary-glass cm-reply-btn" data-cidx="${cIdx}" style="padding:4px 9px; font-size:0.73rem;">
                  <i data-lucide="reply" size="12"></i> Balas
                </button>
              </div>
              ${(c.replies || []).length ? `
                <div style="margin-top:8px; padding-left:10px; border-left:2px solid var(--glass-border);">
                  ${c.replies.map((r) => `
                    <div style="font-size:0.8rem; margin-top:6px;">
                      <strong>@${esc(r.author)}</strong> <span style="color:var(--text-secondary); font-size:0.72rem;">• ${esc(r.time)}</span>
                      <div>${esc(r.text)}</div>
                    </div>
                  `).join("")}
                </div>
              ` : ""}
            </div>
          `;
        })
        .join("");

      commentSheetList.querySelectorAll(".cm-like-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const cIdx = Number(btn.dataset.cidx);
          const c = post.comments[cIdx];
          const cid = c.id || `${post.id}-c-${cIdx}`;
          c.id = cid;
          const st = getInteractions();
          if (st.likedComments.includes(cid)) return; // hanya bisa sekali
          st.likedComments.push(cid);
          c.likes = (c.likes || 0) + 1;
          saveInteractions(st);
          posts[postIdx] = post;
          savePostsData(posts);
          renderCommentsSheet();
        });
      });

      commentSheetList.querySelectorAll(".cm-reply-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          replyToCommentIdx = Number(btn.dataset.cidx);
          const target = post.comments[replyToCommentIdx];
          replyingIndicator.style.display = "flex";
          replyingTargetText.textContent = `Membalas @${target.author}`;
          sheetCommentInput.focus();
        });
      });

      if (window.lucide) window.lucide.createIcons();
    }

    cancelReplyBtn?.addEventListener("click", () => {
      replyToCommentIdx = null;
      replyingIndicator.style.display = "none";
    });

    openCommentSheetBtn?.addEventListener("click", () => {
      commentBackdrop?.classList.add("open");
      commentSheet?.classList.remove("expanded");
      renderCommentsSheet();
    });

    closeCommentSheetBtn?.addEventListener("click", () => {
      commentBackdrop?.classList.remove("open");
      commentSheet?.classList.remove("expanded");
    });

    commentBackdrop?.addEventListener("click", (e) => {
      if (e.target === commentBackdrop) {
        commentBackdrop.classList.remove("open");
        commentSheet?.classList.remove("expanded");
      }
    });

    // Geser garis atas komentar untuk menutup atau memperluas penuh layar
    let dragStartY = 0;
    commentDragZone?.addEventListener("pointerdown", (e) => {
      dragStartY = e.clientY;
    });
    commentDragZone?.addEventListener("pointerup", (e) => {
      const dy = e.clientY - dragStartY;
      if (dy > 45) {
        if (commentSheet?.classList.contains("expanded")) {
          commentSheet.classList.remove("expanded");
        } else {
          commentBackdrop?.classList.remove("open");
        }
      } else if (dy < -45) {
        commentSheet?.classList.add("expanded");
      }
    });

    sheetCommentForm?.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = sheetCommentInput.value.trim();
      if (!text) return;
      const prof = getProfileData();
      post.comments = post.comments || [];

      if (replyToCommentIdx !== null && post.comments[replyToCommentIdx]) {
        post.comments[replyToCommentIdx].replies = post.comments[replyToCommentIdx].replies || [];
        post.comments[replyToCommentIdx].replies.push({
          author: prof.displayName,
          time: "Baru saja",
          text
        });
        replyToCommentIdx = null;
        replyingIndicator.style.display = "none";
      } else {
        post.comments.unshift({
          id: "cm-" + Date.now(),
          author: prof.displayName,
          time: "Baru saja",
          text,
          likes: 0,
          replies: []
        });
      }

      posts[postIdx] = post;
      savePostsData(posts);
      sheetCommentInput.value = "";
      renderCommentsSheet();
      const countLabel = document.getElementById("postCommentCountText");
      if (countLabel) countLabel.textContent = `${post.comments.length} Komentar`;
    });

    function renderPostPage() {
      const st = getInteractions();
      const isPostLiked = st.likedPosts.includes(post.id);
      const isPostFav = st.favoritedPosts.includes(post.id);

      view.innerHTML = `
        <div class="post-carousel-stage" id="postCarouselStage">
          <img id="carouselImgEl" src="${thumbs[currentSlide]}" alt="${esc(post.title)}" class="post-carousel-slide" />
          ${thumbs.length > 1 ? `
            <button type="button" class="desktop-nav-arrow prev" id="prevSlideBtn" title="Sebelumnya">
              <i data-lucide="chevron-left" size="18"></i>
            </button>
            <button type="button" class="desktop-nav-arrow next" id="nextSlideBtn" title="Berikutnya">
              <i data-lucide="chevron-right" size="18"></i>
            </button>
            <div class="carousel-pill-bar">
              ${thumbs.map((_, i) => `
                <button type="button" class="pill-dot-btn ${i === currentSlide ? "active" : ""}" data-dot="${i}" aria-label="Slide ${i + 1}">
                  <span class="pill-countdown-fill"></span>
                </button>
              `).join("")}
            </div>
          ` : ""}
        </div>

        <div class="meta-inline" style="margin-top:14px;">
          <span class="cat-badge">${esc(post.category)}</span>
        </div>

        <h1 class="post-hero-title" style="font-size:1.38rem; line-height:1.3; margin-top:8px;">${esc(post.title)}</h1>

        <!-- Uploader, tanggal & view dalam satu barisan -->
        <div style="display:flex; align-items:center; flex-wrap:wrap; gap:8px; font-size:0.82rem; color:var(--text-secondary); margin-top:6px;">
          <span>@${esc(post.authorHandle || post.author)}</span>
          <span>•</span>
          <span>${esc(post.createdAt)}</span>
          <span>•</span>
          <span style="display:inline-flex; align-items:center; gap:4px;">
            <i data-lucide="eye" size="14"></i> ${post.views}
          </span>
        </div>

        <!-- Tagar terpisah di bawah username -->
        <div class="meta-inline" style="margin-top:8px;">
          ${(post.tags || []).map((t) => `<span class="tag-chip">${esc(t)}</span>`).join("")}
        </div>

        <!-- Like di kiri, Favorit di kanan (sebelah kiri Bagikan) -->
        <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; margin:14px 0 16px;">
          <button type="button" class="btn-secondary-glass ${isPostLiked ? "active" : ""}" id="likePostBtn">
            <i data-lucide="heart" size="15"></i> <span>${post.likes}</span>
          </button>

          <div style="display:flex; align-items:center; gap:8px;">
            <button type="button" class="btn-secondary-glass ${isPostFav ? "active" : ""}" id="favPostBtn">
              <i data-lucide="bookmark" size="15"></i> <span>${post.favorites}</span>
            </button>
            <button type="button" class="btn-secondary-glass" id="shareIconOnlyBtn" title="Bagikan" aria-label="Bagikan">
              <i data-lucide="share-2" size="15"></i>
            </button>
          </div>
        </div>

        <!-- Deskripsi (batas 25 baris + ...Selengkapnya) -->
        <div class="glass-subcard">
          <div class="field-label">Deskripsi</div>
          <p id="postDescText" class="${descExpanded ? "" : "desc-clamped"}" style="font-size:0.88rem; line-height:1.6;">${esc(post.description)}</p>
          <button type="button" id="toggleDescBtn" style="margin-top:6px; background:none; border:none; color:var(--accent); font-size:0.8rem; font-weight:700; cursor:pointer;">
            ${descExpanded ? "Sembunyikan" : "...Selengkapnya"}
          </button>
        </div>

        <!-- Tutorial & Website -->
        <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:16px;">
          ${post.tutorialUrl ? `<a href="${esc(post.tutorialUrl)}" target="_blank" rel="noopener" class="btn-primary-glass"><i data-lucide="play-circle" size="17"></i> Tutorial</a>` : ""}
          ${post.websiteUrl ? `<a href="${esc(post.websiteUrl)}" target="_blank" rel="noopener" class="btn-secondary-glass" style="justify-content:center; padding:11px;"><i data-lucide="external-link" size="16"></i> Kunjungi Website</a>` : ""}
        </div>

        <!-- Script (scroll ke bawah & samping + tombol copy hanya ikon + animasi copied 3 detik) -->
        ${(post.scripts || []).length ? `
          <div class="glass-subcard">
            <div class="field-label">Script</div>
            ${post.scripts.map((sc, sIdx) => `
              <div class="script-glass-box">
                <div class="script-glass-head">
                  <span>${esc(sc.locationLabel || "Script")}</span>
                  <button type="button" class="copy-icon-btn copy-sc-btn" data-sidx="${sIdx}" title="Salin">
                    <i data-lucide="copy" size="14"></i>
                  </button>
                </div>
                <div class="script-scroll-area">${highlightCode(sc.code)}</div>
              </div>
            `).join("")}
          </div>
        ` : ""}

        <!-- AssetID -->
        ${(post.assets || []).length ? `
          <div class="glass-subcard">
            <div class="field-label">AssetID</div>
            ${post.assets.map((a) => `
              <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:10px 12px; background:var(--glass-bg); border:1px solid var(--glass-border-subtle); border-radius:12px; margin-bottom:8px;">
                <div>
                  <div style="font-size:0.75rem; color:var(--text-secondary);">${esc(a.label)}</div>
                  <div class="mono-text" style="font-weight:700;">${esc(a.id)}</div>
                </div>
                <button type="button" class="copy-icon-btn copy-as-btn" data-id="${esc(a.id)}" title="Salin">
                  <i data-lucide="copy" size="14"></i>
                </button>
              </div>
            `).join("")}
          </div>
        ` : ""}

        <div class="glass-subcard" style="margin-bottom:0; display:flex; align-items:center; justify-content:space-between;">
          <span id="postCommentCountText" style="font-size:0.86rem; font-weight:700;">${(post.comments || []).length} Komentar</span>
          <button type="button" class="btn-secondary-glass" id="openCommentInlineBtn">Buka Komentar</button>
        </div>
      `;

      const stage = document.getElementById("postCarouselStage");
      let touchX = 0;
      stage?.addEventListener("touchstart", (e) => { touchX = e.touches[0].clientX; }, { passive: true });
      stage?.addEventListener("touchend", (e) => {
        const dx = e.changedTouches[0].clientX - touchX;
        if (Math.abs(dx) > 36 && thumbs.length > 1) goToSlide(currentSlide + (dx < 0 ? 1 : -1));
      }, { passive: true });

      stage?.addEventListener("click", () => openLightbox(thumbs[currentSlide]));

      document.getElementById("prevSlideBtn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        goToSlide(currentSlide - 1);
      });

      document.getElementById("nextSlideBtn")?.addEventListener("click", (e) => {
        e.stopPropagation();
        goToSlide(currentSlide + 1);
      });

      view.querySelectorAll(".pill-dot-btn").forEach((dot) => {
        dot.addEventListener("click", (e) => {
          e.stopPropagation();
          goToSlide(Number(dot.dataset.dot));
        });
      });

      document.getElementById("toggleDescBtn")?.addEventListener("click", () => {
        descExpanded = !descExpanded;
        renderPostPage();
      });

      document.getElementById("likePostBtn")?.addEventListener("click", () => {
        const cur = getInteractions();
        const i = cur.likedPosts.indexOf(post.id);
        if (i > -1) { cur.likedPosts.splice(i, 1); post.likes = Math.max(0, post.likes - 1); }
        else { cur.likedPosts.push(post.id); post.likes += 1; }
        saveInteractions(cur);
        posts[postIdx] = post;
        savePostsData(posts);
        renderPostPage();
      });

      document.getElementById("favPostBtn")?.addEventListener("click", () => {
        const cur = getInteractions();
        const i = cur.favoritedPosts.indexOf(post.id);
        if (i > -1) { cur.favoritedPosts.splice(i, 1); post.favorites = Math.max(0, post.favorites - 1); }
        else { cur.favoritedPosts.push(post.id); post.favorites += 1; }
        saveInteractions(cur);
        posts[postIdx] = post;
        savePostsData(posts);
        renderPostPage();
      });

      document.getElementById("shareIconOnlyBtn")?.addEventListener("click", () => {
        navigator.clipboard?.writeText(window.location.href);
        alert("Link disalin!");
      });

      function triggerCopyAnimation(btn, textToCopy) {
        navigator.clipboard?.writeText(textToCopy);
        btn.classList.remove("animating");
        void btn.offsetWidth;
        btn.classList.add("animating");
        btn.innerHTML = `<i data-lucide="check" size="14"></i> <span>copied</span>`;
        if (window.lucide) window.lucide.createIcons();

        setTimeout(() => {
          btn.classList.remove("animating");
          btn.innerHTML = `<i data-lucide="copy" size="14"></i>`;
          if (window.lucide) window.lucide.createIcons();
        }, 3000);
      }

      view.querySelectorAll(".copy-sc-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          const sc = post.scripts[Number(btn.dataset.sidx)];
          triggerCopyAnimation(btn, sc.code);
        });
      });

      view.querySelectorAll(".copy-as-btn").forEach((btn) => {
        btn.addEventListener("click", () => triggerCopyAnimation(btn, btn.dataset.id));
      });

      document.getElementById("openCommentInlineBtn")?.addEventListener("click", () => openCommentSheetBtn?.click());

      applyScrollReveals(".glass-subcard");
      startCountdownLoop();
      if (window.lucide) window.lucide.createIcons();
    }

    renderPostPage();
  }, 240);
}

/* ================= PROFILE (BANNER, PP, BIO, LINKBIO, EDIT SHEET, 3 TABS) ================= */
function initProfilePage() {
  const skel = document.getElementById("profileSkeleton");
  const mainContent = document.getElementById("profileMainContent");
  const editBackdrop = document.getElementById("editProfileBackdrop");
  const openEditBtn = document.getElementById("openEditProfileBtn");
  const closeEditBtn = document.getElementById("closeEditSheetBtn");
  const editForm = document.getElementById("editProfileForm");
  const tabBtns = document.querySelectorAll(".tiktok-tab-btn");
  const tabGrid = document.getElementById("profileTabGrid");

  let activeTab = "posts";

  setTimeout(() => {
    if (skel) skel.style.display = "none";
    if (mainContent) mainContent.style.display = "block";
    applyScrollReveals(".post-card");
  }, 240);

  function renderProfileInfo() {
    const prof = getProfileData();
    document.getElementById("profBannerImg").src = prof.banner || DEFAULT_BANNER;
    document.getElementById("profAvatarImg").src = prof.avatar || DEFAULT_AVATAR;
    document.getElementById("profDisplayName").textContent = prof.displayName;
    document.getElementById("profHandle").textContent = `@${prof.username}`;
    document.getElementById("profBio").textContent = prof.bio || "";
    const linkWrap = document.getElementById("profLinkWrap");
    linkWrap.innerHTML = prof.linkBio
      ? `<a href="${esc(prof.linkBio)}" target="_blank" rel="noopener" style="color:var(--accent); font-size:0.82rem; text-decoration:none; display:inline-flex; align-items:center; gap:5px;"><i data-lucide="link" size="14"></i> ${esc(prof.linkBio)}</a>`
      : "";
    syncProfileHeaderBadges();
    if (window.lucide) window.lucide.createIcons();
  }

  function renderTabPosts() {
    const prof = getProfileData();
    const posts = getPostsData();
    const inter = getInteractions();

    let items = [];
    if (activeTab === "posts") {
      items = posts.filter((p) => p.authorHandle === prof.username || p.author === prof.displayName);
    } else if (activeTab === "favorites") {
      items = posts.filter((p) => inter.favoritedPosts.includes(p.id));
    } else if (activeTab === "liked") {
      items = posts.filter((p) => inter.likedPosts.includes(p.id));
    }

    if (!items.length) {
      tabGrid.innerHTML = `<p style="color:var(--text-secondary); grid-column:1/-1; text-align:center; padding:24px;">Belum ada item di tab ini.</p>`;
      return;
    }

    tabGrid.innerHTML = items
      .map((p) => {
        const thumb = (p.thumbnails && p.thumbnails[0]) || "https://placehold.co/1280x720/1b2438/60a5fa?text=slshare.xyz";
        return `
          <a href="post.html?id=${esc(p.id)}" class="post-card">
            <div class="home-thumb-container">
              <img src="${thumb}" alt="${esc(p.title)}" class="home-thumb-img" />
              <div class="home-ambient-glow" style="--ambient-color:${esc(p.ambientGlow || "rgba(59,130,246,0.62)")};"></div>
            </div>
            <div class="card-body">
              <div class="meta-inline"><span class="cat-badge">${esc(p.category)}</span></div>
              <h3 class="card-title">${esc(p.title)}</h3>
            </div>
          </a>
        `;
      })
      .join("");

    applyScrollReveals(".post-card");
    if (window.lucide) window.lucide.createIcons();
  }

  openEditBtn?.addEventListener("click", () => {
    const prof = getProfileData();
    document.getElementById("editBannerUrl").value = prof.banner || "";
    document.getElementById("editAvatarUrl").value = prof.avatar || "";
    document.getElementById("editNameInput").value = prof.displayName || "";
    document.getElementById("editHandleInput").value = prof.username || "";
    document.getElementById("editBioInput").value = prof.bio || "";
    document.getElementById("editLinkBioInput").value = prof.linkBio || "";
    editBackdrop?.classList.add("open");
  });

  closeEditBtn?.addEventListener("click", () => editBackdrop?.classList.remove("open"));
  editBackdrop?.addEventListener("click", (e) => {
    if (e.target === editBackdrop) editBackdrop.classList.remove("open");
  });

  editForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const updated = {
      banner: document.getElementById("editBannerUrl").value.trim() || DEFAULT_BANNER,
      avatar: document.getElementById("editAvatarUrl").value.trim() || DEFAULT_AVATAR,
      displayName: document.getElementById("editNameInput").value.trim() || "Guest Builder",
      username: (document.getElementById("editHandleInput").value.trim() || "guest_builder").replace(/^@/, ""),
      bio: document.getElementById("editBioInput").value.trim(),
      linkBio: document.getElementById("editLinkBioInput").value.trim()
    };
    saveProfileData(updated);
    editBackdrop?.classList.remove("open");
    renderProfileInfo();
    renderTabPosts();
  });

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      tabBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeTab = btn.dataset.tab;
      renderTabPosts();
    });
  });

  renderProfileInfo();
  renderTabPosts();
}

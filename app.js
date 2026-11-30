const DEFAULT_AVATAR = "https://tr.rbxcdn.com/30DAY-AvatarHeadshot-Default-Png/150/150/AvatarHeadshot/Png/noFilter";

const SEED_POSTS = [
  {
    id: "sl-1",
    title: "Custom Shiftlock & Wallhop System",
    description: "Kontrol shiftlock mulus untuk mobile & desktop dengan dukungan wallhop responsif.",
    category: "Script",
    tags: ["#guikeren", "#obby", "#studiolite"],
    thumbnails: [
      "https://placehold.co/1280x720/1d2538/60a5fa?text=Shiftlock+System+16:9",
      "https://placehold.co/1280x720/1b2e28/34d399?text=Preview+UI+2"
    ],
    glowColor: "rgba(96, 165, 250, 0.34)",
    tutorialUrl: "https://www.youtube.com",
    websiteUrl: "",
    scripts: [
      {
        locationLabel: "StarterPlayerScripts",
        code: `local Players = game:GetService("Players")\nlocal player = Players.LocalPlayer\nprint("Shiftlock aktif untuk:", player.Name)`
      },
      {
        locationLabel: "ReplicatedStorage",
        code: `return {\n  WallhopEnabled = true,\n  ShiftlockSmoothing = 0.25\n}`
      }
    ],
    assets: [
      { label: "Click SFX", id: "9119713951" },
      { label: "Jump Boost Sound", id: "6895079853" }
    ],
    author: "Guest_Builder",
    createdAt: "30 Nov 2026",
    views: 142,
    likes: 28,
    favorites: 14,
    comments: [
      {
        id: "c-1",
        author: "Alvaro_RBLX",
        time: "15m lalu",
        text: "Mantap, gampang ditaruh sesuai lokasi folder.",
        likes: 3,
        replies: [
          { author: "Guest_Builder", time: "5m lalu", text: "Makasih bang!" }
        ]
      }
    ]
  },
  {
    id: "sl-2",
    title: "Pack Sound Effect & Decal UI Modern",
    description: "Kumpulan AssetID suara & referensi asset untuk mempercantik game.",
    category: "AssetID",
    tags: ["#assetid", "#sfx", "#guikeren"],
    thumbnails: [
      "https://placehold.co/1280x720/192b24/34d399?text=AssetID+Pack+16:9"
    ],
    glowColor: "rgba(52, 211, 153, 0.32)",
    tutorialUrl: "",
    websiteUrl: "https://create.roblox.com",
    scripts: [],
    assets: [
      { label: "Pop UI", id: "12221967" },
      { label: "Win Chime", id: "145487017" }
    ],
    author: "Guest_Builder",
    createdAt: "29 Nov 2026",
    views: 89,
    likes: 19,
    favorites: 9,
    comments: []
  }
];

function loadPosts() {
  const raw = localStorage.getItem("slshare_posts_v2");
  if (!raw) {
    localStorage.setItem("slshare_posts_v2", JSON.stringify(SEED_POSTS));
    return SEED_POSTS;
  }
  return JSON.parse(raw);
}

function savePosts(posts) {
  localStorage.setItem("slshare_posts_v2", JSON.stringify(posts));
}

function getGuestName() {
  return localStorage.getItem("slshare_guest_v2") || "Guest_Builder";
}

function setGuestName(name) {
  localStorage.setItem("slshare_guest_v2", (name || "").trim() || "Guest_Builder");
}

function getUserState() {
  return JSON.parse(localStorage.getItem("slshare_user_state_v2") || '{"liked":[],"favorited":[]}');
}

function saveUserState(state) {
  localStorage.setItem("slshare_user_state_v2", JSON.stringify(state));
}

function esc(str = "") {
  return String(str).replace(/[&<>"']/g, (m) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[m]));
}

/* Crop gambar apa pun ke rasio 16:9 landscape lewat Canvas */
function cropImageTo16x9(file) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const targetW = 1280;
      const targetH = 720;
      const targetRatio = targetW / targetH;
      const srcRatio = img.width / img.height;

      let sx = 0, sy = 0, sw = img.width, sh = img.height;
      if (srcRatio > targetRatio) {
        sw = img.height * targetRatio;
        sx = (img.width - sw) / 2;
      } else if (srcRatio < targetRatio) {
        sh = img.width / targetRatio;
        sy = (img.height - sh) / 2;
      }

      const canvas = document.createElement("canvas");
      canvas.width = targetW;
      canvas.height = targetH;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, targetW, targetH);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.86));
    };
    img.onerror = reject;
    img.src = url;
  });
}

/* Ambil warna dominan sederhana untuk efek glossy di bawah thumbnail */
function extractDominantGlow(dataUrl) {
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
        const data = ctx.getImageData(0, 0, 16, 9).data;
        let r = 0, g = 0, b = 0, count = 0;
        for (let i = 0; i < data.length; i += 4) {
          r += data[i];
          g += data[i + 1];
          b += data[i + 2];
          count++;
        }
        resolve(`rgba(${Math.round(r / count)}, ${Math.round(g / count)}, ${Math.round(b / count)}, 0.42)`);
      } catch {
        resolve("rgba(59, 130, 246, 0.34)");
      }
    };
    img.onerror = () => resolve("rgba(59, 130, 246, 0.34)");
    img.src = dataUrl;
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const theme = localStorage.getItem("slshare_theme_v2") || "dark";
  document.documentElement.setAttribute("data-theme", theme);

  const guestName = getGuestName();
  document.querySelectorAll("#menuUsername").forEach((el) => (el.textContent = guestName));
  document.querySelectorAll("#menuAvatar").forEach((el) => (el.src = DEFAULT_AVATAR));

  const navbar = document.getElementById("mainNavbar");
  const openSearchBtn = document.getElementById("openSearchBtn");
  const closeSearchBtn = document.getElementById("closeSearchBtn");
  const searchInput = document.getElementById("searchInput");
  const themeToggleBtn = document.getElementById("themeToggleBtn");
  const infoMenuBtn = document.getElementById("infoMenuBtn");
  const burgerMenuBtn = document.getElementById("burgerMenuBtn");
  const infoPopover = document.getElementById("infoPopover");
  const burgerPopover = document.getElementById("burgerPopover");

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("slshare_theme_v2", next);
    });
  }

  if (openSearchBtn && navbar && searchInput) {
    openSearchBtn.addEventListener("click", () => {
      infoPopover?.classList.remove("open");
      burgerPopover?.classList.remove("open");
      navbar.classList.add("search-open");
      setTimeout(() => searchInput.focus(), 140);
    });
  }

  if (closeSearchBtn && navbar && searchInput) {
    closeSearchBtn.addEventListener("click", () => {
      navbar.classList.remove("search-open");
      searchInput.value = "";
      searchInput.dispatchEvent(new Event("input"));
    });
  }

  function togglePopover(target, other) {
    other?.classList.remove("open");
    target?.classList.toggle("open");
  }

  infoMenuBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    togglePopover(infoPopover, burgerPopover);
  });

  burgerMenuBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    togglePopover(burgerPopover, infoPopover);
  });

  document.addEventListener("click", (e) => {
    if (!e.target.closest(".popover-menu")) {
      infoPopover?.classList.remove("open");
      burgerPopover?.classList.remove("open");
    }
  });

  if (document.getElementById("postGrid")) initHome();
  if (document.getElementById("uploadForm")) initUpload();
  if (document.getElementById("postDetailView")) initPostDetail();
  if (document.getElementById("profileHeading")) initProfile();

  if (window.lucide) window.lucide.createIcons();
});

/* ================= HOME + LOADING SKELETON ================= */
function initHome() {
  const grid = document.getElementById("postGrid");
  const searchInput = document.getElementById("searchInput");
  const chips = document.querySelectorAll(".filter-chip");
  let activeCat = "ALL";
  let query = "";

  grid.innerHTML = Array.from({ length: 4 })
    .map(() => `
      <div class="skeleton-card">
        <div class="skeleton skeleton-thumb"></div>
        <div class="skeleton" style="height:16px; width:65%;"></div>
        <div class="skeleton" style="height:20px; width:90%;"></div>
      </div>
    `)
    .join("");

  setTimeout(() => {
    function render() {
      const posts = loadPosts().filter((p) => {
        const matchCat = activeCat === "ALL" || p.category === activeCat;
        const q = query.toLowerCase();
        const matchQ =
          !q ||
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          (p.tags || []).some((t) => t.toLowerCase().includes(q));
        return matchCat && matchQ;
      });

      if (!posts.length) {
        grid.innerHTML = `<p style="color:var(--text-secondary); grid-column:1/-1; text-align:center; padding:32px;">Tidak ada postingan ditemukan.</p>`;
        return;
      }

      grid.innerHTML = posts
        .map((p) => {
          const thumb = (p.thumbnails && p.thumbnails[0]) || "https://placehold.co/1280x720/1d1e23/3b82f6?text=slshare.xyz";
          const tagsHtml = (p.tags || []).slice(0, 3).map((t) => `<span class="hash-tag">${esc(t)}</span>`).join("");
          return `
            <a href="post.html?id=${esc(p.id)}" class="post-card">
              <div class="thumb-wrap">
                <img src="${thumb}" alt="${esc(p.title)}" class="card-thumb" loading="lazy" />
                <div class="card-gloss-glow" style="--glow-color:${esc(p.glowColor || "rgba(59,130,246,0.34)")};"></div>
              </div>
              <div class="card-body">
                <div class="meta-inline">
                  <span class="cat-pill">${esc(p.category)}</span>
                  ${tagsHtml}
                </div>
                <h3 class="card-title">${esc(p.title)}</h3>
                <div class="card-footer-info">
                  <span>@${esc(p.author)}</span>
                  <span>${esc(p.createdAt)}</span>
                </div>
              </div>
            </a>
          `;
        })
        .join("");

      if (window.lucide) window.lucide.createIcons();
    }

    chips.forEach((btn) => {
      btn.addEventListener("click", () => {
        chips.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeCat = btn.dataset.cat;
        render();
      });
    });

    searchInput?.addEventListener("input", (e) => {
      query = e.target.value;
      render();
    });

    render();
  }, 260);
}

/* ================= UPLOAD PAGE ================= */
function initUpload() {
  const dropzone = document.getElementById("thumbDropzone");
  const fileInput = document.getElementById("thumbFilesInput");
  const previewStrip = document.getElementById("thumbPreviewStrip");
  const upCategory = document.getElementById("upCategory");
  const websiteGroup = document.getElementById("websiteLinkGroup");
  const scriptList = document.getElementById("scriptInputsList");
  const assetList = document.getElementById("assetInputsList");
  const addScriptBtn = document.getElementById("addScriptBtn");
  const addAssetBtn = document.getElementById("addAssetBtn");
  const upTags = document.getElementById("upTags");

  let croppedThumbs = [];

  function renderThumbPreviews() {
    previewStrip.innerHTML = croppedThumbs
      .map((src, idx) => `
        <div class="preview-item">
          <img src="${src}" alt="Thumb ${idx + 1}" />
          <button type="button" class="remove-mini-btn" data-idx="${idx}" title="Hapus">
            <i data-lucide="x" size="13"></i>
          </button>
        </div>
      `)
      .join("");

    previewStrip.querySelectorAll(".remove-mini-btn").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        croppedThumbs.splice(Number(btn.dataset.idx), 1);
        renderThumbPreviews();
      });
    });
    if (window.lucide) window.lucide.createIcons();
  }

  dropzone.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("change", async (e) => {
    const files = Array.from(e.target.files || []);
    for (const f of files) {
      const cropped = await cropImageTo16x9(f);
      croppedThumbs.push(cropped);
    }
    renderThumbPreviews();
    fileInput.value = "";
  });

  document.querySelectorAll(".tag-sug-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tag = btn.dataset.tag;
      if (!upTags.value.includes(tag)) {
        upTags.value = `${upTags.value} ${tag}`.trim();
      }
    });
  });

  upCategory.addEventListener("change", () => {
    websiteGroup.style.display = upCategory.value === "Website" ? "block" : "none";
  });

  function addScriptRow(loc = "ReplicatedStorage", code = "") {
    const row = document.createElement("div");
    row.className = "dynamic-item-box script-row";
    row.innerHTML = `
      <div style="display:flex; gap:8px; margin-bottom:8px;">
        <input type="text" class="input-box script-loc" placeholder="Label / Lokasi (cth: ReplicatedStorage)" value="${esc(loc)}" />
        <button type="button" class="btn-ghost remove-row-btn" title="Hapus"><i data-lucide="trash-2" size="15"></i></button>
      </div>
      <textarea class="input-box mono-box script-code" placeholder="-- Tulis atau tempel kode script di sini...">${esc(code)}</textarea>
    `;
    row.querySelector(".remove-row-btn").addEventListener("click", () => row.remove());
    scriptList.appendChild(row);
    if (window.lucide) window.lucide.createIcons();
  }

  function addAssetRow(label = "", idVal = "") {
    const row = document.createElement("div");
    row.className = "dynamic-item-box asset-row";
    row.innerHTML = `
      <div style="display:flex; gap:8px;">
        <input type="text" class="input-box asset-label" placeholder="Nama / Keterangan Asset" value="${esc(label)}" />
        <input type="text" class="input-box mono-box asset-id" placeholder="AssetID (cth: 123456789)" value="${esc(idVal)}" />
        <button type="button" class="btn-ghost remove-row-btn" title="Hapus"><i data-lucide="trash-2" size="15"></i></button>
      </div>
    `;
    row.querySelector(".remove-row-btn").addEventListener("click", () => row.remove());
    assetList.appendChild(row);
    if (window.lucide) window.lucide.createIcons();
  }

  addScriptRow("ReplicatedStorage", "");
  addAssetRow("", "");

  addScriptBtn.addEventListener("click", () => addScriptRow("ServerScriptService", ""));
  addAssetBtn.addEventListener("click", () => addAssetRow("", ""));

  document.getElementById("uploadForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const tags = upTags.value
      .split(/[\s,]+/)
      .filter(Boolean)
      .map((t) => (t.startsWith("#") ? t : `#${t}`));

    const scripts = Array.from(document.querySelectorAll(".script-row"))
      .map((r) => ({
        locationLabel: r.querySelector(".script-loc").value.trim() || "Script",
        code: r.querySelector(".script-code").value.trim()
      }))
      .filter((s) => s.code);

    const assets = Array.from(document.querySelectorAll(".asset-row"))
      .map((r) => ({
        label: r.querySelector(".asset-label").value.trim() || "AssetID",
        id: r.querySelector(".asset-id").value.trim()
      }))
      .filter((a) => a.id);

    const thumbs = croppedThumbs.length
      ? croppedThumbs
      : ["https://placehold.co/1280x720/1d1e23/3b82f6?text=slshare.xyz"];

    const glowColor = await extractDominantGlow(thumbs[0]);

    const post = {
      id: "sl-" + Date.now(),
      title: document.getElementById("upTitle").value.trim(),
      description: document.getElementById("upDesc").value.trim(),
      category: upCategory.value,
      tags: tags.length ? tags : ["#roblox"],
      thumbnails: thumbs,
      glowColor,
      tutorialUrl: document.getElementById("upTutorial").value.trim(),
      websiteUrl: upCategory.value === "Website" ? document.getElementById("upWebsite").value.trim() : "",
      scripts,
      assets,
      author: getGuestName(),
      createdAt: new Date().toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }),
      views: 1,
      likes: 0,
      favorites: 0,
      comments: []
    };

    const posts = loadPosts();
    posts.unshift(post);
    savePosts(posts);
    window.location.href = `post.html?id=${post.id}`;
  });
}

/* ================= POST DETAIL PAGE ================= */
function initPostDetail() {
  const container = document.getElementById("postDetailView");
  const id = new URLSearchParams(window.location.search).get("id");
  const posts = loadPosts();
  const idx = posts.findIndex((p) => p.id === id);

  if (idx === -1) {
    container.innerHTML = `<p>Postingan tidak ditemukan. <a href="index.html" style="color:var(--accent);">Kembali</a></p>`;
    return;
  }

  const post = posts[idx];
  post.views = (post.views || 0) + 1;
  savePosts(posts);

  let activeThumbIndex = 0;

  function render() {
    const userState = getUserState();
    const isLiked = userState.liked.includes(post.id);
    const isFav = userState.favorited.includes(post.id);
    const thumbs = post.thumbnails && post.thumbnails.length ? post.thumbnails : ["https://placehold.co/1280x720/1d1e23/3b82f6?text=slshare.xyz"];
    const mainThumb = thumbs[activeThumbIndex] || thumbs[0];

    container.innerHTML = `
      <!-- Preview Thumbnail 16:9 + Multi Thumbnail -->
      <div class="thumb-wrap" style="margin-bottom:10px;">
        <img src="${mainThumb}" alt="${esc(post.title)}" class="card-thumb" style="border-radius:16px;" />
        <div class="card-gloss-glow" style="--glow-color:${esc(post.glowColor || "rgba(59,130,246,0.34)")};"></div>
      </div>

      ${thumbs.length > 1 ? `
        <div class="preview-strip" style="margin-bottom:16px;">
          ${thumbs.map((src, i) => `
            <div class="preview-item thumb-select-btn" data-i="${i}" style="cursor:pointer; border-color:${i === activeThumbIndex ? "var(--accent)" : "var(--border-glass)"};">
              <img src="${src}" alt="Slide ${i + 1}" />
            </div>
          `).join("")}
        </div>
      ` : ""}

      <!-- Kategori & Tagar -->
      <div class="meta-inline" style="margin-bottom:8px;">
        <span class="cat-pill">${esc(post.category)}</span>
        ${(post.tags || []).map((t) => `<span class="hash-tag">${esc(t)}</span>`).join("")}
      </div>

      <!-- Judul -->
      <h1 class="post-hero-title" style="font-size:1.38rem; line-height:1.3;">${esc(post.title)}</h1>

      <!-- Username Uploader & Tanggal Postingan di bawah judul -->
      <div style="display:flex; align-items:center; gap:8px; font-size:0.82rem; color:var(--text-secondary); margin-top:6px;">
        <span>@${esc(post.author)}</span>
        <span>•</span>
        <span>${esc(post.createdAt)}</span>
      </div>

      <!-- View, Like, Favorit, Bagikan di bawah uploader -->
      <div class="stats-bar">
        <div class="stat-chip"><i data-lucide="eye" size="15"></i> <span>${post.views}</span></div>
        <button class="btn-ghost ${isLiked ? "active-state" : ""}" id="likePostBtn">
          <i data-lucide="heart" size="15"></i> <span>${post.likes}</span>
        </button>
        <button class="btn-ghost ${isFav ? "active-state" : ""}" id="favPostBtn">
          <i data-lucide="bookmark" size="15"></i> <span>${post.favorites}</span>
        </button>
        <button class="btn-ghost" id="sharePostBtn">
          <i data-lucide="share-2" size="15"></i> <span>Bagikan</span>
        </button>
      </div>

      <!-- Deskripsi -->
      <div class="section-card">
        <div class="form-label">Deskripsi</div>
        <p style="font-size:0.88rem; line-height:1.6;">${esc(post.description)}</p>
      </div>

      <!-- Tombol Tutorial & Link Website di bawahnya -->
      <div style="display:flex; flex-direction:column; gap:8px; margin-bottom:16px;">
        ${post.tutorialUrl ? `
          <a href="${esc(post.tutorialUrl)}" target="_blank" rel="noopener" class="btn-main">
            <i data-lucide="play-circle" size="17"></i> Tutorial
          </a>
        ` : ""}
        ${post.websiteUrl ? `
          <a href="${esc(post.websiteUrl)}" target="_blank" rel="noopener" class="btn-ghost" style="justify-content:center; padding:11px;">
            <i data-lucide="external-link" size="16"></i> Buka Website
          </a>
        ` : ""}
      </div>

      <!-- Bagian Script (Multi + Label Lokasi Kustom) -->
      ${(post.scripts || []).length ? `
        <div class="section-card">
          <div class="form-label">Script</div>
          ${post.scripts.map((sc, sIdx) => `
            <div class="code-block-card">
              <div class="code-block-header">
                <span>${esc(sc.locationLabel || "Script")}</span>
                <button type="button" class="mini-action-btn copy-script-btn" data-sidx="${sIdx}">
                  <i data-lucide="copy" size="13"></i> Salin
                </button>
              </div>
              <pre class="code-block-pre">${esc(sc.code)}</pre>
            </div>
          `).join("")}
        </div>
      ` : ""}

      <!-- Bagian AssetID (Multi) -->
      ${(post.assets || []).length ? `
        <div class="section-card">
          <div class="form-label">AssetID</div>
          ${post.assets.map((as) => `
            <div style="display:flex; align-items:center; justify-content:space-between; gap:8px; padding:9px 12px; background:var(--bg-card); border:1px solid var(--border-subtle); border-radius:12px; margin-bottom:8px;">
              <div>
                <div style="font-size:0.76rem; color:var(--text-secondary);">${esc(as.label)}</div>
                <div class="mono-box" style="font-weight:600;">${esc(as.id)}</div>
              </div>
              <button type="button" class="mini-action-btn copy-asset-btn" data-id="${esc(as.id)}">
                <i data-lucide="copy" size="13"></i> Salin
              </button>
            </div>
          `).join("")}
        </div>
      ` : ""}

      <!-- Komentar di paling bawah -->
      <div class="section-card" style="margin-bottom:0;">
        <div class="form-label">Komentar (${(post.comments || []).length})</div>
        <form id="commentForm" style="display:flex; gap:8px; margin-bottom:14px;">
          <input type="text" id="commentInput" class="input-box" placeholder="Tulis komentar..." required />
          <button type="submit" class="btn-main">
            <i data-lucide="corner-down-right" size="16"></i>
          </button>
        </form>

        <div id="commentsContainer">
          ${!(post.comments || []).length
            ? `<p style="font-size:0.82rem; color:var(--text-secondary);">Belum ada komentar.</p>`
            : post.comments.map((c, cIdx) => `
              <div class="comment-item">
                <div class="comment-top">
                  <strong style="color:var(--text-primary);">@${esc(c.author)}</strong>
                  <span>${esc(c.time)}</span>
                </div>
                <div style="font-size:0.86rem; line-height:1.5;">${esc(c.text)}</div>
                <div class="comment-actions">
                  <button type="button" class="mini-action-btn c-like-btn" data-cidx="${cIdx}">
                    <i data-lucide="thumbs-up" size="12"></i> ${c.likes || 0}
                  </button>
                  <button type="button" class="mini-action-btn c-reply-btn" data-cidx="${cIdx}">
                    <i data-lucide="reply" size="12"></i> Balas
                  </button>
                </div>
                ${(c.replies || []).length ? `
                  <div style="margin-top:8px; padding-left:10px; border-left:2px solid var(--border-glass);">
                    ${c.replies.map((r) => `
                      <div style="font-size:0.8rem; margin-top:6px;">
                        <strong>@${esc(r.author)}</strong> <span style="color:var(--text-secondary); font-size:0.72rem;">• ${esc(r.time)}</span>
                        <div>${esc(r.text)}</div>
                      </div>
                    `).join("")}
                  </div>
                ` : ""}
              </div>
            `).join("")}
        </div>
      </div>
    `;

    container.querySelectorAll(".thumb-select-btn").forEach((el) => {
      el.addEventListener("click", () => {
        activeThumbIndex = Number(el.dataset.i);
        render();
      });
    });

    document.getElementById("likePostBtn")?.addEventListener("click", () => {
      const st = getUserState();
      const pos = st.liked.indexOf(post.id);
      if (pos > -1) {
        st.liked.splice(pos, 1);
        post.likes = Math.max(0, (post.likes || 0) - 1);
      } else {
        st.liked.push(post.id);
        post.likes = (post.likes || 0) + 1;
      }
      saveUserState(st);
      posts[idx] = post;
      savePosts(posts);
      render();
    });

    document.getElementById("favPostBtn")?.addEventListener("click", () => {
      const st = getUserState();
      const pos = st.favorited.indexOf(post.id);
      if (pos > -1) {
        st.favorited.splice(pos, 1);
        post.favorites = Math.max(0, (post.favorites || 0) - 1);
      } else {
        st.favorited.push(post.id);
        post.favorites = (post.favorites || 0) + 1;
      }
      saveUserState(st);
      posts[idx] = post;
      savePosts(posts);
      render();
    });

    document.getElementById("sharePostBtn")?.addEventListener("click", () => {
      navigator.clipboard?.writeText(window.location.href);
      alert("Link postingan disalin!");
    });

    container.querySelectorAll(".copy-script-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sc = post.scripts[Number(btn.dataset.sidx)];
        navigator.clipboard?.writeText(sc.code);
        btn.innerHTML = `<i data-lucide="check" size="13"></i> Tersalin`;
        if (window.lucide) window.lucide.createIcons();
      });
    });

    container.querySelectorAll(".copy-asset-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        navigator.clipboard?.writeText(btn.dataset.id);
        btn.innerHTML = `<i data-lucide="check" size="13"></i> Tersalin`;
        if (window.lucide) window.lucide.createIcons();
      });
    });

    document.getElementById("commentForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = document.getElementById("commentInput");
      if (!inp.value.trim()) return;
      post.comments.unshift({
        id: "c-" + Date.now(),
        author: getGuestName(),
        time: "Baru saja",
        text: inp.value.trim(),
        likes: 0,
        replies: []
      });
      posts[idx] = post;
      savePosts(posts);
      render();
    });

    container.querySelectorAll(".c-like-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const c = post.comments[Number(btn.dataset.cidx)];
        c.likes = (c.likes || 0) + 1;
        posts[idx] = post;
        savePosts(posts);
        render();
      });
    });

    container.querySelectorAll(".c-reply-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const replyText = prompt("Balas komentar:");
        if (!replyText || !replyText.trim()) return;
        const c = post.comments[Number(btn.dataset.cidx)];
        c.replies = c.replies || [];
        c.replies.push({
          author: getGuestName(),
          time: "Baru saja",
          text: replyText.trim()
        });
        posts[idx] = post;
        savePosts(posts);
        render();
      });
    });

    if (window.lucide) window.lucide.createIcons();
  }

  render();
}

/* ================= PROFILE PAGE ================= */
function initProfile() {
  const heading = document.getElementById("profileHeading");
  const input = document.getElementById("guestNameInput");
  const saveBtn = document.getElementById("saveGuestNameBtn");
  const myGrid = document.getElementById("myPostsGrid");
  const favGrid = document.getElementById("favPostsGrid");

  const name = getGuestName();
  heading.textContent = name;
  input.value = name;

  saveBtn.addEventListener("click", () => {
    setGuestName(input.value);
    const updated = getGuestName();
    heading.textContent = updated;
    document.querySelectorAll("#menuUsername").forEach((el) => (el.textContent = updated));
    renderLists();
  });

  function cardTemplate(p) {
    const thumb = (p.thumbnails && p.thumbnails[0]) || "https://placehold.co/1280x720/1d1e23/3b82f6?text=slshare.xyz";
    return `
      <a href="post.html?id=${esc(p.id)}" class="post-card">
        <div class="thumb-wrap">
          <img src="${thumb}" alt="${esc(p.title)}" class="card-thumb" />
          <div class="card-gloss-glow" style="--glow-color:${esc(p.glowColor || "rgba(59,130,246,0.34)")};"></div>
        </div>
        <div class="card-body">
          <div class="meta-inline">
            <span class="cat-pill">${esc(p.category)}</span>
          </div>
          <h3 class="card-title">${esc(p.title)}</h3>
        </div>
      </a>
    `;
  }

  function renderLists() {
    const allPosts = loadPosts();
    const curName = getGuestName();
    const st = getUserState();

    const mine = allPosts.filter((p) => p.author === curName);
    const favs = allPosts.filter((p) => st.favorited.includes(p.id));

    myGrid.innerHTML = mine.length ? mine.map(cardTemplate).join("") : `<p style="color:var(--text-secondary);">Belum ada postingan.</p>`;
    favGrid.innerHTML = favs.length ? favs.map(cardTemplate).join("") : `<p style="color:var(--text-secondary);">Belum ada favorit.</p>`;
  }

  renderLists();
}

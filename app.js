// ================= KONFIGURASI BACKEND (SIAP DISAMBUNGKAN) =================
const CONFIG = {
  SUPABASE_URL: "", // Isi URL Project Supabase nanti
  SUPABASE_ANON_KEY: "", // Isi Anon Public Key Supabase nanti
  ROBLOX_CLIENT_ID: "", // Isi Client ID Roblox OAuth2 nanti
  DEFAULT_AVATAR: "https://tr.rbxcdn.com/30DAY-AvatarHeadshot-Default-Png/150/150/AvatarHeadshot/Png/noFilter"
};

// ================= DATA CONTOH AWAL =================
const INITIAL_POSTS = [
  {
    id: "post-101",
    title: "LiquidGlass Topbar & Shiftlock Controller (Mobile Friendly)",
    description: "Modul UI Topbar transparan dengan efek blur dan tombol shiftlock responsif untuk game obby & tower di Studio Lite.",
    category: "Script",
    tags: ["#guikeren", "#studiolite", "#obby"],
    thumbnail: "https://placehold.co/640x360/212227/60a5fa?text=LiquidGlass+UI+Script",
    tutorialUrl: "https://www.youtube.com",
    content: `-- LocalScript di StarterPlayerScripts\nlocal Players = game:GetService("Players")\nlocal TweenService = game:GetService("TweenService")\nprint("slshare.xyz UI Loaded!")`,
    websiteUrl: "",
    author: "Guest_Builder",
    createdAt: "Hari ini",
    comments: [
      { author: "RBLX_Dev", text: "Work 100% di HP bang, ringan banget!", time: "10m lalu" }
    ]
  },
  {
    id: "post-102",
    title: "Pack 25+ Sound Effect Obby & Checkpoint Clicks",
    description: "Kumpulan AssetID audio bersih tanpa copyright untuk tombol UI, checkpoint tower, dan efek lompat.",
    category: "AssetID",
    tags: ["#assetid", "#sfx", "#obby"],
    thumbnail: "https://placehold.co/640x360/212227/34d399?text=Roblox+Audio+AssetID",
    tutorialUrl: "",
    content: "rbxassetid://9119713951\nrbxassetid://6895079853\nrbxassetid://12221967",
    websiteUrl: "",
    author: "Guest_Builder",
    createdAt: "Kemarin",
    comments: []
  },
  {
    id: "post-103",
    title: "Roblox Decal & Mesh ID Finder Tool",
    description: "Website utilitas untuk mencari ID decal dan tekstur studio secara cepat.",
    category: "Website",
    tags: ["#website", "#tools", "#assetid"],
    thumbnail: "https://placehold.co/640x360/212227/c084fc?text=Roblox+Asset+Finder+Web",
    tutorialUrl: "https://www.youtube.com",
    content: "",
    websiteUrl: "https://create.roblox.com/store/decals",
    author: "Guest_Builder",
    createdAt: "2 hari lalu",
    comments: []
  }
];

// ================= STORAGE HELPERS =================
function getPosts() {
  const saved = localStorage.getItem("slshare_posts");
  if (!saved) {
    localStorage.setItem("slshare_posts", JSON.stringify(INITIAL_POSTS));
    return INITIAL_POSTS;
  }
  return JSON.parse(saved);
}

function savePosts(posts) {
  localStorage.setItem("slshare_posts", JSON.stringify(posts));
}

function getGuestUser() {
  return localStorage.getItem("slshare_guest_name") || "Guest_Builder";
}

function setGuestUser(name) {
  localStorage.setItem("slshare_guest_name", name.trim() || "Guest_Builder");
}

// ================= INIT GLOBAL UI (THEME, NAVBAR, BURGER) =================
document.addEventListener("DOMContentLoaded", () => {
  // Theme Setup
  const savedTheme = localStorage.getItem("slshare_theme") || "dark";
  document.documentElement.setAttribute("data-theme", savedTheme);
  const themeBtn = document.getElementById("themeToggle");
  if (themeBtn) {
    themeBtn.textContent = savedTheme === "dark" ? "🌙" : "☀️";
    themeBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      const next = current === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      localStorage.setItem("slshare_theme", next);
      themeBtn.textContent = next === "dark" ? "🌙" : "☀️";
    });
  }

  // Update Navbar Guest Name
  const navUsername = document.getElementById("navUsername");
  if (navUsername) navUsername.textContent = getGuestUser();

  // Burger Menu Toggle
  const burgerBtn = document.getElementById("burgerBtn");
  const burgerDropdown = document.getElementById("burgerDropdown");
  if (burgerBtn && burgerDropdown) {
    burgerBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      burgerDropdown.classList.toggle("active");
    });
    document.addEventListener("click", () => burgerDropdown.classList.remove("active"));
  }

  // Route Page Logic
  if (document.getElementById("postGrid")) initHomePage();
  if (document.getElementById("uploadForm")) initUploadPage();
  if (document.getElementById("postDetailContainer")) initPostDetailPage();
  if (document.getElementById("profileNameDisplay")) initProfilePage();
});

// ================= 1. HOME PAGE LOGIC =================
function initHomePage() {
  const grid = document.getElementById("postGrid");
  const searchInput = document.getElementById("searchInput");
  const filterBtns = document.querySelectorAll(".filter-chip");
  let activeCategory = "ALL";
  let searchQuery = "";

  function renderCards() {
    const posts = getPosts();
    const filtered = posts.filter((p) => {
      const matchCat = activeCategory === "ALL" || p.category === activeCategory;
      const q = searchQuery.toLowerCase();
      const matchQuery =
        p.title.toLowerCase().includes(q) ||
        p.tags.some((t) => t.toLowerCase().includes(q)) ||
        p.category.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `<p style="color:var(--text-secondary); grid-column:1/-1; text-align:center; padding:40px 0;">Tidak ada postingan yang cocok.</p>`;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (post) => `
      <a href="post.html?id=${post.id}" class="post-card">
        <img src="${post.thumbnail}" alt="${post.title}" class="card-thumb" loading="lazy" />
        <div class="card-body">
          <div class="card-meta">
            <span class="badge badge-${post.category}">${post.category}</span>
            <span class="card-author">@${post.author}</span>
          </div>
          <h3 class="card-title">${post.title}</h3>
          <div class="tag-list">
            ${post.tags.map((tag) => `<span class="tag">${tag}</span>`).join("")}
          </div>
        </div>
      </a>
    `
      )
      .join("");
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeCategory = btn.dataset.cat;
      renderCards();
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      searchQuery = e.target.value;
      renderCards();
    });
  }

  renderCards();
}

// ================= 2. UPLOAD PAGE LOGIC =================
function initUploadPage() {
  const dropzone = document.getElementById("dropzone");
  const thumbInput = document.getElementById("thumbInput");
  const thumbPreview = document.getElementById("thumbPreview");
  const dropzoneText = document.getElementById("dropzoneText");
  const postCategory = document.getElementById("postCategory");
  const contentGroup = document.getElementById("contentGroup");
  const contentLabel = document.getElementById("contentLabel");
  const websiteGroup = document.getElementById("websiteGroup");
  const postTags = document.getElementById("postTags");
  let base64Thumbnail = "";

  // Upload & Preview Thumbnail
  dropzone.addEventListener("click", () => thumbInput.click());
  thumbInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      base64Thumbnail = reader.result;
      thumbPreview.src = base64Thumbnail;
      thumbPreview.style.display = "block";
      dropzoneText.textContent = "✅ Thumbnail dipilih (ketuk untuk ganti)";
    };
    reader.readAsDataURL(file);
  });

  // Tagar Rekomendasi Klik
  document.querySelectorAll(".rec-tag-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const tag = btn.dataset.tag;
      if (!postTags.value.includes(tag)) {
        postTags.value = (postTags.value + " " + tag).trim();
      }
    });
  });

  // Switch Input berdasarkan Kategori (Script, AssetID, Website)
  postCategory.addEventListener("change", () => {
    const cat = postCategory.value;
    if (cat === "Website") {
      contentGroup.style.display = "none";
      websiteGroup.style.display = "block";
    } else {
      contentGroup.style.display = "block";
      websiteGroup.style.display = "none";
      contentLabel.textContent =
        cat === "Script" ? "Kode Script Luau *" : "Daftar AssetID Roblox *";
    }
  });

  // Submit Form
  document.getElementById("uploadForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const cat = postCategory.value;
    const rawTags = postTags.value
      .split(/[\s,]+/)
      .filter(Boolean)
      .map((t) => (t.startsWith("#") ? t : `#${t}`));

    const newPost = {
      id: "post-" + Date.now(),
      title: document.getElementById("postTitle").value.trim(),
      description: document.getElementById("postDesc").value.trim(),
      category: cat,
      tags: rawTags.length ? rawTags : ["#roblox"],
      thumbnail:
        base64Thumbnail ||
        `https://placehold.co/640x360/212227/3b82f6?text=${encodeURIComponent(cat)}`,
      tutorialUrl: document.getElementById("tutorialLink").value.trim(),
      content: cat !== "Website" ? document.getElementById("postContent").value.trim() : "",
      websiteUrl: cat === "Website" ? document.getElementById("websiteUrl").value.trim() : "",
      author: getGuestUser(),
      createdAt: "Baru saja",
      comments: []
    };

    const posts = getPosts();
    posts.unshift(newPost);
    savePosts(posts);
    window.location.href = `post.html?id=${newPost.id}`;
  });
}

// ================= 3. POST DETAIL PAGE LOGIC =================
function initPostDetailPage() {
  const container = document.getElementById("postDetailContainer");
  const params = new URLSearchParams(window.location.search);
  const postId = params.get("id");
  const posts = getPosts();
  const postIndex = posts.findIndex((p) => p.id === postId);

  if (postIndex === -1) {
    container.innerHTML = `<p>Postingan tidak ditemukan. <a href="index.html" style="color:var(--accent);">Kembali ke Beranda</a></p>`;
    return;
  }

  const post = posts[postIndex];

  function renderDetail() {
    container.innerHTML = `
      <img src="${post.thumbnail}" alt="${post.title}" style="width:100%; max-height:360px; object-fit:cover; border-radius:14px; margin-bottom:16px;" />
      <div class="card-meta" style="margin-bottom:10px;">
        <span class="badge badge-${post.category}">${post.category}</span>
        <span class="card-author">Diposting oleh <strong>@${post.author}</strong> • ${post.createdAt}</span>
      </div>
      <h1 style="font-size:1.45rem; margin-bottom:10px;">${post.title}</h1>
      <p style="color:var(--text-secondary); line-height:1.6; margin-bottom:14px;">${post.description}</p>

      <div class="tag-list" style="margin-bottom:18px;">
        ${post.tags.map((t) => `<span class="tag">${t}</span>`).join("")}
      </div>

      <div class="action-row">
        ${
          post.tutorialUrl
            ? `<a href="${post.tutorialUrl}" target="_blank" rel="noopener" class="btn-secondary">▶️ Tutorial</a>`
            : ""
        }
        ${
          post.category === "Website" && post.websiteUrl
            ? `<a href="${post.websiteUrl}" target="_blank" rel="noopener" class="btn-primary">🌐 Kunjungi Website</a>`
            : ""
        }
      </div>

      ${
        post.category !== "Website" && post.content
          ? `
        <div style="margin-top:16px;">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong>${post.category === "Script" ? "📜 Script Luau" : "🆔 AssetID"}</strong>
            <button id="copyBtn" class="btn-primary" style="padding:7px 14px; font-size:0.82rem;">📋 Salin</button>
          </div>
          <pre class="code-box" id="codeContent">${escapeHtml(post.content)}</pre>
        </div>
      `
          : ""
      }

      <!-- Komentar Card Section -->
      <div class="comment-section">
        <h3 style="margin-bottom:12px;">💬 Komentar (${post.comments.length})</h3>
        <form id="commentForm" style="display:flex; gap:8px; margin-bottom:16px;">
          <input type="text" id="commentInput" class="form-control" placeholder="Tulis komentar sebagai ${getGuestUser()}..." required />
          <button type="submit" class="btn-primary">Kirim</button>
        </form>
        <div id="commentList">
          ${
            post.comments.length === 0
              ? `<p style="color:var(--text-secondary); font-size:0.85rem;">Belum ada komentar. Jadilah yang pertama!</p>`
              : post.comments
                  .map(
                    (c) => `
              <div class="comment-card">
                <div class="comment-header">
                  <strong>@${escapeHtml(c.author)}</strong>
                  <span>${c.time}</span>
                </div>
                <p style="font-size:0.88rem;">${escapeHtml(c.text)}</p>
              </div>
            `
                  )
                  .join("")
          }
        </div>
      </div>
    `;

    // Copy Button Event
    const copyBtn = document.getElementById("copyBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        navigator.clipboard.writeText(post.content);
        copyBtn.textContent = "✅ Tersalin!";
        setTimeout(() => (copyBtn.textContent = "📋 Salin"), 2000);
      });
    }

    // Comment Submit Event
    document.getElementById("commentForm").addEventListener("submit", (e) => {
      e.preventDefault();
      const input = document.getElementById("commentInput");
      if (!input.value.trim()) return;
      post.comments.unshift({
        author: getGuestUser(),
        text: input.value.trim(),
        time: "Baru saja"
      });
      posts[postIndex] = post;
      savePosts(posts);
      renderDetail();
    });
  }

  renderDetail();
}

// ================= 4. PROFILE PAGE LOGIC =================
function initProfilePage() {
  const nameDisplay = document.getElementById("profileNameDisplay");
  const guestInput = document.getElementById("guestNameInput");
  const saveBtn = document.getElementById("saveGuestBtn");
  const userGrid = document.getElementById("userPostsGrid");

  const currentName = getGuestUser();
  nameDisplay.textContent = currentName;
  guestInput.value = currentName;

  saveBtn.addEventListener("click", () => {
    setGuestUser(guestInput.value);
    const updated = getGuestUser();
    nameDisplay.textContent = updated;
    const navUser = document.getElementById("navUsername");
    if (navUser) navUser.textContent = updated;
    alert("Nama Guest diperbarui!");
  });

  const myPosts = getPosts().filter((p) => p.author === currentName);
  userGrid.innerHTML =
    myPosts.length === 0
      ? `<p style="color:var(--text-secondary);">Belum ada postingan dari akun ini.</p>`
      : myPosts
          .map(
            (post) => `
      <a href="post.html?id=${post.id}" class="post-card">
        <img src="${post.thumbnail}" alt="${post.title}" class="card-thumb" />
        <div class="card-body">
          <div class="card-meta">
            <span class="badge badge-${post.category}">${post.category}</span>
            <span class="card-author">${post.createdAt}</span>
          </div>
          <h3 class="card-title">${post.title}</h3>
        </div>
      </a>
    `
          )
          .join("");
}

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
}

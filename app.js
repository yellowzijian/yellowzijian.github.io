/* ================= My Space — tiny SPA blog ================= */
const S = window.SITE;
const $ = (s, el = document) => el.querySelector(s);
const app = $("#app");
const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const DRAFT_KEY = "myspace-draft";
const LOCAL_KEY = "myspace-local-posts";

/* ---------- Theme ---------- */
const root = document.documentElement;
root.dataset.theme = localStorage.getItem("theme") || "dark";
$("#theme-toggle").onclick = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("theme", root.dataset.theme);
};
$("#site-name").textContent = S.name;
$("#footer-name").textContent = S.name;
$("#year").textContent = new Date().getFullYear();
document.title = S.name;

/* ---------- Markdown (+ front matter, + KaTeX math) ---------- */
function parseFrontMatter(raw) {
  const m = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?/);
  const meta = {};
  if (!m) return { meta, body: raw };
  m[1].split("\n").forEach(line => {
    const i = line.indexOf(":");
    if (i < 0) return;
    const k = line.slice(0, i).trim();
    let v = line.slice(i + 1).trim().replace(/^["']|["']$/g, "");
    if (k === "tags") v = v.replace(/^\[|\]$/g, "").split(",").map(t => t.trim().replace(/^["']|["']$/g, "")).filter(Boolean);
    meta[k] = v;
  });
  return { meta, body: raw.slice(m[0].length) };
}

function renderMarkdown(md) {
  const maths = [];
  // protect math outside of code fences / inline code
  const parts = md.split(/(```[\s\S]*?```|`[^`\n]*`)/g);
  md = parts.map((p, i) => {
    if (i % 2) return p;
    return p
      .replace(/\$\$([\s\S]+?)\$\$/g, (_, t) => (maths.push([t, true]), `@@MATH${maths.length - 1}@@`))
      .replace(/(^|[^\\$])\$([^\s$](?:[^$\n]*?[^\s$])?)\$/g, (_, pre, t) => (maths.push([t, false]), `${pre}@@MATH${maths.length - 1}@@`));
  }).join("");
  let html = marked.parse(md, { gfm: true, breaks: false });
  html = html.replace(/@@MATH(\d+)@@/g, (_, i) => {
    const [t, display] = maths[+i];
    try { return katex.renderToString(t, { displayMode: display, throwOnError: false }); }
    catch { return esc(t); }
  });
  return html;
}
function highlight(el) { el.querySelectorAll("pre code").forEach(b => window.hljs && hljs.highlightElement(b)); }

const readingTime = body => Math.max(1, Math.round((body.replace(/\s/g, "").length / 400) + body.split(/\s+/).length / 250)) + " 分钟";
const fmtDate = d => d ? new Date(d).toLocaleDateString("zh-CN", { year: "numeric", month: "short", day: "numeric" }) : "";

/* ---------- Load posts ---------- */
let POSTS = null;
async function loadPosts() {
  if (POSTS) return POSTS;
  let files = [];
  try {
    files = await (await fetch("posts/list.json", { cache: "no-store" })).json();
  } catch (e) {
    console.warn("无法读取 posts/list.json —— 请用本地服务器打开（见 README）", e);
  }
  const loaded = await Promise.all(files.map(async f => {
    try {
      const raw = await (await fetch("posts/" + f, { cache: "no-store" })).text();
      const { meta, body } = parseFrontMatter(raw);
      return { slug: f.replace(/\.md$/, ""), ...meta, tags: meta.tags || [], body };
    } catch { return null; }
  }));
  const local = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]").map(p => ({ ...p, local: true }));
  POSTS = [...local, ...loaded.filter(Boolean)]
    .filter(p => p.draft !== "true")
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
  return POSTS;
}

/* ---------- Views ---------- */
function postCard(p, i = 0) {
  const cover = p.cover ? `<div class="cover" style="background-image:url('${esc(p.cover)}')"></div>` : "";
  return `<a class="card post-card" href="#/post/${encodeURIComponent(p.slug)}" style="animation-delay:${i * 60}ms">
    ${cover}
    <div class="meta"><span>${fmtDate(p.date)}</span><span>·</span><span>${readingTime(p.body)}</span>${p.local ? '<span class="chip">本地草稿</span>' : ""}</div>
    <h4>${esc(p.title || p.slug)}</h4>
    <p>${esc(p.summary || p.body.replace(/[#>*`$\-\[\]()!]/g, "").slice(0, 110) + "…")}</p>
    <div class="meta">${p.tags.map(t => `<span class="chip">#${esc(t)}</span>`).join("")}<span style="margin-left:auto" class="arrow">→</span></div>
  </a>`;
}

async function viewHome() {
  const posts = await loadPosts();
  const initial = (S.shortName || S.name || "?").split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const avatar = S.avatar ? `<img class="avatar" src="${esc(S.avatar)}" alt="">` : `<div class="avatar">${esc(initial)}</div>`;
  const tagCount = new Set(posts.flatMap(p => p.tags)).size;
  app.innerHTML = `
  <section class="hero">
    <span class="badge"><span class="pulse"></span> ${esc(S.location)} · 欢迎来访</span>
    <h1>Hi, I'm <span class="gradient-text">${esc(S.shortName || S.name)}</span>.<br/>${esc(S.title)}</h1>
    <p>${esc(S.bio)}</p>
    <div class="cta">
      <a class="btn primary" href="#/blog">阅读博客 →</a>
      <a class="btn" href="#experience" onclick="event.preventDefault();document.getElementById('experience').scrollIntoView({behavior:'smooth'})">💼 Experience</a>
      <a class="btn" href="${esc(S.links[0].url)}" target="_blank" rel="noopener">LinkedIn ↗</a>
    </div>
  </section>

  <section class="bento">
    <div class="card span-2 row-2 profile" style="animation-delay:.05s">
      <div>${avatar}</div>
      <div>
        <div class="name">${esc(S.name)}</div>
        <div class="muted" style="margin:6px 0 16px">${esc(S.title)}</div>
        <div class="chips">${S.skills.map(s => `<span class="chip">${esc(s)}</span>`).join("")}</div>
      </div>
    </div>
    <div class="card" style="animation-delay:.1s"><h3>文章</h3><div class="big-num gradient-text">${posts.length}</div><div class="muted">篇 · ${tagCount} 个标签</div></div>
    <div class="card" style="animation-delay:.15s"><h3>本地时间</h3><div class="clock" id="clock">--:--</div><div class="muted" id="date"></div></div>
    <div class="card span-2" style="animation-delay:.2s"><h3>Now · 正在做</h3><ul class="now-list">${S.now.map(n => `<li>${esc(n)}</li>`).join("")}</ul></div>
    <div class="card span-2 links" style="animation-delay:.25s"><h3>Links</h3>${S.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.label)}<span>↗</span></a>`).join("")}</div>
    <div class="card span-2" style="animation-delay:.3s; display:flex; flex-direction:column; justify-content:space-between">
      <h3>最新文章</h3>
      ${posts[0] ? `<a href="#/post/${encodeURIComponent(posts[0].slug)}"><div style="font-size:22px;font-weight:700;letter-spacing:-.02em">${esc(posts[0].title)}</div><div class="muted">${fmtDate(posts[0].date)} · 阅读 →</div></a>` : `<div class="muted">还没有文章</div>`}
    </div>
  </section>

  <div class="section-head" id="experience"><h2>Experience</h2><span class="muted">${S.experience.length} roles</span></div>
  <div class="timeline">${S.experience.map((e, i) => `
    <div class="tl-item card" style="animation-delay:${i * 50}ms">
      <div class="tl-head">
        <div><div class="tl-role">${esc(e.role)}</div>
        <div class="tl-co"><b>${esc(e.company)}</b>${e.team ? ` · ${esc(e.team)}` : ""}</div></div>
        <div class="tl-date">${esc(e.date)}<br><span class="muted">${esc(e.location)}</span></div>
      </div>
      <ul>${e.points.map(x => `<li>${esc(x)}</li>`).join("")}</ul>
    </div>`).join("")}
  </div>

  <div class="section-head"><h2>Education</h2></div>
  <div class="edu-grid">${S.education.map((e, i) => `
    <div class="card" style="animation-delay:${i * 60}ms">
      <div class="big-num gradient-text" style="font-size:40px">${esc(e.date)}</div>
      <div style="font-weight:700;font-size:18px;margin-top:10px">${esc(e.school)}</div>
      <div class="muted">${esc(e.degree)}</div>
      ${e.note ? `<div class="chip" style="display:inline-block;margin-top:10px">${esc(e.note)}</div>` : ""}
    </div>`).join("")}
  </div>

  <div class="section-head"><h2>最近更新</h2><a class="muted" href="#/blog">全部 →</a></div>
  <div class="post-grid">${posts.slice(0, 3).map(postCard).join("") || '<div class="empty">还没有文章，去写第一篇吧 ✨</div>'}</div>`;
  tickClock();
}

let clockTimer;
function tickClock() {
  clearInterval(clockTimer);
  const upd = () => {
    const c = $("#clock"); if (!c) return clearInterval(clockTimer);
    const d = new Date();
    c.textContent = d.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    $("#date").textContent = d.toLocaleDateString("zh-CN", { weekday: "long", month: "long", day: "numeric" });
  };
  upd(); clockTimer = setInterval(upd, 1000);
}

async function viewBlog() {
  const posts = await loadPosts();
  const tags = [...new Set(posts.flatMap(p => p.tags))];
  let active = null, q = "";
  app.innerHTML = `
    <h1 class="page-title">博客 <span class="gradient-text">Blog</span></h1>
    <p class="muted">想法、笔记与研究记录 · 共 ${posts.length} 篇</p>
    <div class="toolbar">
      <input class="search" id="q" placeholder="🔍 搜索标题、内容…" />
    </div>
    <div class="chips" id="tags">${tags.map(t => `<button class="chip tag-btn" data-t="${esc(t)}">#${esc(t)}</button>`).join("")}</div>
    <div class="post-grid" id="list" style="margin-top:22px"></div>`;
  const draw = () => {
    const list = posts.filter(p =>
      (!active || p.tags.includes(active)) &&
      (!q || (p.title + p.body + (p.summary || "")).toLowerCase().includes(q)));
    $("#list").innerHTML = list.map(postCard).join("") || '<div class="empty">没有匹配的文章</div>';
  };
  $("#q").oninput = e => { q = e.target.value.toLowerCase(); draw(); };
  $("#tags").onclick = e => {
    const b = e.target.closest(".tag-btn"); if (!b) return;
    active = active === b.dataset.t ? null : b.dataset.t;
    document.querySelectorAll(".tag-btn").forEach(x => x.classList.toggle("on", x.dataset.t === active));
    draw();
  };
  draw();
}

async function viewPost(slug) {
  const posts = await loadPosts();
  const p = posts.find(x => x.slug === slug);
  if (!p) { app.innerHTML = `<div class="empty"><h2>404</h2><p>文章不存在</p><a class="btn" href="#/blog">返回博客</a></div>`; return; }
  const idx = posts.indexOf(p), prev = posts[idx + 1], next = posts[idx - 1];
  app.innerHTML = `<div class="progress" id="progress"></div>
  <article class="article">
    <a class="back" href="#/blog">← 返回博客</a>
    <div class="meta" style="margin-bottom:14px"><span>${fmtDate(p.date)}</span><span>·</span><span>${readingTime(p.body)}阅读</span>${p.tags.map(t => `<span class="chip">#${esc(t)}</span>`).join("")}</div>
    <h1 class="title">${esc(p.title || p.slug)}</h1>
    ${p.summary ? `<p class="muted" style="font-size:19px">${esc(p.summary)}</p>` : ""}
    ${p.cover ? `<img src="${esc(p.cover)}" style="width:100%;border-radius:18px;margin-top:28px" alt="">` : ""}
    <div class="prose">${renderMarkdown(p.body)}</div>
    <hr style="border:0;border-top:1px solid var(--border);margin:60px 0 24px">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
      ${prev ? `<a class="card" href="#/post/${encodeURIComponent(prev.slug)}"><div class="muted">← 上一篇</div><b>${esc(prev.title)}</b></a>` : "<div></div>"}
      ${next ? `<a class="card" style="text-align:right" href="#/post/${encodeURIComponent(next.slug)}"><div class="muted">下一篇 →</div><b>${esc(next.title)}</b></a>` : ""}
    </div>
  </article>`;
  highlight(app);
  document.title = `${p.title} · ${S.name}`;
}

function viewWrite() {
  const today = new Date().toISOString().slice(0, 10);
  const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null") || {
    title: "", date: today, tags: "", summary: "",
    body: "## 开始写作\n\n支持 **Markdown**、代码块、表格和数学公式：\n\n$$\n\\hat\\beta = \\arg\\min_\\beta \\sum_i \\ell(y_i, x_i^\\top\\beta)\n$$\n",
  };
  app.innerHTML = `
    <h1 class="page-title">写作 <span class="gradient-text">Editor</span></h1>
    <p class="muted">左边写 Markdown，右边实时预览。草稿自动保存在浏览器中。</p>
    <div class="editor-fields">
      <input class="field" id="w-title" placeholder="文章标题" value="${esc(d.title)}">
      <input class="field" id="w-date" type="date" value="${esc(d.date)}">
      <input class="field" id="w-tags" placeholder="标签，用逗号分隔：统计, 随笔" value="${esc(d.tags)}">
      <input class="field" id="w-summary" placeholder="一句话摘要（可选）" value="${esc(d.summary)}">
    </div>
    <div class="editor-wrap">
      <textarea class="field" id="w-body" spellcheck="false">${esc(d.body)}</textarea>
      <div class="card preview"><div class="prose" id="w-prev"></div></div>
    </div>
    <div class="cta">
      <button class="btn primary" id="w-dl">⬇ 下载 .md 文件（正式发布）</button>
      <button class="btn" id="w-local">👁 先在本机预览发布</button>
      <button class="btn" id="w-clear">🗑 清空草稿</button>
    </div>
    <div class="hint">
      <b>如何正式发布：</b> 点击「下载 .md」→ 把文件放进 <code>posts/</code> 文件夹 →
      在 <code>posts/list.json</code> 里加上文件名 → 刷新页面即可。（也可以直接用任何编辑器在 <code>posts/</code> 里写 .md 文件）
    </div>`;
  const get = () => ({
    title: $("#w-title").value, date: $("#w-date").value, tags: $("#w-tags").value,
    summary: $("#w-summary").value, body: $("#w-body").value,
  });
  let t;
  const update = () => {
    const v = get();
    localStorage.setItem(DRAFT_KEY, JSON.stringify(v));
    clearTimeout(t);
    t = setTimeout(() => { $("#w-prev").innerHTML = (v.title ? `<h1>${esc(v.title)}</h1>` : "") + renderMarkdown(v.body); highlight($("#w-prev")); }, 120);
  };
  app.querySelectorAll(".field").forEach(f => f.addEventListener("input", update));
  $("#w-body").addEventListener("keydown", e => {
    if (e.key === "Tab") { e.preventDefault(); const s = e.target.selectionStart; e.target.setRangeText("  ", s, e.target.selectionEnd, "end"); update(); }
  });
  update();

  const slugify = v => `${v.date}-${(v.title || "untitled").toLowerCase().replace(/[^\w\u4e00-\u9fa5]+/g, "-").replace(/^-|-$/g, "")}`;
  const toMd = v => `---\ntitle: ${v.title}\ndate: ${v.date}\ntags: [${v.tags.split(/[,，]/).map(s => s.trim()).filter(Boolean).join(", ")}]\nsummary: ${v.summary}\n---\n\n${v.body}\n`;

  $("#w-dl").onclick = () => {
    const v = get(); if (!v.title) return toast("先写个标题吧");
    const name = slugify(v) + ".md";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([toMd(v)], { type: "text/markdown" }));
    a.download = name; a.click();
    navigator.clipboard?.writeText(`"${name}"`).catch(() => {});
    toast(`已下载 ${name}（文件名已复制，粘贴进 list.json）`);
  };
  $("#w-local").onclick = () => {
    const v = get(); if (!v.title) return toast("先写个标题吧");
    const local = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
    const slug = "local-" + slugify(v);
    const post = { slug, title: v.title, date: v.date, summary: v.summary, body: v.body, tags: v.tags.split(/[,，]/).map(s => s.trim()).filter(Boolean) };
    const i = local.findIndex(p => p.slug === slug);
    i >= 0 ? (local[i] = post) : local.unshift(post);
    localStorage.setItem(LOCAL_KEY, JSON.stringify(local));
    POSTS = null; toast("已在本机发布（仅此浏览器可见）");
    location.hash = "#/post/" + encodeURIComponent(slug);
  };
  $("#w-clear").onclick = () => {
    if (!confirm("确定清空草稿？")) return;
    localStorage.removeItem(DRAFT_KEY); viewWrite();
  };
}

function toast(msg) {
  let el = $(".toast");
  if (!el) { el = document.createElement("div"); el.className = "toast"; document.body.appendChild(el); }
  el.textContent = msg; el.classList.add("show");
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove("show"), 2600);
}

/* ---------- Router ---------- */
async function route() {
  const h = location.hash.slice(1) || "/";
  const [, page, arg] = h.split("/");
  document.querySelectorAll("[data-link]").forEach(a => a.classList.toggle("active", a.dataset.link === (page || "home") || (page === "post" && a.dataset.link === "blog")));
  document.title = S.name;
  window.scrollTo({ top: 0 });
  if (page === "blog") await viewBlog();
  else if (page === "post") await viewPost(decodeURIComponent(arg || ""));
  else if (page === "write") viewWrite();
  else await viewHome();
}
window.addEventListener("hashchange", route);
route();

/* ---------- Spotlight hover + reading progress ---------- */
document.addEventListener("pointermove", e => {
  const c = e.target.closest?.(".card"); if (!c) return;
  const r = c.getBoundingClientRect();
  c.style.setProperty("--mx", e.clientX - r.left + "px");
  c.style.setProperty("--my", e.clientY - r.top + "px");
});
window.addEventListener("scroll", () => {
  const p = $("#progress"); if (!p) return;
  const h = document.documentElement;
  p.style.width = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100 + "%";
});

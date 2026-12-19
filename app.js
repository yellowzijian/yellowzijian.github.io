/* ================= My Space — tiny SPA blog ================= */
const S = window.SITE;
const $ = (s, el = document) => el.querySelector(s);
const app = $("#app");
const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const DRAFT_KEY = "myspace-draft";
const LOCAL_KEY = "myspace-local-posts";

/* ---------- Language ---------- */
let LANG = localStorage.getItem("lang") || ((navigator.language || "").toLowerCase().startsWith("zh") ? "zh" : "en");
// 取出当前语言的内容：{ en, zh } 对象取对应语言，普通字符串原样返回
const L = v => (v && typeof v === "object" && !Array.isArray(v) && ("en" in v || "zh" in v)) ? (v[LANG] ?? v.en ?? v.zh ?? "") : (v ?? "");
const T = {
  en: {
    home: "Home", blog: "Blog", themeToggle: "Toggle theme", langToggle: "Switch language",
    footer: "Built with ♥ · Markdown powered",
    welcome: "Welcome", hi: "Hi, I'm ", hiEnd: ".",
    readBlog: "Read the blog →", experience: "Experience", education: "Education", skills: "Skills", now: "Now",
    posts: "Posts", postsSub: (n, t) => `${n === 1 ? "post" : "posts"} · ${t} ${t === 1 ? "tag" : "tags"}`,
    localTime: "Local time", links: "Links", latest: "Latest post", read: "Read →", noPosts: "No posts yet",
    roles: n => `${n} roles`, recent: "Recent posts", all: "All →", emptyHome: "No posts yet — stay tuned ✨",
    blogTitle: "Blog", blogSub: n => `Ideas, notes and research · ${n} ${n === 1 ? "post" : "posts"}`,
    search: "🔍 Search titles and content…", noMatch: "No matching posts",
    min: n => `${n} min`, minRead: n => `${n} min read`, localDraft: "Local draft",
    notFound: "Post not found", backBlog: "← Back to blog", prev: "← Previous", next: "Next →",
    wTitle: "Editor", wSub: "Write Markdown on the left, live preview on the right. Drafts are saved in your browser.",
    wPhTitle: "Post title", wPhTags: "Tags, comma separated: statistics, notes", wPhSummary: "One-line summary (optional)",
    wBody: "## Start writing\n\nSupports **Markdown**, code blocks, tables and math:\n\n$$\n\\hat\\beta = \\arg\\min_\\beta \\sum_i \\ell(y_i, x_i^\\top\\beta)\n$$\n",
    wDl: "⬇ Download .md file (to publish)", wLocal: "👁 Preview on this device", wClear: "🗑 Clear draft",
    wHint: "<b>How to publish:</b> click “Download .md” → put the file in the <code>posts/</code> folder → add its name to <code>posts/list.json</code> → refresh. English posts are named <code>xxx.en.md</code>.",
    needTitle: "Add a title first", downloaded: n => `Downloaded ${n} (file name copied — paste it into list.json)`,
    localDone: "Published locally (visible in this browser only)", confirmClear: "Clear the draft?",
  },
  zh: {
    home: "首页", blog: "博客", themeToggle: "切换主题", langToggle: "切换语言",
    footer: "用 ♥ 构建 · 由 Markdown 驱动",
    welcome: "欢迎来访", hi: "你好，我是", hiEnd: "。",
    readBlog: "阅读博客 →", experience: "工作经历", education: "教育背景", skills: "专业技能", now: "正在做",
    posts: "文章", postsSub: (n, t) => `篇 · ${t} 个标签`,
    localTime: "本地时间", links: "链接", latest: "最新文章", read: "阅读 →", noPosts: "还没有文章",
    roles: n => `${n} 段经历`, recent: "最近更新", all: "全部 →", emptyHome: "还没有文章，敬请期待 ✨",
    blogTitle: "博客", blogSub: n => `想法、笔记与研究记录 · 共 ${n} 篇`,
    search: "🔍 搜索标题、内容…", noMatch: "没有匹配的文章",
    min: n => `${n} 分钟`, minRead: n => `${n} 分钟阅读`, localDraft: "本地草稿",
    notFound: "文章不存在", backBlog: "← 返回博客", prev: "← 上一篇", next: "下一篇 →",
    wTitle: "写作", wSub: "左边写 Markdown，右边实时预览。草稿自动保存在浏览器中。",
    wPhTitle: "文章标题", wPhTags: "标签，用逗号分隔：统计, 随笔", wPhSummary: "一句话摘要（可选）",
    wBody: "## 开始写作\n\n支持 **Markdown**、代码块、表格和数学公式：\n\n$$\n\\hat\\beta = \\arg\\min_\\beta \\sum_i \\ell(y_i, x_i^\\top\\beta)\n$$\n",
    wDl: "⬇ 下载 .md 文件（正式发布）", wLocal: "👁 先在本机预览发布", wClear: "🗑 清空草稿",
    wHint: "<b>如何正式发布：</b>点击「下载 .md」→ 把文件放进 <code>posts/</code> 文件夹 → 在 <code>posts/list.json</code> 里加上文件名 → 刷新页面即可。英文文章的文件名写成 <code>xxx.en.md</code>。",
    needTitle: "先写个标题吧", downloaded: n => `已下载 ${n}（文件名已复制，粘贴进 list.json）`,
    localDone: "已在本机发布（仅此浏览器可见）", confirmClear: "确定清空草稿？",
  },
};
const t = (k, ...a) => { const v = T[LANG][k]; return typeof v === "function" ? v(...a) : v; };
const locale = () => (LANG === "zh" ? "zh-CN" : "en-US");

/* ---------- Theme ---------- */
const root = document.documentElement;
root.dataset.theme = localStorage.getItem("theme") || "dark";
$("#theme-toggle").onclick = () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("theme", root.dataset.theme);
};
$("#year").textContent = new Date().getFullYear();

/* ---------- Static chrome (nav / footer) ---------- */
function applyChrome() {
  root.lang = LANG === "zh" ? "zh-CN" : "en";
  root.dataset.lang = LANG;
  $("#site-name").textContent = L(S.name);
  $("#footer-name").textContent = L(S.name);
  $("#footer-note").textContent = t("footer");
  $('[data-link="home"]').textContent = t("home");
  $('[data-link="blog"]').textContent = t("blog");
  $("#theme-toggle").setAttribute("aria-label", t("themeToggle"));
  $("#lang-toggle").setAttribute("aria-label", t("langToggle"));
  document.querySelectorAll("#lang-toggle [data-lang]").forEach(b => b.classList.toggle("on", b.dataset.lang === LANG));
}
$("#lang-toggle").onclick = async e => {
  const b = e.target.closest("[data-lang]");
  const next = b ? b.dataset.lang : (LANG === "zh" ? "en" : "zh");
  if (next === LANG) return;
  // 如果正在看某篇文章，切到它的另一语言版本；没有就回博客列表
  const [, page, arg] = (location.hash.slice(1) || "/").split("/");
  let target = null;
  if (page === "post") {
    const all = await loadPosts();
    const cur = all.find(p => p.slug === decodeURIComponent(arg || ""));
    const twin = cur && all.find(p => p.key === cur.key && p.lang === next);
    target = twin ? "#/post/" + encodeURIComponent(twin.slug) : "#/blog";
  }
  LANG = next;
  localStorage.setItem("lang", LANG);
  applyChrome();
  if (target && target !== location.hash) location.hash = target; else route(true);
};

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

const minutes = body => Math.max(1, Math.round((body.replace(/\s/g, "").length / 400) + body.split(/\s+/).length / 250));
// 只取日期部分并按本地时区解析，避免不同时区显示成前一天
const fmtDate = d => {
  if (!d) return "";
  const m = String(d).match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  const dt = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(d);
  return dt.toLocaleDateString(locale(), { year: "numeric", month: "short", day: "numeric" });
};

/* ---------- Load posts ---------- */
// 每篇文章属于一种语言：front matter 里写 lang: en / zh，
// 或文件名以 .en.md / .zh.md 结尾；都没有则视为中文。
let POSTS = null;
async function loadPosts() {
  if (POSTS) return POSTS;
  let files = [];
  try {
    files = await (await fetch("posts/list.json", { cache: "no-store" })).json();
  } catch (e) {
    console.warn("Cannot read posts/list.json — open the site through a local server (see README)", e);
  }
  const loaded = await Promise.all(files.map(async f => {
    try {
      const raw = await (await fetch("posts/" + f, { cache: "no-store" })).text();
      const { meta, body } = parseFrontMatter(raw);
      const slug = f.replace(/\.md$/, "");
      const suffix = (slug.match(/\.(en|zh)$/) || [])[1];
      return { slug, ...meta, key: slug.replace(/\.(en|zh)$/, ""), lang: meta.lang || suffix || "zh", tags: meta.tags || [], body };
    } catch { return null; }
  }));
  const local = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]").map(p => ({ lang: "zh", key: p.slug, ...p, local: true }));
  POSTS = [...local, ...loaded.filter(Boolean)]
    .filter(p => p.draft !== "true")
    .sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
  return POSTS;
}
const langPosts = async () => (await loadPosts()).filter(p => p.lang === LANG);

/* ---------- Views ---------- */
function postCard(p, i = 0) {
  const cover = p.cover ? `<div class="cover" style="background-image:url('${esc(p.cover)}')"></div>` : "";
  return `<a class="card post-card" href="#/post/${encodeURIComponent(p.slug)}" style="animation-delay:${i * 60}ms">
    ${cover}
    <div class="meta"><span>${fmtDate(p.date)}</span><span>·</span><span>${t("min", minutes(p.body))}</span>${p.local ? `<span class="chip">${t("localDraft")}</span>` : ""}</div>
    <h4>${esc(p.title || p.slug)}</h4>
    <p>${esc(p.summary || p.body.replace(/[#>*`$\-\[\]()!]/g, "").slice(0, 110) + "…")}</p>
    <div class="meta">${p.tags.map(t => `<span class="chip">#${esc(t)}</span>`).join("")}<span style="margin-left:auto" class="arrow">→</span></div>
  </a>`;
}

const scrollBtn = (id, label) =>
  `<a class="btn" href="#${id}" onclick="event.preventDefault();document.getElementById('${id}').scrollIntoView({behavior:'smooth'})">${label}</a>`;

async function viewHome() {
  const posts = await langPosts();
  const name = L(S.name), shortName = L(S.shortName) || name;
  const initial = LANG === "zh" ? shortName.slice(0, 1) : shortName.split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const avatar = S.avatar ? `<img class="avatar" src="${esc(S.avatar)}" alt="${esc(name)}">` : `<div class="avatar">${esc(initial)}</div>`;
  const tagCount = new Set(posts.flatMap(p => p.tags)).size;
  app.innerHTML = `
  <section class="hero">
    <span class="badge"><span class="pulse"></span> ${esc(L(S.location))} · ${t("welcome")}</span>
    <h1>${t("hi")}<span class="gradient-text">${esc(shortName)}</span>${t("hiEnd")}<br/>${esc(L(S.title))}</h1>
    <p>${esc(L(S.bio))}</p>
    <div class="cta">
      <a class="btn primary" href="#/blog">${t("readBlog")}</a>
      ${scrollBtn("experience", "💼 " + t("experience"))}
      ${scrollBtn("education", "🎓 " + t("education"))}
      ${scrollBtn("about", "🛠 " + t("skills"))}
      ${S.links.map(l => `<a class="btn" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(L(l.label))} ↗</a>`).join("")}
    </div>
  </section>

  <section class="bento" id="about">
    <div class="card span-2 row-2 profile" style="animation-delay:.05s">
      <div>${avatar}</div>
      <div>
        <div class="name">${esc(name)}</div>
        <div class="muted" style="margin:6px 0 16px">${esc(L(S.title))}</div>
        <div class="chips">${S.skills.map(s => `<span class="chip">${esc(L(s))}</span>`).join("")}</div>
      </div>
    </div>
    <div class="card" style="animation-delay:.1s"><h3>${t("posts")}</h3><div class="big-num gradient-text">${posts.length}</div><div class="muted">${t("postsSub", posts.length, tagCount)}</div></div>
    <div class="card" style="animation-delay:.15s"><h3>${t("localTime")}</h3><div class="clock" id="clock">--:--</div><div class="muted" id="date"></div></div>
    <div class="card span-2" style="animation-delay:.2s"><h3>${t("now")}</h3><ul class="now-list">${S.now.map(n => `<li>${esc(L(n))}</li>`).join("")}</ul></div>
    <div class="card span-2 links" style="animation-delay:.25s"><h3>${t("links")}</h3>${S.links.map(l => `<a href="${esc(l.url)}" target="_blank" rel="noopener">${esc(L(l.label))}<span>↗</span></a>`).join("")}</div>
    <div class="card span-2" style="animation-delay:.3s; display:flex; flex-direction:column; justify-content:space-between">
      <h3>${t("latest")}</h3>
      ${posts[0] ? `<a href="#/post/${encodeURIComponent(posts[0].slug)}"><div style="font-size:22px;font-weight:700;letter-spacing:-.02em">${esc(posts[0].title)}</div><div class="muted">${fmtDate(posts[0].date)} · ${t("read")}</div></a>` : `<div class="muted">${t("noPosts")}</div>`}
    </div>
  </section>

  <div class="section-head" id="experience"><h2>${t("experience")}</h2><span class="muted">${t("roles", S.experience.length)}</span></div>
  <div class="timeline">${S.experience.map((e, i) => `
    <div class="tl-item card" style="animation-delay:${i * 50}ms">
      <div class="tl-head">
        <div><div class="tl-role">${esc(L(e.role))}</div>
        <div class="tl-co"><b>${esc(L(e.company))}</b>${L(e.team) ? ` · ${esc(L(e.team))}` : ""}</div></div>
        <div class="tl-date">${esc(L(e.date))}<br><span class="muted">${esc(L(e.location))}</span></div>
      </div>
      <ul>${e.points.map(x => `<li>${esc(L(x))}</li>`).join("")}</ul>
    </div>`).join("")}
  </div>

  <div class="section-head" id="education"><h2>${t("education")}</h2></div>
  <div class="edu-grid">${S.education.map((e, i) => `
    <div class="card" style="animation-delay:${i * 60}ms">
      <div class="big-num gradient-text" style="font-size:40px">${esc(L(e.date))}</div>
      <div style="font-weight:700;font-size:18px;margin-top:10px">${esc(L(e.school))}</div>
      <div class="muted">${esc(L(e.degree))}</div>
      ${L(e.location) ? `<div class="muted" style="font-size:13px;margin-top:4px">${esc(L(e.location))}</div>` : ""}
      ${L(e.note) ? `<div class="chip" style="display:inline-block;margin-top:10px">${esc(L(e.note))}</div>` : ""}
    </div>`).join("")}
  </div>

  <div class="section-head"><h2>${t("recent")}</h2><a class="muted" href="#/blog">${t("all")}</a></div>
  <div class="post-grid">${posts.slice(0, 3).map(postCard).join("") || `<div class="empty">${t("emptyHome")}</div>`}</div>`;
  tickClock();
}

let clockTimer;
function tickClock() {
  clearInterval(clockTimer);
  const upd = () => {
    const c = $("#clock"); if (!c) return clearInterval(clockTimer);
    const d = new Date();
    c.textContent = d.toLocaleTimeString(locale(), { hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false });
    $("#date").textContent = d.toLocaleDateString(locale(), { weekday: "long", month: "long", day: "numeric" });
  };
  upd(); clockTimer = setInterval(upd, 1000);
}

async function viewBlog() {
  const posts = await langPosts();
  const tags = [...new Set(posts.flatMap(p => p.tags))];
  let active = null, q = "";
  app.innerHTML = `
    <h1 class="page-title"><span class="gradient-text">${t("blogTitle")}</span></h1>
    <p class="muted">${t("blogSub", posts.length)}</p>
    <div class="toolbar">
      <input class="search" id="q" placeholder="${esc(t("search"))}" />
    </div>
    <div class="chips" id="tags">${tags.map(t => `<button class="chip tag-btn" data-t="${esc(t)}">#${esc(t)}</button>`).join("")}</div>
    <div class="post-grid" id="list" style="margin-top:22px"></div>`;
  const draw = () => {
    const list = posts.filter(p =>
      (!active || p.tags.includes(active)) &&
      (!q || (p.title + p.body + (p.summary || "")).toLowerCase().includes(q)));
    $("#list").innerHTML = list.map(postCard).join("") || `<div class="empty">${posts.length ? t("noMatch") : t("emptyHome")}</div>`;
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
  const posts = await langPosts();
  const p = posts.find(x => x.slug === slug);
  if (!p) { app.innerHTML = `<div class="empty"><h2>404</h2><p>${t("notFound")}</p><a class="btn" href="#/blog">${t("backBlog")}</a></div>`; return; }
  const idx = posts.indexOf(p), prev = posts[idx + 1], next = posts[idx - 1];
  app.innerHTML = `<div class="progress" id="progress"></div>
  <article class="article">
    <a class="back" href="#/blog">${t("backBlog")}</a>
    <div class="meta" style="margin-bottom:14px"><span>${fmtDate(p.date)}</span><span>·</span><span>${t("minRead", minutes(p.body))}</span>${p.tags.map(t => `<span class="chip">#${esc(t)}</span>`).join("")}</div>
    <h1 class="title">${esc(p.title || p.slug)}</h1>
    ${p.summary ? `<p class="muted" style="font-size:19px">${esc(p.summary)}</p>` : ""}
    ${p.cover ? `<img src="${esc(p.cover)}" style="width:100%;border-radius:18px;margin-top:28px" alt="">` : ""}
    <div class="prose">${renderMarkdown(p.body)}</div>
    <hr style="border:0;border-top:1px solid var(--border);margin:60px 0 24px">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:14px">
      ${prev ? `<a class="card" href="#/post/${encodeURIComponent(prev.slug)}"><div class="muted">${t("prev")}</div><b>${esc(prev.title)}</b></a>` : "<div></div>"}
      ${next ? `<a class="card" style="text-align:right" href="#/post/${encodeURIComponent(next.slug)}"><div class="muted">${t("next")}</div><b>${esc(next.title)}</b></a>` : ""}
    </div>
  </article>`;
  highlight(app);
  document.title = `${p.title} · ${L(S.name)}`;
}

function viewWrite() {
  const today = new Date().toISOString().slice(0, 10);
  const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null") || {
    title: "", date: today, tags: "", summary: "", body: t("wBody"),
  };
  app.innerHTML = `
    <h1 class="page-title"><span class="gradient-text">${t("wTitle")}</span></h1>
    <p class="muted">${t("wSub")}</p>
    <div class="editor-fields">
      <input class="field" id="w-title" placeholder="${esc(t("wPhTitle"))}" value="${esc(d.title)}">
      <input class="field" id="w-date" type="date" value="${esc(d.date)}">
      <input class="field" id="w-tags" placeholder="${esc(t("wPhTags"))}" value="${esc(d.tags)}">
      <input class="field" id="w-summary" placeholder="${esc(t("wPhSummary"))}" value="${esc(d.summary)}">
    </div>
    <div class="editor-wrap">
      <textarea class="field" id="w-body" spellcheck="false">${esc(d.body)}</textarea>
      <div class="card preview"><div class="prose" id="w-prev"></div></div>
    </div>
    <div class="cta">
      <button class="btn primary" id="w-dl">${t("wDl")}</button>
      <button class="btn" id="w-local">${t("wLocal")}</button>
      <button class="btn" id="w-clear">${t("wClear")}</button>
    </div>
    <div class="hint">${t("wHint")}</div>`;
  const get = () => ({
    title: $("#w-title").value, date: $("#w-date").value, tags: $("#w-tags").value,
    summary: $("#w-summary").value, body: $("#w-body").value,
  });
  let timer;
  const update = () => {
    const v = get();
    localStorage.setItem(DRAFT_KEY, JSON.stringify(v));
    clearTimeout(timer);
    timer = setTimeout(() => { $("#w-prev").innerHTML = (v.title ? `<h1>${esc(v.title)}</h1>` : "") + renderMarkdown(v.body); highlight($("#w-prev")); }, 120);
  };
  app.querySelectorAll(".field").forEach(f => f.addEventListener("input", update));
  $("#w-body").addEventListener("keydown", e => {
    if (e.key === "Tab") { e.preventDefault(); const s = e.target.selectionStart; e.target.setRangeText("  ", s, e.target.selectionEnd, "end"); update(); }
  });
  update();

  const slugify = v => `${v.date}-${(v.title || "untitled").toLowerCase().replace(/[^\w\u4e00-\u9fa5]+/g, "-").replace(/^-|-$/g, "")}`;
  const tagList = v => v.tags.split(/[,，]/).map(s => s.trim()).filter(Boolean);
  const toMd = v => `---\ntitle: ${v.title}\ndate: ${v.date}\nlang: ${LANG}\ntags: [${tagList(v).join(", ")}]\nsummary: ${v.summary}\n---\n\n${v.body}\n`;

  $("#w-dl").onclick = () => {
    const v = get(); if (!v.title) return toast(t("needTitle"));
    const name = slugify(v) + (LANG === "en" ? ".en" : "") + ".md";
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([toMd(v)], { type: "text/markdown" }));
    a.download = name; a.click();
    navigator.clipboard?.writeText(`"${name}"`).catch(() => {});
    toast(t("downloaded", name));
  };
  $("#w-local").onclick = () => {
    const v = get(); if (!v.title) return toast(t("needTitle"));
    const local = JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]");
    const slug = "local-" + slugify(v);
    const post = { slug, lang: LANG, title: v.title, date: v.date, summary: v.summary, body: v.body, tags: tagList(v) };
    const i = local.findIndex(p => p.slug === slug);
    i >= 0 ? (local[i] = post) : local.unshift(post);
    localStorage.setItem(LOCAL_KEY, JSON.stringify(local));
    POSTS = null; toast(t("localDone"));
    location.hash = "#/post/" + encodeURIComponent(slug);
  };
  $("#w-clear").onclick = () => {
    if (!confirm(t("confirmClear"))) return;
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
async function route(keepScroll) {
  const h = location.hash.slice(1) || "/";
  const [, page, arg] = h.split("/");
  document.querySelectorAll("[data-link]").forEach(a => a.classList.toggle("active", a.dataset.link === (page || "home") || (page === "post" && a.dataset.link === "blog")));
  document.title = L(S.name);
  if (keepScroll !== true) window.scrollTo({ top: 0 });
  if (page === "blog") await viewBlog();
  else if (page === "post") await viewPost(decodeURIComponent(arg || ""));
  else if (page === "write") viewWrite();
  else await viewHome();
}
window.addEventListener("hashchange", () => route());
applyChrome();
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

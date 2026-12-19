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
    podcast: "Podcast", photos: "Photos",
    podSub: n => `Voice notes and conversations · ${n} ${n === 1 ? "episode" : "episodes"}`, podEmpty: "No episodes yet — stay tuned 🎙",
    photoSub: n => `Moments from everyday life · ${n} ${n === 1 ? "photo" : "photos"}`, photoEmpty: "No photos yet 📷",
    addPost: "New post", addEp: "New episode", addPhoto: "Add photos",
    fAudio: "Audio file", fRecord: "● Record", fStop: "■ Stop", fRecHint: "or record right here", fRecorded: "Recording ready",
    fTitle: "Title", fDesc: "Notes (Markdown supported)", fDate: "Date", fCaption: "Caption (optional)", fPhotos: "Choose photos",
    fOther: "Chinese version (optional)", fOtherHint: "Shown only when the site is switched to Chinese.",
    publish: "Publish", cancel: "Cancel", publishing: "Publishing…", published: "Published — live on the site in about a minute",
    needAudio: "Choose an audio file or record one first", needPhotos: "Choose at least one photo", tooBig: "File is too large (max 40 MB)",
    micDenied: "Cannot access the microphone", photoBad: n => `Could not read ${n}`,
    del: "Delete", confirmDel: "Delete this from the site?", deleted: "Deleted", failed: m => `Failed: ${m}`,
    wPublish: "🚀 Publish to the site",
    admin: "Admin", adminTitle: "Owner mode",
    adminIntro: "This page is for the site owner. With owner mode on, a + button appears on the Blog, Podcast and Photos pages so you can publish straight from the browser.",
    adminSteps: (o, r) => `<ol><li>Open <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">GitHub → Fine-grained tokens → Generate new token</a>.</li><li>Repository access: <b>Only select repositories</b> → <code>${o}/${r}</code>.</li><li>Permissions → Repository permissions → <b>Contents: Read and write</b>.</li><li>Generate the token and paste it below.</li></ol><p>The token is stored only in this browser. It is never uploaded to the site.</p>`,
    adminPh: "Paste your GitHub token", adminSave: "Save & verify", adminOk: "Verified — owner mode is on",
    adminOn: "Owner mode is on in this browser. The + buttons are now visible.", adminOff: "Turn off owner mode",
    adminBad: "This token cannot write to the repository",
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
    podcast: "播客", photos: "照片",
    podSub: n => `语音与随想 · 共 ${n} 期`, podEmpty: "还没有节目，敬请期待 🎙",
    photoSub: n => `日常生活的一些瞬间 · 共 ${n} 张`, photoEmpty: "还没有照片 📷",
    addPost: "写新文章", addEp: "添加节目", addPhoto: "添加照片",
    fAudio: "音频文件", fRecord: "● 录音", fStop: "■ 停止", fRecHint: "或直接在这里录音", fRecorded: "录音已就绪",
    fTitle: "标题", fDesc: "内容简介（支持 Markdown）", fDate: "日期", fCaption: "说明文字（可选）", fPhotos: "选择照片",
    fOther: "英文版本（可选）", fOtherHint: "只在网站切换到英文时显示。",
    publish: "发布", cancel: "取消", publishing: "正在发布…", published: "已发布，约 1 分钟后在线上生效",
    needAudio: "先选择音频文件或录一段音", needPhotos: "至少选择一张照片", tooBig: "文件太大（最大 40 MB）",
    micDenied: "无法使用麦克风", photoBad: n => `无法读取 ${n}`,
    del: "删除", confirmDel: "确定从网站上删除吗？", deleted: "已删除", failed: m => `失败：${m}`,
    wPublish: "🚀 发布到网站",
    admin: "管理", adminTitle: "管理模式",
    adminIntro: "这个页面只给网站主人用。开启管理模式后，博客、播客、照片页面会出现「+」按钮，可以直接在浏览器里发布内容。",
    adminSteps: (o, r) => `<ol><li>打开 <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">GitHub → Fine-grained tokens → Generate new token</a>。</li><li>Repository access 选 <b>Only select repositories</b> → <code>${o}/${r}</code>。</li><li>Permissions → Repository permissions → <b>Contents: Read and write</b>。</li><li>生成令牌后粘贴到下面。</li></ol><p>令牌只保存在这个浏览器里，不会上传到网站。</p>`,
    adminPh: "粘贴你的 GitHub 令牌", adminSave: "保存并验证", adminOk: "验证成功，管理模式已开启",
    adminOn: "此浏览器已开启管理模式，现在可以看到各页面的「+」按钮。", adminOff: "退出管理模式",
    adminBad: "这个令牌没有写入仓库的权限",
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
  document.querySelectorAll("[data-link]").forEach(a => (a.textContent = t(a.dataset.link)));
  $("#admin-link").textContent = t("admin");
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

/* ---------- Owner mode: publish straight to the GitHub repo ---------- */
const GH = S.github || {};
const TOKEN_KEY = "gh-token";
const token = () => localStorage.getItem(TOKEN_KEY);
const isOwner = () => !!token() && !!GH.repo;
const OTHER = () => (LANG === "zh" ? "en" : "zh");
// 严格取当前语言的内容（没有就返回空，不回退到另一种语言）
const strict = v => (v && typeof v === "object") ? (v[LANG] || "") : (v || "");
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const byDate = (a, b) => String(b.date || "").localeCompare(String(a.date || "")) || String(b.id || "").localeCompare(String(a.id || ""));

async function gh(path, opt = {}, tok = token()) {
  const r = await fetch(`https://api.github.com/repos/${GH.owner}/${GH.repo}${path}`, {
    method: opt.method || "GET",
    headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${tok}`, ...(opt.body ? { "Content-Type": "application/json" } : {}) },
    body: opt.body ? JSON.stringify(opt.body) : undefined,
  });
  if (!r.ok) {
    const e = new Error(`GitHub ${r.status}: ${(await r.json().catch(() => ({}))).message || r.statusText}`);
    e.status = r.status; throw e;
  }
  return r.status === 204 ? null : r.json();
}
async function toBase64(blob) {
  const buf = new Uint8Array(await blob.arrayBuffer());
  let s = "";
  for (let i = 0; i < buf.length; i += 0x8000) s += String.fromCharCode.apply(null, buf.subarray(i, i + 0x8000));
  return btoa(s);
}
// 读取仓库里最新的 JSON 列表（不经过网页缓存）
async function readRepoJson(path) {
  try {
    const f = await gh(`/contents/${path}?ref=${GH.branch}`);
    const bytes = Uint8Array.from(atob(f.content.replace(/\s/g, "")), c => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch (e) { if (e.status === 404) return []; throw e; }
}
// 一次提交里新增 / 修改 / 删除多个文件：changes = [{ path, text } | { path, blob } | { path, remove: true }]
async function commitFiles(message, changes) {
  const parent = (await gh(`/git/ref/heads/${GH.branch}`)).object.sha;
  const base = (await gh(`/git/commits/${parent}`)).tree.sha;
  const tree = [];
  for (const c of changes) {
    if (c.remove) { tree.push({ path: c.path, mode: "100644", type: "blob", sha: null }); continue; }
    const content = await toBase64(c.blob || new Blob([c.text]));
    const blob = await gh("/git/blobs", { method: "POST", body: { content, encoding: "base64" } });
    tree.push({ path: c.path, mode: "100644", type: "blob", sha: blob.sha });
  }
  const newTree = await gh("/git/trees", { method: "POST", body: { base_tree: base, tree } });
  const commit = await gh("/git/commits", { method: "POST", body: { message, tree: newTree.sha, parents: [parent] } });
  await gh(`/git/refs/heads/${GH.branch}`, { method: "PATCH", body: { sha: commit.sha } });
}
const jsonText = v => JSON.stringify(v, null, 2) + "\n";

// 播客 / 照片的列表：主人直接读仓库（永远最新），访客读网页上的 list.json
const LISTS = {};
async function loadList(dir) {
  if (LISTS[dir]) return LISTS[dir];
  let list = null;
  if (isOwner()) { try { list = await readRepoJson(`${dir}/list.json`); } catch (e) { console.warn(e); } }
  if (!list) { try { list = await (await fetch(`${dir}/list.json`, { cache: "no-store" })).json(); } catch { list = []; } }
  return (LISTS[dir] = Array.isArray(list) ? list : []);
}

/* ---------- Small UI helpers ---------- */
const addBtn = (id, label) => isOwner() ? `<button class="add-btn" id="${id}" title="${esc(label)}" aria-label="${esc(label)}">+</button>` : "";
const delBtn = (attrs = "") => isOwner() ? `<button class="del-btn" ${attrs} title="${esc(t("del"))}" aria-label="${esc(t("del"))}">🗑</button>` : "";
function openModal(html) {
  const d = document.createElement("dialog");
  d.className = "modal";
  d.innerHTML = html;
  document.body.appendChild(d);
  d.addEventListener("close", () => d.remove());
  d.addEventListener("click", e => { if (e.target === d) d.close(); });
  d.querySelectorAll("[data-close]").forEach(b => (b.onclick = () => d.close()));
  d.showModal();
  return d;
}
// 发布按钮：执行期间禁用并显示“正在发布…”，失败时提示原因
async function withBusy(btn, fn) {
  const label = btn.textContent;
  btn.disabled = true; btn.textContent = t("publishing");
  try { await fn(); return true; }
  catch (e) { console.error(e); toast(t("failed", e.message)); return false; }
  finally { btn.disabled = false; btn.textContent = label; }
}
const otherFields = inner => `<details class="other-lang"><summary>${t("fOther")}</summary><p class="hint" style="margin:8px 0">${t("fOtherHint")}</p>${inner}</details>`;
const bilingual = (cur, other) => ({ [LANG]: cur, ...(other ? { [OTHER()]: other } : {}) });
const fmtDuration = s => (Number.isFinite(s) && s > 0) ? `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, "0")}` : "";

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
    <div class="page-head"><h1 class="page-title"><span class="gradient-text">${t("blogTitle")}</span></h1>${addBtn("add-post", t("addPost"))}</div>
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
  if ($("#add-post")) $("#add-post").onclick = () => (location.hash = "#/write");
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
    <div style="display:flex;justify-content:space-between;align-items:center"><a class="back" href="#/blog">${t("backBlog")}</a>${p.local ? "" : delBtn('id="del-post"')}</div>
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
  if ($("#del-post")) $("#del-post").onclick = async e => {
    if (!confirm(t("confirmDel"))) return;
    const file = p.slug + ".md";
    const ok = await withBusy(e.currentTarget, async () => {
      const list = (await readRepoJson("posts/list.json")).filter(f => f !== file);
      await commitFiles(`Delete post: ${p.title}`, [{ path: "posts/" + file, remove: true }, { path: "posts/list.json", text: jsonText(list) }]);
      POSTS = POSTS.filter(x => x !== p);
    });
    if (ok) { toast(t("deleted")); location.hash = "#/blog"; }
  };
}

function viewWrite() {
  const d = JSON.parse(localStorage.getItem(DRAFT_KEY) || "null") || {
    title: "", date: today(), tags: "", summary: "", body: t("wBody"),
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
      ${isOwner() ? `<button class="btn primary" id="w-pub">${t("wPublish")}</button>` : ""}
      <button class="btn${isOwner() ? "" : " primary"}" id="w-dl">${t("wDl")}</button>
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
    timer = setTimeout(() => { if (!$("#w-prev")) return; $("#w-prev").innerHTML = (v.title ? `<h1>${esc(v.title)}</h1>` : "") + renderMarkdown(v.body); highlight($("#w-prev")); }, 120);
  };
  app.querySelectorAll(".field").forEach(f => f.addEventListener("input", update));
  $("#w-body").addEventListener("keydown", e => {
    if (e.key === "Tab") { e.preventDefault(); const s = e.target.selectionStart; e.target.setRangeText("  ", s, e.target.selectionEnd, "end"); update(); }
  });
  update();

  const slugify = v => `${v.date}-${(v.title || "untitled").toLowerCase().replace(/[^\w\u4e00-\u9fa5]+/g, "-").replace(/^-|-$/g, "")}`;
  const tagList = v => v.tags.split(/[,，]/).map(s => s.trim()).filter(Boolean);
  const toMd = v => `---\ntitle: ${v.title}\ndate: ${v.date}\nlang: ${LANG}\ntags: [${tagList(v).join(", ")}]\nsummary: ${v.summary}\n---\n\n${v.body}\n`;

  if ($("#w-pub")) $("#w-pub").onclick = async e => {
    const v = get(); if (!v.title) return toast(t("needTitle"));
    const slug = slugify(v) + (LANG === "en" ? ".en" : ""), file = slug + ".md";
    const ok = await withBusy(e.currentTarget, async () => {
      const list = await readRepoJson("posts/list.json");
      if (!list.includes(file)) list.unshift(file);
      await commitFiles(`Add post: ${v.title}`, [{ path: "posts/" + file, text: toMd(v) }, { path: "posts/list.json", text: jsonText(list) }]);
      await loadPosts();
      POSTS = [{ slug, key: slug.replace(/\.(en|zh)$/, ""), lang: LANG, title: v.title, date: v.date, summary: v.summary, tags: tagList(v), body: v.body },
        ...POSTS.filter(x => x.slug !== slug)].sort((a, b) => new Date(b.date || 0) - new Date(a.date || 0));
    });
    if (!ok) return;
    localStorage.removeItem(DRAFT_KEY);
    toast(t("published"));
    location.hash = "#/post/" + encodeURIComponent(slug);
  };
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

/* ---------- Podcast ---------- */
async function viewPodcast() {
  const eps = (await loadList("podcast")).filter(e => strict(e.title)).sort(byDate);
  app.innerHTML = `
    <div class="page-head"><h1 class="page-title"><span class="gradient-text">${t("podcast")}</span></h1>${addBtn("add-ep", t("addEp"))}</div>
    <p class="muted">${t("podSub", eps.length)}</p>
    <div class="ep-list">${eps.map((e, i) => `
      <div class="card ep" style="animation-delay:${i * 60}ms">
        <div class="meta"><span>${fmtDate(e.date)}</span>${fmtDuration(e.duration) ? `<span>·</span><span>${fmtDuration(e.duration)}</span>` : ""}<span style="margin-left:auto">${delBtn(`data-del="${esc(e.id)}"`)}</span></div>
        <h4>${esc(strict(e.title))}</h4>
        <audio controls preload="none" src="${esc(e._url || e.audio)}"></audio>
        ${strict(e.desc) ? `<div class="prose ep-desc">${renderMarkdown(strict(e.desc))}</div>` : ""}
      </div>`).join("") || `<div class="empty">${t("podEmpty")}</div>`}
    </div>`;
  highlight(app);
  if ($("#add-ep")) $("#add-ep").onclick = episodeForm;
  app.querySelectorAll("[data-del]").forEach(b => (b.onclick = async () => {
    const ep = eps.find(e => e.id === b.dataset.del);
    if (!ep || !confirm(t("confirmDel"))) return;
    const ok = await withBusy(b, async () => {
      const list = (await readRepoJson("podcast/list.json")).filter(e => e.id !== ep.id);
      await commitFiles(`Delete podcast episode: ${strict(ep.title)}`, [{ path: ep.audio, remove: true }, { path: "podcast/list.json", text: jsonText(list) }]);
      LISTS.podcast = LISTS.podcast.filter(e => e.id !== ep.id);
    });
    if (ok) { toast(t("deleted")); viewPodcast(); }
  }));
}

function episodeForm() {
  let recorded = null, recorder = null, stream = null;
  const d = openModal(`
    <h3>${t("addEp")}</h3>
    <label>${t("fAudio")}<input class="field" type="file" id="e-file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.webm"></label>
    <div class="rec-row"><button type="button" class="btn" id="e-rec">${t("fRecord")}</button><span class="muted" id="e-rec-state">${t("fRecHint")}</span></div>
    <audio controls id="e-prev" hidden></audio>
    <label>${t("fTitle")}<input class="field" id="e-title"></label>
    <label>${t("fDesc")}<textarea class="field" id="e-desc" rows="5"></textarea></label>
    <label>${t("fDate")}<input class="field" type="date" id="e-date" value="${today()}"></label>
    ${otherFields(`<label>${t("fTitle")}<input class="field" id="e-title2"></label><label>${t("fDesc")}<textarea class="field" id="e-desc2" rows="3"></textarea></label>`)}
    <div class="cta"><button class="btn primary" id="e-pub">${t("publish")}</button><button class="btn" data-close>${t("cancel")}</button></div>`);
  const q = s => d.querySelector(s);
  const stopStream = () => { stream && stream.getTracks().forEach(tr => tr.stop()); stream = null; };
  d.addEventListener("close", () => { if (recorder && recorder.state !== "inactive") recorder.stop(); stopStream(); });
  const preview = blob => { const a = q("#e-prev"); a.src = URL.createObjectURL(blob); a.hidden = false; };
  q("#e-file").onchange = e => { const f = e.target.files[0]; if (f) { recorded = null; preview(f); } };
  q("#e-rec").onclick = async () => {
    if (recorder && recorder.state === "recording") return recorder.stop();
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
    catch { return toast(t("micDenied")); }
    const chunks = [], started = Date.now();
    recorder = new MediaRecorder(stream);
    recorder.ondataavailable = ev => ev.data.size && chunks.push(ev.data);
    recorder.onstop = () => {
      clearInterval(tick); stopStream();
      recorded = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
      recorded._seconds = (Date.now() - started) / 1000;
      q("#e-file").value = ""; preview(recorded);
      q("#e-rec").textContent = t("fRecord"); q("#e-rec-state").textContent = t("fRecorded");
    };
    const tick = setInterval(() => (q("#e-rec-state").textContent = "🔴 " + fmtDuration((Date.now() - started) / 1000 + 0.5)), 500);
    recorder.start();
    q("#e-rec").textContent = t("fStop"); q("#e-rec-state").textContent = "🔴 0:00";
  };
  q("#e-pub").onclick = async e => {
    const btn = e.currentTarget;
    const blob = recorded || q("#e-file").files[0];
    const title = q("#e-title").value.trim(), date = q("#e-date").value || today();
    if (!blob) return toast(t("needAudio"));
    if (!title) return toast(t("needTitle"));
    if (blob.size > 40 * 1024 * 1024) return toast(t("tooBig"));
    const type = (blob.type || "").split(";")[0];
    const ext = (blob.name && /\.(\w{2,5})$/.exec(blob.name)?.[1].toLowerCase())
      || ({ "audio/webm": "webm", "audio/mp4": "m4a", "audio/mpeg": "mp3", "audio/ogg": "ogg", "audio/wav": "wav" }[type]) || "webm";
    const id = Date.now().toString(36);
    const path = `podcast/audio/${date}-${id}.${ext}`;
    const url = URL.createObjectURL(blob);
    const duration = blob._seconds || await new Promise(res => {
      const a = new Audio(); a.preload = "metadata";
      a.onloadedmetadata = () => res(a.duration); a.onerror = () => res(0);
      setTimeout(() => res(0), 4000); a.src = url;
    });
    const item = { id, date, audio: path, title: bilingual(title, q("#e-title2").value.trim()), desc: bilingual(q("#e-desc").value.trim(), q("#e-desc2").value.trim()) };
    if (Number.isFinite(duration) && duration > 0) item.duration = Math.round(duration);
    const ok = await withBusy(btn, async () => {
      const list = [item, ...(await readRepoJson("podcast/list.json"))];
      await commitFiles(`Add podcast episode: ${title}`, [{ path, blob }, { path: "podcast/list.json", text: jsonText(list) }]);
      const old = LISTS.podcast || [];
      LISTS.podcast = list.map(x => x.id === id ? { ...x, _url: url } : (old.find(o => o.id === x.id) || x));
    });
    if (ok) { d.close(); toast(t("published")); viewPodcast(); }
  };
}

/* ---------- Photos ---------- */
async function viewPhotos() {
  const photos = [...(await loadList("photos"))].sort(byDate);
  app.innerHTML = `
    <div class="page-head"><h1 class="page-title"><span class="gradient-text">${t("photos")}</span></h1>${addBtn("add-photo", t("addPhoto"))}</div>
    <p class="muted">${t("photoSub", photos.length)}</p>
    <div class="photo-grid">${photos.map((p, i) => `
      <figure class="photo" data-i="${i}" tabindex="0">
        <img loading="lazy" src="${esc(p._url || p.src)}" width="${+p.w || ""}" height="${+p.h || ""}" alt="${esc(strict(p.caption))}">
        ${strict(p.caption) ? `<figcaption>${esc(strict(p.caption))}</figcaption>` : ""}
      </figure>`).join("")}</div>
    ${photos.length ? "" : `<div class="empty">${t("photoEmpty")}</div>`}`;
  if ($("#add-photo")) $("#add-photo").onclick = photoForm;
  app.querySelectorAll(".photo").forEach(f => {
    f.onclick = () => lightbox(photos, +f.dataset.i);
    f.onkeydown = e => { if (e.key === "Enter") lightbox(photos, +f.dataset.i); };
  });
}

function lightbox(photos, i) {
  const d = openModal(`<div class="lb"></div>`);
  d.classList.add("lightbox");
  const draw = () => {
    const p = photos[i];
    d.querySelector(".lb").innerHTML = `
      <img src="${esc(p._url || p.src)}" alt="${esc(strict(p.caption))}">
      <div class="lb-bar">
        <button class="btn" data-go="-1" ${i ? "" : "disabled"}>←</button>
        <div class="lb-cap">${strict(p.caption) ? `<b>${esc(strict(p.caption))}</b><br>` : ""}<span class="muted">${fmtDate(p.date)}</span></div>
        ${delBtn("data-del")}
        <button class="btn" data-go="1" ${i < photos.length - 1 ? "" : "disabled"}>→</button>
        <button class="btn" data-x>✕</button>
      </div>`;
  };
  const go = n => { const j = i + n; if (j >= 0 && j < photos.length) { i = j; draw(); } };
  d.addEventListener("keydown", e => { if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); });
  d.querySelector(".lb").onclick = async e => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.dataset.go) return go(+b.dataset.go);
    if ("x" in b.dataset) return d.close();
    if ("del" in b.dataset) {
      const p = photos[i];
      if (!confirm(t("confirmDel"))) return;
      const ok = await withBusy(b, async () => {
        const list = (await readRepoJson("photos/list.json")).filter(x => x.id !== p.id);
        await commitFiles("Delete photo", [{ path: p.src, remove: true }, { path: "photos/list.json", text: jsonText(list) }]);
        LISTS.photos = LISTS.photos.filter(x => x.id !== p.id);
      });
      if (ok) { d.close(); toast(t("deleted")); viewPhotos(); }
    }
  };
  draw();
}

// 上传前在浏览器里缩小到最长边 2000px 并转成 JPEG（同时去掉照片里的拍摄地点等信息）
async function shrinkPhoto(file, max = 2000) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
  const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
  const blob = await new Promise(res => c.toBlob(res, "image/jpeg", 0.85));
  if (!blob) throw new Error("encode");
  return { blob, w: c.width, h: c.height };
}

function photoForm() {
  const d = openModal(`
    <h3>${t("addPhoto")}</h3>
    <label>${t("fPhotos")}<input class="field" type="file" id="p-files" accept="image/*" multiple></label>
    <div class="thumbs" id="p-thumbs"></div>
    <label>${t("fCaption")}<input class="field" id="p-cap"></label>
    <label>${t("fDate")}<input class="field" type="date" id="p-date" value="${today()}"></label>
    ${otherFields(`<label>${t("fCaption")}<input class="field" id="p-cap2"></label>`)}
    <div class="cta"><button class="btn primary" id="p-pub">${t("publish")}</button><button class="btn" data-close>${t("cancel")}</button></div>`);
  const q = s => d.querySelector(s);
  q("#p-files").onchange = e => {
    q("#p-thumbs").innerHTML = [...e.target.files].map(f => `<img src="${URL.createObjectURL(f)}" alt="">`).join("");
  };
  q("#p-pub").onclick = async e => {
    const files = [...q("#p-files").files];
    if (!files.length) return toast(t("needPhotos"));
    const date = q("#p-date").value || today();
    const caption = bilingual(q("#p-cap").value.trim(), q("#p-cap2").value.trim());
    const ok = await withBusy(e.currentTarget, async () => {
      const stamp = Date.now().toString(36), items = [], changes = [];
      for (const [n, f] of files.entries()) {
        let img;
        try { img = await shrinkPhoto(f); } catch { throw new Error(t("photoBad", f.name)); }
        const id = `${stamp}-${n}`, src = `photos/img/${date}-${id}.jpg`;
        items.push({ id, date, src, w: img.w, h: img.h, caption, _url: URL.createObjectURL(img.blob) });
        changes.push({ path: src, blob: img.blob });
      }
      const clean = items.map(({ _url, ...x }) => x);
      const list = [...clean, ...(await readRepoJson("photos/list.json"))];
      await commitFiles(`Add ${items.length} photo${items.length > 1 ? "s" : ""}`, [...changes, { path: "photos/list.json", text: jsonText(list) }]);
      const old = LISTS.photos || [];
      LISTS.photos = list.map(x => items.find(o => o.id === x.id) || old.find(o => o.id === x.id) || x);
    });
    if (ok) { d.close(); toast(t("published")); viewPhotos(); }
  };
}

/* ---------- Admin (owner mode on / off) ---------- */
function viewAdmin() {
  app.innerHTML = `
    <h1 class="page-title"><span class="gradient-text">${t("adminTitle")}</span></h1>
    <div class="card admin">
      ${isOwner() ? `<p>✅ ${t("adminOn")}</p><div class="cta"><button class="btn" id="a-off">${t("adminOff")}</button></div>` : `
      <p>${t("adminIntro")}</p>
      <div class="prose admin-steps">${t("adminSteps", esc(GH.owner), esc(GH.repo))}</div>
      <input class="field" type="password" id="a-token" autocomplete="off" placeholder="${esc(t("adminPh"))}">
      <div class="cta"><button class="btn primary" id="a-save">${t("adminSave")}</button></div>`}
    </div>`;
  if ($("#a-off")) $("#a-off").onclick = () => { localStorage.removeItem(TOKEN_KEY); Object.keys(LISTS).forEach(k => delete LISTS[k]); viewAdmin(); };
  if ($("#a-save")) $("#a-save").onclick = async e => {
    const tok = $("#a-token").value.trim(); if (!tok) return;
    const ok = await withBusy(e.currentTarget, async () => {
      const repo = await gh("", {}, tok);
      if (!repo.permissions || !repo.permissions.push) throw new Error(t("adminBad"));
      localStorage.setItem(TOKEN_KEY, tok);
    });
    if (ok) { Object.keys(LISTS).forEach(k => delete LISTS[k]); toast(t("adminOk")); viewAdmin(); }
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
  else if (page === "podcast") await viewPodcast();
  else if (page === "photos") await viewPhotos();
  else if (page === "admin") viewAdmin();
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

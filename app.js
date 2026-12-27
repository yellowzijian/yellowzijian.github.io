/* ================= 访客看到的所有页面 =================
   owner.js    写作、发布、管理：只有网站主人用到时才下载
   tweedie.js  首页的模拟图：滚动到附近时才下载            */
const S = window.SITE;
const V = document.currentScript.src.split("?")[1] || "";
const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const app = $("#app");
const esc = (s = "") => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const calm = matchMedia("(prefers-reduced-motion: reduce)");
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { console.warn(e); } },
  del(k) { try { localStorage.removeItem(k); } catch (e) { console.warn(e); } },
};
const LOCAL_KEY = "myspace-local-posts", TOKEN_KEY = "gh-token";
const isOwner = () => !!store.get(TOKEN_KEY) && !!S.github?.repo;

/* ---------- 语言 ---------- */
let LANG = root.dataset.lang === "zh" ? "zh" : "en";
// { en, zh } 取当前语言，没有就退回另一种；普通字符串原样返回
const L = v => (v && typeof v === "object") ? (v[LANG] ?? v.en ?? v.zh ?? "") : (v ?? "");
// 只取当前语言，没有就是空
const strict = v => (v && typeof v === "object") ? (v[LANG] || "") : (v || "");
const T = {
  en: {
    skip: "Skip to content", menu: "Main menu", langToggle: "Language", themeToggle: "Switch between dark and light",
    home: "Home", blog: "Blog", podcast: "Podcast", photos: "Photos", admin: "Admin", money: "Finances",
    hi: "Hi, I'm ", hi2: "", hiEnd: ".", clock: x => `${x} local time`, readBlog: "Read the blog",
    experience: "Experience", education: "Education", skills: "Skills", now: "Now",
    simTitle: "The Tweedie distribution, simulated live",
    simText: "Many exact zeros, then a long right tail: the shape of insurance claims. Drag p and μ to reshape it.",
    simPost: "Read my notes",
    recent: "Recent posts", all: "All posts", noPosts: "No posts yet.",
    blogSub: n => "Ideas, notes and research" + (n ? ` · ${n} ${n === 1 ? "post" : "posts"}` : ""),
    search: "Search titles and content", noMatch: "No matching posts.", found: n => `${n} ${n === 1 ? "post" : "posts"} found`,
    min: n => `${n} min`, minRead: n => `${n} min read`, localDraft: "Only on this device",
    notFound: "This post doesn't exist or has been removed.", backBlog: "Back to blog", prev: "Older", next: "Newer",
    twin: "Also available in Chinese", noTwin: "This post isn't available in English yet",
    podSub: n => "Voice notes and conversations" + (n ? ` · ${n} ${n === 1 ? "episode" : "episodes"}` : ""), podEmpty: "No episodes yet.",
    photoSub: n => "Moments from everyday life" + (n ? ` · ${n} ${n === 1 ? "photo" : "photos"}` : ""), photoEmpty: "No photos yet.", photoN: n => `Photo ${n}`,
    prevPhoto: "Previous photo", nextPhoto: "Next photo", close: "Close",
    addPost: "New post", addEp: "New episode", addPhoto: "Add photos", edit: "Edit", del: "Delete", writeTwin: "Write the Chinese version",
    ownerEmpty: "Use the + button to add the first one.",
    loadFail: "This page couldn't load. Check your connection and try again.", retry: "Try again",
    confirmLeave: "Discard what you entered?",
  },
  zh: {
    skip: "跳到正文", menu: "主菜单", langToggle: "语言", themeToggle: "切换深色和浅色",
    home: "首页", blog: "博客", podcast: "播客", photos: "照片", admin: "管理", money: "记账",
    hi: "你好，", hi2: "我是", hiEnd: "。", clock: x => `当地时间 ${x}`, readBlog: "阅读博客",
    experience: "工作经历", education: "教育背景", skills: "专业技能", now: "正在做",
    simTitle: "Tweedie 分布实时模拟",
    simText: "大量恰好为零的值，再加一条长长的右尾：保险理赔数据就长这样。拖动 p 和 μ，看形状怎么变。",
    simPost: "阅读我的笔记",
    recent: "最近更新", all: "全部文章", noPosts: "还没有文章。",
    blogSub: n => "想法、笔记与研究记录" + (n ? ` · 共 ${n} 篇` : ""),
    search: "搜索标题和内容", noMatch: "没有匹配的文章。", found: n => `找到 ${n} 篇`,
    min: n => `${n} 分钟`, minRead: n => `${n} 分钟读完`, localDraft: "仅此设备可见",
    notFound: "这篇文章不存在或已删除。", backBlog: "返回博客", prev: "上一篇", next: "下一篇",
    twin: "这篇也有英文版", noTwin: "这篇文章还没有中文版",
    podSub: n => "语音与随想" + (n ? ` · 共 ${n} 期` : ""), podEmpty: "还没有节目。",
    photoSub: n => "日常生活的一些瞬间" + (n ? ` · 共 ${n} 张` : ""), photoEmpty: "还没有照片。", photoN: n => `第 ${n} 张照片`,
    prevPhoto: "上一张", nextPhoto: "下一张", close: "关闭",
    addPost: "写新文章", addEp: "添加节目", addPhoto: "添加照片", edit: "编辑", del: "删除", writeTwin: "写英文版",
    ownerEmpty: "点右上角的「+」添加第一条。",
    loadFail: "页面没有加载出来，请检查网络后重试。", retry: "重试",
    confirmLeave: "放弃已经填写的内容吗？",
  },
};
const t = (k, ...a) => { const v = T[LANG][k]; return typeof v === "function" ? v(...a) : v; };
const locale = () => (LANG === "zh" ? "zh-CN" : "en-US");

/* ---------- 顶栏和页脚 ---------- */
const linkTo = (l, cls = "") => {
  const out = /^https?:/.test(l.url);
  return `<a${cls && ` class="${cls}"`} href="${esc(l.url)}"${out ? ' target="_blank" rel="noopener"' : ""}>${esc(L(l.label))}${out ? ICON.out : ""}</a>`;
};
function applyChrome() {
  root.lang = locale() === "zh-CN" ? "zh-CN" : "en";
  root.dataset.lang = LANG;
  $("#skip").textContent = t("skip");
  $("#site-name").textContent = $("#footer-name").textContent = L(S.name);
  $("#site-nav").setAttribute("aria-label", t("menu"));
  $$("[data-link]").forEach(a => (a.textContent = t(a.dataset.link)));
  $("#theme-toggle").title = t("themeToggle");
  $("#theme-toggle").setAttribute("aria-label", t("themeToggle"));
  $("#lang-toggle").setAttribute("aria-label", t("langToggle"));
  $$("#lang-toggle button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === LANG));
  $("#footer-links").innerHTML = S.links.map(l => linkTo(l)).join("") + (isOwner() ? `<a href="money/">${t("money")}</a>` : "") + `<a href="#/admin">${t("admin")}</a>`;
}
function setLang(next) { LANG = next; applyChrome(); }

$("#year").textContent = new Date().getFullYear();
$("#theme-toggle").onclick = () => {
  const next = root.dataset.theme === "dark" ? "light" : "dark";
  root.dataset.theme = next;
  store.set("theme", next);
  $('meta[name="theme-color"]').content = next === "light" ? "#f7f7fb" : "#0b0b12";
};
$("#lang-toggle").onclick = async e => {
  const next = e.target.closest("button")?.dataset.lang;
  if (!next || next === LANG) return;
  store.set("lang", next);
  // 网址里带着 ?lang= 时去掉，否则刷新后又变回去
  if (location.search) history.replaceState(history.state, "", location.pathname + location.hash);
  // 正在看文章就切到它的另一语言版本，没有就回博客列表
  const { page, arg } = where();
  let target = "", note = "";
  if (page === "post") {
    const all = await loadPosts().catch(() => []);
    const cur = all.find(p => p.slug === arg), twin = cur && all.find(p => p.key === cur.key && p.lang === next);
    target = twin ? postUrl(twin) : "#/blog";
    if (cur && !twin) note = T[next].noTwin;
  } else if (page === "blog" && arg) target = "#/blog";
  setLang(next);
  if (target) location.hash = target; else route({ y: scrollY });
  if (note) toast(note);
};

/* ---------- 按需加载：文章用到才下载，并核对文件指纹，被改动过的文件不会运行 ---------- */
const CDN = "https://cdn.jsdelivr.net/npm/";
const LIBS = {
  marked: [["marked@12.0.2/marked.min.js", "sha384-/TQbtLCAerC3jgaim+N78RZSDYV7ryeoBCVqTuzRrFec2akfBkHS7ACQ3PQhvMVi"]],
  katex: [["katex@0.16.11/dist/katex.min.js", "sha384-7zkQWkzuo3B5mTepMUcHkMB5jZaolc2xDwL6VFqjFALcbeS9Ggm/Yr2r3Dy4lfFg"],
    ["katex@0.16.11/dist/katex.min.css", "sha384-nB0miv6/jRmo5UMMR1wu3Gz6NLsoTkbqJghGIsx//Rlm+ZU03BU6SQNC66uf4l5+"]],
  hljs: [["@highlightjs/cdn-assets@11.9.0/highlight.min.js", "sha384-F/bZzf7p3Joyp5psL90p/p89AZJsndkSoGwRpXcZhleCWhd8SnRuoYo4d0yirjJp"],
    ["@highlightjs/cdn-assets@11.9.0/styles/github-dark.min.css", "sha384-wH75j6z1lH97ZOpMOInqhgKzFkAInZPPSPlZpYKYTOqsaizPvhQZmAtLcPKXpLyH"]],
};
function loadFile(url, integrity) {
  return new Promise((ok, fail) => {
    const css = url.endsWith(".css");
    const el = css ? Object.assign(document.createElement("link"), { rel: "stylesheet", href: url }) : Object.assign(document.createElement("script"), { src: url });
    if (integrity) { el.integrity = integrity; el.crossOrigin = "anonymous"; }
    const bad = why => { clearTimeout(timer); el.remove(); fail(new Error(`${why}: ${url}`)); };
    const timer = setTimeout(() => bad("timeout"), 12000);
    el.onload = () => { clearTimeout(timer); ok(); };
    el.onerror = () => bad("cannot load");
    document.head.append(el);
  });
}
const jobs = {};
const once = (key, start) => (jobs[key] ??= start().catch(e => { delete jobs[key]; throw e; }));
const need = name => once(name, () => Promise.all(LIBS[name].map(([file, hash]) => loadFile(CDN + file, hash))));
const ownerTools = () => once("owner", () => loadFile(`owner.js?${V}`));

async function getText(url) {
  const r = await fetch(url, { cache: "no-cache" });
  if (!r.ok) throw Object.assign(new Error(`${r.status} ${url}`), { status: r.status });
  return r.text();
}

/* ---------- Markdown（含开头信息、数学公式、代码高亮） ---------- */
const unquote = v => v.replace(/^(["'])(.*)\1$/, "$2");
function parseFrontMatter(raw) {
  raw = raw.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n");
  const m = raw.match(/^---\s*\n([\s\S]*?)\n---\s*(?:\n|$)/);
  const meta = {};
  if (!m) return { meta, body: raw };
  m[1].split("\n").forEach(line => {
    const i = line.indexOf(":");
    if (i < 0) return;
    const k = line.slice(0, i).trim();
    let v = unquote(line.slice(i + 1).trim());
    if (k === "tags") v = v.replace(/^\[|\]$/g, "").split(/[,，]/).map(x => unquote(x.trim())).filter(Boolean);
    meta[k] = v;
  });
  return { meta, body: raw.slice(m[0].length) };
}
function mdToHtml(md) {
  const maths = [];
  const hide = (tex, block) => (maths.push({ tex, block }), `@@MATH${maths.length - 1}@@`);
  // 先把公式换成占位符，代码里的 $ 不动
  const text = md.split(/(```[\s\S]*?```|`[^`\n]*`)/g).map((p, i) => i % 2 ? p : p
    .replace(/\$\$([\s\S]+?)\$\$/g, (_, x) => hide(x, true))
    .replace(/(^|[^\\$])\$([^\s$](?:[^$\n]*?[^\s$])?)\$/g, (_, pre, x) => pre + hide(x, false))).join("");
  return marked.parse(text, { gfm: true })
    .replace(/<img /g, '<img loading="lazy" ')
    .replace(/<table>/g, '<div class="table"><table>').replace(/<\/table>/g, "</table></div>")
    .replace(/@@MATH(\d+)@@/g, (_, i) => `<span class="tex"${maths[i].block ? " data-block" : ""}>${esc(maths[i].tex.trim())}</span>`);
}
// 把 Markdown 填进 el。库加载失败时显示原文，不会空白
async function fillProse(el, md, before = "") {
  const my = (el.turn = (el.turn || 0) + 1);
  try { await need("marked"); }
  catch (e) { console.warn(e); el.innerHTML = `${before}<div class="plain">${esc(md)}</div>`; return; }
  const html = before + mdToHtml(md);
  // 有公式时最多等公式库 1 秒，免得先看到一段代码，再整段跳动
  if (html.includes('class="tex"')) await Promise.race([need("katex").catch(() => {}), new Promise(ok => setTimeout(ok, 1000))]);
  if (el.turn !== my) return;         // 等待时内容又改了，用新的那份
  el.innerHTML = html;
  const tex = $$(".tex", el), code = $$("pre code", el);
  await Promise.allSettled([
    tex.length && need("katex").then(() => tex.forEach(x => katex.render(x.textContent, x, { displayMode: "block" in x.dataset, throwOnError: false }))),
    code.length && need("hljs").then(() => code.forEach(x => hljs.highlightElement(x))),
  ]);
}

/* ---------- 日期、时长、摘要 ---------- */
// 只取日期部分并按本地时区解析，避免不同时区显示成前一天
const fmtDate = d => {
  const m = String(d || "").match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  return m ? new Date(+m[1], +m[2] - 1, +m[3]).toLocaleDateString(locale(), { year: "numeric", month: "short", day: "numeric" }) : esc(d || "");
};
const time = d => d ? `<time datetime="${esc(String(d).slice(0, 10))}">${fmtDate(d)}</time>` : "";
const fmtDuration = s => (Number.isFinite(s) && s > 0) ? `${Math.floor(Math.round(s) / 60)}:${String(Math.round(s) % 60).padStart(2, "0")}` : "";
const byDate = (a, b) => (+new Date(b.date) || 0) - (+new Date(a.date) || 0) || String(b.id || "").localeCompare(String(a.id || ""));
// 中文按每分钟 400 字、英文按每分钟 230 词估算
const minutes = body => {
  const text = body.replace(/```[\s\S]*?```/g, " "), han = /[\u3400-\u9fff]/g;
  return Math.max(1, Math.round((text.match(han) || []).length / 400 + (text.replace(han, " ").match(/[\w'’-]+/g) || []).length / 230));
};
const excerpt = body => {
  const s = body.replace(/```[\s\S]*?```|\$\$[\s\S]*?\$\$|!\[[^\]]*\]\([^)]*\)/g, " ").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}(#{1,6}|>|[-*+]|\d+\.)\s+/gm, "").replace(/[*`$|]/g, "").replace(/\s+/g, " ").trim();
  return s.length > 110 ? s.slice(0, 110) + "…" : s;
};

/* ---------- 内容 ---------- */
// 每篇文章属于一种语言：开头写 lang: en / zh，或文件名以 .en.md / .zh.md 结尾；都没有则视为中文
function toPost(file, raw) {
  const { meta, body } = parseFrontMatter(raw);
  const slug = file.replace(/\.md$/, ""), suffix = (slug.match(/\.(en|zh)$/) || [])[1];
  return { ...meta, slug, key: slug.replace(/\.(en|zh)$/, ""), lang: meta.lang || suffix || "zh", tags: meta.tags || [], body };
}
const urlPath = p => p.split("/").map(encodeURIComponent).join("/");
const postUrl = p => "#/post/" + encodeURIComponent(p.slug);
let POSTS = null;
const loadPosts = async () => (POSTS ??= await once("posts", async () => {
  const files = JSON.parse(await getText("posts/list.json"));
  const site = await Promise.all(files.map(f => getText("posts/" + urlPath(f)).then(raw => toPost(f, raw), e => console.warn(e))));
  const local = JSON.parse(store.get(LOCAL_KEY) || "[]").map(p => ({ lang: "zh", key: p.slug, tags: [], ...p, local: true }));
  return [...local, ...site.filter(p => p && !/^true\b/i.test(p.draft || ""))].sort(byDate);
}));

// 播客 / 照片列表：主人直接读仓库（永远最新），访客读网页上的 list.json
const LISTS = {};
async function loadList(dir) {
  if (LISTS[dir]) return LISTS[dir];
  if (isOwner()) {
    try { await ownerTools(); return (LISTS[dir] = await readRepoJson(`${dir}/list.json`)); }
    catch (e) { console.warn(e); if (e.status === 401) toast(e.message, 7000); }
  }
  let list = [];
  try { list = JSON.parse(await getText(`${dir}/list.json`)); } catch (e) { if (e.status !== 404) throw e; }
  return (LISTS[dir] = list);
}
// 刚发布的文件要等一分钟才上线，这期间先用浏览器里的那份
const FRESH = new Map();
const media = path => esc(FRESH.get(path) || path);

/* ---------- 界面小部件 ---------- */
const svg = d => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON = {
  pin: svg('<path d="M12 21s7-6.2 7-11.5a7 7 0 0 0-14 0C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.4"/>'),
  edit: svg('<path d="M4 20l1-4.5L16.5 4 20 7.5 8.5 19z"/>'),
  out: svg('<path d="M7 17L17 7M8.5 7H17v8.5"/>'),
  back: svg('<path d="M19 12H5M11 6l-6 6 6 6"/>'),
  next: svg('<path d="M5 12h14M13 6l6 6-6 6"/>'),
  close: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  again: svg('<path d="M20 12a8 8 0 1 1-2.5-5.8M20 4v5h-5"/>'),
  del: svg('<path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13"/>'),
};
const addBtn = label => isOwner() ? `<button class="add-btn" type="button" title="${esc(label)}" aria-label="${esc(label)}">+</button>` : "";
const tool = act => `<button class="tool" type="button" data-act="${act}" title="${esc(t(act))}" aria-label="${esc(t(act))}">${ICON[act]}</button>`;
const tools = () => isOwner() ? `<span class="tools">${tool("edit")}${tool("del")}</span>` : "";
const pageHead = (title, sub, add) => `<div class="page-head"><h1><span class="gradient-text">${esc(title)}</span></h1>${addBtn(add)}</div><p class="muted">${sub}</p>`;
const empty = msg => `<p class="empty">${msg}${isOwner() ? `<br>${t("ownerEmpty")}` : ""}</p>`;

function openModal(html, { form = false } = {}) {
  const d = document.createElement("dialog");
  d.className = "modal";
  d.innerHTML = html;
  document.body.append(d);
  // 表单里填过东西（或录过音）就先确认再关，避免误触丢内容
  const leave = () => { if (!d.dirty || confirm(t("confirmLeave"))) d.close(); };
  if (form) d.addEventListener("input", () => (d.dirty = true));
  d.addEventListener("cancel", e => { if (e.target === d) { e.preventDefault(); leave(); } });
  d.addEventListener("click", e => {
    if (e.target.closest("[data-close]")) return leave();
    if (form || e.target !== d) return;
    const r = d.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
  });
  d.addEventListener("close", () => d.remove());
  d.showModal();
  return d;
}
function toast(msg, ms = 3200) {
  let el = $("#toast");
  if (!el) { el = document.createElement("div"); el.id = "toast"; el.setAttribute("role", "status"); }
  ($$("dialog[open]").pop() || document.body).append(el);   // 弹窗开着时放进弹窗里，否则会被盖住
  el.classList.remove("show");
  void el.offsetWidth;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(el.timer);
  el.timer = setTimeout(() => el.classList.remove("show"), ms);
}

/* ---------- 首页 ---------- */
const postCard = (p, i = 0) => `
  <a class="card post-card" href="${postUrl(p)}" style="--i:${i}">
    ${p.cover ? `<img class="cover" src="${esc(p.cover)}" alt="" loading="lazy">` : ""}
    <span class="meta">${time(p.date)}<span>${t("min", minutes(p.body))}</span>${p.local ? `<span class="chip">${t("localDraft")}</span>` : ""}</span>
    <h3>${esc(p.title || p.slug)}</h3>
    <p>${esc(p.summary || excerpt(p.body))}</p>
    <span class="chips">${p.tags.map(x => `<span class="chip">${esc(x)}</span>`).join("")}</span>
  </a>`;

function viewHome() {
  const name = L(S.name), short = L(S.shortName) || name;
  const initials = LANG === "zh" ? short.slice(0, 1) : short.split(/\s+/).map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const section = id => `<a class="btn" href="#${id}" data-section="${id}">${t(id)}</a>`;
  // 同一家公司的连续几段经历合在一起，公司名只出现一次
  const orgs = [];
  for (const e of S.experience) {
    const last = orgs[orgs.length - 1];
    if (last && L(last.name) === L(e.company)) last.items.push(e); else orgs.push({ name: e.company, place: e.location, items: [e] });
  }
  const cv = (org, place, items) => `
    <div class="cv">
      <div class="cv-org"><h3>${esc(L(org))}</h3><p class="muted">${esc(L(place))}</p></div>
      <div>${items.map(x => `
        <div class="cv-item">
          <div class="cv-top"><h4>${esc(x.title)}</h4><span class="cv-date">${esc(x.date)}</span></div>
          ${x.sub ? `<p class="muted">${esc(x.sub)}</p>` : ""}
          ${x.points ? `<ul class="dots">${x.points.map(p => `<li>${esc(L(p))}</li>`).join("")}</ul>` : ""}
        </div>`).join("")}
      </div>
    </div>`;
  return {
    html: `
    <section class="hero">
      <div class="hero-text">
        <p class="badge">${ICON.pin}<span>${esc(L(S.location))}</span><span id="clock"></span></p>
        <h1>${t("hi")}<span class="keep">${t("hi2")}<span class="gradient-text">${esc(short)}</span>${t("hiEnd")}</span></h1>
        <p class="hero-title">${esc(L(S.title))}</p>
        <p class="hero-bio">${esc(L(S.bio))}</p>
        <div class="cta">
          <a class="btn primary" href="#/blog">${t("readBlog")}</a>
          ${section("experience")}${section("education")}${section("skills")}
          ${S.links.map(l => linkTo(l, "btn")).join("")}
        </div>
      </div>
      ${S.avatar ? `<img class="avatar" src="${esc(S.avatar)}" alt="${esc(name)}" width="640" height="640" fetchpriority="high">` : `<div class="avatar" aria-hidden="true">${esc(initials)}</div>`}
    </section>

    <section class="about">
      <div class="card"><h2 class="label">${t("now")}</h2><ul class="dots">${S.now.map(n => `<li>${esc(L(n))}</li>`).join("")}</ul></div>
      <div class="card" id="skills" tabindex="-1"><h2 class="label">${t("skills")}</h2><div class="chips">${S.skills.map(s => `<span class="chip">${esc(L(s))}</span>`).join("")}</div></div>
      ${S.tweedie === false ? "" : `<div class="card sim">
        <div class="sim-text"><h2>${t("simTitle")}</h2><p class="muted">${t("simText")} <a id="sim-post" class="link" hidden>${t("simPost")}</a></p></div>
        <div id="sim"></div>
      </div>`}
    </section>

    <section id="experience" tabindex="-1"><h2>${t("experience")}</h2>
      ${orgs.map(o => cv(o.name, o.place, o.items.map(e => ({ title: L(e.role), date: L(e.date), sub: L(e.team), points: e.points })))).join("")}
    </section>
    <section id="education" tabindex="-1"><h2>${t("education")}</h2>
      ${S.education.map(e => cv(e.school, e.location, [{ title: L(e.degree), date: L(e.date), sub: L(e.note) }])).join("")}
    </section>
    <section id="recent"><div class="head-row"><h2>${t("recent")}</h2><a class="link" href="#/blog">${t("all")}</a></div>
      <div class="post-grid" id="recent-list"></div>
    </section>`,
    ready() {
      tickClock();
      startSim();
      return loadPosts().then(all => {
        const list = $("#recent-list"), mine = all.filter(p => p.lang === LANG);
        if (!list) return;
        list.innerHTML = mine.slice(0, 3).map(postCard).join("") || empty(t("noPosts"));
        const note = mine.find(p => /tweedie/i.test(p.title || "")), a = $("#sim-post");
        if (note && a) { a.href = postUrl(note); a.hidden = false; }
      }).catch(e => { console.warn(e); const list = $("#recent-list"); if (list) list.innerHTML = `<p class="empty">${t("loadFail")}</p>`; });
    },
  };
}
let clockTimer;
function tickClock() {
  clearInterval(clockTimer);
  if (!S.timezone) return;
  const draw = () => {
    const el = $("#clock");
    if (!el) return clearInterval(clockTimer);
    el.textContent = t("clock", new Date().toLocaleTimeString(locale(), { hour: LANG === "zh" ? "2-digit" : "numeric", minute: "2-digit", hourCycle: LANG === "zh" ? "h23" : "h12", timeZone: S.timezone }));
  };
  draw();
  clockTimer = setInterval(draw, 15000);
}
function startSim() {
  const el = $("#sim");
  if (!el) return;
  new IntersectionObserver((seen, io) => {
    if (!seen.some(x => x.isIntersecting)) return;
    io.disconnect();
    once("sim", () => loadFile(`tweedie.js?${V}`)).then(() => el.isConnected && mountTweedie(el), e => { console.warn(e); el.remove(); });
  }, { rootMargin: "300px" }).observe(el.closest(".sim"));
}

/* ---------- 博客 ---------- */
async function viewBlog(tag) {
  const posts = (await loadPosts()).filter(p => p.lang === LANG);
  const tags = [...new Set(posts.flatMap(p => p.tags))];
  let active = tags.includes(tag) ? tag : "", q = history.state?.q || "";
  return {
    title: t("blog"),
    html: `${pageHead(t("blog"), t("blogSub", posts.length), t("addPost"))}
      <input class="field search" id="q" type="search" placeholder="${esc(t("search"))}" aria-label="${esc(t("search"))}" value="${esc(q)}">
      <div class="chips" id="tags">${tags.map(x => `<button type="button" class="chip" data-tag="${esc(x)}">${esc(x)}</button>`).join("")}</div>
      <p class="sr" role="status" id="found"></p>
      <div class="post-grid" id="list"></div>`,
    ready() {
      const draw = () => {
        const words = q.toLowerCase().split(/\s+/).filter(Boolean);
        const list = posts.filter(p => (!active || p.tags.includes(active)) && words.every(w => [p.title, p.summary, p.body, ...p.tags].join("\n").toLowerCase().includes(w)));
        $("#list").innerHTML = list.map(postCard).join("") || (posts.length ? `<p class="empty">${t("noMatch")}</p>` : empty(t("noPosts")));
        $("#found").textContent = q || active ? t("found", list.length) : "";
        $$("#tags button").forEach(b => b.setAttribute("aria-pressed", b.dataset.tag === active));
      };
      // 搜索词和标签记在当前网址上，看完文章点后退还在
      const keep = () => { try { history.replaceState({ ...history.state, q }, "", active ? "#/blog/" + encodeURIComponent(active) : "#/blog"); } catch { /* 浏览器限制频率时跳过 */ } };
      $("#q").oninput = e => { q = e.target.value; draw(); keep(); };
      $("#tags").onclick = e => {
        const b = e.target.closest("button");
        if (b) { active = active === b.dataset.tag ? "" : b.dataset.tag; draw(); keep(); }
      };
      $(".add-btn")?.addEventListener("click", () => (location.hash = "#/write"));
      draw();
    },
  };
}

async function viewPost(slug, live) {
  need("marked").catch(() => {});   // 和文章同时下载
  const all = await loadPosts();
  if (!live()) return;
  const p = all.find(x => x.slug === slug);
  if (!p) return { title: "404", html: `<div class="empty"><h1>404</h1><p>${t("notFound")}</p><a class="btn" href="#/blog">${t("backBlog")}</a></div>` };
  // 别人分享来的可能是另一种语言的文章：整个界面跟着文章走
  if (p.lang !== LANG && T[p.lang]) setLang(p.lang);
  const list = all.filter(x => x.lang === p.lang), i = list.indexOf(p), older = list[i + 1], newer = list[i - 1];
  const twin = all.find(x => x.key === p.key && x.lang !== p.lang);
  const near = (x, label, cls) => x ? `<a class="card ${cls}" href="${postUrl(x)}"><span class="muted">${t(label)}</span><b>${esc(x.title || x.slug)}</b></a>` : "<span></span>";
  return {
    title: p.title || p.slug,
    html: `<div class="progress" id="progress"></div>
    <article class="article">
      <div class="head-row"><a class="link back" href="#/blog">${ICON.back}${t("backBlog")}</a>${isOwner() || p.local ? `<span class="tools">
        ${!twin && !p.local ? `<button class="tool text" type="button" data-act="twin">${t("writeTwin")}</button>` : ""}${p.local ? "" : tool("edit")}${tool("del")}</span>` : ""}</div>
      <h1>${esc(p.title || p.slug)}</h1>
      ${p.summary ? `<p class="lead">${esc(p.summary)}</p>` : ""}
      <div class="meta">${time(p.date)}<span>${t("minRead", minutes(p.body))}</span>${twin ? `<a class="link" href="${postUrl(twin)}">${t("twin")}</a>` : ""}
        ${p.tags.map(x => `<a class="chip" href="#/blog/${encodeURIComponent(x)}">${esc(x)}</a>`).join("")}</div>
      ${p.cover ? `<img class="cover-full" src="${esc(p.cover)}" alt="">` : ""}
      <div class="prose" id="prose"></div>
      <nav class="near" aria-label="${t("blog")}">${near(older, "prev", "")}${near(newer, "next", "right")}</nav>
    </article>`,
    ready() {
      $$("[data-act]").forEach(b => (b.onclick = async () => {
        if (b.dataset.act === "edit") location.hash = "#/write/" + encodeURIComponent(p.slug);
        else if (b.dataset.act === "twin") location.hash = "#/write/" + encodeURIComponent(p.lang === "zh" ? p.key + ".en" : p.key);
        else { await ownerTools(); deletePost(p, b); }
      }));
      return fillProse($("#prose"), p.body);
    },
  };
}

/* ---------- 播客 ---------- */
async function viewPodcast() {
  const eps = (await loadList("podcast")).filter(e => strict(e.title)).sort(byDate);
  return {
    title: t("podcast"),
    html: `${pageHead(t("podcast"), t("podSub", eps.length), t("addEp"))}
      <div class="ep-list">${eps.map((e, i) => `
        <article class="card ep" style="--i:${i}">
          <div class="meta">${time(e.date)}${fmtDuration(e.duration) ? `<span>${fmtDuration(e.duration)}</span>` : ""}${tools()}</div>
          <h2>${esc(strict(e.title))}</h2>
          <audio controls preload="none" src="${media(e.audio)}"></audio>
          ${strict(e.desc) ? `<div class="prose small" data-i="${i}"></div>` : ""}
        </article>`).join("") || empty(t("podEmpty"))}
      </div>`,
    ready() {
      $(".add-btn")?.addEventListener("click", async () => { await ownerTools(); episodeForm(); });
      $$(".ep").forEach((card, i) => $$("[data-act]", card).forEach(b => (b.onclick = async () => {
        await ownerTools();
        b.dataset.act === "edit" ? episodeForm(eps[i]) : deleteEpisode(eps[i], b);
      })));
      return Promise.all($$(".ep .prose").map(el => fillProse(el, strict(eps[el.dataset.i].desc))));
    },
  };
}

/* ---------- 照片 ---------- */
async function viewPhotos() {
  const photos = [...(await loadList("photos"))].sort(byDate);
  return {
    title: t("photos"),
    html: `${pageHead(t("photos"), t("photoSub", photos.length), t("addPhoto"))}
      ${photos.length ? `<div class="photo-grid">${photos.map((p, i) => `
        <button type="button" class="photo" style="--r:${(p.w / p.h) || 1};--i:${Math.min(i, 8)}" aria-label="${esc(strict(p.caption) || t("photoN", i + 1))}">
          <img loading="lazy" src="${media(p.thumb || p.src)}" alt="">${strict(p.caption) ? `<span>${esc(strict(p.caption))}</span>` : ""}
        </button>`).join("")}</div>` : empty(t("photoEmpty"))}`,
    ready() {
      $(".add-btn")?.addEventListener("click", async () => { await ownerTools(); photoForm(); });
      $$(".photo").forEach((b, i) => (b.onclick = () => lightbox(photos, i)));
    },
  };
}
function lightbox(photos, i) {
  const d = openModal("");
  d.classList.add("lightbox");
  const arrow = (n, label, icon) => `<button class="btn round" type="button" data-go="${n}" title="${t(label)}" aria-label="${t(label)}"${photos[i + n] ? "" : " disabled"}>${icon}</button>`;
  const draw = () => {
    const p = photos[i], cap = strict(p.caption);
    d.innerHTML = `<img src="${media(p.src)}" alt="${esc(cap || t("photoN", i + 1))}" width="${+p.w || ""}" height="${+p.h || ""}">
      <div class="lb-bar">${arrow(-1, "prevPhoto", ICON.back)}<p>${cap ? `<b>${esc(cap)}</b><br>` : ""}<span class="muted">${time(p.date)}</span></p>${tools()}${arrow(1, "nextPhoto", ICON.next)}
      <button class="btn round" type="button" data-close title="${t("close")}" aria-label="${t("close")}">${ICON.close}</button></div>`;
    [photos[i - 1], photos[i + 1]].forEach(x => { if (x) new Image().src = FRESH.get(x.src) || x.src; });
  };
  const go = n => { if (photos[i + n]) { i += n; draw(); $(`[data-go="${n}"]:enabled`, d)?.focus(); } };
  d.addEventListener("keydown", e => { if (e.key === "ArrowLeft") go(-1); if (e.key === "ArrowRight") go(1); });
  let x0 = null;
  d.addEventListener("touchstart", e => (x0 = e.touches.length === 1 ? e.touches[0].clientX : null), { passive: true });
  d.addEventListener("touchend", e => {
    const dx = x0 === null ? 0 : e.changedTouches[0].clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 50) go(dx > 0 ? -1 : 1);
  }, { passive: true });
  d.addEventListener("click", async e => {
    const b = e.target.closest("button");
    if (b?.dataset.go) go(+b.dataset.go);
    if (b?.dataset.act) { await ownerTools(); b.dataset.act === "edit" ? (d.close(), photoForm(photos[i])) : deletePhoto(photos[i], b, d); }
  });
  draw();
}

/* ---------- 路由：#/ 首页、#/blog、#/post/…、#experience 之类的首页小节 ---------- */
const VIEWS = {
  "": viewHome, blog: viewBlog, post: viewPost, podcast: viewPodcast, photos: viewPhotos,
  write: async slug => { await ownerTools(); return viewWrite(slug); },
  admin: async () => { await ownerTools(); return viewAdmin(); },
};
function where() {
  const h = location.hash, decode = s => { try { return decodeURIComponent(s); } catch { return s; } };
  if (!h.startsWith("#/")) return { page: "", arg: "", section: decode(h.slice(1)) };
  const [page, ...rest] = h.slice(2).split("/");
  return { page: VIEWS[page] ? page : "", arg: decode(rest.join("/")) };
}
let turn = 0;
async function route({ y = 0, focus = false } = {}) {
  const my = ++turn, live = () => my === turn, { page, arg, section } = where();
  const tab = { "": "home", post: "blog", write: "blog" }[page] || page;
  $$("[data-link]").forEach(a => a.dataset.link === tab ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  const slow = setTimeout(() => live() && root.classList.add("busy"), 300);   // 网络慢时，顶栏下面出现加载动画
  let v;
  try { v = await VIEWS[page](arg, live); }
  catch (e) {
    console.error(e);
    if (e.status === 401) toast(e.message, 7000);
    v = { html: `<div class="empty"><p>${t("loadFail")}</p><button class="btn" type="button">${t("retry")}</button></div>`, ready() { $(".empty button").onclick = () => route(); } };
  }
  clearTimeout(slow);
  if (!live() || !v) return;          // 等待期间又去了别的页面，丢掉这次结果
  root.classList.remove("busy");
  $$("dialog[open]").forEach(d => d.dirty || d.close());
  app.innerHTML = v.html;
  document.title = v.title ? `${v.title} · ${L(S.name)}` : `${L(S.name)} · ${L(S.title)}`;
  const filled = v.ready?.();
  if (y) await filled;                // 后退时等内容排好，再回到原来的位置
  if (!live()) return;
  scrollTo({ top: y, behavior: "instant" });
  if (section && !y) showSection(section);
  else if (focus) app.focus({ preventScroll: true });
}
function showSection(id, smooth) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: smooth && !calm.matches ? "smooth" : "instant" });
  el.focus({ preventScroll: true });
}

// 记住每个历史页面滚动到了哪里，后退和刷新都能回到原位
history.scrollRestoration = "manual";
const newKey = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
let spots = new Map(), here = history.state?.k;
try { spots = new Map(JSON.parse(sessionStorage.getItem("spots") || "[]")); } catch { /* 没有就从头开始 */ }
const firstY = here ? spots.get(here) || 0 : 0;
if (!here) history.replaceState({ ...history.state, k: (here = newKey()) }, "");
addEventListener("hashchange", () => {
  spots.set(here, scrollY);
  const back = history.state?.k;      // 有编号说明是前进或后退
  here = back || newKey();
  if (!back) history.replaceState({ k: here }, "");
  route({ y: back ? spots.get(here) || 0 : 0, focus: true });
});
addEventListener("pagehide", () => {
  spots.set(here, scrollY);
  try { sessionStorage.setItem("spots", JSON.stringify([...spots].slice(-40))); } catch { /* 存不了就算了 */ }
});

document.addEventListener("click", e => {
  if (e.target.closest("#skip")) { e.preventDefault(); app.focus(); }
  const a = e.target.closest("a[data-section]");
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  spots.set(here, scrollY);
  history.pushState({ k: (here = newKey()) }, "", "#" + a.dataset.section);
  showSection(a.dataset.section, true);
});
// 可点击的卡片跟着鼠标发光；文章页顶部的阅读进度
document.addEventListener("pointermove", e => {
  const c = e.pointerType === "mouse" && e.target.closest?.("a.card");
  if (!c) return;
  const r = c.getBoundingClientRect();
  c.style.setProperty("--mx", e.clientX - r.left + "px");
  c.style.setProperty("--my", e.clientY - r.top + "px");
}, { passive: true });
addEventListener("scroll", () => {
  const p = $("#progress");
  if (p) p.style.transform = `scaleX(${scrollY / Math.max(1, root.scrollHeight - innerHeight)})`;
}, { passive: true });

applyChrome();
route({ y: firstY });
if (isOwner()) ownerTools().catch(e => console.warn(e));

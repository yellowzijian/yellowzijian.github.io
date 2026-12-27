/* ================= 网站主人的工具：写作、发布、管理 =================
   只在开启管理模式，或打开 #/write、#/admin 时下载                      */
const GH = S.github;
const TOKEN_URL = "https://github.com/settings/personal-access-tokens/new?" + new URLSearchParams({
  name: "my-website", description: `Publish from ${GH.repo}`, target_name: GH.owner, expires_in: 366, contents: "write",
});
Object.assign(T.en, {
  publishing: "Publishing…", deleting: "Deleting…", saving: "Checking…", published: "Published. Live in about a minute.", saved: "Saved. Live in about a minute.", deleted: "Deleted. Gone from the site in about a minute.",
  failed: m => `That didn't work: ${m}`, offline: "can't reach GitHub, check your connection", expired: "Your GitHub token has expired. Open Admin at the bottom of the page to replace it.", badToken: "GitHub doesn't recognize this token. Copy it again in full",
  noWrite: `this token can't write to ${GH.repo}. Set Contents to “Read and write” and select this repository`, moved: "the site was just updated elsewhere, please try again",
  confirmDel: x => `Delete “${x}” from the site?`, thisPhoto: "this photo",
  publish: "Publish", save: "Save changes", cancel: "Cancel",
  fAudio: "Audio file", fNewAudio: "Replace the audio (optional)", fRecord: "Record", fStop: "Stop", fRecHint: "or record right here", fRecorded: "Recording ready",
  fTitle: "Title", fDesc: "Notes (Markdown supported)", fDate: "Date", fCaption: "Caption (optional)", fPhotos: "Choose photos",
  fOther: "Chinese version (optional)", fOtherHint: "Shown only when the site is switched to Chinese.",
  editEp: "Edit episode", editPhoto: "Edit photo",
  needAudio: "Choose an audio file or record one first", needPhotos: "Choose at least one photo", needTitle: "Add a title first", tooBig: "This file is too large (40 MB at most)",
  micDenied: "Can't use the microphone. Allow it in your browser settings.", photoBad: n => `can't read ${n}${/\.hei[cf]$/i.test(n) ? ". Export it as JPEG first" : ""}`,
  wTitle: "Write", wEdit: "Edit post", wSub: "Write in Markdown with a live preview. Your draft is saved in this browser as you type.",
  wRestored: "Restored changes you haven't published yet.", wPhTitle: "Post title", wPhTags: "Tags, separated by commas", wPhSummary: "One-line summary (optional)", wLang: "Language of this post", wBodyLabel: "Post body in Markdown",
  wBody: "## Start writing\n\nSupports **Markdown**, code blocks, tables and math:\n\n$$\n\\hat\\beta = \\arg\\min_\\beta \\sum_i \\ell(y_i, x_i^\\top\\beta)\n$$\n",
  wDl: "Download .md file", wLocal: "Preview on this device", wClear: "Clear draft", wDrop: "Discard changes", wMore: "Other ways to save",
  wHint: "To publish by hand, put the downloaded file in the <code>posts/</code> folder and add its name to <code>posts/list.json</code>. English posts end in <code>.en.md</code>.",
  downloaded: n => `Downloaded ${n}`, localDone: "Saved. Only this browser can see it.", confirmClear: "Clear everything you've written here?",
  adminTitle: "Admin", adminIntro: "For the site owner. Once you sign in, a + button appears on the Blog, Podcast and Photos pages, and everything you've published can be edited there.",
  adminSteps: `<ol><li>Open <a href="${TOKEN_URL}" target="_blank" rel="noopener">GitHub's new token page</a>. The name, one-year expiry and permission are already filled in.</li>
    <li>Under <b>Repository access</b>, choose <b>Only select repositories</b> and pick <b>${GH.repo}</b>.</li>
    <li>Under <b>Permissions</b>, check that <b>Contents</b> says <b>Read and write</b>. If it isn't listed, click <b>Add permissions</b> and tick it.</li>
    <li>Click <b>Generate token</b> at the bottom, copy the token and paste it below.</li></ol>`,
  adminUser: "GitHub username", adminToken: "GitHub token",
  adminKeep: "You only do this once a year. When your browser offers to save the password, accept: it will fill the token in for you next time, including on your other devices.",
  adminNote: "The token stays in this browser. It is never uploaded to the site.",
  adminSave: "Sign in", adminOk: "Signed in. The + buttons are on.", adminOn: "You're signed in on this browser. Use the + button on the Blog, Podcast and Photos pages to publish.", adminOff: "Sign out",
  adminExpired: "Your token has expired. Create a new one and paste it below.",
});
Object.assign(T.zh, {
  publishing: "正在发布…", deleting: "正在删除…", saving: "正在验证…", published: "已发布，约 1 分钟后上线", saved: "已保存，约 1 分钟后上线", deleted: "已删除，约 1 分钟后从网站上消失",
  failed: m => `没有成功：${m}`, offline: "连不上 GitHub，请检查网络", expired: "GitHub 令牌已过期，请到页面底部的「管理」里换一个新的", badToken: "GitHub 不认识这个令牌，请重新完整复制一次",
  noWrite: `这个令牌不能写入 ${GH.repo}，请确认选中了这个仓库，并且 Contents 是 Read and write`, moved: "网站刚刚有别的更新，请再试一次",
  confirmDel: x => `确定从网站上删除「${x}」吗？`, thisPhoto: "这张照片",
  publish: "发布", save: "保存修改", cancel: "取消",
  fAudio: "音频文件", fNewAudio: "更换音频（可选）", fRecord: "录音", fStop: "停止", fRecHint: "或直接在这里录音", fRecorded: "录音已就绪",
  fTitle: "标题", fDesc: "内容简介（支持 Markdown）", fDate: "日期", fCaption: "说明文字（可选）", fPhotos: "选择照片",
  fOther: "英文版本（可选）", fOtherHint: "只在网站切换到英文时显示。",
  editEp: "编辑节目", editPhoto: "编辑照片",
  needAudio: "先选择音频文件或录一段音", needPhotos: "至少选择一张照片", needTitle: "先写个标题", tooBig: "文件太大（最大 40 MB）",
  micDenied: "无法使用麦克风，请在浏览器设置里允许", photoBad: n => `读不了 ${n}${/\.hei[cf]$/i.test(n) ? "，请先导出成 JPEG" : ""}`,
  wTitle: "写作", wEdit: "编辑文章", wSub: "用 Markdown 写作，边写边预览。草稿会自动保存在这个浏览器里。",
  wRestored: "已恢复上次没发布的修改。", wPhTitle: "文章标题", wPhTags: "标签，用逗号分隔", wPhSummary: "一句话摘要（可选）", wLang: "这篇文章的语言", wBodyLabel: "文章正文（Markdown）",
  wBody: "## 开始写作\n\n支持 **Markdown**、代码块、表格和数学公式：\n\n$$\n\\hat\\beta = \\arg\\min_\\beta \\sum_i \\ell(y_i, x_i^\\top\\beta)\n$$\n",
  wDl: "下载 .md 文件", wLocal: "只在这台设备上预览", wClear: "清空草稿", wDrop: "放弃修改", wMore: "其他保存方式",
  wHint: "手动发布：把下载的文件放进 <code>posts/</code> 文件夹，再把文件名加进 <code>posts/list.json</code>。英文文章的文件名以 <code>.en.md</code> 结尾。",
  downloaded: n => `已下载 ${n}`, localDone: "已保存，只有这个浏览器能看到", confirmClear: "确定清空这里写的内容吗？",
  adminTitle: "管理", adminIntro: "给网站主人用的。登录后，博客、播客、照片页面会出现「+」按钮，已经发布的内容也可以直接修改。",
  adminSteps: `<ol><li>打开 <a href="${TOKEN_URL}" target="_blank" rel="noopener">GitHub 的新建令牌页面</a>，名称、一年有效期和权限都已经填好。</li>
    <li>在 <b>Repository access</b> 里选 <b>Only select repositories</b>，再选中 <b>${GH.repo}</b>。</li>
    <li>在 <b>Permissions</b> 里确认 <b>Contents</b> 是 <b>Read and write</b>。如果没有这一项，点 <b>Add permissions</b> 勾选它。</li>
    <li>点最下面的 <b>Generate token</b>，复制令牌，粘贴到下面。</li></ol>`,
  adminUser: "GitHub 用户名", adminToken: "GitHub 令牌",
  adminKeep: "一年只需要做一次。浏览器问要不要保存密码时选「保存」，以后会自动填好令牌，换一台设备登录也不用再复制粘贴。",
  adminNote: "令牌只保存在这个浏览器里，不会上传到网站。",
  adminSave: "登录", adminOk: "登录成功，「+」按钮已经出现", adminOn: "这个浏览器已经登录。到博客、播客、照片页面点「+」就能发布。", adminOff: "退出登录",
  adminExpired: "令牌已过期。请生成一个新的，粘贴到下面。",
});

/* ---------- 直接读写 GitHub 仓库 ---------- */
async function gh(path, body, { method = body ? "POST" : "GET", token = store.get(TOKEN_KEY) } = {}) {
  let r;
  try {
    r = await fetch(`https://api.github.com/repos/${GH.owner}/${GH.repo}${path}`, {
      method, cache: "no-store",      // GitHub 的响应默认会缓存 60 秒，连续发布时会读到旧列表
      headers: { Accept: "application/vnd.github+json", Authorization: `Bearer ${token}`, ...(body && { "Content-Type": "application/json" }) },
      body: body && JSON.stringify(body),
    });
  } catch { throw new Error(t("offline")); }
  if (r.ok) return r.json();
  const detail = (await r.json().catch(() => ({}))).message || r.statusText;
  const why = r.status === 401 ? t("expired") : r.status === 422 && /fast.?forward/i.test(detail) ? t("moved")
    : body && (r.status === 403 || r.status === 404) && !/rate limit/i.test(detail) ? t("noWrite") : `GitHub ${r.status} ${detail}`;
  throw Object.assign(new Error(why), { status: r.status });
}
async function readRepo(path) {
  const f = await gh(`/contents/${urlPath(path)}?ref=${GH.branch}`);
  return new TextDecoder().decode(Uint8Array.from(atob(f.content.replace(/\s/g, "")), c => c.charCodeAt(0)));
}
async function readRepoJson(path) {
  try { return JSON.parse(await readRepo(path)); } catch (e) { if (e.status === 404) return []; throw e; }
}
const toBase64 = blob => new Promise((ok, fail) => {
  const f = new FileReader();
  f.onload = () => ok(f.result.split(",")[1] || "");
  f.onerror = () => fail(f.error);
  f.readAsDataURL(blob);
});
// 在一次提交里新增、修改、删除多个文件：changes = [{ path, text } | { path, blob } | { path, remove: true }]
async function commitFiles(message, changes, say = () => {}) {
  const parent = (await gh(`/git/ref/heads/${GH.branch}`)).object.sha;
  const base = (await gh(`/git/commits/${parent}`)).tree.sha;
  const tree = [], uploads = changes.filter(c => !c.remove);
  for (const [i, c] of uploads.entries()) {
    say(i + 1, uploads.length);
    const { sha } = await gh("/git/blobs", { content: await toBase64(c.blob || new Blob([c.text])), encoding: "base64" });
    tree.push({ path: c.path, mode: "100644", type: "blob", sha });
  }
  for (const c of changes) if (c.remove) tree.push({ path: c.path, mode: "100644", type: "blob", sha: null });
  const { sha } = await gh("/git/trees", { base_tree: base, tree });
  const commit = await gh("/git/commits", { message, tree: sha, parents: [parent] });
  await gh(`/git/refs/heads/${GH.branch}`, { sha: commit.sha }, { method: "PATCH" });
}
const jsonText = v => JSON.stringify(v, null, 2) + "\n";
// 播客和照片共用：读最新列表，修改，再和其他文件一起提交
async function saveList(dir, message, edit, files, say) {
  const list = edit(await readRepoJson(`${dir}/list.json`));
  await commitFiles(message, [...files, { path: `${dir}/list.json`, text: jsonText(list) }], say);
  LISTS[dir] = list;
}

let busy = 0;
// 执行期间按钮显示进度并禁用，失败时说明原因
async function withBusy(btn, label, fn) {
  const html = btn.innerHTML;
  btn.disabled = true; btn.textContent = t(label); busy++;
  try { await fn((n, all) => (btn.textContent = all > 2 ? `${t(label)} ${n}/${all}` : t(label))); return true; }
  catch (e) { console.error(e); toast(t("failed", e.message), 8000); return false; }
  finally { busy--; btn.disabled = false; btn.innerHTML = html; }
}
addEventListener("beforeunload", e => { if (busy || $$("dialog[open]").some(d => d.dirty)) e.preventDefault(); });

const today = () => { const d = new Date(); return new Date(d - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };
const OTHER = () => (LANG === "zh" ? "en" : "zh");
const bilingual = (cur, other) => ({ ...(cur && { [LANG]: cur }), ...(other && { [OTHER()]: other }) });
const other = v => (v && typeof v === "object" && v[OTHER()]) || "";
const otherFields = (inner, open) => `<details class="other-lang"${open ? " open" : ""}><summary>${t("fOther")}</summary><p class="muted small-text">${t("fOtherHint")}</p>${inner}</details>`;
const field = (id, label, value = "", type = "text") => `<label>${t(label)}<input class="field" id="${id}" type="${type}" value="${esc(value)}"></label>`;
const area = (id, value = "", rows = 4) => `<label>${t("fDesc")}<textarea class="field" id="${id}" rows="${rows}">${esc(value)}</textarea></label>`;
const formEnd = item => `<div class="cta"><button class="btn primary" type="button" id="f-ok">${t(item ? "save" : "publish")}</button><button class="btn" type="button" data-close>${t("cancel")}</button></div>`;

/* ---------- 文章 ---------- */
async function deletePost(p, btn) {
  if (!confirm(t("confirmDel", p.title || p.slug))) return;
  if (p.local) store.set(LOCAL_KEY, JSON.stringify(JSON.parse(store.get(LOCAL_KEY) || "[]").filter(x => x.slug !== p.slug)));
  else {
    const file = p.slug + ".md";
    const ok = await withBusy(btn, "deleting", async () => {
      const list = (await readRepoJson("posts/list.json")).filter(f => f !== file);
      await commitFiles(`Delete post: ${p.title}`, [{ path: "posts/" + file, remove: true }, { path: "posts/list.json", text: jsonText(list) }]);
    });
    if (!ok) return;
    toast(t("deleted"));
  }
  POSTS = POSTS.filter(x => x.slug !== p.slug);
  location.hash = "#/blog";
}

// slug 为空是写新文章；有值是修改那篇文章，或给它写另一种语言的版本
async function viewWrite(slug) {
  const owner = isOwner();
  if (!owner) slug = "";
  const known = slug && (await loadPosts()).find(p => p.slug === slug && !p.local);
  const key = "myspace-draft" + (slug ? ":" + slug : "");
  const fixed = ["title", "date", "lang", "tags", "summary"];
  let base = { title: "", date: today(), tags: "", summary: "", body: t("wBody") }, extra = {};
  if (known) {
    const { meta, body } = parseFrontMatter(await readRepo(`posts/${slug}.md`));   // 从仓库读，保证改的是最新版
    base = { title: meta.title || "", date: meta.date || "", tags: (meta.tags || []).join(", "), summary: meta.summary || "", body: body.trim() + "\n" };
    extra = Object.fromEntries(Object.entries(meta).filter(([k]) => !fixed.includes(k)));
  } else if (slug) {
    const twin = POSTS.find(p => p.key === slug.replace(/\.(en|zh)$/, ""));
    if (twin) base.date = twin.date;
  }
  const draft = JSON.parse(store.get(key) || "null"), d = { ...base, ...draft };
  const fileLang = known ? known.lang : slug ? (/\.en$/.test(slug) ? "en" : "zh") : "";
  const lang = fileLang || d.lang || LANG;
  const restored = known && draft && ["title", "date", "tags", "summary", "body"].some(k => draft[k] !== base[k]);
  return {
    title: t(known ? "wEdit" : "wTitle"),
    html: `
    <div class="page-head"><h1><span class="gradient-text">${t(known ? "wEdit" : "wTitle")}</span></h1></div>
    <p class="muted">${t("wSub")}${restored ? ` <b>${t("wRestored")}</b>` : ""}</p>
    <div class="editor-fields">
      <input class="field wide" id="w-title" placeholder="${esc(t("wPhTitle"))}" aria-label="${esc(t("wPhTitle"))}" value="${esc(d.title)}">
      <input class="field" id="w-date" type="date" aria-label="${esc(t("fDate"))}" value="${esc(d.date)}">
      <select class="field" id="w-lang" aria-label="${esc(t("wLang"))}" title="${esc(t("wLang"))}"${fileLang ? " disabled" : ""}><option value="zh"${lang === "zh" ? " selected" : ""}>${LANG === "zh" ? "中文" : "Chinese"}</option><option value="en"${lang === "en" ? " selected" : ""}>${LANG === "zh" ? "英文" : "English"}</option></select>
      <input class="field wide" id="w-summary" placeholder="${esc(t("wPhSummary"))}" aria-label="${esc(t("wPhSummary"))}" value="${esc(d.summary)}">
      <input class="field wide" id="w-tags" placeholder="${esc(t("wPhTags"))}" aria-label="${esc(t("wPhTags"))}" value="${esc(d.tags)}">
    </div>
    <div class="editor-wrap">
      <textarea class="field" id="w-body" spellcheck="false" aria-label="${esc(t("wBodyLabel"))}">${esc(d.body)}</textarea>
      <div class="card preview"><div class="prose small" id="w-prev"></div></div>
    </div>
    <div class="cta">
      ${owner ? `<button class="btn primary" type="button" id="w-pub">${t(known ? "save" : "publish")}</button>` : ""}
      <button class="btn" type="button" id="w-clear">${t(known ? "wDrop" : "wClear")}</button>
    </div>
    ${known ? "" : `<details class="other-lang"${owner ? "" : " open"}><summary>${t("wMore")}</summary>
      <div class="cta"><button class="btn" type="button" id="w-dl">${t("wDl")}</button><button class="btn" type="button" id="w-local">${t("wLocal")}</button></div>
      <p class="muted small-text">${t("wHint")}</p></details>`}`,
    ready() {
      const get = () => ({ title: $("#w-title").value.trim(), date: $("#w-date").value || today(), lang: $("#w-lang").value, tags: $("#w-tags").value, summary: $("#w-summary").value.trim(), body: $("#w-body").value });
      let timer;
      const preview = () => { const el = $("#w-prev"), v = el && get(); return v && fillProse(el, v.body, v.title ? `<h1>${esc(v.title)}</h1>` : ""); };
      const changed = () => { store.set(key, JSON.stringify(get())); clearTimeout(timer); timer = setTimeout(preview, 150); };
      $$(".field", app).forEach(f => f.addEventListener("input", changed));
      $("#w-body").addEventListener("keydown", e => {
        if (e.key !== "Tab" || e.shiftKey) return;
        e.preventDefault();
        e.target.setRangeText("  ", e.target.selectionStart, e.target.selectionEnd, "end");
        changed();
      });

      const slugify = v => `${v.date}-${v.title.toLowerCase().replace(/[^\w\u4e00-\u9fa5]+/g, "-").replace(/^-|-$/g, "") || "post"}`;
      const quote = x => /^["']|["']$/.test(x) ? `"${x}"` : x;
      const toMd = v => {
        const meta = { title: quote(v.title), date: v.date, lang: v.lang, tags: `[${v.tags.split(/[,，]/).map(x => x.trim()).filter(Boolean).join(", ")}]`, summary: quote(v.summary), ...extra };
        return `---\n${Object.entries(meta).filter(([, x]) => x).map(([k, x]) => `${k}: ${x}`).join("\n")}\n---\n\n${v.body.trim()}\n`;
      };
      const ready = () => { const v = get(); if (v.title) return v; toast(t("needTitle")); $("#w-title").focus(); };

      if (owner) $("#w-pub").onclick = async e => {
        const v = ready(); if (!v) return;
        const text = toMd(v), end = v.lang === "en" ? ".en" : "";
        let name = slug;
        const ok = await withBusy(e.currentTarget, "publishing", async () => {
          const list = await readRepoJson("posts/list.json"), files = [];
          // 新文章和已有的重名时加编号，不覆盖旧文章
          if (!name) for (let n = 1; !name || list.includes(name + ".md"); n++) name = slugify(v) + (n > 1 ? "-" + n : "") + end;
          if (!list.includes(name + ".md")) files.push({ path: "posts/list.json", text: jsonText([name + ".md", ...list]) });
          await commitFiles(`${known ? "Edit" : "Add"} post: ${v.title}`, [{ path: `posts/${name}.md`, text }, ...files]);
          const all = await loadPosts();
          POSTS = [toPost(name + ".md", text), ...all.filter(p => p.slug !== name)].sort(byDate);
        });
        if (!ok) return;
        clearTimeout(timer);
        store.del(key);
        toast(t(known ? "saved" : "published"));
        location.hash = "#/post/" + encodeURIComponent(name);
      };
      $("#w-clear").onclick = () => { if (confirm(t("confirmClear"))) { clearTimeout(timer); store.del(key); known ? (location.hash = postUrl(known)) : route(); } };
      if (!known) {
        $("#w-dl").onclick = () => {
          const v = ready(); if (!v) return;
          const name = (slug || slugify(v) + (v.lang === "en" ? ".en" : "")) + ".md";
          const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob([toMd(v)], { type: "text/markdown" })), download: name });
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 10000);
          toast(t("downloaded", name));
        };
        $("#w-local").onclick = async () => {
          const v = ready(); if (!v) return;
          const p = { ...toPost("local-" + slugify(v) + ".md", toMd(v)), local: true };
          store.set(LOCAL_KEY, JSON.stringify([p, ...JSON.parse(store.get(LOCAL_KEY) || "[]").filter(x => x.slug !== p.slug)]));
          POSTS = [p, ...(await loadPosts()).filter(x => x.slug !== p.slug)].sort(byDate);
          toast(t("localDone"));
          location.hash = postUrl(p);
        };
      }
      return preview();
    },
  };
}

/* ---------- 播客 ---------- */
async function deleteEpisode(ep, btn) {
  if (!confirm(t("confirmDel", strict(ep.title)))) return;
  if (await withBusy(btn, "deleting", say => saveList("podcast", `Delete podcast episode: ${strict(ep.title)}`, l => l.filter(e => e.id !== ep.id), [{ path: ep.audio, remove: true }], say))) {
    toast(t("deleted")); route({ y: scrollY });
  }
}
function episodeForm(ep) {   // ep 有值时是修改已发布的节目
  let recorded = null, recorder = null, stream = null, tick;
  const d = openModal(`
    <h2>${t(ep ? "editEp" : "addEp")}</h2>
    <label>${t(ep ? "fNewAudio" : "fAudio")}<input class="field" type="file" id="e-file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.webm"></label>
    <div class="rec-row"><button type="button" class="btn rec" id="e-rec">${t("fRecord")}</button><span class="muted" id="e-state" role="status">${t("fRecHint")}</span></div>
    <audio controls id="e-prev" hidden></audio>
    ${field("e-title", "fTitle", strict(ep?.title))}${area("e-desc", strict(ep?.desc))}${field("e-date", "fDate", ep?.date || today(), "date")}
    ${otherFields(field("e-title2", "fTitle", other(ep?.title)) + area("e-desc2", other(ep?.desc), 3), other(ep?.title) || other(ep?.desc))}
    ${formEnd(ep)}`, { form: true });
  const q = s => $(s, d);
  const release = () => { clearInterval(tick); stream?.getTracks().forEach(x => x.stop()); stream = null; };
  const preview = blob => { q("#e-prev").src = URL.createObjectURL(blob); q("#e-prev").hidden = false; };
  d.addEventListener("close", () => { if (recorder?.state === "recording") recorder.stop(); release(); });
  q("#e-file").onchange = e => { if (e.target.files[0]) { recorded = null; q("#e-state").textContent = ""; preview(e.target.files[0]); } };
  q("#e-rec").onclick = async () => {
    if (recorder?.state === "recording") return recorder.stop();
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); } catch { return toast(t("micDenied"), 6000); }
    if (!d.open) return release();
    // 优先录成 m4a，苹果设备都能播放
    const mimeType = ["audio/mp4;codecs=mp4a.40.2", "audio/mp4", "audio/webm;codecs=opus"].find(x => MediaRecorder.isTypeSupported(x));
    const chunks = [], started = Date.now(), seconds = () => (Date.now() - started) / 1000;
    recorder = new MediaRecorder(stream, { mimeType, audioBitsPerSecond: 96000 });
    recorder.ondataavailable = e => e.data.size && chunks.push(e.data);
    recorder.onstop = () => {
      release();
      recorded = Object.assign(new Blob(chunks, { type: recorder.mimeType || "audio/webm" }), { seconds: seconds() });
      q("#e-file").value = ""; preview(recorded);
      q("#e-rec").textContent = t("fRecord"); q("#e-rec").classList.remove("on"); q("#e-state").textContent = `${t("fRecorded")} · ${fmtDuration(recorded.seconds) || "0:01"}`;
    };
    recorder.start(1000);
    d.dirty = true;
    q("#e-prev").hidden = true;
    q("#e-rec").textContent = t("fStop"); q("#e-rec").classList.add("on"); q("#e-state").textContent = "0:00";
    tick = setInterval(() => (q("#e-state").textContent = fmtDuration(seconds()) || "0:00"), 500);
  };
  q("#f-ok").onclick = async e => {
    const btn = e.currentTarget;
    if (recorder?.state === "recording") { const stopped = new Promise(ok => recorder.addEventListener("stop", ok, { once: true })); recorder.stop(); await stopped; }
    const blob = recorded || q("#e-file").files[0], title = q("#e-title").value.trim(), date = q("#e-date").value || today();
    if (!blob && !ep) return toast(t("needAudio"));
    if (!title) return toast(t("needTitle"));
    if (blob?.size > 40 * 1024 * 1024) return toast(t("tooBig"));
    const item = { ...ep, id: ep?.id || Date.now().toString(36), date, title: bilingual(title, q("#e-title2").value.trim()), desc: bilingual(q("#e-desc").value.trim(), q("#e-desc2").value.trim()) };
    const files = [];
    const ok = await withBusy(btn, "publishing", async say => {
      if (blob) {
        const type = (blob.type || "").split(";")[0];
        const ext = /\.(\w{2,5})$/.exec(blob.name || "")?.[1].toLowerCase() || { "audio/mp4": "m4a", "audio/mpeg": "mp3", "audio/ogg": "ogg", "audio/wav": "wav" }[type] || "webm";
        item.audio = `podcast/audio/${date}-${Date.now().toString(36)}.${ext}`;
        const url = URL.createObjectURL(blob), length = blob.seconds || await new Promise(ok => {
          const a = Object.assign(new Audio(), { preload: "metadata", onloadedmetadata: () => ok(a.duration), onerror: () => ok(0) });
          setTimeout(ok, 4000, 0); a.src = url;
        });
        delete item.duration;
        if (Number.isFinite(length) && length > 0) item.duration = Math.round(length) || 1;
        files.push({ path: item.audio, blob });
        if (ep) files.push({ path: ep.audio, remove: true });
        FRESH.set(item.audio, url);
      }
      await saveList("podcast", `${ep ? "Edit" : "Add"} podcast episode: ${title}`, l => ep ? l.map(x => x.id === ep.id ? item : x) : [item, ...l], files, say);
    });
    if (ok) { d.close(); toast(t(ep ? "saved" : "published")); route({ y: scrollY }); }
  };
}

/* ---------- 照片 ---------- */
async function deletePhoto(p, btn, dialog) {
  if (!confirm(t("confirmDel", strict(p.caption) || t("thisPhoto")))) return;
  const files = [p.src, p.thumb].filter(Boolean).map(path => ({ path, remove: true }));
  if (await withBusy(btn, "deleting", say => saveList("photos", "Delete photo", l => l.filter(x => x.id !== p.id), files, say))) {
    dialog.close(); toast(t("deleted")); route({ y: scrollY });
  }
}
// 上传前缩小并转成 JPEG（同时去掉照片里的拍摄地点等信息）：大图最长边 2000px，列表用的小图 800px
async function shrinkPhoto(file) {
  const bmp = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => createImageBitmap(file));   // 旧版 Safari 不认识这个选项
  const make = async (max, quality) => {
    const k = Math.min(1, max / Math.max(bmp.width, bmp.height));
    const c = Object.assign(document.createElement("canvas"), { width: Math.round(bmp.width * k), height: Math.round(bmp.height * k) });
    const g = c.getContext("2d");
    g.imageSmoothingQuality = "high";
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise(ok => c.toBlob(ok, "image/jpeg", quality));
    if (!blob) throw new Error("encode");
    return { blob, w: c.width, h: c.height };
  };
  const big = await make(2000, .85), small = await make(800, .8);
  bmp.close();
  return { big, small };
}
function photoForm(photo) {   // photo 有值时是修改说明和日期
  const d = openModal(`
    <h2>${t(photo ? "editPhoto" : "addPhoto")}</h2>
    ${photo ? `<div class="thumbs"><img src="${media(photo.thumb || photo.src)}" alt=""></div>` : `<label>${t("fPhotos")}<input class="field" type="file" id="p-files" accept="image/*" multiple></label><div class="thumbs" id="p-thumbs"></div>`}
    ${field("p-cap", "fCaption", strict(photo?.caption))}${field("p-date", "fDate", photo?.date || today(), "date")}
    ${otherFields(field("p-cap2", "fCaption", other(photo?.caption)), other(photo?.caption))}
    ${formEnd(photo)}`, { form: true });
  const q = s => $(s, d);
  if (!photo) q("#p-files").onchange = e => {
    $$("img", q("#p-thumbs")).forEach(x => URL.revokeObjectURL(x.src));
    q("#p-thumbs").innerHTML = [...e.target.files].map(f => `<img src="${URL.createObjectURL(f)}" alt="${esc(f.name)}">`).join("");
  };
  q("#f-ok").onclick = async e => {
    const files = photo ? [] : [...q("#p-files").files];
    if (!photo && !files.length) return toast(t("needPhotos"));
    const date = q("#p-date").value || today(), caption = bilingual(q("#p-cap").value.trim(), q("#p-cap2").value.trim());
    const ok = await withBusy(e.currentTarget, "publishing", async say => {
      if (photo) return saveList("photos", "Edit photo", l => l.map(x => x.id === photo.id ? { ...x, date, caption } : x), [], say);
      const stamp = Date.now().toString(36), items = [], changes = [];
      for (const [n, f] of files.entries()) {
        let img;
        try { img = await shrinkPhoto(f); } catch { throw new Error(t("photoBad", f.name)); }
        const id = `${stamp}-${String(files.length - 1 - n).padStart(3, "0")}`, src = `photos/img/${date}-${id}.jpg`, thumb = src.replace(".jpg", "-s.jpg");
        items.push({ id, date, src, thumb, w: img.big.w, h: img.big.h, caption });
        changes.push({ path: src, blob: img.big.blob }, { path: thumb, blob: img.small.blob });
        FRESH.set(src, URL.createObjectURL(img.big.blob)).set(thumb, URL.createObjectURL(img.small.blob));
      }
      await saveList("photos", `Add ${items.length} photo${items.length > 1 ? "s" : ""}`, l => [...items, ...l], changes, say);
    });
    if (ok) { d.close(); toast(t(photo ? "saved" : "published")); route({ y: scrollY }); }
  };
}

/* ---------- 登录和退出 ---------- */
async function viewAdmin() {
  let on = isOwner(), expired = false;
  if (on) { try { await gh(""); } catch (e) { if (e.status === 401) { expired = true; on = false; } } }
  return {
    title: t("adminTitle"),
    html: `
    <div class="page-head"><h1><span class="gradient-text">${t("adminTitle")}</span></h1></div>
    ${on ? `<div class="card admin"><p>${t("adminOn")}</p><div class="cta"><button class="btn" type="button" id="a-off">${t("adminOff")}</button></div></div>` : `
    <form class="card admin" id="a-form">
      <p>${expired ? `<b>${t("adminExpired")}</b>` : t("adminIntro")}</p>
      <div class="prose small">${t("adminSteps")}</div>
      <label>${t("adminUser")}<input class="field" name="username" autocomplete="username" value="${esc(GH.owner)}" readonly></label>
      <label>${t("adminToken")}<input class="field" name="password" type="password" autocomplete="current-password" required></label>
      <div class="cta"><button class="btn primary" type="submit">${t("adminSave")}</button></div>
      <p class="muted small-text">${t("adminKeep")}</p><p class="muted small-text">${t("adminNote")}</p>
    </form>`}`,
    ready() {
      const refresh = () => { Object.keys(LISTS).forEach(k => delete LISTS[k]); applyChrome(); route(); };
      if (on) $("#a-off").onclick = () => { store.del(TOKEN_KEY); refresh(); };
      else $("#a-form").onsubmit = async e => {
        e.preventDefault();
        const form = e.currentTarget, token = form.password.value.trim();
        const ok = await withBusy($("button", form), "saving", async () => {
          // 写入一小段不会出现在网站上的数据，确认令牌真的有写权限
          await gh("/git/blobs", { content: "ok", encoding: "utf-8" }, { token }).catch(e => { throw e.status === 401 ? new Error(t("badToken")) : e; });
          store.set(TOKEN_KEY, token);
        });
        if (ok) { toast(t("adminOk")); refresh(); }
      };
    },
  };
}

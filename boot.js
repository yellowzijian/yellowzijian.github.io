// 在页面画出来之前先确定语言和深浅色，避免闪一下。
// 网址后面加 ?lang=zh 或 ?lang=en 可以分享指定语言的版本。
(function () {
  var root = document.documentElement, head = document.head;
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var add = function (props) { return head.appendChild(Object.assign(document.createElement("link"), props)); };

  var asked = new URLSearchParams(location.search).get("lang");
  var lang = asked === "zh" || asked === "en" ? asked : get("lang") || (/^zh/i.test(navigator.language || "") ? "zh" : "en");
  root.dataset.lang = lang;
  root.lang = lang === "zh" ? "zh-CN" : "en";
  root.dataset.theme = get("theme") === "light" ? "light" : "dark";
  document.querySelector('meta[name="theme-color"]').content = root.dataset.theme === "light" ? "#f7f7fb" : "#0b0b12";

  // 首页提前下载头像，其他页面用不到（换了头像文件名的话，这里也要改）
  if (!/^#\/./.test(location.hash)) add({ rel: "preload", as: "image", href: "avatar.jpg" });

  // 英文字体在后台加载，下载慢或打不开时不影响页面显示
  var font = add({ rel: "stylesheet", media: "print", href: "https://fonts.googleapis.com/css2?family=Inter:wght@400..800&display=swap" });
  font.onload = function () { font.media = "all"; };
})();

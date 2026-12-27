'use strict';
// 网上的只读版。账单在私有仓库里，用网站“管理”登录的 GitHub 令牌去读。
// 没登录、或令牌读不了那个仓库，就只说明该怎么做。账单只留在内存里，不存进浏览器。

window.ONLINE = (() => {
  const REPO = 'yellowzijian/jizhang-data';
  const TOKENS = 'https://github.com/settings/personal-access-tokens';
  let bundle = null;

  // app.js 看到 help 就把它显示出来。h 和 load 也在 app.js 里。
  const stop = (title, ...help) => Object.assign(new Error(title), { help });
  const retry = label => h('p', { cls: 'more' }, h('button', { cls: 'primary', onclick: load }, label));
  const signIn = () => h('p', { cls: 'more' }, h('a', { href: '../#/admin' }, '去登录'));

  async function read() {
    let token = null;
    try { token = localStorage.getItem('gh-token'); } catch { /* 浏览器不让用存储，当作没登录 */ }
    if (!token) {
      throw stop('登录后才能看', h('p', {}, '这一页只给网站主人看。先在网站的“管理”里登录，再从页脚的“记账”回来。'), signIn());
    }
    let reply;
    try {
      reply = await fetch(`https://api.github.com/repos/${REPO}/contents/report.json`, {
        cache: 'no-store', headers: { Accept: 'application/vnd.github.raw+json', Authorization: `Bearer ${token}` },
      });
    } catch {
      throw stop('连不上 GitHub', h('p', {}, '检查一下网络，再试一次。'), retry('再试一次'));
    }
    if (reply.status === 401) {
      throw stop('登录过期了', h('p', {}, 'GitHub 令牌到期了，或者被删掉了。到“管理”里换一个新的。'), signIn());
    }
    if (reply.status === 403 || reply.status === 404) {
      throw stop('还差一步：让你的令牌能读账单',
        h('ol', {},
          h('li', {}, '打开 ', h('a', { href: TOKENS, target: '_blank', rel: 'noopener' }, 'GitHub 的令牌页面'), '，点开网站用的那个令牌，进入修改。它默认叫 my-website。'),
          h('li', {}, '在 Repository access 里选 Only select repositories，选中 yellowzijian.github.io 和 jizhang-data 这两个。'),
          h('li', {}, '保存前再看一眼，确认没有变成 All repositories，然后点 Update token。')),
        retry('弄好了，再试一次'));
    }
    if (!reply.ok) throw stop('GitHub 暂时出错了', h('p', {}, `错误编号 ${reply.status}。过一会儿再试。`), retry('再试一次'));
    return reply.json();
  }

  return {
    async report(range, account) {
      bundle = bundle || await read();
      const { txns, ...shared } = bundle.shared;
      const own = bundle.reports[account] || bundle.reports.all;
      const d = { ...shared, ...(own[range] || own.all) };
      const months = new Set(d.period.months);
      d.txns = txns.filter(t => months.has(t.date.slice(0, 7)) && (d.account === 'all' || t.owner === d.account));
      return d;
    },
  };
})();

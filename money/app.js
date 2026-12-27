'use strict';
// 所有文字都用 textContent 放进页面，商家名里就算带代码也不会执行。

const online = window.ONLINE;                 // 网上的只读版（online.js）；在自己电脑上打开时没有
const token = online ? '' : document.querySelector('meta[name=token]').content;
const $ = id => document.getElementById(id);
const state = {
  range: '3m', account: 'all', demo: !online && location.hash === '#demo', data: null,
  text: '', group: 'all', category: '', key: '', keyName: '', shown: 50, unknownAll: false,
};

// ---------------------------------------------------------------- 小工具

function put(node, props, kids) {
  for (const [name, value] of Object.entries(props || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
    else if (name === 'value' || name === 'selected') node[name] = value;
    else node.setAttribute(name === 'cls' ? 'class' : name, value === true ? '' : value);
  }
  for (const kid of kids.flat(Infinity)) {
    if (kid !== null && kid !== undefined && kid !== false) node.append(kid);
  }
  return node;
}
const h = (tag, props, ...kids) => put(document.createElement(tag), props, kids);
const svg = (tag, props, ...kids) => put(document.createElementNS('http://www.w3.org/2000/svg', tag), props, kids);
const fill = (id, ...kids) => { const n = $(id); n.replaceChildren(...kids.flat(Infinity).filter(Boolean)); return n; };

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const whole = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const money = cents => dollars.format(cents / 100).replace('-', '\u2212');
const round = cents => whole.format(cents / 100).replace('-', '\u2212');
const monthName = m => `${Number(m.slice(5))} 月`;
const monthLong = m => `${m.slice(0, 4)} 年 ${Number(m.slice(5))} 月`;
const rangeName = months => {
  const a = months[0], b = months[months.length - 1];
  if (a === b) return monthLong(a);
  return a.slice(0, 4) === b.slice(0, 4) ? `${monthName(a)}到 ${monthName(b)}` : `${monthLong(a)}到 ${monthLong(b)}`;
};
const dayName = d => `${Number(d.slice(5, 7))} 月 ${Number(d.slice(8))} 日`;

async function call(path, options = {}) {
  let reply;
  try {
    reply = await fetch(path, { ...options, headers: { 'X-Token': token } });
  } catch {
    throw new Error('连不上记账程序。终端窗口可能关掉了，重新打开它再刷新。');
  }
  const body = await reply.json();
  if (!reply.ok) throw new Error(body.error || '出错了');
  return body;
}

const ICONS = {
  warn: ['var(--serious)', 'M8 1.8 15 14H1L8 1.8Z', 'M8 6.2v3.6M8 11.7v.4'],
  info: ['var(--mark)', 'M8 1.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13Z', 'M8 7.2v4M8 4.7v.4'],
  up: ['var(--serious)', '', 'M8 13V3.5M4 7l4-4 4 4'],
  fee: ['var(--critical)', 'M8 1.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13Z', 'M5 8h6'],
};
function icon(name) {
  const [color, shape, line] = ICONS[name];
  const s = svg('svg', { viewBox: '0 0 16 16', cls: 'icon', 'aria-hidden': 'true', fill: 'none', 'stroke-width': 1.6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  s.style.stroke = color;
  if (shape) s.append(svg('path', { d: shape }));
  s.append(svg('path', { d: line }));
  return s;
}

// ---------------------------------------------------------------- 提示框

function showTip(target, title, ...lines) {
  const tip = fill('tip', h('b', {}, title), lines.filter(Boolean).map(t => h('div', {}, t)));
  tip.hidden = false;
  const box = target.getBoundingClientRect(), own = tip.getBoundingClientRect();
  const left = Math.min(Math.max(8, box.left + box.width / 2 - own.width / 2), innerWidth - own.width - 8);
  const above = box.top - own.height - 8;
  tip.style.left = `${left}px`;
  tip.style.top = `${above > 8 ? above : box.bottom + 8}px`;
}
const hideTip = () => { $('tip').hidden = true; };
const tips = (...content) => ({
  onpointerenter: e => showTip(e.currentTarget, ...content), onpointerleave: hideTip,
  onfocus: e => showTip(e.currentTarget, ...content), onblur: hideTip,
});

let toastTimer;
function toast(text, ...buttons) {
  fill('toast', h('span', {}, text), buttons.map(([label, action]) =>
    h('button', { cls: 'text', onclick: () => { $('toast').hidden = true; action(); } }, label)));
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { $('toast').hidden = true; }, buttons.length ? 12000 : 6000);
}
function problem(text) {
  $('problem').hidden = !text;
  $('problem').textContent = text || '';
  if (text) $('problem').scrollIntoView({ block: 'nearest' });
}

// ---------------------------------------------------------------- 读数据

async function load() {
  const slow = setTimeout(() => $('report').classList.add('loading'), 250);
  try {
    const query = new URLSearchParams({ range: state.range, account: state.account, demo: state.demo ? 1 : 0 });
    state.data = online ? await online.report(state.range, state.account) : await call(`/api/report?${query}`);
    problem('');
    render();
  } catch (e) {
    if (e.help) renderHelp(e); else problem(e.message);
  } finally {
    clearTimeout(slow);
    $('report').classList.remove('loading');
  }
}

async function choose(scope, target, category, txn) {
  try {
    const { before } = await setCategory(scope, target, category, txn.desc);
    await load();
    const undo = ['撤销', async () => {
      try { await setCategory(scope, target, before, txn.desc); await load(); } catch (e) { problem(e.message); }
    }];
    if (scope === 'single') return toast(`只改了这一笔：${txn.merchant} 算“${category}”。`, undo);
    const only = txn.id && ['只改这一笔', async () => {
      try { await setCategory('merchant', target, before, txn.desc); } catch (e) { return problem(e.message); }
      choose('single', txn.id, category, txn);
    }];
    const what = category === '家人互转' && /(给|来自) /.test(txn.merchant)
      ? '和这个人之间的转入转出都不计入' : `${txn.merchant} 以后都算“${category}”`;
    toast(`记住了，${what}。`, ...[only, undo].filter(Boolean));
  } catch (e) {
    await load();
    problem(e.message);
  }
}
const setCategory = (scope, target, category, sample) => call('/api/category', {
  method: 'POST', body: JSON.stringify({ scope, target, category, sample, demo: state.demo }),
});

async function upload(files) {
  const good = [], bad = [];
  for (const file of files) {
    try {
      const { message } = await call(`/api/upload?name=${encodeURIComponent(file.name)}`, { method: 'POST', body: file });
      good.push(message);
    } catch (e) {
      bad.push(`${file.name}：${e.message}`);
    }
  }
  if (good.length && state.demo) setDemo(false); else await load();
  if (good.length) toast(good.length === 1 ? good[0] : `导入了 ${good.length} 个文件。`);
  if (bad.length) problem(`没有导入 ${bad.join('；')}`);
}

function setDemo(on) {
  state.demo = on;
  Object.assign(state, { range: '3m', account: 'all' });
  resetTable();
  history.replaceState(null, '', on ? '#demo' : location.pathname);
  return load();
}
function resetTable() {
  Object.assign(state, { text: '', group: 'all', category: '', key: '', keyName: '', shown: 50 });
}

// ---------------------------------------------------------------- 画页面

function render() {
  const d = state.data, has = d.txns.length > 0 || d.months.length > 0;
  if (online) $('updated').textContent = `数据到 ${monthLong(d.today.slice(0, 7))} ${Number(d.today.slice(8))} 日，每月更新一次`;
  else $('demo').hidden = !state.demo;
  $('empty').hidden = has;
  $('report').hidden = !has;
  hideTip();
  if (!has) return renderEmpty(d);
  const at = document.activeElement;
  const kept = at && at.matches(':focus-visible') && at.getAttribute('data-k');
  renderFilters(d);
  renderNotes(d);
  renderHeadline(d);
  renderTrend(d);
  renderUnknown(d);
  renderBars('categories', d.categories, d.summary.spend, c => openDetails({ category: c.key }));
  renderBars('merchants', d.merchants, d.summary.spend, m => openDetails({ key: m.key, keyName: m.name }));
  renderUnusual(d);
  renderRecurring(d);
  renderTools(d);
  renderTable();
  renderSources(d);
  const again = kept && document.querySelector(`[data-k="${CSS.escape(kept)}"]`);
  if (again) again.focus({ preventScroll: true });
}

// 网上的只读版还读不到账单时，说明该怎么做
function renderHelp({ message, help }) {
  $('updated').textContent = '';
  $('report').hidden = true;
  $('empty').hidden = false;
  fill('empty', h('h2', {}, message), help);
}

function renderEmpty(d) {
  const failed = d.files.filter(f => f.error);
  fill('empty',
    h('h2', {}, '先导入银行的交易记录'),
    h('p', {}, '最省事：在 Claude 里说“更新账单”，登录银行，剩下的它来做。也可以自己下载：'),
    failed.map(f => h('p', { cls: 'note' }, icon('warn'), `${f.name}：${f.error}`)),
    h('div', { cls: 'banks' },
      h('div', {}, h('h3', {}, 'Chase'), h('ol', {},
        h('li', {}, '在电脑上登录 chase.com，点开一个账户'), h('li', {}, '点交易列表上方的下载图标'),
        h('li', {}, '文件类型选 CSV，日期选最近几个月'), h('li', {}, '每张卡、每个账户各下载一次'))),
      h('div', {}, h('h3', {}, 'Capital One'), h('ol', {},
        h('li', {}, '在电脑上登录 capitalone.com，点开一个账户'), h('li', {}, '点 Download Transactions'),
        h('li', {}, '格式选 CSV，日期选最近几个月'), h('li', {}, '每张卡、每个账户各下载一次')))),
    h('p', {}, '把下载的文件拖进这个页面，或者：'),
    h('p', { cls: 'more' }, h('button', { cls: 'primary', onclick: () => $('picker').click() }, '选择文件'), ' ',
      h('button', { onclick: () => setDemo(true) }, '先看示例')));
}

function renderFilters(d) {
  const n = d.months.length;
  const options = [['3m', 3], ['6m', 6], ['12m', 12]].filter(([, k]) => k < n).map(([id, k]) => [id, `近 ${k} 个月`]);
  options.push(['all', `全部 ${n} 个月`]);
  const now = options.some(([id]) => id === state.range) || d.months.some(m => m.month === state.range) ? state.range : 'all';
  const single = d.months.some(m => m.month === now);
  fill('filters',
    h('div', { cls: 'segments', role: 'group', 'aria-label': '时间范围' }, options.map(([id, label]) =>
      h('button', { 'data-k': `range ${id}`, 'aria-pressed': String(id === now), onclick: () => setRange(id) }, label))),
    select('选一个月', [['', '某一个月…'], ...d.months.map(m => [m.month, monthLong(m.month)]).reverse()],
      single ? now : '', v => setRange(v || '3m')),
    d.accounts.length > 1 && select('账户', [['all', '全部账户'], ...d.accounts.map(a => [a.id, a.name])], d.account,
      v => { state.account = v; resetTable(); load(); }));
}
function setRange(range) { state.range = range; state.shown = 50; load(); }
function select(label, options, value, onchange) {
  return h('select', { 'aria-label': label, 'data-k': `pick ${label}`, onchange: e => onchange(e.target.value) },
    options.map(([v, text]) => h('option', { value: v, selected: v === value }, text)));
}

function renderNotes(d) {
  const notes = [];
  for (const m of d.missingCards) {
    notes.push([`${m.card}：还了 ${m.times} 次，共 ${money(m.cents)}。没有这张卡的账单，看不到买了什么，支出里先按还款额算。`, 'warn']);
  }
  for (const f of d.files) {
    if (f.error) notes.push([`没有读入 ${f.name}。${f.error}`, 'warn']);
    else if (f.skippedCount) notes.push([`${f.name} 有 ${f.skippedCount} 行读不懂，没算进来。比如第 ${f.skipped[0].line} 行：${f.skipped[0].why}。`, 'warn']);
  }
  if (d.unsure.count) notes.push([`有 ${d.unsure.count} 笔信用卡入账没看懂，共 ${money(d.unsure.cents)}，先当成还款，没算进来。可以在明细里改。`, 'info']);
  fill('notes', notes.map(([text, kind]) => h('div', { cls: 'note' }, icon(kind), h('span', {}, text))));
}

function renderHeadline(d) {
  const s = d.summary, r = d.recurringTotals;
  const facts = [];
  if (d.period.months.length > 1) {
    facts.push(['月均支出', s.average === null ? '还没有完整的月份' : money(s.average)]);
    if (s.averageMonths.length && s.averageMonths.length < d.period.months.length) {
      facts.push([null, `按数据完整的 ${s.averageMonths.length} 个月算：${s.averageMonths.map(monthName).join('、')}`]);
    }
  }
  facts.push(['收入', money(s.income)], ['能取消的订阅', `${money(r.cancellable)} / 月`], ['固定账单', `${money(r.bills)} / 月`]);
  if (s.fees > 0) facts.push(['利息和手续费', money(s.fees)]);
  if (s.refunds > 0) facts.push(['已扣掉的退款', money(s.refunds)]);
  fill('headline',
    h('p', { cls: 'quiet' }, `${rangeName(d.period.months)}支出`),
    h('p', { cls: 'hero' }, money(s.spend)),
    h('dl', { cls: 'facts' }, facts.map(([name, value]) => name
      ? [h('dt', {}, name), h('dd', {}, value)] : h('dd', { cls: 'why quiet small' }, value))));
}

function niceStep(max) {
  const raw = max / 3, power = 10 ** Math.floor(Math.log10(raw));
  return [1, 2, 2.5, 5, 10].map(k => k * power).find(k => k >= raw && Number.isInteger(k));
}

function renderTrend(d) {
  const picked = new Set(d.period.months);
  // 默认画最近 12 个月；选了更早的月份才往前挪，这样点柱子时图不会跳。
  const size = Math.max(12, picked.size);
  const start = Math.min(d.months.findIndex(m => picked.has(m.month)), Math.max(0, d.months.length - size));
  const months = d.months.slice(start, start + size);
  const years = months[0].month.slice(0, 4) !== months[months.length - 1].month.slice(0, 4);
  const box = $('trend');
  const width = Math.max(260, box.clientWidth || 560), left = 54, top = 24, bottom = years ? 42 : 26, height = 198 + bottom;
  const max = Math.max(...months.map(m => m.spend), 100);
  const step = niceStep(max / 100) * 100, ceiling = max;
  const y = v => top + (height - top - bottom) * (1 - Math.max(v, 0) / ceiling);
  const slot = (width - left) / months.length, bar = Math.min(24, slot * 0.62), every = Math.ceil(36 / slot);
  let yearShown = '';
  const labelled = new Set(picked.size <= 3 ? d.period.months
    : [months.reduce((a, b) => (b.spend > a.spend ? b : a)).month, months[months.length - 1].month]);
  const chart = svg('svg', { viewBox: `0 0 ${width} ${height}`, height, role: 'group', 'aria-label': '每月支出柱状图，按回车只看那个月' });
  for (let v = 0; v <= ceiling; v += step) {
    chart.append(svg('line', { cls: v ? 'grid' : 'base', x1: left, x2: width, y1: y(v), y2: y(v) }),
      svg('text', { x: left - 8, y: y(v) + 4, 'text-anchor': 'end' }, round(v)));
  }
  months.forEach((m, i) => {
    const x = left + slot * i + (slot - bar) / 2, yTop = y(m.spend), tall = y(0) - yTop, r = Math.min(4, tall);
    const kind = !picked.has(m.month) ? 'bar-rest' : m.gap ? 'bar-part' : 'bar-on';
    const act = () => setRange(d.period.choice === m.month ? '3m' : m.month);
    const column = svg('g', {
      cls: 'column', tabindex: 0, role: 'button', 'data-k': `month ${m.month}`,
      'aria-label': `${monthLong(m.month)}，支出 ${money(m.spend)}，收入 ${money(m.income)}${m.gap ? `，${m.gap}` : ''}`,
      onclick: act, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } },
    }, svg('rect', { cls: 'slot', x: left + slot * i, y: 2, width: slot, height: height - 4, rx: 4 }));
    if (tall > 0) {
      column.append(svg('path', { cls: kind, d: `M${x} ${y(0)}V${yTop + r}q0 ${-r} ${r} ${-r}h${bar - 2 * r}q${r} 0 ${r} ${r}V${y(0)}Z` }));
    }
    const amount = round(m.spend);
    if (labelled.has(m.month) && slot > amount.length * 7.5) {
      column.append(svg('text', { cls: 'value', x: x + bar / 2, y: yTop - 6, 'text-anchor': 'middle' }, amount));
    }
    if ((months.length - 1 - i) % every === 0) {
      const year = m.month.slice(0, 4);
      column.append(svg('text', { x: x + bar / 2, y: height - bottom + 18, 'text-anchor': 'middle' }, monthName(m.month) + (m.gap ? '*' : '')));
      if (years && year !== yearShown) column.append(svg('text', { x: x + bar / 2, y: height - 8, 'text-anchor': 'middle' }, year));
      yearShown = year;
    }
    const spot = column.firstChild;
    const show = () => showTip(spot, money(m.spend), monthLong(m.month), `收入 ${money(m.income)}`, m.gap && `数据不全：${m.gap}`);
    column.addEventListener('pointerenter', show);
    column.addEventListener('focus', show);
    column.addEventListener('pointerleave', hideTip);
    column.addEventListener('blur', hideTip);
    chart.append(column);
  });
  const gaps = months.filter(m => m.gap);
  box.replaceChildren(
    h('figcaption', {}, '每月支出'), chart,
    gaps.length ? h('p', { cls: 'quiet small' }, `* 数据不全。${gaps.slice(-3).map(m => `${monthName(m.month)}：${m.gap}`).join('；')}`) : '',
    h('details', { cls: 'small' }, h('summary', {}, '看每月数字'), h('table', {},
      h('thead', {}, h('tr', {}, h('th', {}, '月份'), h('th', { cls: 'amount' }, '支出'), h('th', { cls: 'amount' }, '收入'))),
      h('tbody', {}, months.map(m => h('tr', {}, h('td', {}, monthLong(m.month) + (m.gap ? '*' : '')),
        h('td', { cls: 'amount' }, money(m.spend)), h('td', { cls: 'amount' }, money(m.income))))))));
}

function categorySelect(d, current, onpick, id) {
  const part = (label, names) => h('optgroup', { label }, names.map(n => h('option', { value: n, selected: n === current }, n)));
  return h('select', { 'aria-label': '类别', 'data-k': id && `row ${id}`, onchange: e => onpick(e.target.value) },
    part('支出', d.choices.spend), part('收入', d.choices.income), part('不计入', d.choices.excluded));
}

function renderUnknown(d) {
  const box = $('unknown'), list = d.unknown;
  box.hidden = Boolean(online) || !list.length;      // 只读版改不了类别
  if (box.hidden) return;
  const total = list.reduce((sum, u) => sum + u.cents, 0);
  const shown = state.unknownAll ? list : list.slice(0, 6);
  fill('unknown',
    h('h2', {}, `${list.length} 个商家没认出来，共 ${money(total)}`),
    h('p', { cls: 'quiet' }, '选一下类别，以后就记住了。'),
    h('ul', {}, shown.map(u => {
      const sample = d.txns.find(t => t.key === u.key) || {};
      return h('li', {},
        h('div', {}, u.name, h('div', { cls: 'quiet small' }, sample.desc || '')),
        h('div', { cls: 'amount' }, money(u.cents), u.count > 1 && h('span', { cls: 'quiet small' }, `（${u.count} 笔）`)),
        categorySelect(d, '待分类', c => choose('merchant', u.key, c, { merchant: u.name, desc: sample.desc })));
    })),
    list.length > shown.length && h('button', { cls: 'more', onclick: () => { state.unknownAll = true; renderUnknown(d); } },
      `再显示 ${list.length - shown.length} 个`));
}

function renderBars(id, items, total, pick) {
  const max = Math.max(...items.map(i => i.cents), 1);
  if (!items.length) return fill(id, h('p', { cls: 'quiet row' }, '这段时间没有支出。'));
  fill(id, items.map(item => {
    const bar = h('div', { cls: 'fill' });
    bar.style.width = `${Math.max(0, item.cents) / max * 100}%`;
    const share = total > 0 && item.cents > 0 ? `占支出 ${(item.cents / total * 100).toFixed(item.cents / total < 0.1 ? 1 : 0)}%` : '';
    return h('button', {
      cls: 'row', ...tips(money(item.cents), item.name, [share, `${item.count} 笔`].filter(Boolean).join('，'), id === 'merchants' && item.category),
      onclick: () => pick(item),
    }, h('span', { cls: 'name' }, item.name), h('span', { cls: 'track' }, item.cents > 0 && bar), h('span', { cls: 'amount' }, money(item.cents)));
  }));
}

function openDetails(filter) {
  hideTip();
  Object.assign(state, { category: '', key: '', group: 'all', text: '', shown: 50 }, filter);
  renderTools(state.data);
  renderTable();
  $('details').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
const merchantLink = (name, key) => state.data.txns.some(t => t.key === key)
  ? h('button', { cls: 'link', title: '看这家的明细', onclick: () => openDetails({ key, keyName: name }) }, name) : name;

function renderUnusual(d) {
  const kinds = { 疑似重复扣款: 'warn', 比平时高很多: 'up', 新商家大额: 'info', 利息或手续费: 'fee', 涨价: 'up' };
  fill('unusual', h('h2', {}, '值得看一眼'),
    d.unusual.length ? h('ul', { cls: 'list' }, d.unusual.map(u => h('li', {},
      icon(kinds[u.kind]), h('strong', {}, u.kind),
      h('div', { cls: 'what' }, merchantLink(u.merchant, u.key), h('span', { cls: 'quiet' }, `，${dayName(u.date)}。${u.detail}`)),
      h('div', { cls: 'amount' }, money(u.cents)))))
      : h('p', { cls: 'quiet' }, '这段时间没有发现重复扣款、异常大额、涨价或手续费。'));
}

function renderRecurring(d) {
  const table = items => h('div', { cls: 'scroll' }, h('table', { cls: 'fixed' },
    h('thead', {}, h('tr', {}, h('th', {}, '名称'), h('th', { cls: 'amount' }, '每次'), h('th', {}, '周期'), h('th', {}, '上次'),
      h('th', {}, '下次大约'), h('th', { cls: 'amount' }, '一年合计'))),
    h('tbody', {}, items.map(r => h('tr', { cls: r.active ? '' : 'off' },
      h('td', { cls: 'where' }, merchantLink(r.name, r.key),
        !r.active && h('span', { cls: 'tag' }, '可能已停'),
        r.active && r.maybe && r.times > 1 && h('span', { cls: 'tag' }, '只出现两次'),
        r.floating && h('span', { cls: 'tag' }, '金额每次不同'),
        r.changed && h('span', { cls: 'tag' }, `${r.changed.to > r.changed.from ? '涨价' : '降价'}，原来 ${money(r.changed.from)}`)),
      h('td', { cls: 'amount' }, (r.floating ? '约 ' : '') + money(r.cents)), h('td', {}, r.cadence),
      h('td', { cls: 'date' }, r.last), h('td', { cls: 'date' }, r.active && r.next ? r.next : ''),
      h('td', { cls: 'amount' }, r.active && r.yearly ? money(r.yearly) : ''))))));
  const cancel = d.recurring.filter(r => r.cancellable), bills = d.recurring.filter(r => !r.cancellable);
  fill('recurring', h('h2', {}, '订阅和定期扣款'),
    !d.recurring.length && h('p', { cls: 'quiet' }, '还没有发现。至少要有两三个月的数据才看得出规律。'),
    cancel.length > 0 && [h('h3', {}, `能取消的，每月约 ${money(d.recurringTotals.cancellable)}`), table(cancel)],
    bills.length > 0 && [h('h3', {}, `固定账单，每月约 ${money(d.recurringTotals.bills)}`), table(bills)]);
}

function visibleRows() {
  const words = state.text.trim().toLowerCase();
  return state.data.txns.filter(t =>
    (state.group === 'all' || t.group === state.group)
    && (!state.category || t.category === state.category)
    && (!state.key || t.key === state.key)
    && (!words || `${t.merchant} ${t.desc} ${t.category} ${(Math.abs(t.cents) / 100).toFixed(2)}`.toLowerCase().includes(words)));
}

function renderTools(d) {
  const present = [...d.choices.spend, ...d.choices.income, ...d.choices.excluded].filter(c => d.txns.some(t => t.category === c));
  const again = () => { state.shown = 50; renderTable(); };
  fill('table-tools',
    h('input', { type: 'search', placeholder: '搜商家、说明或金额', 'aria-label': '搜索明细', value: state.text, oninput: e => { state.text = e.target.value; again(); } }),
    select('收支', [['all', '全部'], ['spend', '支出'], ['income', '收入'], ['excluded', '不计入的']], state.group, v => { state.group = v; again(); }),
    select('类别', [['', '所有类别'], ...present.map(c => [c, c])], state.category, v => { state.category = v; again(); }),
    state.key && h('button', { onclick: () => { state.key = ''; renderTools(d); again(); } }, `只看 ${state.keyName}  ×`),
    h('span', { id: 'table-count', cls: 'quiet small' }));
}

function renderTable() {
  const rows = visibleRows(), page = rows.slice(0, state.shown);
  const net = rows.reduce((sum, t) => sum - (t.group === 'spend' ? t.cents : 0), 0);
  $('table-count').textContent = `${rows.length} 笔${net ? `，支出 ${money(net)}` : ''}`;
  if (!rows.length) return fill('table', h('p', { cls: 'quiet' }, '没有符合的交易。'));
  fill('table', h('table', {},
    h('thead', {}, h('tr', {}, h('th', {}, '日期'), h('th', {}, '商家'), h('th', {}, '账户'), h('th', {}, '类别'), h('th', { cls: 'amount' }, '金额'))),
    h('tbody', {}, page.map(t => h('tr', { cls: t.group === 'excluded' ? 'off' : '' },
      h('td', { cls: 'date' }, t.date),
      h('td', { cls: 'where' }, t.merchant, t.pending && h('span', { cls: 'tag' }, '待入账'),
        t.group === 'excluded' && h('span', { cls: 'tag' }, '不计入'),
        t.desc.toUpperCase() !== t.merchant.toUpperCase() && h('div', { cls: 'quiet small' }, t.desc)),
      h('td', { cls: 'account quiet small' }, t.account),
      h('td', { cls: 'pick' }, online ? t.category : categorySelect(state.data, t.category, c => choose('merchant', t.key, c, t), t.id)),
      h('td', { cls: 'amount' }, t.cents > 0 ? h('span', { cls: t.group === 'excluded' ? '' : 'plus' }, `+${money(t.cents)}`) : money(-t.cents))))),
  ), rows.length > page.length && h('button', { cls: 'more', onclick: () => { state.shown += 100; renderTable(); } }, `再显示 ${Math.min(100, rows.length - page.length)} 笔`));
}

function renderSources(d) {
  const x = d.summary.excluded, off = Object.values(x).reduce((n, e) => n + e.count, 0);
  fill('sources', h('h2', {}, online ? '账户' : '账户和文件'),
    h('p', {}, `一共读了 ${d.stats.read} 行，去掉重复的 ${d.stats.duplicates} 行，剩 ${d.stats.kept} 笔。`),
    h('p', { cls: 'quiet' }, off ? `选中的时间里有 ${off} 笔没有算进支出和收入：还信用卡、自己账户之间转账、投资、家人之间转账。` : ''),
    h('div', { cls: 'scroll more' }, h('table', {},
      h('thead', {}, h('tr', {}, h('th', {}, '账户'), h('th', {}, '数据从'), h('th', {}, '到'), h('th', { cls: 'amount' }, '交易'))),
      h('tbody', {}, d.accounts.map(a => h('tr', {}, h('td', {}, a.name), h('td', { cls: 'date' }, a.from),
        h('td', { cls: 'date' }, a.to), h('td', { cls: 'amount' }, `${a.count} 笔`)))))),
    !online && h('details', { cls: 'more small' }, h('summary', {}, `${d.files.length} 个文件`), h('ul', {}, d.files.map(f =>
      h('li', {}, `${f.name}：${f.error || `${f.format}，${f.rows} 行${f.skippedCount ? `，${f.skippedCount} 行读不懂` : ''}`}`)))));
}

// ---------------------------------------------------------------- 开始

function listenForFiles() {
  $('add').addEventListener('click', () => $('picker').click());
  $('picker').addEventListener('change', e => { upload([...e.target.files]); e.target.value = ''; });
  $('folder').addEventListener('click', () => call('/api/open-folder', { method: 'POST' }).catch(e => problem(e.message)));
  $('leave-demo').addEventListener('click', () => setDemo(false));

  const hasFiles = e => e.dataTransfer && [...e.dataTransfer.types].includes('Files');
  addEventListener('dragover', e => { if (hasFiles(e)) { e.preventDefault(); $('drop').hidden = false; } });
  addEventListener('dragleave', e => { if (!e.relatedTarget) $('drop').hidden = true; });
  addEventListener('drop', e => {
    if (!hasFiles(e)) return;
    e.preventDefault();
    $('drop').hidden = true;
    upload([...e.dataTransfer.files]);
  });
}
if (!online) listenForFiles();

let lastWidth = innerWidth;
addEventListener('resize', () => {
  if (state.data && !$('report').hidden && innerWidth !== lastWidth) { lastWidth = innerWidth; renderTrend(state.data); }
});
addEventListener('scroll', hideTip, { passive: true });
load();

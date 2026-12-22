'use strict';

/* ============ 基础工具 ============ */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const STATUS_LABEL = { pending: '待接单', cooking: '制作中', done: '已完成', rejected: '已婉拒' };
const STATUS_ORDER = { pending: 0, cooking: 1, done: 2, rejected: 3 };
const WEEK = ['日', '一', '二', '三', '四', '五', '六'];

const MEALS = [
  { key: 'breakfast', label: '早餐', emoji: '🌅' },
  { key: 'snack-am', label: '早加餐', emoji: '🥛' },
  { key: 'lunch', label: '午餐', emoji: '☀️' },
  { key: 'snack-pm', label: '午加餐', emoji: '🍎' },
  { key: 'dinner', label: '晚餐', emoji: '🌙' },
  { key: 'snack-eve', label: '晚加餐', emoji: '🍪' },
];

/* 首次连接空数据库时导入的食材热量表（大卡 / 100 克） */
const DEFAULT_INGREDIENTS = [
  ['鸡蛋', 155], ['番茄', 18], ['番茄酱', 81], ['土豆', 81], ['米饭(熟)', 116],
  ['面条(熟)', 110], ['五花肉', 508], ['猪里脊', 143], ['猪肉末', 395], ['排骨', 278],
  ['牛腩', 332], ['牛腱', 106], ['牛肉末', 250], ['鸡胸肉', 133], ['鸡翅', 194],
  ['鸡腿', 181], ['虾仁', 93], ['鲈鱼', 105], ['三文鱼', 208], ['带鱼', 127],
  ['北豆腐', 98], ['嫩豆腐', 57], ['豆干', 140], ['青椒', 22], ['小米辣', 32],
  ['洋葱', 40], ['大葱', 30], ['小葱', 25], ['姜', 46], ['蒜', 128],
  ['生抽', 63], ['老抽', 129], ['蚝油', 114], ['料酒', 65], ['陈醋', 31],
  ['白糖', 400], ['冰糖', 397], ['食盐', 0], ['食用油', 899], ['橄榄油', 899],
  ['香油', 898], ['淀粉', 346], ['面粉', 348], ['面包糠', 395], ['牛奶', 54],
  ['淡奶油', 350], ['芝士', 328], ['黄油', 717], ['可乐', 43], ['啤酒', 32],
  ['西兰花', 36], ['菜心', 20], ['菠菜', 28], ['生菜', 15], ['大白菜', 17],
  ['娃娃菜', 13], ['胡萝卜', 39], ['白萝卜', 20], ['冬瓜', 11], ['黄瓜', 15],
  ['茄子', 23], ['豆角', 30], ['芹菜', 22], ['香菇', 26], ['金针菇', 32],
  ['干木耳', 265], ['花生米', 574], ['白芝麻', 559], ['豆瓣酱', 178], ['甜面酱', 136],
  ['玉米', 112], ['红薯', 99], ['山药', 57], ['南瓜', 23], ['莲藕', 73],
  ['芋头', 79], ['青豆', 373], ['香干', 147], ['粉丝(干)', 338], ['腐竹(干)', 459],
];

const SAMPLE_DISHES = [
  {
    name: '番茄炒蛋', emoji: '🍅', tags: ['家常', '快手'], minutes: 15, servings: 2, orderable: true,
    ingredients: [{ name: '番茄', grams: 400 }, { name: '鸡蛋', grams: 180 }, { name: '白糖', grams: 5 }, { name: '食盐', grams: 2 }, { name: '食用油', grams: 20 }],
    steps: [
      { text: '番茄顶部划十字，开水烫 30 秒后去皮，切滚刀块。', minutes: 3 },
      { text: '鸡蛋打散，加一小勺清水搅匀（更嫩）。', minutes: 1 },
      { text: '热锅倒一半油，倒入蛋液，凝固后立即划散盛出。', minutes: 2 },
      { text: '补剩下油下番茄，中火炒出汁水，加糖和盐。', minutes: 4 },
      { text: '倒回鸡蛋翻炒均匀，汤汁收浓即可出锅。', minutes: 2 },
    ],
    tips: '番茄选沙瓤的更容易出汁；鸡蛋不要炒老，回锅后翻两下就关火。',
  },
  {
    name: '可乐鸡翅', emoji: '🍗', tags: ['下饭', '宴客'], minutes: 35, servings: 2, orderable: true,
    ingredients: [{ name: '鸡翅', grams: 500 }, { name: '可乐', grams: 330 }, { name: '生抽', grams: 15 }, { name: '姜', grams: 8 }, { name: '食用油', grams: 10 }],
    steps: [
      { text: '鸡翅两面各划两刀，冷水下锅焯 2 分钟，捞出冲净沥干。', minutes: 5 },
      { text: '锅中少油，鸡翅皮朝下小火煎到两面金黄。', minutes: 6 },
      { text: '加姜片、生抽翻匀，倒入可乐没过鸡翅，大火烧开。', minutes: 2 },
      { text: '转中小火盖盖焖 15 分钟，中途翻面一次。', minutes: 15 },
      { text: '开盖大火收汁，汤汁挂在鸡翅上变亮即可。', minutes: 5 },
    ],
    tips: '收汁前尝味道，可乐本身够甜一般不用再加糖；收汁要不停翻动避免糊底。',
  },
  {
    name: '蒜蓉西兰花', emoji: '🥦', tags: ['清淡', '快手'], minutes: 12, servings: 2, orderable: true,
    ingredients: [{ name: '西兰花', grams: 400 }, { name: '蒜', grams: 20 }, { name: '食用油', grams: 12 }, { name: '食盐', grams: 2 }, { name: '蚝油', grams: 8 }],
    steps: [
      { text: '西兰花掰小朵，淡盐水泡 10 分钟后冲洗干净。', minutes: 5 },
      { text: '水开加少许盐和油，西兰花焯 1 分钟，捞出立刻过凉水。', minutes: 3 },
      { text: '热锅冷油下蒜末小火炒香，别炒焦。', minutes: 2 },
      { text: '倒入西兰花大火翻炒，加盐和蚝油，30 秒出锅。', minutes: 1 },
    ],
    tips: '焯水后过凉水是保持翠绿脆嫩的关键；蒜末分两次下（一半炒香、一半出锅前撒）更香。',
  },
];

const esc = (s) =>
  String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

const num = (v) => Math.round(Number(v) || 0);
const num1 = (v) => {
  const n = Number(v) || 0;
  return Math.abs(n - Math.round(n)) < 0.05 ? String(Math.round(n)) : n.toFixed(1);
};

/* ============ 全局状态 ============ */
const S = {
  dishes: [],
  orders: [],
  ingredients: [],
  intake: [],
  urls: [],
  me: localStorage.getItem('kitchen.me') || '',
  goal: Number(localStorage.getItem('kitchen.goal')) || 2000,
  tab: 'order',
  q: '',
  recipeFilter: 'all',
  orderFilter: 'all',
  cart: JSON.parse(localStorage.getItem('kitchen.cart') || '{}'),
  note: '',
  wantedAt: '',
  draft: null,
  hash: '',
  dirty: false,
  loaded: false,
};

const timers = new Map(); // 步骤计时器

/* ============ 热量计算 ============ */
function kcalPer100(name) {
  const key = String(name || '').trim();
  if (!key) return null;
  const exact = S.ingredients.find((i) => i.name === key);
  if (exact) return Number(exact.kcal) || 0;
  const norm = (s) => s.replace(/[\s()（）]/g, '');
  const loose = S.ingredients.find((i) => norm(i.name) === norm(key));
  return loose ? Number(loose.kcal) || 0 : null;
}

function dishKcal(dish) {
  let total = 0;
  let grams = 0;
  const unknown = [];
  (dish.ingredients || []).forEach((ing) => {
    const amount = Number(ing.grams) || 0;
    grams += amount;
    const per = kcalPer100(ing.name);
    if (per === null) {
      unknown.push(ing.name);
      return;
    }
    total += (per * amount) / 100;
  });
  const servings = Math.max(Number(dish.servings) || 1, 1);
  return { total, perServing: total / servings, per100: grams ? total / grams * 100 : 0, unknown };
}

const itemName = (it) =>
  it.name || (S.dishes.find((d) => d.id === it.dishId) || {}).name || '';

function orderKcal(order) {  return (order.items || []).reduce((sum, it) => {
    const dish = S.dishes.find((d) => d.id === it.dishId);
    if (!dish) return sum;
    return sum + dishKcal(dish).perServing * (Number(it.qty) || 1);
  }, 0);
}

/* ============ 时间 ============ */
const dayKey = (ts) => {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

function fmtClock(ts) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

function fmtWhen(ts) {
  const today = dayKey(Date.now());
  const k = dayKey(ts);
  if (k === today) return '今天 ' + fmtClock(ts);
  const y = dayKey(Date.now() - 86400000);
  if (k === y) return '昨天 ' + fmtClock(ts);
  return `${new Date(ts).getMonth() + 1}/${new Date(ts).getDate()} ${fmtClock(ts)}`;
}

/* ============ 云端数据层（Supabase REST） ============ */
const CFG_KEY = 'kitchen.cloud';

const normalizeUrl = (v) =>
  String(v || '')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/rest\/v1$/, '')
    .replace(/\/+$/, '');

const Cloud = {
  url: '',
  key: '',
  configured() {
    return !!(this.url && this.key);
  },
  load() {
    const preset = window.KITCHEN_CONFIG || {};
    if (preset.supabaseUrl && preset.supabaseKey) {
      this.url = normalizeUrl(preset.supabaseUrl);
      this.key = String(preset.supabaseKey).trim();
      return;
    }
    try {
      const saved = JSON.parse(localStorage.getItem(CFG_KEY) || '{}');
      this.url = normalizeUrl(saved.url);
      this.key = String(saved.key || '').trim();
    } catch (e) {
      this.url = '';
      this.key = '';
    }
  },
  save(url, key) {
    this.url = normalizeUrl(url);
    this.key = String(key || '').trim();
    localStorage.setItem(CFG_KEY, JSON.stringify({ url: this.url, key: this.key }));
  },
  async req(path, opt) {
    const o = opt || {};
    const headers = Object.assign(
      { apikey: this.key, 'Content-Type': 'application/json' },
      o.headers || {}
    );
    // 老的 anon key 是 JWT（eyJ 开头），新的 publishable key 是 sb_publishable_ 开头，只走 apikey 头
    if (this.key.indexOf('eyJ') === 0) headers.Authorization = 'Bearer ' + this.key;
    const res = await fetch(`${this.url}/rest/v1/${path}`, {
      method: o.method || 'GET',
      headers,
      body: o.body,
    });
    const text = await res.text();
    let data = null;
    if (text) {
      try { data = JSON.parse(text); } catch (e) { data = text; }
    }
    if (!res.ok) {
      const msg = (data && (data.message || data.hint || data.error_description)) || `请求失败（${res.status}）`;
      throw new Error(msg);
    }
    return data;
  },

  async loadAll() {
    const [dishes, orders, ings, intake] = await Promise.all([
      this.req('dishes?select=*&order=updated_at.desc'),
      this.req('orders?select=*&order=created_at.desc'),
      this.req('ingredients?select=*&order=name.asc'),
      this.req('intake?select=*&order=created_at.desc&limit=500').catch(() => []),
    ]);
    return {
      dishes: (dishes || []).map(fromDishRow),
      orders: (orders || []).map(fromOrderRow),
      ingredients: (ings || []).map((r) => ({ name: r.name, kcal: Number(r.kcal) || 0 })),
      intake: (intake || []).map(fromIntakeRow),
    };
  },

  addIntake(row) {
    return this.req('intake', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify([row]),
    });
  },
  deleteIntake(id) {
    return this.req('intake?id=eq.' + encodeURIComponent(id), { method: 'DELETE' });
  },

  upsertDish(dish) {
    return this.req('dishes?on_conflict=id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify([dishToRow(dish)]),
    });
  },
  deleteDish(id) {
    return this.req('dishes?id=eq.' + encodeURIComponent(id), { method: 'DELETE' });
  },
  createOrder(order) {
    return this.req('orders', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify([orderToRow(order)]),
    });
  },
  updateOrderStatus(id, status) {
    return this.req('orders?id=eq.' + encodeURIComponent(id), {
      method: 'PATCH',
      body: JSON.stringify({ status, updated_at: new Date().toISOString() }),
    });
  },
  deleteOrder(id) {
    return this.req('orders?id=eq.' + encodeURIComponent(id), { method: 'DELETE' });
  },
  upsertIngredient(name, kcal) {
    return this.req('ingredients?on_conflict=name', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify([{ name, kcal }]),
    });
  },
  insertMany(table, rows) {
    if (!rows.length) return Promise.resolve(null);
    return this.req(table, {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify(rows),
    });
  },
};

const tsOf = (v) => {
  const t = Date.parse(v);
  return Number.isFinite(t) ? t : Date.now();
};

function fromDishRow(r) {
  return {
    id: r.id,
    name: r.name,
    emoji: r.emoji || '🍽',
    tags: r.tags || [],
    minutes: Number(r.minutes) || 0,
    servings: Number(r.servings) || 1,
    orderable: r.orderable !== false,
    ingredients: r.ingredients || [],
    steps: r.steps || [],
    tips: r.tips || '',
    createdAt: tsOf(r.created_at),
    updatedAt: tsOf(r.updated_at),
  };
}

function dishToRow(d) {
  return {
    id: d.id,
    name: d.name,
    emoji: d.emoji || '🍽',
    tags: d.tags || [],
    minutes: Number(d.minutes) || 0,
    servings: Number(d.servings) || 1,
    orderable: !!d.orderable,
    ingredients: d.ingredients || [],
    steps: d.steps || [],
    tips: d.tips || '',
    updated_at: new Date().toISOString(),
  };
}

function fromOrderRow(r) {
  return {
    id: r.id,
    customer: r.customer,
    items: r.items || [],
    note: r.note || '',
    wantedAt: r.wanted_at || '',
    status: r.status || 'pending',
    createdAt: tsOf(r.created_at),
    updatedAt: tsOf(r.updated_at),
  };
}

function orderToRow(o) {
  const iso = new Date().toISOString();
  return {
    id: o.id,
    customer: o.customer,
    items: o.items || [],
    note: o.note || '',
    wanted_at: o.wantedAt || '',
    status: o.status || 'pending',
    created_at: iso,
    updated_at: iso,
  };
}

function appUrl() {
  return location.href.split('#')[0].replace(/index\.html$/, '');
}

function fromIntakeRow(r) {
  const ts = tsOf(r.created_at);
  return {
    id: r.id,
    name: r.name,
    grams: Number(r.grams) || 0,
    kcal: Number(r.kcal) || 0,
    meal: MEALS.some((m) => m.key === r.meal) ? r.meal : 'breakfast',
    who: r.who || '',
    day: r.day || dayKey(ts),
    createdAt: ts,
  };
}

function applyState(data) {
  S.dishes = data.dishes || [];
  S.orders = data.orders || [];
  S.ingredients = data.ingredients || [];
  S.intake = data.intake || [];
  S.urls = [appUrl()];
  S.loaded = true;
  localStorage.setItem('kitchen.cache', JSON.stringify({
    dishes: S.dishes, orders: S.orders, ingredients: S.ingredients, intake: S.intake,
  }));
  // 购物车里已不存在的菜或不可点的菜要清掉
  Object.keys(S.cart).forEach((id) => {
    const dish = S.dishes.find((d) => d.id === id);
    if (!dish || !dish.orderable) delete S.cart[id];
  });
  saveCart();
  render();
}

function saveCart() {
  localStorage.setItem('kitchen.cart', JSON.stringify(S.cart));
}

async function refresh() {
  if (!Cloud.configured()) return;
  try {
    const data = await Cloud.loadAll();
    const firstLoad = !S.loaded;
    applyState(data);
    if (firstLoad) await maybeSeed(data);
  } catch (err) {
    if (!S.loaded) showOffline(err.message);
    else console.warn('同步失败', err.message);
  }
}

/* 第一次连上空白数据库时，灌一份食材库和示例菜谱 */
async function maybeSeed(data) {
  if (localStorage.getItem('kitchen.seeded') === '1') return;
  if (!data.ingredients.length) {
    await Cloud.insertMany('ingredients', DEFAULT_INGREDIENTS.map(([name, kcal]) => ({ name, kcal })));
  }
  if (!data.dishes.length) {
    await Cloud.insertMany('dishes', SAMPLE_DISHES.map((d) => dishToRow(Object.assign({}, d, { id: newId('dish') }))));
  }
  localStorage.setItem('kitchen.seeded', '1');
  await refresh();
}

function newId(prefix) {
  return `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/* ============ 提示 ============ */
let toastTimer = null;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 2200);
}

function showOffline(msg) {
  $('#view-order').innerHTML = `
    <div class="empty" style="margin-top:40px">
      <span class="big">🔌</span>
      <b>连不上数据库</b>
      <p class="tiny">${esc(msg)}</p>
      <p class="tiny muted">检查网络后刷新重试；如果换了 Supabase 项目，需要重新填配置。</p>
      <button class="btn btn-sm btn-ghost" style="margin-top:12px" data-act="reset-config">重新配置</button>
    </div>`;
}

/* ============ 首次配置 ============ */
function renderSetup() {
  $$('.view').forEach((v) => { v.hidden = true; });
  const v = $('#view-order');
  v.hidden = false;
  v.innerHTML = `
    <div class="setup-card">
      <h2>连接你的数据库</h2>
      <p class="tiny muted">
        这个页面本身只是一个空壳，菜谱和订单都存在你自己的 Supabase 免费数据库里。
        从 Supabase 控制台的 <b>Project Settings → API</b> 复制两项填进来，只需填一次。
      </p>
      <label class="field"><span>Project URL</span>
        <input id="cfg-url" placeholder="https://xxxxxxxx.supabase.co" value="${esc(Cloud.url)}">
      </label>
      <label class="field"><span>anon public key</span>
        <textarea id="cfg-key" rows="3" placeholder="eyJhbGciOi...">${esc(Cloud.key)}</textarea>
      </label>
      <button class="btn btn-primary btn-block" data-act="save-config">连接</button>
      <div class="hint-box" style="margin-top:14px">
        还没建库？先去 <b>supabase.com</b> 免费注册 → New project → 打开 SQL Editor，
        把仓库里的 <b>supabase.sql</b> 全文粘贴执行，再回来填这里。
      </div>
    </div>`;
}

/* ============ 渲染：框架 ============ */
function render(force) {
  if (!S.loaded) return;
  if (!force && !$('#sheet-wrap').hidden) return; // 弹层开着时不打断
  const active = document.activeElement;
  if (!force && active && active.matches('input, textarea') && active.closest('#app')) {
    S.dirty = true;
    return;
  }
  S.dirty = false;

  $$('.view').forEach((v) => { v.hidden = v.dataset.view !== S.tab; });
  $$('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === S.tab));

  const pending = S.orders.filter((o) => o.status === 'pending').length;
  $('#tab-dot').hidden = pending === 0;
  $('#brand-sub').textContent = pending
    ? `${pending} 条点单等着你`
    : '菜谱 · 热量 · 点菜';
  $('#me-btn').textContent = S.me ? S.me : '我';

  if (S.tab === 'order') renderOrderView();
  if (S.tab === 'recipes') renderRecipesView();
  if (S.tab === 'orders') renderOrdersView();
  if (S.tab === 'stats') renderStatsView();
}

/* ============ 渲染：点菜 ============ */
function renderOrderView() {
  const list = S.dishes.filter((d) => d.orderable);
  const chosen = Object.entries(S.cart).filter(([id, q]) => q > 0 && list.some((d) => d.id === id));
  const count = chosen.reduce((s, [, q]) => s + q, 0);
  const kcal = chosen.reduce((s, [id, q]) => {
    const dish = S.dishes.find((d) => d.id === id);
    return s + (dish ? dishKcal(dish).perServing * q : 0);
  }, 0);

  const cards = list.map((d) => {
    const k = dishKcal(d);
    const q = S.cart[d.id] || 0;
    return `
      <article class="dish-row" data-act="detail" data-id="${d.id}">
        <div class="row-emoji">${esc(d.emoji || '🍽')}</div>
        <div class="row-main">
          <div class="dish-name">${esc(d.name)}</div>
          <div class="dish-meta">
            <span class="kcal">每100克 ${num(k.per100)} 大卡</span>
            <span class="tag">${num(d.minutes)} 分钟</span>
            <span class="tag">${num(d.servings)} 人份</span>
          </div>
        </div>
        <div class="qty">
          ${q > 0 ? `<button data-act="qty-dec" data-id="${d.id}" aria-label="减">−</button><span class="n">${q}</span>` : ''}
          <button class="add" data-act="qty-inc" data-id="${d.id}" aria-label="加">+</button>
        </div>
      </article>`;
  }).join('');

  const body = list.length ? `
    <div class="dish-list">${cards}</div>
    <div class="panel" style="margin-top:16px">
      <h3>想说点什么</h3>
      <label class="field"><span>备注（口味、忌口，可不填）</span>
        <input id="note-input" placeholder="少放辣 / 不要香菜 / 米饭多一碗" value="${esc(S.note)}">
      </label>
      <label class="field" style="margin-bottom:0"><span>希望几点吃</span>
        <input type="time" id="time-input" value="${esc(S.wantedAt)}">
      </label>
    </div>`
    : `<div class="empty">
        <span class="big">🍽</span>
        <b>还没有可以点的菜</b>
        <p class="tiny muted">去「菜谱」页新建一道菜，把「允许点单」打开就会出现在这里。</p>
        <button class="btn btn-primary btn-sm" style="margin-top:12px" data-act="new-dish">去建菜谱</button>
      </div>`;

  $('#view-order').innerHTML = `
    <div class="page-head">
      <div>
        <h2>今天想吃什么</h2>
        <div class="sub">${S.me ? `${esc(S.me)}，点好提交就行` : '先点右上角填个名字，厨房好知道是谁点的'}</div>
      </div>
    </div>
    ${body}
    ${count ? `
      <div class="cart-bar">
        <div class="cart-info">已选 <b>${count}</b> 份 · 约 <b>${num(kcal)}</b> 大卡</div>
        <button class="btn" data-act="submit-order">提交点单</button>
      </div>` : ''}
  `;
}

/* ============ 渲染：菜谱 ============ */
function renderRecipesView() {
  const q = S.q.trim();
  let list = S.dishes.slice();
  if (S.recipeFilter === 'orderable') list = list.filter((d) => d.orderable);
  if (S.recipeFilter === 'hidden') list = list.filter((d) => !d.orderable);
  if (q) {
    list = list.filter((d) =>
      d.name.includes(q) ||
      (d.tags || []).some((t) => t.includes(q)) ||
      (d.ingredients || []).some((i) => i.name.includes(q))
    );
  }

  const cards = list.map((d) => {
    const k = dishKcal(d);
    return `
      <article class="dish-row" data-act="detail" data-id="${d.id}">
        <div class="row-emoji">${esc(d.emoji || '🍽')}</div>
        <div class="row-main">
          <div class="dish-name">${esc(d.name)}</div>
          <div class="dish-meta">
            <span class="kcal">每100克 ${num(k.per100)} 大卡</span>
            <span class="tag">${num(d.minutes)} 分钟</span>
            <span class="tag">${(d.steps || []).length} 步</span>
          </div>
        </div>
        <div class="row-side">
          <span class="tiny muted">${num(d.servings)} 人份</span>
          <span class="tiny ${d.orderable ? 'ok' : 'muted'}">${d.orderable ? '可点' : '仅自用'}</span>
        </div>
      </article>`;
  }).join('');

  $('#view-recipes').innerHTML = `
    <div class="page-head">
      <div>
        <h2>菜谱</h2>
        <div class="sub">共 ${S.dishes.length} 道菜</div>
      </div>
      <button class="btn btn-primary btn-sm" data-act="new-dish">＋ 新建</button>
    </div>
    <div class="search-row">
      <input class="input" id="search-input" placeholder="搜菜名、食材或标签" value="${esc(S.q)}">
    </div>
    <div class="chips">
      ${[['all', '全部'], ['orderable', '可点'], ['hidden', '仅自用']].map(([f, label]) =>
        `<button class="chip ${S.recipeFilter === f ? 'active' : ''}" data-act="recipe-filter" data-f="${f}">${label}</button>`
      ).join('')}
    </div>
    ${list.length ? `<div class="dish-list">${cards}</div>` : `<div class="empty"><span class="big">📖</span><b>没有匹配的菜</b><p class="tiny muted">换个关键词，或者新建一道</p></div>`}
  `;
}

/* ============ 渲染：订单 ============ */
function renderOrdersView() {
  let list = S.orders.slice();
  if (S.orderFilter !== 'all') list = list.filter((o) => o.status === S.orderFilter);
  list.sort((a, b) => {
    const d = STATUS_ORDER[a.status] - STATUS_ORDER[b.status];
    return d !== 0 ? d : b.createdAt - a.createdAt;
  });

  const cards = list.map((o) => {
    const kcal = orderKcal(o);
    const actions = [];
    if (o.status === 'pending') {
      actions.push(`<button class="btn btn-sm btn-primary" data-act="order-status" data-id="${o.id}" data-status="cooking">接单</button>`);
      actions.push(`<button class="btn btn-sm btn-ghost" data-act="order-status" data-id="${o.id}" data-status="rejected">婉拒</button>`);
    } else if (o.status === 'cooking') {
      actions.push(`<button class="btn btn-sm btn-primary" data-act="order-status" data-id="${o.id}" data-status="done">上菜完成</button>`);
      actions.push(`<button class="btn btn-sm btn-ghost" data-act="order-status" data-id="${o.id}" data-status="rejected">婉拒</button>`);
    } else {
      actions.push(`<button class="btn btn-sm btn-ghost" data-act="order-status" data-id="${o.id}" data-status="pending">重新打开</button>`);
      actions.push(`<button class="btn btn-sm btn-danger" data-act="order-delete" data-id="${o.id}">删除</button>`);
    }
    return `
      <div class="order-card">
        <div class="order-head">
          <div class="order-who"><span class="avatar">${esc(o.customer.slice(0, 1))}</span>${esc(o.customer)}</div>
          <span class="pill ${o.status}">${STATUS_LABEL[o.status]}</span>
        </div>
        <div class="order-items">
          ${(o.items || []).map((it) => `<span class="order-item">${esc(itemName(it))} × ${it.qty}</span>`).join('')}
        </div>
        ${o.note ? `<div class="order-note">${esc(o.note)}</div>` : ''}
        <div class="order-foot">
          <span class="tiny muted">${fmtWhen(o.createdAt)}${o.wantedAt ? ` · 希望 ${esc(o.wantedAt)} 吃` : ''} · 约 ${num(kcal)} 大卡</span>
          <div style="display:flex;gap:6px">${actions.join('')}</div>
        </div>
      </div>`;
  }).join('');

  const pending = S.orders.filter((o) => o.status === 'pending').length;

  $('#view-orders').innerHTML = `
    <div class="page-head">
      <div>
        <h2>订单</h2>
        <div class="sub">${pending ? `${pending} 条待接单` : '暂时没有新的点单'}</div>
      </div>
      <button class="btn btn-sm btn-ghost" data-act="refresh">刷新</button>
    </div>
    <div class="chips">
      ${[['all', '全部'], ['pending', '待接单'], ['cooking', '制作中'], ['done', '已完成'], ['rejected', '已婉拒']].map(([f, label]) =>
        `<button class="chip ${S.orderFilter === f ? 'active' : ''}" data-act="order-filter" data-f="${f}">${label}</button>`
      ).join('')}
    </div>
    ${list.length ? cards : `<div class="empty"><span class="big">🔔</span><b>这里还很安静</b><p class="tiny muted">家人在「点菜」页提交后，订单会出现在这里</p></div>`}
  `;
}

/* ============ 渲染：统计 ============ */
function renderStatsView() {
  const day = S.day || dayKey(Date.now());
  const todayKey = dayKey(Date.now());
  const isToday = day === todayKey;
  const dayList = S.intake.filter((x) => x.day === day);
  const dayKcal = dayList.reduce((s, x) => s + x.kcal, 0);
  const goal = S.goal || 2000;
  const leftKcal = Math.max(goal - dayKcal, 0);
  const pct = Math.min(dayKcal / goal, 1);
  const CIRC = 2 * Math.PI * 54;
  const meals = MEALS.map((m) => {
    const list = dayList.filter((x) => x.meal === m.key);
    return Object.assign({}, m, { list, kcal: list.reduce((s, x) => s + x.kcal, 0) });
  });

  const [yy, mm] = day.split('-').map(Number);
  const monthPrefix = day.slice(0, 7);
  const daysInMonth = new Date(yy, mm, 0).getDate();
  const monthDays = [];
  for (let i = 1; i <= daysInMonth; i += 1) {
    const k = `${monthPrefix}-${String(i).padStart(2, '0')}`;
    const v = S.intake.filter((x) => x.day === k).reduce((s, x) => s + x.kcal, 0);
    monthDays.push({ k, d: i, v });
  }
  const monthKcal = monthDays.reduce((s, x) => s + x.v, 0);
  const recordedDays = monthDays.filter((x) => x.v > 0).length;
  const maxV = Math.max(...monthDays.map((x) => x.v), 1);
  const dayLabel = `${mm} 月 ${Number(day.slice(8, 10))} 日`;
  const avgDay = recordedDays ? monthKcal / recordedDays : 0;

  const shareUrl = S.urls[0] || '';

  $('#view-stats').innerHTML = `
    <div class="page-head">
      <div>
        <h2>${dayLabel}${isToday ? ' · 今天' : ''}</h2>
        <div class="sub">本月共 ${num(monthKcal)} 千卡 · 记了 ${recordedDays} 天 · 日均 ${num(avgDay)}</div>
      </div>
    </div>

    <div class="day-nav">
      <button data-act="day-prev" aria-label="前一天">‹</button>
      <input type="date" id="stat-day" value="${day}">
      <button data-act="day-next" aria-label="后一天">›</button>
      ${isToday ? '' : '<button class="day-today" data-act="day-today">回到今天</button>'}
    </div>

    <div class="panel kcal-top">
      <div class="ring-wrap">
        <svg viewBox="0 0 128 128" class="ring" aria-hidden="true">
          <circle cx="64" cy="64" r="54" class="ring-bg"></circle>
          <circle cx="64" cy="64" r="54" class="ring-fg"
                  stroke-dasharray="${CIRC.toFixed(1)}"
                  stroke-dashoffset="${(CIRC * (1 - pct)).toFixed(1)}"></circle>
        </svg>
        <div class="ring-text">
          <span class="tiny muted">还能吃</span>
          <b>${num(leftKcal)}</b>
          <span class="tiny muted">千卡 · 目标 ${num(goal)}</span>
        </div>
      </div>
      <div class="kcal-side">
        <div class="kcal-num"><span class="tiny muted">已摄入</span><b>${num(dayKcal)}</b><span class="tiny muted">千卡</span></div>
        <button class="btn btn-ghost btn-sm" data-act="set-goal">改目标</button>
        <div class="tiny muted">已记 ${dayList.length} 样</div>
      </div>
    </div>

    ${meals.map((m) => `
      <div class="panel meal">
        <div class="meal-head">
          <b>${m.emoji} ${m.label}</b>
          <span class="meal-kcal">${m.kcal ? num(m.kcal) + ' 千卡' : (m.key.indexOf('snack') === 0 ? '还没记' : '建议 400~600 千卡')}</span>
          <button class="meal-add" data-act="add-intake" data-meal="${m.key}" aria-label="添加${m.label}">＋</button>
        </div>
        ${m.list.length ? m.list.map((x) => `
          <div class="intake-row">
            <div class="intake-main">
              <div class="intake-name">${esc(x.name)}</div>
              <div class="tiny muted">${num1(x.grams)} 克${x.who ? ' · ' + esc(x.who) : ''}</div>
            </div>
            <span class="intake-kcal">${num(x.kcal)} 千卡</span>
            <button class="intake-del" data-act="del-intake" data-id="${x.id}" aria-label="删除">✕</button>
          </div>`).join('')
          : `<div class="meal-empty" data-act="add-intake" data-meal="${m.key}">还没记录，点这里加一样</div>`}
      </div>`).join('')}

    <div class="panel">
      <h3>${mm} 月每天吃的热量</h3>
      <div class="month-bars">
        ${monthDays.map((x) => `
          <div class="mb-col ${x.k === day ? 'on' : ''}" data-act="pick-day" data-day="${x.k}" title="${x.d} 日 ${num(x.v)} 千卡">
            <div class="mb-bar" style="height:${Math.max((x.v / maxV) * 100, 2)}%"></div>
            <span class="mb-lbl">${x.d % 5 === 1 ? x.d : ''}</span>
          </div>`).join('')}
      </div>
      <div class="tiny muted" style="margin-top:6px">点任意一根柱子可以跳到那一天</div>
    </div>

    <div class="panel">
      <h3>让家人也能点</h3>
      <p class="tiny muted" style="margin-top:-8px">把下面这个地址发给家人，任何网络都能打开；手机浏览器里「添加到主屏幕」就能当 App 用。</p>
      <div class="url-line" style="margin:8px 0">${esc(shareUrl || '（本机没检测到局域网地址）')}</div>
      ${shareUrl ? `
        <img alt="扫码打开" style="width:150px;height:150px;border-radius:12px;background:#fff;padding:6px;box-shadow:inset 0 0 0 1px #efe4d8"
             src="https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=0&data=${encodeURIComponent(shareUrl)}"
             onerror="this.style.display='none'">
        <div class="tiny muted">手机相机扫码即可打开（需要联网加载二维码，也可直接输地址）</div>` : ''}
      <div style="margin-top:12px"><button class="btn btn-sm btn-ghost" data-act="copy-url">复制地址</button></div>
    </div>

    <div class="hint-box">
      数据存在你自己的 Supabase 数据库里，电脑关掉也能用。免费项目连续 7 天没人访问会被自动暂停，进控制台点一下就能恢复。
    </div>
  `;
}

/* ---- 饮食记录 ---- */
function intakePer100(name) {
  const key = String(name || '').trim();
  if (!key) return null;
  const per = kcalPer100(key);
  if (per !== null) return per;
  const dish = S.dishes.find((d) => d.name === key);
  return dish ? dishKcal(dish).per100 : null;
}

function shiftDay(key, delta) {
  const [y, m, d] = key.split('-').map(Number);
  const t = new Date(y, m - 1, d);
  t.setDate(t.getDate() + delta);
  return dayKey(t.getTime());
}

let intakeMeal = 'breakfast';

function guessMeal() {
  const h = new Date().getHours();
  if (h < 10) return 'breakfast';
  if (h < 11) return 'snack-am';
  if (h < 15) return 'lunch';
  if (h < 17) return 'snack-pm';
  if (h < 21) return 'dinner';
  return 'snack-eve';
}

function openIntakeSheet(meal) {
  intakeMeal = meal || guessMeal();
  const names = S.ingredients.map((i) => i.name).concat(S.dishes.map((d) => d.name));
  openSheet(`
    <div class="sheet-head">
      <b>记录吃了什么</b>
      <button class="sheet-close" data-act="close-sheet">✕</button>
    </div>
    <div class="sheet-body">
      <label class="field"><span>日期</span>
        <input id="it-day" type="date" value="${S.day || dayKey(Date.now())}">
      </label>
      <div class="chips" id="it-meals">
        ${MEALS.map((m) => `<button class="chip ${m.key === intakeMeal ? 'active' : ''}" data-act="pick-meal" data-meal="${m.key}">${m.label}</button>`).join('')}
      </div>
      <label class="field"><span>食物</span>
        <input id="it-name" list="it-list" placeholder="番茄炒蛋 / 鸡胸肉 / 米饭(熟)">
        <datalist id="it-list">${names.map((n) => `<option value="${esc(n)}"></option>`).join('')}</datalist>
      </label>
      <label class="field"><span>吃了多少克</span>
        <input id="it-grams" type="number" min="0" step="10" placeholder="200">
      </label>
      <div class="kcal-box" id="it-preview"><span>填好食物和克数，自动算热量</span></div>
      <button class="btn btn-primary btn-block" style="margin-top:16px" data-act="save-intake">保存这条记录</button>
    </div>
  `);
  setTimeout(() => { const el = $('#it-name'); if (el) el.focus(); }, 60);
}

function openGoalSheet() {
  openSheet(`
    <div class="sheet-head">
      <b>每天的目标热量</b>
      <button class="sheet-close" data-act="close-sheet">✕</button>
    </div>
    <div class="sheet-body">
      <label class="field"><span>目标（千卡）</span>
        <input id="goal-input" type="number" min="800" step="50" value="${S.goal}">
      </label>
      <div class="tiny muted" style="margin:-4px 0 14px">
        参考：成年女性轻体力约 1800，男性约 2200。只想减脂就填低一些。
      </div>
      <button class="btn btn-primary btn-block" data-act="save-goal">保存</button>
    </div>
  `);
}

function updateIntakePreview() {
  const nameEl = $('#it-name');
  const gramEl = $('#it-grams');
  const box = $('#it-preview');
  if (!nameEl || !gramEl || !box) return;
  const name = nameEl.value.trim();
  const grams = Number(gramEl.value) || 0;
  if (!name) {
    box.innerHTML = '<span>填好食物和克数，自动算热量</span>';
    return;
  }
  const per = intakePer100(name);
  if (per === null) {
    box.innerHTML = `<span style="color:var(--red)">「${esc(name)}」还没收录热量</span>
      <span class="tiny muted">换个名字试试，或先在菜谱里给它补上热量</span>`;
    return;
  }
  box.innerHTML = `<span>每100克 <strong>${num(per)}</strong> 大卡</span>
    <span>${num1(grams)} 克约 <strong>${num(per * grams / 100)}</strong> 大卡</span>`;
}

/* ============ 弹层 ============ */
function openSheet(html) {
  $('#sheet').innerHTML = html;
  $('#sheet-wrap').hidden = false;
  document.body.style.overflow = 'hidden';
}

function closeSheet() {
  $('#sheet-wrap').hidden = true;
  $('#sheet').innerHTML = '';
  document.body.style.overflow = '';
  S.draft = null;
  if (S.dirty) render();
}

/* ---- 名字 ---- */
function openNameSheet() {
  openSheet(`
    <div class="sheet-head"><b>我是谁</b><button class="sheet-close" data-act="close-sheet">✕</button></div>
    <div class="sheet-body">
      <p class="tiny muted" style="margin-top:0">填个名字，点菜和订单里就能认出是谁。</p>
      <label class="field"><span>我的名字</span>
        <input id="name-input" placeholder="例如：妈妈 / 小胖" value="${esc(S.me)}" maxlength="12">
      </label>
      <button class="btn btn-primary btn-block" data-act="save-name">保存</button>
    </div>
  `);
  setTimeout(() => { const el = $('#name-input'); if (el) el.focus(); }, 60);
}

/* ---- 菜品详情 ---- */
function openDetail(id) {
  const d = S.dishes.find((x) => x.id === id);
  if (!d) return;
  S.detailId = id;
  const k = dishKcal(d);
  const unknownSet = new Set(k.unknown);

  openSheet(`
    <div class="sheet-head">
      <b>${esc(d.name)}</b>
      <button class="sheet-close" data-act="close-sheet">✕</button>
    </div>
    <div class="sheet-body">
      <div class="detail-hero">
        <div class="detail-emoji">${esc(d.emoji || '🍽')}</div>
        <div>
          <h3>${esc(d.name)}</h3>
          <div class="dish-meta" style="margin-top:6px">
            <span class="kcal">每100克 ${num(k.per100)} 大卡</span>
            <span class="tag">整道共 ${num(k.total)} 大卡</span>
          </div>
          <div class="tiny muted" style="margin-top:6px">
            ${num(d.servings)} 人份 · 约 ${num(d.minutes)} 分钟 · ${(d.steps || []).length} 个步骤
            ${(d.tags || []).length ? ' · ' + d.tags.map(esc).join(' / ') : ''}
          </div>
        </div>
      </div>

      <div class="section-title"><span>食材与热量</span><span>${num(d.ingredients.length)} 项</span></div>
      ${d.ingredients.length ? `
        <table class="ing-table">
          <thead><tr><th>食材</th><th>用量</th><th>热量</th></tr></thead>
          <tbody>
            ${d.ingredients.map((ing) => {
              const per = kcalPer100(ing.name);
              const c = per === null ? null : (per * (Number(ing.grams) || 0)) / 100;
              return `<tr>
                <td>${esc(ing.name)}${per === null ? ' <span class="no">未收录</span>' : ''}</td>
                <td class="muted">${num1(ing.grams)} g</td>
                <td>${c === null ? '—' : num(c) + ' 大卡'}</td>
              </tr>`;
            }).join('')}
            <tr>
              <td style="font-weight:700">合计</td>
              <td></td>
              <td style="font-weight:700;color:var(--brand)">${num(k.total)} 大卡</td>
            </tr>
          </tbody>
        </table>` : `<div class="tiny muted">还没有录食材</div>`}

      <div class="section-title"><span>做法</span><span>${(d.steps || []).length} 步</span></div>
      ${d.steps.length ? `
        <ol class="steps">
          ${d.steps.map((s, i) => `
            <li class="step">
              <span class="step-no">${i + 1}</span>
              <span class="step-txt">${esc(s.text)}</span>
              ${s.minutes ? `<button class="step-timer" data-act="timer" data-key="${d.id}:${i}" data-min="${s.minutes}">⏱ ${num1(s.minutes)}′</button>` : ''}
            </li>`).join('')}
        </ol>` : `<div class="tiny muted">还没有写步骤</div>`}

      ${d.tips ? `<div class="section-title"><span>小贴士</span></div><div class="tips">${esc(d.tips)}</div>` : ''}
      ${unknownSet.size ? `<div class="hint-box" style="margin-top:14px">「${esc([...unknownSet].join('、'))}」还没收录热量，合计里没算进去。在编辑里点「录入热量」补上。</div>` : ''}
    </div>
    <div class="sheet-foot">
      ${S.tab === 'recipes'
        ? `<button class="btn btn-ghost btn-sm" data-act="delete-dish" data-id="${d.id}">删除</button>
           <button class="btn btn-ghost" data-act="edit-dish" data-id="${d.id}">编辑</button>`
        : (d.orderable
            ? `<button class="btn btn-primary" data-act="add-detail" data-id="${d.id}">点这道</button>`
            : `<button class="btn btn-ghost btn-sm" data-act="close-sheet">关闭</button>`)}
    </div>
  `);
}

/* ---- 菜品编辑 ---- */
function openEditor(id) {
  const src = id ? S.dishes.find((d) => d.id === id) : null;
  S.draft = src
    ? JSON.parse(JSON.stringify(src))
    : {
        id: '', name: '', emoji: '🍽', tags: [], minutes: 15, servings: 1,
        orderable: true, ingredients: [{ name: '', grams: '' }],
        steps: [{ text: '', minutes: '' }], tips: '',
      };
  if (!S.draft.ingredients.length) S.draft.ingredients.push({ name: '', grams: '' });
  if (!S.draft.steps.length) S.draft.steps.push({ text: '', minutes: '' });
  renderEditor();
  setTimeout(() => { const el = $('#ed-name'); if (el) el.focus(); }, 60);
}

function renderEditor() {
  const d = S.draft;
  const k = dishKcal(d);
  const known = S.ingredients.map((i) => `<option value="${esc(i.name)}">`).join('');

  openSheet(`
    <div class="sheet-head">
      <b>${d.id ? '编辑菜品' : '新建菜品'}</b>
      <button class="sheet-close" data-act="close-sheet">✕</button>
    </div>
    <div class="sheet-body">
      <div class="field-row">
        <label class="field" style="flex:3"><span>菜名</span>
          <input id="ed-name" data-ek="name" value="${esc(d.name)}" placeholder="番茄炒蛋">
        </label>
        <label class="field" style="flex:1"><span>图标</span>
          <input data-ek="emoji" value="${esc(d.emoji)}" maxlength="4">
        </label>
      </div>
      <div class="field-row">
        <label class="field"><span>几人份</span>
          <input type="number" min="1" step="1" data-ek="servings" value="${esc(d.servings)}">
        </label>
        <label class="field"><span>用时（分钟）</span>
          <input type="number" min="0" step="5" data-ek="minutes" value="${esc(d.minutes)}">
        </label>
      </div>
      <label class="field"><span>标签（用逗号或空格分隔）</span>
        <input data-ek="tags" value="${esc((d.tags || []).join(', '))}" placeholder="家常 快手">
      </label>
      <div class="switch-row">
        <span>允许家人点这道菜</span>
        <label class="switch"><input type="checkbox" data-ek="orderable" ${d.orderable ? 'checked' : ''}><i></i></label>
      </div>

      <div class="section-title"><span>食材（按克算，自动累加热量）</span></div>
      <datalist id="ing-list">${known}</datalist>
      ${(d.ingredients || []).map((ing, i) => {
        const per = kcalPer100(ing.name);
        const c = per === null ? null : (per * (Number(ing.grams) || 0)) / 100;
        return `<div class="ed-row">
          <span class="grow"><input list="ing-list" data-ei="${i}" data-ef="name" value="${esc(ing.name)}" placeholder="食材名"></span>
          <span class="w-grams"><input type="number" min="0" step="10" data-ei="${i}" data-ef="grams" value="${esc(ing.grams)}" placeholder="克"></span>
          <span class="ed-kcal ${c === null ? 'unknown' : ''}">${
            ing.name && c === null
              ? `<button data-act="learn-ing" data-i="${i}" style="color:var(--red);font-size:11px;text-decoration:underline">录入热量</button>`
              : (c === null ? '—' : num(c) + ' 卡')
          }</span>
          <button class="del" data-act="del-ing" data-i="${i}">✕</button>
        </div>`;
      }).join('')}
      <button class="add-row" data-act="add-ing">＋ 添加食材</button>

      <div class="kcal-box">
        <span>整道约 <strong>${num(k.total)}</strong> 大卡</span>
        <span>每 100 克约 <strong>${num(k.per100)}</strong> 大卡</span>
      </div>

      <div class="section-title"><span>步骤</span></div>
      ${(d.steps || []).map((s, i) => `
        <div class="ed-row" style="align-items:flex-start">
          <span class="grow"><textarea data-si="${i}" data-sf="text" placeholder="第 ${i + 1} 步做什么">${esc(s.text)}</textarea></span>
          <span class="w-grams"><input type="number" min="0" step="1" data-si="${i}" data-sf="minutes" value="${esc(s.minutes)}" placeholder="分钟"></span>
          <button class="del" data-act="del-step" data-si="${i}">✕</button>
        </div>`).join('')}
      <button class="add-row" data-act="add-step">＋ 添加步骤</button>

      <div class="section-title"><span>小贴士</span></div>
      <textarea data-ek="tips" placeholder="容易翻车的地方、火候、替代食材……">${esc(d.tips)}</textarea>
    </div>
    <div class="sheet-foot">
      <button class="btn btn-ghost" data-act="close-sheet">取消</button>
      <button class="btn btn-primary" data-act="save-dish">保存</button>
    </div>
  `);
}

/* ============ 动作 ============ */
async function submitOrder() {
  const items = Object.entries(S.cart)
    .filter(([id, q]) => q > 0 && S.dishes.some((d) => d.id === id))
    .map(([dishId, qty]) => {
      const dish = S.dishes.find((d) => d.id === dishId) || {};
      return { dishId, name: dish.name || '', qty };
    });
  if (!items.length) return toast('还没选菜');
  if (!S.me) { openNameSheet(); return toast('先填一下你的名字'); }
  try {
    await Cloud.createOrder({
      id: newId('order'), customer: S.me, items, note: S.note, wantedAt: S.wantedAt, status: 'pending',
    });
    S.cart = {};
    S.note = '';
    S.wantedAt = '';
    saveCart();
    await refresh();
    render();
    toast('点好了，厨房马上收到 👨‍🍳');
  } catch (err) {
    toast(err.message);
  }
}

async function saveDish() {
  const d = S.draft;
  if (!d.name.trim()) return toast('菜名还没填');
  const payload = {
    id: d.id || newId('dish'),
    name: d.name,
    emoji: d.emoji,
    tags: String(d.tags || '').split(/[,，\s]+/).map((t) => t.trim()).filter(Boolean),
    minutes: Number(d.minutes) || 0,
    servings: Number(d.servings) || 1,
    orderable: !!d.orderable,
    ingredients: (d.ingredients || [])
      .filter((i) => i.name.trim())
      .map((i) => ({ name: i.name.trim(), grams: Number(i.grams) || 0 })),
    steps: (d.steps || [])
      .filter((s) => s.text.trim())
      .map((s) => ({ text: s.text.trim(), minutes: Number(s.minutes) || 0 })),
    tips: d.tips || '',
  };
  try {
    await Cloud.upsertDish(payload);
    await refresh();
    closeSheet();
    toast('已保存');
    if (S.tab === 'order' && !payload.orderable) S.tab = 'recipes';
    render();
  } catch (err) {
    toast(err.message);
  }
}

function patchCart(id, delta) {
  const cur = S.cart[id] || 0;
  const next = Math.max(cur + delta, 0);
  if (next === 0) delete S.cart[id];
  else S.cart[id] = next;
  saveCart();
  if (S.tab !== 'order') S.tab = 'order';
  render();
}

/* ============ 计时器 ============ */
function beep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    const ctx = new Ctx();
    [0, 0.22, 0.44].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain).connect(ctx.destination);
      osc.frequency.value = 880;
      gain.gain.setValueAtTime(0.0001, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + offset + 0.18);
      osc.start(ctx.currentTime + offset);
      osc.stop(ctx.currentTime + offset + 0.2);
    });
    setTimeout(() => ctx.close(), 1200);
  } catch (e) { /* 静音环境忽略 */ }
}

function toggleTimer(btn) {
  const key = btn.dataset.key;
  const minutes = Number(btn.dataset.min) || 0;
  if (minutes <= 0) return;
  const running = timers.get(key);
  if (running) {
    clearInterval(running.id);
    timers.delete(key);
    btn.classList.remove('running', 'done');
    btn.textContent = '⏱ ' + num1(minutes) + '′';
    return;
  }
  let left = Math.round(minutes * 60);
  const tick = () => {
    if (left <= 0) {
      clearInterval(timers.get(key).id);
      timers.delete(key);
      btn.classList.remove('running');
      btn.classList.add('done');
      btn.textContent = '✓ 到时间了';
      beep();
      toast('⏰ 这一步的时间到了');
      return;
    }
    btn.textContent = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
    left -= 1;
  };
  btn.classList.add('running');
  timers.set(key, { id: setInterval(tick, 1000) });
  tick();
}

document.addEventListener('input', (e) => {
  if (e.target.id === 'it-name' || e.target.id === 'it-grams') updateIntakePreview();
});

document.addEventListener('change', (e) => {
  if (e.target.id === 'stat-day' && e.target.value) {
    S.day = e.target.value;
    render(true);
  }
});

/* ============ 事件 ============ */
document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const id = el.dataset.id;

  switch (act) {
    case 'tab':
      S.tab = el.dataset.tab;
      render();
      break;
    case 'refresh':
      await refresh();
      toast('已刷新');
      break;
    case 'set-name':
      openNameSheet();
      break;
    case 'save-name': {
      const v = $('#name-input').value.trim();
      if (!v) return toast('名字不能为空');
      S.me = v.slice(0, 12);
      localStorage.setItem('kitchen.me', S.me);
      closeSheet();
      render();
      toast('记住啦，' + S.me);
      break;
    }
    case 'close-sheet':
      closeSheet();
      break;
    case 'add-intake':
      openIntakeSheet(el.dataset.meal);
      break;
    case 'pick-meal': {
      intakeMeal = el.dataset.meal;
      const wrap = $('#it-meals');
      if (wrap) Array.from(wrap.children).forEach((b) => b.classList.toggle('active', b.dataset.meal === intakeMeal));
      break;
    }
    case 'set-goal':
      openGoalSheet();
      break;
    case 'day-prev':
      S.day = shiftDay(S.day || dayKey(Date.now()), -1);
      render(true);
      break;
    case 'day-next':
      S.day = shiftDay(S.day || dayKey(Date.now()), 1);
      render(true);
      break;
    case 'day-today':
      S.day = dayKey(Date.now());
      render(true);
      break;
    case 'pick-day':
      S.day = el.dataset.day;
      render(true);
      break;
    case 'save-goal': {
      const input = $('#goal-input');
      const v = Number(input ? input.value : 0);
      if (!(v >= 800 && v <= 6000)) return toast('填 800 ~ 6000 之间的数');
      S.goal = Math.round(v);
      localStorage.setItem('kitchen.goal', String(S.goal));
      closeSheet();
      render(true);
      toast('目标已更新');
      break;
    }
    case 'save-intake': {
      const nameEl = $('#it-name');
      const gramEl = $('#it-grams');
      const name = nameEl ? nameEl.value.trim() : '';
      const grams = Number(gramEl ? gramEl.value : 0);
      if (!name) return toast('先写吃了什么');
      if (!(grams > 0)) return toast('克数要大于 0');
      const per = intakePer100(name);
      if (per === null) return toast('这个食物还没收录热量');
      const dayEl = $('#it-day');
      const pickedDay = (dayEl && dayEl.value) || S.day || dayKey(Date.now());
      const row = {
        id: newId('eat'),
        name,
        grams,
        kcal: Math.round(per * grams / 100),
        meal: intakeMeal || 'breakfast',
        who: S.me || '',
        day: pickedDay,
        created_at: new Date().toISOString(),
      };
      try {
        await Cloud.addIntake(row);
        S.day = pickedDay;
        await refresh();
        closeSheet();
        S.tab = 'stats';
        render(true);
        toast(`已记录 ${row.kcal} 千卡`);
      } catch (err) { toast(err.message); }
      break;
    }
    case 'del-intake': {
      try {
        await Cloud.deleteIntake(id);
        await refresh();
        render(true);
        toast('已删除');
      } catch (err) { toast(err.message); }
      break;
    }
    case 'qty-inc':
      patchCart(id, 1);
      break;
    case 'qty-dec':
      patchCart(id, -1);
      break;
    case 'add-detail': {
      patchCart(id, 1);
      S.tab = 'order';
      closeSheet();
      render();
      toast('已放进点菜单');
      break;
    }
    case 'submit-order':
      await submitOrder();
      break;
    case 'detail':
      openDetail(id);
      break;
    case 'new-dish':
      openEditor(null);
      break;
    case 'edit-dish':
      openEditor(id);
      break;
    case 'delete-dish': {
      const dish = S.dishes.find((d) => d.id === id);
      if (!dish) return;
      if (!confirm(`确定删除「${dish.name}」？`)) return;
      try {
        await Cloud.deleteDish(id);
        await refresh();
        closeSheet();
        delete S.cart[id];
        saveCart();
        render();
        toast('已删除');
      } catch (err) { toast(err.message); }
      break;
    }
    case 'recipe-filter':
      S.recipeFilter = el.dataset.f;
      render();
      break;
    case 'order-filter':
      S.orderFilter = el.dataset.f;
      render();
      break;
    case 'order-status': {
      try {
        await Cloud.updateOrderStatus(id, el.dataset.status);
        await refresh();
        toast('状态已更新');
      } catch (err) { toast(err.message); }
      break;
    }
    case 'order-delete': {
      if (!confirm('删除这条订单？')) return;
      try {
        await Cloud.deleteOrder(id);
        await refresh();
        toast('已删除');
      } catch (err) { toast(err.message); }
      break;
    }
    case 'add-ing':
      S.draft.ingredients.push({ name: '', grams: '' });
      renderEditor();
      break;
    case 'del-ing':
      S.draft.ingredients.splice(Number(el.dataset.i), 1);
      if (!S.draft.ingredients.length) S.draft.ingredients.push({ name: '', grams: '' });
      renderEditor();
      break;
    case 'add-step':
      S.draft.steps.push({ text: '', minutes: '' });
      renderEditor();
      break;
    case 'del-step':
      S.draft.steps.splice(Number(el.dataset.si), 1);
      if (!S.draft.steps.length) S.draft.steps.push({ text: '', minutes: '' });
      renderEditor();
      break;
    case 'learn-ing': {
      const i = Number(el.dataset.i);
      const ing = S.draft.ingredients[i];
      const v = prompt(`「${ing.name}」每 100 克多少大卡？（查一下包装营养成分表）`, '100');
      if (v === null) return;
      const kcal = Number(v);
      if (!Number.isFinite(kcal) || kcal < 0) return toast('请输入数字');
      try {
        await Cloud.upsertIngredient(ing.name.trim(), kcal);
        await refresh();
        renderEditor();
        toast('食材库已更新');
      } catch (err) { toast(err.message); }
      break;
    }
    case 'save-config': {
      const url = ($('#cfg-url') || {}).value || '';
      const key = ($('#cfg-key') || {}).value || '';
      if (!/^https?:\/\//.test(url.trim())) return toast('地址要以 https:// 开头');
      if (!key.trim()) return toast('还要填 anon key');
      Cloud.save(url, key);
      toast('正在连接…');
      await refresh();
      if (!S.loaded) return;
      S.tab = 'order';
      render();
      toast('连上了 🎉');
      break;
    }
    case 'reset-config':
      localStorage.removeItem(CFG_KEY);
      Cloud.url = '';
      Cloud.key = '';
      renderSetup();
      break;
    case 'save-dish':
      await saveDish();
      break;
    case 'timer':
      toggleTimer(el);
      break;
    case 'copy-url': {
      const url = S.urls[0] || '';
      if (!url) return toast('没检测到局域网地址');
      try {
        await navigator.clipboard.writeText(url);
        toast('地址已复制');
      } catch (err) {
        prompt('手动复制这个地址发给家人：', url);
      }
      break;
    }
    default:
      break;
  }
});

document.addEventListener('input', (e) => {
  const el = e.target;
  if (el.id === 'search-input') {
    S.q = el.value;
    const pos = el.selectionStart;
    renderRecipesView();
    const again = $('#search-input');
    if (again) { again.focus(); again.setSelectionRange(pos, pos); }
    return;
  }
  if (el.id === 'note-input') { S.note = el.value; return; }
  if (el.id === 'time-input') { S.wantedAt = el.value; return; }

  const d = S.draft;
  if (!d) return;
  if (el.dataset.ek) {
    const k = el.dataset.ek;
    if (k === 'orderable') d.orderable = el.checked;
    else if (k === 'tags') d.tags = el.value;
    else d[k] = el.value;
    updateEditorKcal(el.dataset.ek);
    return;
  }
  if (el.dataset.ei !== undefined) {
    const i = Number(el.dataset.ei);
    const f = el.dataset.ef;
    d.ingredients[i][f] = el.value;
    updateEditorKcal();
    return;
  }
  if (el.dataset.si !== undefined) {
    d.steps[Number(el.dataset.si)][el.dataset.sf] = el.value;
  }
});

document.addEventListener('change', (e) => {
  const el = e.target;
  if (el.dataset && el.dataset.ek === 'orderable') {
    S.draft.orderable = el.checked;
  }
});

/* 输入结束、焦点离开后补上一次被推迟的渲染 */
document.addEventListener('focusout', () => {
  setTimeout(() => {
    if (S.dirty && $('#sheet-wrap').hidden) render();
  }, 60);
});

/* 编辑时只局部更新热量，避免输入框失焦 */
function updateEditorKcal(sourceKey) {
  const d = S.draft;
  if (!d) return;
  const k = dishKcal(d);
  const box = $('.kcal-box');
  if (box) {
    box.innerHTML = `<span>整道约 <strong>${num(k.total)}</strong> 大卡</span>
      <span>每 100 克约 <strong>${num(k.per100)}</strong> 大卡</span>`;
  }
  // 同步每一行食材的热量显示
  $$('.ed-row .ed-kcal').forEach((cell) => {
    const i = Number(cell.parentElement.querySelector('[data-ef="name"]').dataset.ei);
    const ing = d.ingredients[i];
    if (!ing) return;
    const per = kcalPer100(ing.name);
    const c = per === null ? null : (per * (Number(ing.grams) || 0)) / 100;
    if (ing.name && c === null) {
      cell.className = 'ed-kcal unknown';
      cell.innerHTML = `<button data-act="learn-ing" data-i="${i}" style="color:var(--red);font-size:11px;text-decoration:underline">录入热量</button>`;
    } else {
      cell.className = 'ed-kcal';
      cell.textContent = c === null ? '—' : num(c) + ' 卡';
    }
  });
}

/* ============ 启动 ============ */
function boot() {
  Cloud.load();
  if (!Cloud.configured()) {
    renderSetup();
    return;
  }
  const cached = localStorage.getItem('kitchen.cache');
  if (cached) {
    try {
      const c = JSON.parse(cached);
      S.dishes = c.dishes || [];
      S.orders = c.orders || [];
      S.ingredients = c.ingredients || [];
      S.urls = [appUrl()];
      S.loaded = true;
    } catch (e) { /* 忽略坏缓存 */ }
  }
  render();
  refresh();
  setInterval(() => {
    if (document.hidden || !$('#sheet-wrap').hidden) return;
    refresh();
  }, 4000);
  window.addEventListener('focus', () => refresh());
}

document.addEventListener('DOMContentLoaded', boot);

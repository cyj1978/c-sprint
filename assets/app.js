/* C Sprint · app.js
   单页应用：hash 路由、题库/精讲/复习/我的、本地进度（localStorage）。 */
(function () {
  'use strict';

  const DATA = window.C_DATA;
  const app = document.getElementById('app');
  const topbar = document.getElementById('topbar');
  const bottomnav = document.getElementById('bottomnav');
  const modalRoot = document.getElementById('modal-root');
  const toastEl = document.getElementById('toast');

  if (!DATA) {
    app.innerHTML = '<div class="empty-state"><b>数据未加载</b><p>请确认 assets/data.js 已生成，或重新运行构建脚本。</p></div>';
    return;
  }

  const NEW_QS = DATA.newQuestions || [];
  const ORIG_QS = DATA.origQuestions || [];
  const ALG_QS = DATA.algQuestions || [];
  const ALG_MODULES = DATA.algModules || [];
  const LAB_QS = DATA.labQuestions || [];
  const LAB_MODULES = DATA.labModules || [];
  const ALL_QS = NEW_QS.concat(ORIG_QS, ALG_QS, LAB_QS);
  const TOPICS = DATA.topics || [];
  const NOTES = DATA.notes || [];
  const CHAPTERS = DATA.chapters || [];
  const QMAP = new Map(ALL_QS.map(q => [q.id, q]));
  const TMAP = new Map(TOPICS.map(t => [t.id, t]));
  const NMAP = new Map(NOTES.map(n => [n.id, n]));
  const CMAP = new Map(CHAPTERS.map(c => [c.id, c]));
  const NOTE_GROUPS = DATA.noteGroups || [];
  /* 基础诊断：8 章 × 2 题，全部为可自动判分的单选题 */
  const DIAG_IDS = [
    'n-1-1-a', 'n-1-3-a', 'n-2-1-a', 'n-2-2-a',
    'n-3-3-a', 'n-3-7-a', 'n-4-1-a', 'n-4-4-a',
    'n-5-2-a', 'n-5-3-a', 'n-6-1-a', 'n-6-4-a',
    'n-7-2-a', 'n-7-3-a', 'n-8-1-a', 'n-8-4-a'
  ];
  const DIAG_QS = DIAG_IDS.map(id => QMAP.get(id)).filter(Boolean);
  /* 名校课程/实验室准入必做清单（31 题）：基础、指针、结构体、矩阵、Debug、核心算法 */
  const MUST_IDS = [
    'n-1-1-a', 'n-3-3-a', 'n-4-1-a', 'n-4-4-a', 'n-5-2-a', 'n-6-1-a', 'n-6-4-a',
    'n-7-2-a', 'n-7-5-a', 'n-8-4-a', 'n-8-5-a',
    'a-io-1', 'a-branch-2', 'a-loop-1', 'a-loop-2', 'a-func-1', 'a-ptr-1', 'a-ptr-2',
    'a-lab-array-2', 'a-lab-struct-1', 'a-lab-struct-2', 'a-lab-matrix-1', 'a-lab-matrix-2', 'a-lab-debug-1', 'a-lab-debug-2',
    'a-prefix-1', 'a-binary-1', 'a-search-3', 'a-dp-1', 'a-dsu-1', 'a-graph-1'
  ];
  const MUST_QS = MUST_IDS.map(id => QMAP.get(id)).filter(Boolean);

  const STORE_KEY = 'c-sprint-v1';
  const ORIG_FLAGS = { 9: '与 Q23 重复', 23: '与 Q9 重复', 20: 'A/D 均按对', 25: '自评', 28: '宽松判分', 29: '按教材 D · UB' };

  /* ---------------- icons ---------------- */
  const I = {
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 10.5 12 3.5l8.5 7"/><path d="M5.5 9.5v10h13v-10"/><path d="M9.5 19.5v-6h5v6"/></svg>',
    bank: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="3.5" width="16" height="17" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
    topics: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 5.5c2.8-1 5.4-.7 8 1 2.6-1.7 5.2-2 8-1v13c-2.8-1-5.4-.7-8 1-2.6-1.7-5.2-2-8-1z"/><path d="M12 6.5v13"/></svg>',
    notes: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4.5h11a2 2 0 0 1 2 2v13H7a2 2 0 0 0-2 2z"/><path d="M5 19.5v-15"/><path d="M9 8.5h5.5M9 12h5.5"/></svg>',
    me: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="8" r="3.6"/><path d="M4.5 20c.7-3.9 3.6-5.8 7.5-5.8s6.8 1.9 7.5 5.8"/></svg>',
    search: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>',
    back: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 5 7.5 12l7 7"/></svg>',
    star: '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3.6 2.6 5.3 5.9.9-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.8l5.9-.9z"/></svg>',
    arrow: '<span class="arrow" aria-hidden="true">→</span>',
    play: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 4.5v15l12-7.5z"/></svg>',
    bolt: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2.8 5 13.4h5.5L10 21.2l8.5-10.8H13z"/></svg>',
    lab: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3.5h6M10 3.5v6.2L5.3 18a2 2 0 0 0 1.8 3h9.8a2 2 0 0 0 1.8-3L14 9.7V3.5"/><path d="M7.5 15h9"/></svg>',
    check: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 6.8"/></svg>',
    terminal: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="m7 9.5 3 2.5-3 2.5M13 15h4"/></svg>'
  };

  /* ---------------- state ---------------- */
  function defaultState() {
    return { answered: {}, fav: [], readTopics: [], readNotes: [], daily: { date: '', attempts: 0 }, last: null, diagnose: null, notes: {} };
  }
  function cleanState(raw) {
    const s = defaultState();
    if (!raw || typeof raw !== 'object') return s;
    if (raw.answered && typeof raw.answered === 'object') {
      Object.keys(raw.answered).forEach(id => {
        const r = raw.answered[id];
        if (!QMAP.has(id) || !r || (r.result !== 'right' && r.result !== 'wrong')) return;
        const rec = { result: r.result, ts: Number(r.ts) || 0 };
        if (typeof r.given === 'number' && Number.isFinite(r.given)) rec.given = r.given;
        if (typeof r.given === 'string') rec.given = r.given.slice(0, 200);
        s.answered[id] = rec;
      });
    }
    if (Array.isArray(raw.fav)) s.fav = Array.from(new Set(raw.fav.filter(id => QMAP.has(id))));
    if (Array.isArray(raw.readTopics)) s.readTopics = Array.from(new Set(raw.readTopics.filter(id => TMAP.has(id))));
    if (Array.isArray(raw.readNotes)) s.readNotes = Array.from(new Set(raw.readNotes.filter(id => NMAP.has(id))));
    if (raw.daily && typeof raw.daily === 'object') {
      s.daily = { date: String(raw.daily.date || ''), attempts: Math.max(0, Number(raw.daily.attempts) || 0) };
    }
    if (QMAP.has(raw.last)) s.last = raw.last;
    if (raw.diagnose && typeof raw.diagnose === 'object' && raw.diagnose.answers && typeof raw.diagnose.answers === 'object') {
      const ans = {};
      DIAG_IDS.forEach(id => {
        const v = raw.diagnose.answers[id];
        if (Number.isInteger(v) && v >= 0 && v < 4) ans[id] = v;
      });
      s.diagnose = { date: String(raw.diagnose.date || ''), ts: Number(raw.diagnose.ts) || 0, answers: ans };
    }
    if (raw.notes && typeof raw.notes === 'object') {
      Object.keys(raw.notes).forEach(id => {
        if (QMAP.has(id) && typeof raw.notes[id] === 'string') s.notes[id] = raw.notes[id].slice(0, 2000);
      });
    }
    return s;
  }
  function loadState() {
    try { return cleanState(JSON.parse(localStorage.getItem(STORE_KEY) || 'null')); }
    catch (e) { return defaultState(); }
  }
  let state = loadState();
  let storageWarned = false;
  function saveState() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); return true; }
    catch (e) {
      if (!storageWarned) { storageWarned = true; toast('浏览器禁止了本地存储，本次进度可能无法保存'); }
      return false;
    }
  }

  const filters = {
    new: { chapter: 'all', style: 'all', status: 'all', q: '' },
    orig: { chapter: 'all', style: 'all', status: 'all', q: '' },
    alg: { module: 'all', style: 'all', status: 'all', q: '' },
    lab: { module: 'all', style: 'all', status: 'all', q: '' }
  };
  const ui = {
    selected: {}, revealed: {}, topicQuery: '', topicChapter: 'all',
    currentRoute: null, modalOk: null, lastFocus: null,
    lab: { example: 'hello', code: '', input: '', last: null, elapsed: 0, running: false, loaded: false, engine: null, live: '', phase: '', standard: 'c17', custom: false },
    dx: { phase: 'intro', index: 0, answers: {}, timed: false, deadline: 0 },
    paper: { phase: 'config', config: { scope: 'core', choice: 10, fill: 5, minutes: 30 }, ids: [], answers: {}, deadline: 0, startedAt: 0, result: null }
  };
  let dxTimerId = 0;
  let paperTimerId = 0;
  let navCount = 0;
  let firstRender = true;
  let toastTimer = 0;

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function todayStr() {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }
  function todayCount() { return state.daily.date === todayStr() ? state.daily.attempts : 0; }
  function chapterLabel(id) {
    if (id === 0) return '方法课';
    if (id === 9) return '蓝桥进阶';
    return '第' + id + '章';
  }
  function chapterShort(id) { return CMAP.get(id) ? CMAP.get(id).short : chapterLabel(id); }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function stripHtml(html) {
    const d = document.createElement('div');
    d.innerHTML = html || '';
    return (d.textContent || '').replace(/\s+/g, ' ').trim();
  }
  function preview(q, n) {
    const s = stripHtml(q.stemHtml || q.stem || '');
    const max = n || 118;
    return s.length > max ? s.slice(0, max) + '…' : s;
  }
  function normFill(s) {
    let x = String(s == null ? '' : s).normalize('NFKC').trim().toLowerCase();
    x = x.replace(/[`"'“”‘’]/g, '');
    x = x.replace(/（/g, '(').replace(/）/g, ')').replace(/，/g, ',').replace(/；/g, ';').replace(/、/g, ',');
    x = x.replace(/\s+/g, '');
    if (x.length > 1) x = x.replace(/[。;；,，]+$/g, '');
    return x;
  }
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
  }
  function go(path) {
    const target = '#/' + String(path).replace(/^#?\/?/, '');
    if (location.hash === target) render();
    else location.hash = target;
  }
  function parseRoute() {
    const raw = location.hash.replace(/^#\/?/, '');
    const qi = raw.indexOf('?');
    const path = (qi >= 0 ? raw.slice(0, qi) : raw).replace(/\/+$/, '');
    const parts = path.split('/').filter(Boolean).map(p => decodeURIComponent(p));
    if (!parts.length) return { name: 'home' };
    if (parts[0] === 'bank') return { name: 'bank', tab: ['new', 'orig', 'alg', 'lab'].includes(parts[1]) ? parts[1] : 'new' };
    if (parts[0] === 'q') return { name: 'q', id: parts.slice(1).join('/') };
    if (parts[0] === 'topics') return { name: 'topics' };
    if (parts[0] === 'topic') return { name: 'topic', id: parts.slice(1).join('/') };
    if (parts[0] === 'notes') return { name: 'notes' };
    if (parts[0] === 'note') return { name: 'note', id: parts.slice(1).join('/') };
    if (parts[0] === 'me') return { name: 'me' };
    if (parts[0] === 'lab') return { name: 'lab' };
    if (parts[0] === 'diagnose') return { name: 'diagnose' };
    if (parts[0] === 'review') return { name: 'review' };
    if (parts[0] === 'must') return { name: 'must' };
    if (parts[0] === 'paper') return { name: 'paper' };
    return { name: 'unknown' };
  }

  function qResult(id) { return state.answered[id] ? state.answered[id].result : ''; }
  function isFav(id) { return state.fav.includes(id); }
  function recordResult(id, result, extra) {
    const first = !state.answered[id];
    state.answered[id] = Object.assign({ result: result, ts: Date.now() }, extra || {});
    const today = todayStr();
    if (state.daily.date !== today) state.daily = { date: today, attempts: 0 };
    state.daily.attempts += 1;
    state.last = id;
    saveState();
    return first;
  }
  function toggleFav(id) {
    const i = state.fav.indexOf(id);
    if (i >= 0) { state.fav.splice(i, 1); toast('已取消收藏'); }
    else { state.fav.push(id); toast('已收藏，可在「我的」查看'); }
    saveState();
  }
  function markTopicRead(id) {
    if (!state.readTopics.includes(id)) { state.readTopics.push(id); saveState(); }
  }
  function markNoteRead(id) {
    if (!state.readNotes.includes(id)) { state.readNotes.push(id); saveState(); }
  }
  function stats() {
    let done = 0, right = 0, wrong = 0;
    ALL_QS.forEach(q => {
      const r = qResult(q.id);
      if (r) { done++; if (r === 'right') right++; else wrong++; }
    });
    return {
      done: done, right: right, wrong: wrong, left: ALL_QS.length - done,
      acc: done ? Math.round(right / done * 100) : 0,
      fav: state.fav.length,
      topicsRead: state.readTopics.length,
      notesRead: state.readNotes.length
    };
  }
  function firstUnanswered() {
    return ORIG_QS.find(q => !state.answered[q.id]) || NEW_QS.find(q => !state.answered[q.id]) || null;
  }
  function dueQuestions() {
    const now = Date.now();
    return ALL_QS.filter(q => {
      const rec = state.answered[q.id];
      if (!rec) return false;
      const days = rec.result === 'wrong' ? 1 : 7;
      return now - (rec.ts || 0) >= days * 86400000;
    }).sort((a, b) => (state.answered[a.id].ts || 0) - (state.answered[b.id].ts || 0));
  }
  function mergeStates(cur, incoming) {
    const out = cleanState(cur);
    const b = cleanState(incoming);
    Object.keys(b.answered).forEach(id => {
      const x = b.answered[id], y = out.answered[id];
      if (!y || (x.ts || 0) >= (y.ts || 0)) out.answered[id] = x;
    });
    out.fav = Array.from(new Set(out.fav.concat(b.fav)));
    out.readTopics = Array.from(new Set(out.readTopics.concat(b.readTopics)));
    out.readNotes = Array.from(new Set(out.readNotes.concat(b.readNotes)));
    Object.keys(b.notes || {}).forEach(id => {
      if (!out.notes[id] || (b.notes[id] || '').length > (out.notes[id] || '').length) out.notes[id] = b.notes[id];
    });
    if (b.diagnose && (!out.diagnose || (b.diagnose.ts || 0) > (out.diagnose.ts || 0))) out.diagnose = b.diagnose;
    if (b.daily.date > out.daily.date) out.daily = b.daily;
    else if (b.daily.date === out.daily.date) out.daily.attempts = Math.max(out.daily.attempts, b.daily.attempts);
    if (!out.last && b.last) out.last = b.last;
    return out;
  }
  function nextQuestion(q) {
    const list = q.bank === 'orig' ? ORIG_QS : (q.bank === 'alg' ? ALG_QS : (q.bank === 'lab' ? LAB_QS : NEW_QS));
    const i = list.findIndex(x => x.id === q.id);
    if (i < 0 || !list.length) return null;
    return list[(i + 1) % list.length];
  }
  function diffDots(n) {
    n = Math.max(1, Math.min(3, Number(n) || 1));
    let s = '';
    for (let i = 1; i <= 3; i++) s += '<i class="' + (i <= n ? 'on' : '') + '"></i>';
    return '<span class="diff" title="难度 ' + n + '/3" aria-label="难度 ' + n + '/3">' + s + '</span>';
  }
  function bankLabel(q) { return q.bank === 'orig' ? '原卷' : '新题'; }

  /* ---------------- topbar & nav ---------------- */
  function brandHtml() {
    return '<a class="brand" href="#/" aria-label="C Sprint 首页">' +
      '<span class="brand-mark" aria-hidden="true">C<i>_</i></span>' +
      '<span class="brand-text"><b>C Sprint</b><small>期末 · 蓝桥 · 实验室</small></span></a>';
  }
  function renderTopbar(route) {
    let html;
    if (route.name === 'q') {
      const q = QMAP.get(route.id);
      if (q) {
        const isAlg = q.bank === 'alg';
        const isLab = q.bank === 'lab';
        const isMod = isAlg || isLab;
        const title = q.bank === 'orig' ? ('第 ' + q.no + ' 题 · ' + q.style) : (isMod ? (q.moduleLabel + ' · ' + q.style) : (q.style + ' · ' + q.group));
        const backTo = q.bank === 'orig' ? 'bank/orig' : (isAlg ? 'bank/alg' : (isLab ? 'bank/lab' : 'bank/new'));
        html = '<div class="topbar-in detail"><button class="back-btn" type="button" data-back="' + backTo + '" aria-label="返回">' + I.back + '</button>' +
          '<div class="top-title"><small>' + (q.bank === 'orig' ? '原卷 30 题' : (isAlg ? '算法题库' : (isLab ? '基础综合' : '新题库'))) + '</small><b>' + esc(title) + '</b></div>' +
          '<span class="top-chip">' + esc(isAlg ? '原创仿真题' : (isLab ? '原创变式' : (q.chapter === 9 ? '蓝桥进阶' : chapterLabel(q.chapter)))) + '</span></div>';
      } else html = defaultTop();
    } else if (route.name === 'topic') {
      const t = TMAP.get(route.id);
      if (t) html = '<div class="topbar-in detail"><button class="back-btn" type="button" data-back="topics" aria-label="返回精讲">' + I.back + '</button>' +
        '<div class="top-title"><small>精讲卡 · ' + esc(chapterLabel(t.chapter)) + '</small><b>' + esc(t.title) + '</b></div>' +
        '<span class="top-chip">已读</span></div>';
      else html = defaultTop();
    } else if (route.name === 'note') {
      const n = NMAP.get(route.id);
      if (n) html = '<div class="topbar-in detail"><button class="back-btn" type="button" data-back="notes" aria-label="返回复习资料">' + I.back + '</button>' +
        '<div class="top-title"><small>复习资料 · ' + esc(n.label) + '</small><b>' + esc(n.title) + '</b></div>' +
        '<span class="top-chip">约 ' + n.minutes + ' 分钟</span></div>';
      else html = defaultTop();
    } else if (route.name === 'lab') {
      html = '<div class="topbar-in detail"><button class="back-btn" type="button" data-back="" aria-label="返回首页">' + I.back + '</button>' +
        '<div class="top-title"><small>代码演练场</small><b>C 代码演练场</b></div>' +
        '<span class="top-chip">本地运行</span></div>';
    } else if (route.name === 'diagnose') {
      html = '<div class="topbar-in detail"><button class="back-btn" type="button" data-back="" aria-label="返回首页">' + I.back + '</button>' +
        '<div class="top-title"><small>基础概念诊断</small><b>基础诊断 · 16 题</b></div>' +
        '<span class="top-chip">不计入进度</span></div>';
    } else if (route.name === 'review') {
      html = '<div class="topbar-in detail"><button class="back-btn" type="button" data-back="me" aria-label="返回我的">' + I.back + '</button>' +
        '<div class="top-title"><small>间隔复习</small><b>今日复习队列</b></div>' +
        '<span class="top-chip">' + dueQuestions().length + ' 题到期</span></div>';
    } else if (route.name === 'must') {
      const md = MUST_QS.filter(q => state.answered[q.id]).length;
      html = '<div class="topbar-in detail"><button class="back-btn" type="button" data-back="me" aria-label="返回我的">' + I.back + '</button>' +
        '<div class="top-title"><small>名校课程 / 实验室准入</small><b>准入必做清单</b></div>' +
        '<span class="top-chip">' + md + ' / ' + MUST_QS.length + '</span></div>';
    } else if (route.name === 'paper') {
      html = '<div class="topbar-in detail"><button class="back-btn" type="button" data-back="" aria-label="返回首页">' + I.back + '</button>' +
        '<div class="top-title"><small>组卷模拟</small><b>自己组一套卷</b></div>' +
        '<span class="top-chip">不计入进度</span></div>';
    } else html = defaultTop();
    topbar.innerHTML = html;
  }
  function defaultTop() {
    return '<div class="topbar-in">' + brandHtml() + '<span class="top-chip">今日 ' + todayCount() + ' 题</span></div>';
  }
  const NAV = [
    { key: 'home', href: '#/', label: '首页', icon: I.home },
    { key: 'bank', href: '#/bank/new', label: '题库', icon: I.bank },
    { key: 'topics', href: '#/topics', label: '精讲', icon: I.topics },
    { key: 'notes', href: '#/notes', label: '复习', icon: I.notes },
    { key: 'me', href: '#/me', label: '我的', icon: I.me }
  ];
  function activeNav(route) {
    if (route.name === 'q') return 'bank';
    if (route.name === 'topic') return 'topics';
    if (route.name === 'note') return 'notes';
    if (route.name === 'review' || route.name === 'must') return 'me';
    if (['bank', 'topics', 'notes', 'me'].includes(route.name)) return route.name;
    if (route.name === 'paper') return 'home';
    return 'home';
  }
  function renderNav(active) {
    bottomnav.innerHTML = NAV.map(item =>
      '<a class="nav-item' + (item.key === active ? ' active' : '') + '" href="' + item.href + '"' + (item.key === active ? ' aria-current="page"' : '') + '>' + item.icon + '<span>' + item.label + '</span></a>'
    ).join('');
  }

  /* ---------------- Basic concept diagnosis ---------------- */
  function dxStats(dg) {
    const answers = dg && dg.answers ? dg.answers : {};
    return [1, 2, 3, 4, 5, 6, 7, 8].map(function (ch) {
      const qs = DIAG_QS.filter(q => q.chapter === ch);
      const total = qs.length;
      const correct = qs.filter(q => answers[q.id] === q.answer_index).length;
      const level = correct === total ? '掌握' : (correct === 0 ? '薄弱' : '模糊');
      return { ch: ch, total: total, correct: correct, level: level, cls: correct === total ? 'ok' : (correct === 0 ? 'bad' : 'mid') };
    });
  }
  function dxOverview(dg) {
    const st = dxStats(dg);
    const correct = st.reduce((a, b) => a + b.correct, 0);
    const total = st.reduce((a, b) => a + b.total, 0);
    return { stats: st, correct: correct, total: total, weak: st.filter(s => s.correct < s.total) };
  }
  function dxBanner() {
    const dg = state.diagnose;
    if (dg) {
      const ov = dxOverview(dg);
      const weak = ov.weak.length ? ('待补：' + ov.weak.map(s => '第' + s.ch + '章').join('、')) : '8 章全部掌握';
      return '<a class="dx-entry" href="#/diagnose"><span class="dx-entry-ico">✓</span><span class="dx-entry-text"><b>上次基础诊断：' + ov.correct + ' / ' + ov.total + '</b><small>' + esc(weak) + ' · 点击查看报告或重新诊断</small></span><span class="dx-entry-go">看报告 →</span></a>';
    }
    return '<a class="dx-entry" href="#/diagnose"><span class="dx-entry-ico">?</span><span class="dx-entry-text"><b>基础概念诊断 · 16 题</b><small>8 章 × 2 题，约 6 分钟；自动生成章节弱项报告与精讲/讲义直达</small></span><span class="dx-entry-go">开始 →</span></a>';
  }
  function algBanner() {
    return '<a class="dx-entry alg-entry" href="#/bank/alg"><span class="dx-entry-ico">A</span><span class="dx-entry-text"><b>算法题库 · ' + ALG_QS.length + ' 题（首批）</b><small>蓝桥 C/C++ 方向：' + ALG_MODULES.length + ' 个模块 × 2 题，题意/思路/复杂度/C17 参考代码；原创仿真题 + 外部真题入口</small></span><span class="dx-entry-go">去刷 →</span></a>';
  }
  function labBanner() {
    return '<a class="dx-entry labx-entry" href="#/bank/lab"><span class="dx-entry-ico">L</span><span class="dx-entry-text"><b>基础综合 · ' + LAB_QS.length + ' 题（以题带学）</b><small>输入输出 / 分支 / 循环 / 函数递归 / 指针 / 字符串 / 数组 / 结构体 / 矩阵 / Debug，按公开基础题型改写的原创变式</small></span><span class="dx-entry-go">去刷 →</span></a>';
  }
  function viewDxIntro() {
    const dg = state.diagnose;
    const ov = dg ? dxOverview(dg) : null;
    const last = ov ? '<section class="panel dx-last"><div class="progress-top"><div class="pt-main"><b>上次诊断：' + ov.correct + ' / ' + ov.total + '</b><small>' + esc(dg.date || '') + ' · ' + (ov.weak.length ? '待补：' + ov.weak.map(s => '第' + s.ch + '章').join('、') : '8 章全部掌握') + '</small></div><div class="progress-num">' + Math.round(ov.correct / ov.total * 100) + '<small>%</small></div></div><div class="dx-actions"><button class="btn ghost small" type="button" data-action="dx-view-last">查看上次报告</button><button class="btn primary small" type="button" data-action="dx-start">重新诊断</button></div></section>' : '';
    return '<div class="view">' +
      '<section class="page-head"><p class="eyebrow">基础诊断</p><h1>16 题，测出哪章虚</h1><p class="lead">覆盖第 1～8 章，每章 2 道基础概念题。不查资料、不看解析，不会可以跳过；做完统一给章节报告，并直达对应精讲卡与讲义。</p></section>' +
      last +
      '<section class="panel dx-intro"><h3>诊断规则</h3><ul class="about-list"><li><b>题量：</b>16 道单选题，每章 2 题，约 6 分钟。</li><li><b>结果：</b>每章 2/2 为“掌握”，1/2 为“模糊”，0/2 为“薄弱”。</li><li><b>不计入：</b>诊断成绩单独保存，不污染刷题进度与错题本。</li><li><b>限时模式：</b>点“限时 8 分钟小测”，倒计时结束自动交卷；普通模式不限时。</li><li><b>怎么用：</b>薄弱章先看精讲卡再读讲义，然后去题库做对应考点的两组变式题；过 3～7 天重新诊断一次。</li></ul><div class="dx-actions"><button class="btn primary" type="button" data-action="dx-start">开始基础诊断（16 题）</button><button class="btn accent" type="button" data-action="dx-start-timed">限时 8 分钟小测</button><a class="btn ghost" href="#/bank/orig">先做原卷 30 题</a></div></section>' +
      '<p class="footer-note">诊断只测基础概念，不替代编程与调试训练；真编译与报错诊所请去「代码演练场」。</p>' +
    '</div>';
  }
  function viewDxQuiz() {
    const idx = Math.max(0, Math.min(DIAG_QS.length - 1, ui.dx.index));
    const q = DIAG_QS[idx];
    if (!q) return viewDxIntro();
    const sel = ui.dx.answers[q.id];
    const last = idx === DIAG_QS.length - 1;
    const opts = (q.options || []).map((o, i) =>
      '<button class="opt' + (sel === i ? ' selected' : '') + '" type="button" data-action="dx-select" data-dx-opt="' + i + '"><span class="opt-key">' + 'ABCD'[i] + '</span><span class="opt-text">' + (q.optionsHtml && q.optionsHtml[i] ? q.optionsHtml[i] : esc(o)) + '</span></button>'
    ).join('');
    return '<div class="view dx-view">' +
      '<section class="page-head"><p class="eyebrow">基础诊断 · 第 ' + (idx + 1) + ' / ' + DIAG_QS.length + ' 题</p><h1>先测再补</h1><p class="lead">不查资料、不看解析；不会可选“跳过”。全部做完后统一出章节报告。</p></section>' +
      (ui.dx.timed && ui.dx.deadline ? '<div class="dx-timer" id="dx-timer" role="timer" aria-live="off">剩余 --:--</div>' : '') +
      '<div class="bar"><i style="width:' + Math.round((idx + 1) / DIAG_QS.length * 100) + '%"></i></div>' +
      '<div class="detail-meta" style="margin:12px 0 10px"><span class="pill chapter">' + esc(chapterLabel(q.chapter)) + '</span><span class="pill style">' + esc(q.style) + '</span><span class="pill">考点 ' + esc(q.group) + '</span></div>' +
      '<section class="panel q-panel"><div class="q-stem">' + (q.stemHtml || esc(q.stem || '')) + '</div></section>' +
      '<div class="options" style="margin-top:10px" role="radiogroup" aria-label="选项">' + opts + '</div>' +
      '<div class="dx-nav">' +
        '<button class="btn ghost small" type="button" data-action="dx-prev"' + (idx === 0 ? ' disabled' : '') + '>← 上一题</button>' +
        '<button class="btn ghost small" type="button" data-action="dx-skip">不会，跳过</button>' +
        (last
          ? '<button class="btn primary" type="button" data-action="dx-finish"' + (sel == null ? ' disabled' : '') + '>查看诊断报告 →</button>'
          : '<button class="btn primary" type="button" data-action="dx-next"' + (sel == null ? ' disabled' : '') + '>下一题 →</button>') +
      '</div>' +
      '<p class="footer-note">诊断过程不显示对错；完成全部 16 题后统一解析。答错不会进入错题本，但报告会标出对应章节。</p>' +
    '</div>';
  }
  function viewDxReport(dg) {
    const ov = dxOverview(dg);
    const pct = Math.round(ov.correct / ov.total * 100);
    const weakNames = ov.weak.map(s => '第' + s.ch + '章').join('、');
    let advice;
    if (ov.correct === ov.total) advice = '16 题全对，基础概念很稳。去题库做同考点另一考法与限时混合练习，再进入蓝桥进阶。';
    else if (ov.correct >= 12) advice = '整体不错，但仍有章节需要回炉：' + weakNames + '。先看对应精讲卡，再做同组另一考法。';
    else if (ov.correct >= 8) advice = '基础框架已成形，但多个章节不够稳（' + weakNames + '）。建议按章节顺序重读精讲卡与讲义，并完成对应题。';
    else advice = '目前基础概念漏洞较多（' + weakNames + '）。先读方法卡和第 1～3 章讲义，配合精讲卡与题库基础题；暂不建议直接刷蓝桥进阶。';
    const rows = ov.stats.map(function (s) {
      const topic = TOPICS.find(t => t.chapter === s.ch);
      return '<div class="dx-ch-row ' + s.cls + '"><div class="dx-ch-top"><b>' + esc(chapterLabel(s.ch)) + '</b><span class="pill ' + (s.cls === 'ok' ? 'ok' : (s.cls === 'bad' ? 'bad' : 'warn')) + '">' + s.level + ' ' + s.correct + '/' + s.total + '</span></div><div class="bar"><i style="width:' + (s.total ? Math.round(s.correct / s.total * 100) : 0) + '%"></i></div><div class="dx-ch-links"><a href="#/topic/' + esc(topic ? topic.id : '') + '">看精讲 →</a><a href="#/note/ch' + s.ch + '">读第 ' + s.ch + ' 章讲义 →</a></div></div>';
    }).join('');
    const review = DIAG_QS.map(function (q, i) {
      const ans = dg.answers[q.id];
      const ok = ans === q.answer_index;
      const skipped = ans == null;
      const optText = function (k) { return stripHtml((q.optionsHtml || [])[k] || (q.options || [])[k] || ''); };
      const your = skipped ? '未作答' : ('ABCD'[ans] + '. ' + optText(ans));
      const right = 'ABCD'[q.answer_index] + '. ' + optText(q.answer_index);
      return '<details class="dx-review-item ' + (ok ? 'ok' : (skipped ? 'skip' : 'bad')) + '"><summary><span class="dx-num">' + (i + 1) + '</span><span class="pill chapter">' + esc(chapterLabel(q.chapter)) + '</span><span class="dx-rev-stem">' + esc(preview(q, 62)) + '</span><span class="dx-mark">' + (ok ? '✓ 正确' : (skipped ? '— 未答' : '✗ 错误')) + '</span></summary><div class="dx-rev-body"><p class="dx-line"><b>你的答案：</b>' + esc(your) + '</p><p class="dx-line"><b>正确答案：</b>' + esc(right) + '</p><div class="prose-sm">' + (q.explainHtml || '') + '</div><div class="dx-rev-links"><a class="btn ghost small" href="#/q/' + esc(q.id) + '">去题目页</a><a class="btn ghost small" href="#/topic/' + esc(q.group) + '">回精讲卡</a></div></div></details>';
    }).join('');
    return '<div class="view">' +
      '<section class="page-head"><p class="eyebrow">基础诊断报告</p><h1>你的章节掌握图</h1><p class="lead">诊断时间：' + esc(dg.date || '') + ' · 共 ' + ov.total + ' 题 · 每章 2 题（2/2 掌握，1/2 模糊，0/2 薄弱）</p></section>' +
      '<section class="panel dx-summary"><div class="dx-score"><b>' + ov.correct + '</b><span>/ ' + ov.total + '</span><i>' + pct + '%</i></div><div><h2>整体建议</h2><p>' + esc(advice) + '</p></div></section>' +
      '<h2 class="sec-title">章节掌握度</h2><section class="panel dx-chapters">' + rows + '</section>' +
      '<h2 class="sec-title">逐题解析 <span class="count">点开看解析</span></h2><div class="dx-review">' + review + '</div>' +
      '<div class="dx-actions"><button class="btn primary" type="button" data-action="dx-start">重新诊断</button><a class="btn ghost" href="#/bank/new">去题库练同类题</a><a class="btn ghost" href="#/me">看错题本</a></div>' +
      '<p class="footer-note">建议：薄弱章先回精讲卡 → 读对应讲义 → 做该考点 a、b 两题 → 3～7 天后重新诊断。诊断不计入刷题进度与错题本。</p>' +
    '</div>';
  }
  function stopDxTimer() {
    if (dxTimerId) { clearInterval(dxTimerId); dxTimerId = 0; }
  }
  function tickDxTimer() {
    if (ui.dx.phase !== 'quiz' || !ui.dx.timed || !ui.dx.deadline) { stopDxTimer(); return; }
    const remain = Math.max(0, ui.dx.deadline - Date.now());
    const sec = Math.ceil(remain / 1000);
    const el = document.getElementById('dx-timer');
    if (el) el.textContent = '剩余 ' + String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
    if (remain <= 0) {
      stopDxTimer();
      const route = parseRoute();
      if (route.name === 'diagnose' && ui.dx.phase === 'quiz') { toast('时间到，自动交卷'); finishDiagnose(); }
    }
  }
  function startDxTimer() {
    stopDxTimer();
    if (ui.dx.phase !== 'quiz' || !ui.dx.timed || !ui.dx.deadline) return;
    tickDxTimer();
    if (ui.dx.deadline > Date.now()) dxTimerId = setInterval(tickDxTimer, 500);
  }
  function finishDiagnose() {
    const answers = {};
    DIAG_QS.forEach(function (q) {
      const a = ui.dx.answers[q.id];
      if (typeof a === 'number' && a >= 0 && a < (q.options || []).length) answers[q.id] = a;
    });
    const wasTimed = !!ui.dx.timed;
    stopDxTimer();
    state.diagnose = { date: todayStr(), ts: Date.now(), answers: answers, timed: wasTimed };
    saveState();
    ui.dx.phase = 'report';
    ui.dx.index = 0;
    ui.dx.timed = false;
    ui.dx.deadline = 0;
    render();
  }

  /* ---------------- Home ---------------- */
  function viewHome() {
    const st = stats();
    const meta = DATA.meta;
    const pct = Math.round(st.done / ALL_QS.length * 100);
    const nextQ = state.last && QMAP.get(state.last) ? QMAP.get(state.last) : firstUnanswered();
    const continueHref = nextQ ? '#/q/' + nextQ.id : '#/bank/new';
    const continueLabel = state.last && QMAP.get(state.last) ? '继续上次：' + (nextQ.bank === 'orig' ? '原卷第 ' + nextQ.no + ' 题' : '新题 ' + nextQ.group) : (nextQ ? '从原卷开始诊断' : '浏览题库');
    const heroCta = st.done === 0
      ? '<a class="btn primary" href="#/bank/orig">开始原卷诊断' + I.arrow + '</a><a class="btn ghost" href="#/topics">先看精讲卡</a>'
      : '<a class="btn primary" href="' + continueHref + '">' + esc(continueLabel) + I.arrow + '</a><a class="btn ghost" href="#/me">看错题本</a>';

    return '<div class="view">' +
      '<section class="hero">' +
        '<p class="kicker">C SPRINT ' + esc(meta.version) + ' · 期末 × 蓝桥 × 实验室</p>' +
        '<h1>把 C 语言练成<br><em>肌肉记忆</em></h1>' +
        '<p class="hero-lead">期末 1～8.2 章打底，蓝桥杯 C/C++ 赛道进阶，实验室工程功底收尾。一套能刷、能读、能查、能离线带走的 C 语言手册。</p>' +
        '<div class="hero-actions">' + heroCta + '</div>' +
        '<div class="hero-metrics">' +
          '<div><b>' + meta.stats.totalQuestions + '</b><span>道题 · 新题 ' + meta.stats.newTotal + ' + 原卷 ' + meta.stats.orig + ' + 算法 ' + meta.stats.alg + ' + 基础 ' + meta.stats.lab + '</span></div>' +
          '<div><b>' + meta.stats.topics + '</b><span>张考点精讲卡</span></div>' +
          '<div><b>' + meta.stats.notes + '</b><span>份系统复习资料</span></div>' +
        '</div>' +
      '</section>' +

      '<section class="panel progress-panel">' +
        '<div class="progress-top"><div class="pt-main"><b>' + (st.done ? '刷题进度' : '先摸底，再针对性补洞') + '</b>' +
          '<small>' + (st.done ? '已做 ' + st.done + ' 题 · 正确率 ' + st.acc + '%' : '建议先限时做原卷 30 题，错哪类就回哪张精讲卡') + '</small></div>' +
          '<div class="progress-num">' + pct + '<small>%</small></div></div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
        '<div class="progress-foot"><span>今日已练 <b>' + todayCount() + '</b> 题 · 错题 <b>' + st.wrong + '</b> · 收藏 <b>' + st.fav + '</b></span>' +
          '<span class="link-row"><a class="pill-btn" href="' + continueHref + '">' + (st.done ? '继续刷题' : '开始摸底') + '</a><a class="pill-btn" href="#/review">今日复习 ' + dueQuestions().length + '</a><a class="pill-btn" href="#/must">准入 ' + MUST_QS.filter(q => state.answered[q.id]).length + '/' + MUST_QS.length + '</a><a class="pill-btn" href="#/me">错题本</a></span></div>' +
      '</section>' +
      dxBanner() + algBanner() + labBanner() +

      '<section class="section">' +
        '<div class="section-head"><h2>三条主线，一套体系</h2><span>目标不同，底层能力相同</span></div>' +
        '<div class="track-grid">' +
          '<article class="track"><span class="t-tag">01 · 期末冲刺</span><h3>先把分拿稳</h3><p>紧扣第 1～8.2 章，把老师爱考的选择、读程序、改错、编程拆成固定动作。</p>' +
            '<ul><li>原卷 30 题逐题推导 + 瑕疵标注</li><li>47 个考点 × 2 种考法</li><li>读程序六步追踪、编程检查清单</li></ul><a class="t-link" href="#/bank/orig">进入原卷诊断 →</a></article>' +
          '<article class="track warm"><span class="t-tag">02 · 蓝桥杯 C/C++</span><h3>从语法到得分</h3><p>按 B 组基础主线补算法工具：枚举、排序、前缀和、二分、DFS/BFS、贪心、DP、数论。</p>' +
            '<ul><li>10 道蓝桥进阶变式题（选做）</li><li>复杂度—数据规模对照表</li><li>暴力保底、对拍、16 周计划</li></ul><a class="t-link" href="#/note/contest">打开蓝桥专项 →</a></article>' +
          '<article class="track deep"><span class="t-tag">03 · 精通与实验室</span><h3>写出可靠的 C</h3><p>理解指针、内存、结构体、文件与编译链接，能定位段错误，能独立写小工具。</p>' +
            '<ul><li>8.3 以后与第 9～12 章地图</li><li>UB、ASan/UBSan、调试器</li><li>C17/C23 与现代工程习惯</li></ul><a class="t-link" href="#/note/ext">查看扩展地图 →</a></article>' +
        '</div>' +
      '</section>' +

      '<section class="section">' +
        '<div class="section-head"><h2>零基础到蓝桥杯</h2><a href="#/note/plan">完整路线与时间分配 →</a></div>' +
        '<div class="roadmap">' +
          '<div class="road-item"><div class="road-dot">0</div><div class="road-main"><h3>起步 <small>第 1～2 周</small></h3><p>第 1～4 章：程序结构、数据类型、输入输出、选择。能独立写分段函数、闰年、简单计算器。</p></div></div>' +
          '<div class="road-item"><div class="road-dot">1</div><div class="road-main"><h3>核心 <small>第 3～5 周</small></h3><p>循环、数组、字符串、函数、递归、static。能写素数、排序、二分查找、字符串统计。</p></div></div>' +
          '<div class="road-item"><div class="road-dot">2</div><div class="road-main"><h3>指针 <small>第 6 周</small></h3><p>第 8.1～8.2 节：地址、解引用、指针作函数参数。能写对 swap、maxmin、数组修改函数。</p></div></div>' +
          '<div class="road-item"><div class="road-dot">3</div><div class="road-main"><h3>竞赛入门 <small>第 7～10 周</small></h3><p>复杂度、模拟、排序、前缀和/差分、双指针、二分、DFS/BFS、贪心、简单 DP、数论。</p></div></div>' +
          '<div class="road-item"><div class="road-dot">4</div><div class="road-main"><h3>强化与实验室 <small>第 11 周起</small></h3><p>背包/LIS/并查集/图论/字符串，近 5 年真题限时；同时补结构体、文件、多文件、调试与测试。</p></div></div>' +
        '</div>' +
      '</section>' +

      '<section class="section">' +
        '<div class="section-head"><h2>快捷入口</h2><span>按当前任务直接进</span></div>' +
        '<div class="quick-grid">' +
          '<a class="quick-card" href="#/bank/orig"><span class="q-ico">' + I.play + '</span><b>原卷 30 题</b><span>限时摸底 · 逐题解析 · 特殊标记</span></a>' +
          '<a class="quick-card" href="#/bank/new"><span class="q-ico">' + I.bolt + '</span><b>新题库 104 题</b><span>94 道同考点变式 + 10 道蓝桥进阶</span></a>' +
          '<a class="quick-card" href="#/topics"><span class="q-ico">' + I.topics + '</span><b>精讲卡 50 张</b><span>一句话理解 · 代码 · 易错 · 考法</span></a>' +
          '<a class="quick-card" href="#/notes"><span class="q-ico">' + I.lab + '</span><b>详细讲义 ' + NOTES.length + ' 份</b><span>第 1～8 章 + 蓝桥 + 标准库 + 嵌入式 + 拓展</span></a>' +
          '<a class="quick-card paper-entry" href="#/paper"><span class="q-ico">' + I.play + '</span><b>组卷模拟 · 自己组一套卷</b><span>单选/判断/填空随机抽题 · 15～60 分钟倒计时 · 自动评分与逐题解析</span></a>' +
          '<a class="quick-card lab-entry" href="#/lab"><span class="q-ico">' + I.terminal + '</span><span class="lab-entry-text"><b>代码演练场 · Clang 真编译</b><span>真 Clang 21 编译（首次约 23MB）+ 离线极速 JSCPP；本地 Web Worker 执行，代码不上传</span></span><span class="lab-entry-go">进入 →</span></a>' +
        '</div>' +
      '</section>' +

      '<section class="section panel note-panel">' +
        '<h3>怎么用，效率最高</h3>' +
        '<p><b>先做题暴露问题，再回讲义补洞，最后用同考点另一考法验证。</b>每个考点组有 a、b 两题，通常是“概念/单选”配“读程序/编程”。</p>' +
        '<ul><li>做错的题自动进错题本；答对不等于掌握，能口述规则才算。</li><li>精讲卡按“一句话理解 → 代码 → 易错点 → 常见考法”组织，零基础可直接读。</li><li>蓝桥进阶 10 题标为选做，不混入期末核心范围；8.3 以后内容只放在「复习 → 扩展地图」。</li><li>答案按标准 C 推导，原卷答案非官方；有老师标准答案时以老师为准。</li></ul>' +
        '<p style="margin-top:10px"><a class="text-btn" href="#/note/bridge">从零基础到 C 熟练：基础衔接路线 →</a><br><a class="text-btn" href="#/note/plan">读完整总纲与阶段计划 →</a></p>' +
      '</section>' +

      '<p class="footer-note"><b>C Sprint v' + esc(meta.version) + '</b> · 更新 ' + esc(meta.updated) + ' · 全站正文约 ' + fmt(meta.stats.bodyChars) + ' 字符（汉字 ' + fmt(meta.stats.hanChars) + '；已取消 20 万字硬上限，仅统计）。学习用资料，原卷版权归原作者；详见 <a href="#/note/sources">来源与校订说明</a>。</p>' +
    '</div>';
  }

  /* ---------------- Bank ---------------- */
  function bankQuestions(tab) { return tab === 'orig' ? ORIG_QS : (tab === 'alg' ? ALG_QS : (tab === 'lab' ? LAB_QS : NEW_QS)); }
  function filterQuestions(tab) {
    const f = filters[tab];
    return bankQuestions(tab).filter(q => {
      if (tab === 'alg' || tab === 'lab') {
        if (f.module !== 'all' && q.module !== f.module) return false;
      } else if (f.chapter !== 'all' && String(q.chapter) !== f.chapter) return false;
      if (f.style !== 'all' && q.style !== f.style) return false;
      if (f.status === 'unanswered' && state.answered[q.id]) return false;
      if (f.status === 'wrong' && qResult(q.id) !== 'wrong') return false;
      if (f.status === 'done' && !state.answered[q.id]) return false;
      if (f.status === 'fav' && !isFav(q.id)) return false;
      if (f.q && f.q.trim()) {
        const term = f.q.trim().toLowerCase();
        const hay = [q.stem, q.answer || '', q.explain || '', q.pitfall || '', q.style || '', q.moduleLabel || '', q.group || '', q.topic || '', (q.options || []).join(' ')].join(' ').toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }
  function styleList(tab) {
    const order = tab === 'orig' ? ['单选', '填空', '读程序', '编程']
      : (tab === 'alg' ? ['编程', '读程序', '单选', '填空', '程序填空']
      : (tab === 'lab' ? ['判断', '单选', '编程', '改错', '读程序', '程序填空'] : ['单选', '读程序', '填空', '改错', '编程', '程序填空']));
    const present = new Set(bankQuestions(tab).map(q => q.style));
    return order.filter(s => present.has(s));
  }
  function chapterCounts(tab) {
    const m = new Map();
    bankQuestions(tab).forEach(q => m.set(String(q.chapter), (m.get(String(q.chapter)) || 0) + 1));
    return m;
  }
  function questionCard(q) {
    const rec = state.answered[q.id];
    const cls = rec ? (rec.result === 'right' ? ' is-right' : ' is-wrong') : '';
    const isAlg = q.bank === 'alg';
    const isLab = q.bank === 'lab';
    const isModule = isAlg || isLab;
    const chapterCls = (q.chapter === 9 || isModule) ? 'pill extra' : 'pill chapter';
    const chapterText = isModule ? q.moduleLabel : chapterLabel(q.chapter);
    const flags = (q.bank === 'orig' && ORIG_FLAGS[q.no] ? '<span class="pill warn">' + esc(ORIG_FLAGS[q.no]) + '</span>' : (isAlg ? '<span class="pill">仿真题 · 非原题</span>' : (isLab ? '<span class="pill">基础变式</span>' : ''))) + (MUST_IDS.includes(q.id) ? '<span class="pill gold">准入必做</span>' : '');
    const status = rec ? '<span class="status-badge ' + rec.result + '">' + (rec.result === 'right' ? '已做对' : '做错了') + '</span>' : '<span class="status-badge todo">未做</span>';
    const titlePrefix = q.bank === 'orig' ? '<b>第 ' + q.no + ' 题</b> · ' : '';
    const sibQ = q.sibling ? QMAP.get(q.sibling) : null;
    const subline = q.bank === 'orig'
      ? esc(q.score || '') + ' · 考点 ' + esc(q.topic || '')
      : (isAlg ? '模块 ' + esc(q.moduleLabel) + ' · 原创改写，参考代码已核对'
      : (isLab ? '模块 ' + esc(q.moduleLabel) + ' · 基础原创变式' : '考点 ' + esc(q.group) + ' · 另一考法：' + (sibQ ? esc(sibQ.style) : '—')));
    return '<article class="qcard' + cls + '">' +
      '<button class="qcard-hit" type="button" data-go="q/' + esc(q.id) + '" aria-label="打开' + (q.bank === 'orig' ? '原卷第 ' + q.no + ' 题' : (isModule ? (isAlg ? '算法题 ' : '基础题 ') + esc(q.moduleLabel) : '新题 ' + esc(q.group))) + '"></button>' +
      '<div class="qcard-top"><span class="' + chapterCls + '">' + esc(chapterText) + '</span><span class="pill style">' + esc(q.style) + '</span>' + flags + diffDots(q.difficulty) + '</div>' +
      '<h3 class="q-title">' + titlePrefix + esc(preview(q, 110)) + '</h3>' +
      '<div class="qcard-bottom">' + status + '<span>' + subline + '</span></div>' +
      '<button class="fav-btn' + (isFav(q.id) ? ' active' : '') + '" type="button" data-fav="' + esc(q.id) + '" aria-label="' + (isFav(q.id) ? '取消收藏' : '收藏') + '" aria-pressed="' + (isFav(q.id) ? 'true' : 'false') + '">' + I.star + '</button>' +
    '</article>';
  }
  function viewBank(tab) {
    if (!['new', 'orig', 'alg', 'lab'].includes(tab)) tab = 'new';
    const isAlg = tab === 'alg';
    const isLab = tab === 'lab';
    const isMod = isAlg || isLab;
    const mods = isAlg ? ALG_MODULES : LAB_MODULES;
    const list = bankQuestions(tab);
    const f = filters[tab];
    const shown = filterQuestions(tab);
    const done = list.filter(q => state.answered[q.id]).length;
    const right = list.filter(q => qResult(q.id) === 'right').length;
    const wrong = list.filter(q => qResult(q.id) === 'wrong').length;
    const pct = list.length ? Math.round(done / list.length * 100) : 0;

    let firstOpts;
    if (isMod) {
      const mc = {};
      list.forEach(q => { mc[q.module] = (mc[q.module] || 0) + 1; });
      firstOpts = ['<option value="all">全部模块（' + list.length + '）</option>'].concat(mods.map(m =>
        '<option value="' + esc(m.id) + '"' + (f.module === m.id ? ' selected' : '') + '>' + esc(m.name) + '（' + (mc[m.id] || 0) + '）</option>'));
    } else {
      const cc = chapterCounts(tab);
      firstOpts = ['<option value="all">全部章节（' + list.length + '）</option>'];
      const chIds = tab === 'orig' ? [1, 2, 3, 4, 5, 6, 7, 8] : [1, 2, 3, 4, 5, 6, 7, 8, 9];
      chIds.forEach(id => {
        if (!cc.get(String(id))) return;
        firstOpts.push('<option value="' + id + '"' + (f.chapter === String(id) ? ' selected' : '') + '>' + (id === 9 ? '蓝桥进阶（选做）' : chapterLabel(id)) + '（' + cc.get(String(id)) + '）</option>');
      });
    }
    const firstFilter = isMod ? 'module' : 'chapter';
    const firstLabel = isMod ? '模块' : '章节';
    const styleOpts = ['<option value="all">全部题型</option>'].concat(styleList(tab).map(s =>
      '<option value="' + esc(s) + '"' + (f.style === s ? ' selected' : '') + '>' + esc(s) + '</option>'));
    const statusDefs = [['all', '全部'], ['unanswered', '未做'], ['wrong', '错题'], ['done', '已做'], ['fav', '收藏']];
    const chips = statusDefs.map(([val, label]) => {
      let n = 0;
      list.forEach(q => {
        if (val === 'all') n++;
        else if (val === 'unanswered' && !state.answered[q.id]) n++;
        else if (val === 'wrong' && qResult(q.id) === 'wrong') n++;
        else if (val === 'done' && state.answered[q.id]) n++;
        else if (val === 'fav' && isFav(q.id)) n++;
      });
      return '<button class="chip' + (f.status === val ? ' active' : '') + '" type="button" data-action="set-status" data-tab="' + tab + '" data-value="' + val + '">' + label + '<span class="n">' + n + '</span></button>';
    }).join('');

    const origNote = tab === 'orig'
      ? '<details class="orig-note"><summary>原卷说明与特殊标记</summary><div class="orig-note-body"><p>' + esc(DATA.meta.origNote) + '</p></div></details>'
      : '';
    const algNote = isAlg
      ? '<section class="ext-links"><div><b>真题入口（外部平台）</b><p>本站不复制版权题面；历年真题请到官方/题库平台做，再用下方仿真题补同类模板与代码。</p></div><div class="ext-btns"><a class="btn ghost small" target="_blank" rel="noopener" href="https://www.lanqiao.cn/">蓝桥云课 ↗</a><a class="btn ghost small" target="_blank" rel="noopener" href="https://www.dotcpp.com/">Dotcpp ↗</a><a class="btn ghost small" target="_blank" rel="noopener" href="https://www.luogu.com.cn/">洛谷 ↗</a></div></section>'
      : '';
    const labNote = isLab
      ? '<section class="ext-links"><div><b>基础综合 · 以题带学（原创变式）</b><p>按翁恺/PTA/CS50 等公开基础题型重新命题：输入输出 → 分支 → 循环 → 函数递归 → 指针 → 数组/字符串 → 结构体/矩阵 → Debug 找错。不复制外部题面；每道题先独立写，再看参考代码自评，配合《基础衔接路线》使用。</p></div></section>'
      : '';

    const cards = shown.length
      ? shown.map(questionCard).join('')
      : '<div class="empty-state"><b>当前筛选下没有题目</b><p>换个' + (isMod ? '模块' : '章节') + '/题型/状态，或清空筛选重新看。</p><button class="btn ghost small" type="button" data-action="clear-filters" data-tab="' + tab + '">清空筛选</button></div>';

    const lead = isAlg
      ? '算法题库（蓝桥 C/C++ 方向）：首批 ' + ALG_QS.length + ' 道原创仿真题，覆盖 ' + ALG_MODULES.length + ' 个模块；每题含题意、样例、思路、复杂度、C17 参考代码与易错点。题目为原创改写，不是往年原题；真题入口见下方外部平台。'
      : (isLab
        ? '基础综合（以题带学）：' + LAB_QS.length + ' 道原创变式，覆盖 ' + LAB_MODULES.length + ' 个模块；按翁恺/PTA/CS50 等公开基础题型重新命题，从输入输出、分支、循环、函数递归、指针，到数组/字符串、结构体、矩阵与 Debug 找错。不复制外部题面。'
        : '新题库按 47 个考点组组织，每组两题考法不同；蓝桥进阶 10 题只作选做拓展。原卷 30 题保留原题号与特殊标记。');
    const progressLabel = tab === 'new' ? '新题库进度' : (tab === 'orig' ? '原卷进度' : (isAlg ? '算法题库进度' : '基础综合进度'));
    const suffix = tab === 'new' ? '（核心 94 + 蓝桥进阶 10）' : (tab === 'orig' ? '（原卷 30）' : (isAlg ? '（原创仿真题 · 非往年原题）' : '（基础原创变式 · 以题带学）'));
    const foot = isAlg
      ? '算法题建议：先独立写代码或口述思路，再看参考代码自评；参考代码可复制到「代码演练场」用 Clang 真编译运行。错题自动进入错题本；真题请走外部平台。'
      : (isLab
        ? '基础综合题建议：先独立写代码再看参考代码自评；卡住时只回《基础衔接路线》/精讲卡查对应规则，不要重看长课。参考代码可复制到代码演练场或本机 Dev-C++/VS 编译运行。'
        : '提示：做错自动进入错题本；每道题做完后都能跳转到「同考点另一考法」，两题都过才算真正掌握。');

    return '<div class="view bank-shell">' +
      '<section class="page-head"><p class="eyebrow">题库</p><h1>练会，而不是看懂</h1><p class="lead">' + esc(lead) + '</p></section>' +
      '<nav class="segmented" aria-label="题库切换">' +
        '<a class="seg' + (tab === 'new' ? ' active' : '') + '" href="#/bank/new"><b>新题库</b><span>' + NEW_QS.length + ' 题</span></a>' +
        '<a class="seg' + (tab === 'orig' ? ' active' : '') + '" href="#/bank/orig"><b>原卷</b><span>' + ORIG_QS.length + ' 题</span></a>' +
        '<a class="seg' + (tab === 'alg' ? ' active' : '') + '" href="#/bank/alg"><b>算法</b><span>' + ALG_QS.length + ' 题</span></a>' +
        '<a class="seg' + (tab === 'lab' ? ' active' : '') + '" href="#/bank/lab"><b>基础</b><span>' + LAB_QS.length + ' 题</span></a>' +
      '</nav>' +
      '<section class="panel progress-panel">' +
        '<div class="progress-top"><div class="pt-main"><b>' + progressLabel + '</b><small>已做 ' + done + ' / ' + list.length + ' 题' + (done ? ' · 正确率 ' + Math.round(right / done * 100) + '%' : '') + ' · 错题 ' + wrong + '</small></div>' +
          '<div class="progress-num">' + pct + '<small>%</small></div></div>' +
        '<div class="bar' + (tab !== 'new' ? ' accent' : '') + '"><i style="width:' + pct + '%"></i></div>' +
      '</section>' +
      origNote + algNote + labNote +
      '<section class="filter-panel" aria-label="筛选题目">' +
        '<div class="search-box" style="margin:0 0 9px">' + I.search + '<input id="bank-search" type="search" data-bank="' + tab + '" autocomplete="off" placeholder="搜题目、选项、解析、考点（如：指针、static、qsort）" value="' + esc(f.q || '') + '" aria-label="搜索题目"><button class="search-clear" id="bank-clear" type="button" data-action="clear-bank-search" data-bank="' + tab + '" aria-label="清空搜索"' + (f.q ? '' : ' hidden') + '>×</button></div>' +
        '<div class="filter-row">' +
          '<label class="field">' + firstLabel + '<select data-filter="' + firstFilter + '" data-bank="' + tab + '">' + firstOpts.join('') + '</select></label>' +
          '<label class="field">题型<select data-filter="style" data-bank="' + tab + '">' + styleOpts.join('') + '</select></label>' +
        '</div>' +
        '<div class="chip-scroll filter-status" aria-label="按状态筛选">' + chips + '</div>' +
      '</section>' +
      '<div class="list-caption"><span>显示 <b id="bank-count">' + shown.length + '</b> / ' + list.length + ' 题' + suffix + '</span><span class="link-row"><span id="bank-tip">点题卡进入作答</span><button class="pill-btn" type="button" data-action="random-question" data-tab="' + tab + '">随机一题</button></span></div>' +
      '<div class="qlist" id="bank-list">' + cards + '</div>' +
      '<p class="footer-note">' + foot + '</p>' +
    '</div>';
  }
  function updateBankList(tab) {
    const list = bankQuestions(tab);
    const shown = filterQuestions(tab);
    const isMod = tab === 'alg' || tab === 'lab';
    const el = document.getElementById('bank-list');
    if (!el) return;
    el.innerHTML = shown.length
      ? shown.map(questionCard).join('')
      : '<div class="empty-state"><b>当前筛选/搜索下没有题目</b><p>换个' + (isMod ? '模块' : '章节') + '/题型/状态/关键词，或清空筛选。</p><button class="btn ghost small" type="button" data-action="clear-filters" data-tab="' + tab + '">清空筛选</button></div>';
    const cnt = document.getElementById('bank-count');
    if (cnt) cnt.textContent = String(shown.length);
    const clr = document.getElementById('bank-clear');
    const inp = document.getElementById('bank-search');
    if (clr) clr.hidden = !(filters[tab].q || '');
    if (inp && inp.value !== filters[tab].q) inp.value = filters[tab].q || '';
    const tip = document.getElementById('bank-tip');
    if (tip) tip.textContent = filters[tab].q ? '搜索：' + shown.length + ' / ' + list.length + ' 题' : '点题卡进入作答';
  }

  /* ---------------- Question detail ---------------- */
  function viewQuestion(id) {
    const q = QMAP.get(id);
    if (!q) return notFoundView('题目不存在', 'bank/new');
    if (state.last !== id) { state.last = id; saveState(); }
    const rec = state.answered[id];
    const isAlgQ = q.bank === 'alg' || q.bank === 'lab';
    const isLabQ = q.bank === 'lab';
    const flags = q.bank === 'orig' && ORIG_FLAGS[q.no] ? '<span class="pill warn">' + esc(ORIG_FLAGS[q.no]) + '</span>' : (isAlgQ ? '<span class="pill">' + (isLabQ ? '基础原创变式 · 以题带学' : '原创仿真题 · 非往年原题') + '</span>' : '');
    const bankPill = q.bank === 'orig' ? '<span class="pill style">原卷 · 第 ' + q.no + ' 题</span>' : (isAlgQ ? '<span class="pill extra">' + (isLabQ ? '基础综合' : '算法题库') + '</span>' : '<span class="pill chapter">新题库</span>');
    const modulePill = isAlgQ
      ? '<span class="pill chapter">' + esc(q.moduleLabel) + '</span>'
      : '<span class="pill ' + (q.chapter === 9 ? 'extra' : 'chapter') + '">' + esc(chapterLabel(q.chapter)) + '</span>';
    const topicText = q.bank === 'orig' ? '考点 ' + esc(q.topic || '') : (isAlgQ ? '模块 ' + esc(q.moduleLabel) : '考点组 ' + esc(q.group));
    const meta = '<div class="detail-meta">' +
      bankPill + modulePill +
      '<span class="pill style">' + esc(q.style) + '</span>' +
      '<span class="pill">' + topicText + '</span>' + flags + (MUST_IDS.includes(id) ? '<span class="pill gold">准入必做</span>' : '') + diffDots(q.difficulty) + '</div>';

    let interactive = '';
    const revealed = !!ui.revealed[id];
    const showAnswer = !!rec || (q.type === 'self' && revealed);

    if (q.type === 'choice') {
      const selected = ui.selected[id];
      const opts = (q.options || []).map((o, i) => {
        const correctSet = new Set([q.answer_index].concat(q.alt_indexes || []));
        let cls = '';
        if (rec) {
          if (correctSet.has(i)) cls = ' correct';
          else if (rec.given === i) cls = ' wrong';
          else cls = ' dim';
        } else if (selected === i) cls = ' selected';
        return '<button class="opt' + cls + '" type="button" data-opt="' + i + '"' + (rec ? ' disabled' : '') + '>' +
          '<span class="opt-key">' + 'ABCD'[i] + '</span><span class="opt-text">' + (q.optionsHtml && q.optionsHtml[i] ? q.optionsHtml[i] : esc(o)) + '</span></button>';
      }).join('');
      interactive = '<div class="options" role="radiogroup" aria-label="选项">' + opts + '</div>';
      if (!rec) {
        interactive += '<div class="q-actions"><button class="btn primary" type="button" data-action="submit-choice"' + (selected == null ? ' disabled' : '') + '>确认答案</button>' +
          '<span class="hint">' + (selected == null ? '先选一个选项' : '已选 ' + 'ABCD'[selected] + '，确认后立即判分') + '</span></div>';
      }
    } else if (q.type === 'fill') {
      interactive = '<form class="fill-form" data-form="fill" data-id="' + esc(q.id) + '" autocomplete="off">' +
        '<input name="fill" type="text" inputmode="text" enterkeyhint="done" aria-label="填写答案" placeholder="在这里输入答案，再点提交" value="' + (rec ? esc(typeof rec.given === 'string' ? rec.given : '') : '') + '"' + (rec ? ' disabled' : '') + '>' +
        '<button class="btn primary" type="submit"' + (rec ? ' disabled' : '') + '>提交答案</button></form>' +
        (rec ? '' : '<p class="hint" style="margin:0 2px;color:var(--muted);font-size:12.5px">填空判分已做空格与常见标点兼容；仍以参考答案为准。</p>');
    } else {
      // self
      if (!showAnswer) {
        const askText = isAlgQ ? (isLabQ ? '这是基础综合题：先独立写/找错' + (q.style === '改错' ? '（建议限时 15 分钟）' : '') + '，再查看参考答案与解析，对照后如实自评。' : '这是算法题：先独立写代码或说明思路（可在纸上/代码演练场完成），再查看参考代码与解析，对照后如实自评。') : '这是主观/描述题。先在纸上或草稿里写出你的答案，再查看参考答案，对照后如实自评。';
        interactive = '<div class="self-box"><p>' + askText + '</p>' +
          '<button class="btn accent" type="button" data-action="reveal">查看参考答案与解析</button></div>';
      } else if (!rec) {
        interactive = '<div class="self-box"><p>对照下方参考答案，给刚才的自己打分——自评会记录到进度与错题本。</p>' +
          '<div class="self-eval"><button class="btn primary" type="button" data-action="self-right">我答对了</button><button class="btn ghost" type="button" data-action="self-wrong">没掌握，进错题本</button></div></div>';
      }
    }

    let feedback = '';
    if (rec) {
      const isRight = rec.result === 'right';
      let detail = '';
      if (q.type === 'choice') {
        const given = typeof rec.given === 'number' ? 'ABCD'[rec.given] : '';
        detail = isRight ? (q.bank === 'orig' && q.no === 20 ? '你选了 ' + given + '；原卷 A、D 均按正确。' : '你选了 ' + given + '，判断正确。') : '你选了 ' + (given || '—') + '，已自动加入错题本。';
      } else if (q.type === 'fill') {
        detail = isRight ? '你填的「' + (rec.given || '') + '」与参考答案匹配。' : '你填的是「' + (rec.given || '') + '」，已自动加入错题本。';
      } else {
        detail = isRight ? '自评：已掌握。' : '自评：还没掌握，已自动加入错题本。';
      }
      feedback = '<div class="feedback ' + (isRight ? 'right' : 'wrong') + '" role="status"><span class="fb-ico">' + (isRight ? '✓' : '×') + '</span><div><b>' + (isRight ? '回答正确' : '这题答错了') + '</b><small>' + esc(detail) + '</small></div></div>';
    }

    let answerHtml = '';
    if (showAnswer) {
      answerHtml = '<section class="panel answer-panel"><h3>参考答案</h3><div class="prose-sm">' + (q.answerHtml || esc(q.answer || '')) + '</div></section>' +
        '<section class="panel explain-panel"><h3>解析</h3><div class="prose-sm">' + (q.explainHtml || esc(q.explain || '')) + '</div></section>';
      if (q.pitfall) answerHtml += '<section class="panel pitfall-panel"><h3>易错点</h3><div class="prose-sm">' + (q.pitfallHtml || esc(q.pitfall)) + '</div></section>';
    }

    const sib = q.sibling ? QMAP.get(q.sibling) : null;
    const related = [];
    if (sib) related.push(linkCard('q/' + sib.id, '同考点另一考法', sib.style + ' · 考点 ' + sib.group, true));
    if (q.bank === 'orig' && q.relatedNew && q.relatedNew.length) {
      q.relatedNew.forEach(nid => {
        const nq = QMAP.get(nid);
        if (nq) related.push(linkCard('q/' + nq.id, '新题库 · 同考点变式', nq.style + ' · 考点 ' + nq.group, true));
      });
    }
    if (q.topicCard && TMAP.has(q.topicCard)) related.push(linkCard('topic/' + q.topicCard, '回看精讲卡', TMAP.get(q.topicCard).title, true));
    const nextQ = nextQuestion(q);
    if (nextQ) related.push(linkCard('q/' + nextQ.id, '下一题', nextQ.bank === 'orig' ? '原卷第 ' + nextQ.no + ' 题 · ' + nextQ.style : (nextQ.bank === 'alg' ? '算法题库 · ' + nextQ.moduleLabel + ' · ' + nextQ.style : (nextQ.bank === 'lab' ? '基础综合 · ' + nextQ.moduleLabel + ' · ' + nextQ.style : '新题 ' + nextQ.group + ' · ' + nextQ.style)), true));

    let actions = '';
    if (rec) {
      actions += '<button class="btn ghost small" type="button" data-action="redo" data-id="' + esc(q.id) + '">重做本题</button>';
      if (sib) actions += '<button class="btn primary small" type="button" data-go="q/' + esc(sib.id) + '">练另一考法' + I.arrow + '</button>';
      if (nextQ) actions += '<button class="btn accent small" type="button" data-go="q/' + esc(nextQ.id) + '">下一题' + I.arrow + '</button>';
    }
    actions += '<button class="btn ghost small" type="button" data-fav="' + esc(q.id) + '">' + I.star + (isFav(q.id) ? '已收藏' : '收藏') + '</button>';
    if ((q.bank === 'alg' || q.bank === 'lab') && /```c\r?\n[\s\S]*?```/.test(q.answer || '')) {
      actions += '<button class="btn ghost small" type="button" data-action="try-code" data-id="' + esc(q.id) + '">在演练场运行参考代码</button>';
    }
    const noteHtml = '<section class="panel q-note-panel"><div class="q-note-head"><h3>我的笔记</h3><span id="q-note-status">自动保存到本机</span></div><textarea id="q-note" data-qid="' + esc(q.id) + '" rows="2" maxlength="2000" placeholder="记下错因、关键规则、下次注意…（最多 2000 字）" aria-label="本题笔记">' + esc(state.notes[q.id] || '') + '</textarea></section>';

    return '<div class="view q-detail">' +
      meta +
      '<section class="panel q-panel"><div class="q-stem">' + (q.stemHtml || esc(q.stem || '')) + '</div></section>' +
      interactive +
      feedback +
      answerHtml +
      (actions ? '<div class="action-row">' + actions + '</div>' : '') +
      noteHtml +
      (related.length ? '<section class="panel linked-panel"><h2>接下来</h2><div class="link-stack">' + related.join('') + '</div></section>' : '') +
      '<p class="footer-note">' + (q.bank === 'orig' ? '原卷答案非官方，按标准 C 推导；若老师给出标准答案，以老师为准。' : (isLabQ ? '基础综合题为原创变式，按公开基础题型改写，不复制外部题面；参考代码可在代码演练场或本机 Dev-C++/VS 编译运行，练到能独立重写。' : (isAlgQ ? '算法题为原创仿真题，参考代码已核对；它不是往年原题，真题请到蓝桥云课/Dotcpp/洛谷等平台练习。' : '本站新题均为原创变式；同一考点组的两题考法不同，建议都完成。'))) + '</p>' +
    '</div>';
  }
  function linkCard(path, title, sub, arrow) {
    return '<a class="link-card" href="#/' + esc(path) + '"><span>' + esc(title) + '<small>' + esc(sub) + '</small></span>' + (arrow ? I.arrow : '') + '</a>';
  }
  function notFoundView(title, fallback) {
    return '<div class="view"><div class="empty-state" style="margin-top:24px"><b>' + esc(title) + '</b><p>这个链接可能已经失效，或题目编号写错了。</p><a class="btn primary small" href="#/' + esc(fallback) + '">返回</a></div></div>';
  }

  /* ---------------- Code lab (JSCPP in Web Worker) ---------------- */
  const LAB_TIMEOUT = 4000;
  const LAB_MAX_OUTPUT = 20000;
  const LAB_EXAMPLES = {
    hello: {
      name: 'Hello', hint: '无需输入',
      input: '',
      code: String.raw`#include <stdio.h>

int main(void)
{
    printf("Hello C Sprint!\n");
    return 0;
}`
    },
    sum: {
      name: '循环累加', hint: '输入：5 / 1 2 3 4 5',
      input: '5\n1 2 3 4 5',
      code: String.raw`#include <stdio.h>

int main(void)
{
    int n, i, x, sum = 0;
    scanf("%d", &n);
    for (i = 0; i < n; i++) {
        scanf("%d", &x);
        sum += x;
    }
    printf("sum = %d\n", sum);
    return 0;
}`
    },
    prime: {
      name: '素数判断', hint: '输入：97',
      input: '97',
      code: String.raw`#include <stdio.h>

int main(void)
{
    int n, i, ok = 1;
    scanf("%d", &n);
    if (n < 2) ok = 0;
    for (i = 2; i * i <= n; i++) {
        if (n % i == 0) { ok = 0; break; }
    }
    printf("%d %s\n", n, ok ? "is prime" : "is not prime");
    return 0;
}`
    },
    swap: {
      name: '指针 swap', hint: '无需输入',
      input: '',
      code: String.raw`#include <stdio.h>

void swap(int *x, int *y)
{
    int t = *x;
    *x = *y;
    *y = t;
}

int main(void)
{
    int a = 3, b = 7;
    swap(&a, &b);
    printf("a=%d b=%d\n", a, b);
    return 0;
}`
    },
    fact: {
      name: '递归阶乘', hint: '输入：6',
      input: '6',
      code: String.raw`#include <stdio.h>

int fact(int n)
{
    if (n <= 1) return 1;
    return n * fact(n - 1);
}

int main(void)
{
    int n;
    scanf("%d", &n);
    printf("%d! = %d\n", n, fact(n));
    return 0;
}`
    },
    sort: {
      name: '冒泡排序', hint: '输入：5 / 5 1 4 2 8',
      input: '5\n5 1 4 2 8',
      code: String.raw`#include <stdio.h>

int main(void)
{
    int n, i, j, x, t, a[100];
    scanf("%d", &n);
    for (i = 0; i < n; i++) {
        scanf("%d", &x);   /* 先读入临时变量，再存入数组 */
        a[i] = x;
    }
    for (i = 0; i < n - 1; i++)
        for (j = 0; j < n - 1 - i; j++)
            if (a[j] > a[j + 1]) {
                t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
            }
    for (i = 0; i < n; i++)
        printf("%d ", a[i]);
    return 0;
}`
    },
    structq: {
      name: '结构体（真编译）', hint: '输入：Li 92 · 仅 Clang 真编译', requires: 'clang',
      input: 'Li 92',
      code: String.raw`#include <stdio.h>

struct Student {
    char name[20];
    int score;
};

int main(void)
{
    struct Student s;
    scanf("%s %d", s.name, &s.score);
    printf("%s: %d\n", s.name, s.score);
    return 0;
}`
    }
  };
  let jscppSourcePromise = null;
  let labClangWorker = null;

  function defaultLabEngine() {
    if (window.__OFFLINE_SINGLE__) return 'jscpp';
    if (!/^https?:$/.test(location.protocol)) return 'jscpp';
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return 'jscpp';
    return 'clang';
  }
  function labExamplesFor(engine) {
    return Object.keys(LAB_EXAMPLES).filter(function (k) {
      return engine === 'clang' || LAB_EXAMPLES[k].requires !== 'clang';
    });
  }
  function getClangWorker() {
    if (!labClangWorker) {
      labClangWorker = new Worker('assets/vendor/clang/clang-worker.mjs', { type: 'module' });
    }
    return labClangWorker;
  }
  function killClangWorker() {
    if (labClangWorker) {
      try { labClangWorker.terminate(); } catch (e) {}
      labClangWorker = null;
    }
  }
  function runClangCompiler(code, input, standard, onProgress) {
    return new Promise(function (resolve) {
      let worker;
      try { worker = getClangWorker(); }
      catch (e) { resolve({ engine: 'clang', output: '', error: '无法启动 Clang Worker：' + ((e && e.message) || e) }); return; }
      let out = '', done = false, timer = 0;
      const self = worker;
      function clearWatch() { if (timer) { clearTimeout(timer); timer = 0; } }
      function arm(ms, reason) {
        clearWatch();
        timer = setTimeout(function () {
          killClangWorker();
          finish({ engine: 'clang', output: out, timeout: true, timeoutReason: reason });
        }, ms);
      }
      function finish(r) {
        if (done) return;
        done = true;
        clearWatch();
        try { self.onmessage = null; self.onerror = null; } catch (e) {}
        resolve(r);
      }
      self.onmessage = function (ev) {
        const d = ev.data || {};
        if (d.type === 'status') {
          if (d.status === 'loading') { ui.lab.phase = 'loading'; arm(120000, 'load'); }
          else if (d.status === 'busy') { ui.lab.phase = 'busy'; arm(120000, 'load'); }
          else if (d.status === 'ready') { ui.lab.phase = 'ready'; arm(LAB_TIMEOUT, 'run'); }
          updateLabUi();
        } else if (d.type === 'output') {
          out += d.text || '';
          if (onProgress) onProgress(out);
        } else if (d.type === 'done') {
          const netFail = /Failed to fetch dynamically imported module|NetworkError|error loading dynamically imported module|Importing a module script failed/i.test(out);
          finish({
            engine: 'clang', output: out, exitCode: d.exitCode,
            error: netFail ? '无法加载 Clang 工具链（首次需联网下载约 23MB）' : ''
          });
        }
      };
      self.onerror = function (ev) {
        killClangWorker();
        finish({ engine: 'clang', output: out, error: 'Clang Worker 运行失败：' + ((ev && ev.message) || '模块加载失败') });
      };
      arm(120000, 'load');
      worker.postMessage({ type: 'run', language: 'c', standard: standard || 'c17', code: code, stdin: input });
    });
  }

  const LAB_DIAG_RULES = [
    { re: /expected ';'/, title: '缺少分号', why: '上一条语句/声明末尾少了分号，Clang 往往在下一行或下一个符号才报错。', fix: '看报错行和它的上一行，补英文分号 ;；顺便确认没有把 ; 写成中文；。' },
    { re: /expected '[\)\]\}]'/, title: '括号不配对', why: '圆括号、花括号或方括号没有成对闭合，常见于函数头、if/for 条件或数组初始化。', fix: '从报错位置向前找最近的左括号，补上对应的右括号；用缩进对齐 {}。' },
    { re: /expected expression/, title: '表达式不完整', why: '等号、运算符、return 或逗号后面缺少表达式，或多了逗号/分号，例如 int x = ;。', fix: '检查等号右侧、运算符两侧和 return 后是否都有合法表达式；删掉多余的逗号或分号。' },
    { re: /use of undeclared identifier '([^']+)'/, title: m => '未声明的名字：' + m[1], why: m => m[1] + ' 在当前作用域找不到：可能拼写错、在别的函数/块里定义、还没定义就使用。', fix: m => { let s = '检查拼写和大小写；确认变量在使用前定义、在同一个 {} 作用域内；函数要先声明或定义。'; if (['bool', 'true', 'false', 'nullptr', 'constexpr', 'typeof', 'static_assert'].includes(m[1])) s += ' 若这是 C23 特性（bool/nullptr/constexpr 等），把上方 C 标准切到 C23；C17 下 bool 需 #include <stdbool.h>，nullptr 不可用。'; return s; } },
    { re: /unknown type name '([^']+)'/, title: m => '未知类型：' + m[1], why: m => '编译器不认识 ' + m[1] + '：类型名拼错、缺少头文件，或当前 C 标准不支持（如 C23 的 bool）。', fix: '核对类型名拼写；按需包含 <stdint.h>/<stdbool.h>/<stddef.h>；学 C23 特性时把上方 C 标准切到 C23。' },
    { re: /redefinition of '([^']+)'/, title: m => '重复定义：' + m[1], why: m => '同一个作用域里 ' + m[1] + ' 被定义了两次（常见于两个 case、内层重复声明、头文件里写了函数定义）。', fix: '改名，或删掉重复定义；同一作用域只保留一个定义。' },
    { re: /format specifies type '([^']+)' but the argument has type '([^']+)'/, title: 'printf/scanf 格式符与参数类型不匹配', why: m => '格式要求 ' + m[1] + '，实际给的是 ' + m[2] + '。%d 要 int；printf 里 %f 要 double；%c 要字符；%s 要字符串首地址。', fix: '按参数真实类型改格式符：int 用 %d、double 用 %f、long long 用 %lld、字符串用 %s、指针用 %p；scanf 读 double 必须 %lf，读 float 用 %f。' },
    { re: /incompatible (?:integer to pointer|pointer to integer|function pointer|pointer) conversion|incompatible pointer types/, title: '指针类型不匹配', why: '把整数当地址、把一种指针赋给另一种指针，或传参时少了 & / 多了 *。', fix: '取地址用 &；int * 只接 int 的地址；scanf 普通变量前要 &（字符数组名除外）；必要时显式强制转换，但先确认逻辑。' },
    { re: /too (?:few|many) arguments to function call/, title: '函数参数个数不对', why: '调用函数时实参个数与声明/定义的形参个数不一致。', fix: '对照函数声明，补齐或删掉实参；无参函数调用写 f()。' },
    { re: /non-void function does not return a value|control reaches end of non-void function/, title: '非 void 函数可能没有返回值', why: '函数声明了返回类型，但有分支走到末尾没有 return。', fix: '保证每条路径都有 return 表达式;；或在末尾补 return；main 也建议 return 0;。' },
    { re: /implicit declaration of function|call to undeclared function/, title: '函数没有声明/缺少头文件', why: '调用函数前编译器没见过它的原型；C99 起不再允许隐式声明（旧教材/老编译器可能不报错）。', fix: '包含对应头文件（如 <stdio.h>、<string.h>、<math.h>），或在调用前写函数声明。' },
    { re: /expected identifier or '\('/, title: '这里不该出现这个符号', why: '常见于中文标点、多余符号、函数定义写在另一个函数里，或声明语法不完整。', fix: '检查报错位置是否是英文半角符号；函数定义放到所有函数外面；核对变量声明的类型和名字。' },
    { re: /invalid operands to binary expression|invalid operands to binary/, title: '运算符两边类型不匹配', why: '例如对浮点数用 %、对数组整体赋值/相加，或指针与不兼容类型运算。', fix: '看清运算符要求：% 只用于整数；数组逐元素处理或用字符串函数；指针加减只在同一数组对象内。' },
    { re: /subscripted value is not an array|subscripted value is not an array, pointer/, title: '对非数组/指针用了下标', why: 'x[i] 里的 x 既不是数组也不是指针（可能是普通 int/double）。', fix: '检查变量定义；想用下标就要定义成数组或指针，并确保指向足够空间。' },
    { re: /array type .* is not assignable|assignment to expression with array type/, title: '数组不能整体赋值', why: 'C 中数组名不是可修改的左值，a = b; 不合法。', fix: '用循环逐元素复制；字符数组用 strcpy/strncpy（注意目标空间和结束符）。' },
    { re: /division by zero/, title: '除数为 0（警告）', why: '除数是编译期常量 0，运行会出错。', fix: '检查除数；如果除数可能为 0，在运算前用 if 判断。' },
    { re: /array index .* is (?:past the end|before the beginning)/, title: '数组下标越界（警告）', why: '下标超出数组有效范围，属于未定义行为，可能改坏别的数据或崩溃。', fix: '检查数组长度与循环边界：int a[n] 合法下标是 0..n-1。' },
    { re: /variable .* is uninitialized when used|use of uninitialized/, title: '变量未初始化就使用（警告）', why: '局部变量没有初值，里面是随机值；读它属于未定义行为。', fix: '定义时初始化，例如 int x = 0;，或在使用前赋值。' },
    { re: /unused variable/, title: '变量定义了但没用（警告）', why: '不影响运行，但通常是漏写逻辑或改名后的残留。', fix: '删掉或真正使用它；保留时用 (void)x; 表明故意不用。' },
    { re: /undefined symbol|undefined reference|ld: error|wasm-ld: error/, title: '找不到定义/链接错误', why: '函数或全局变量只声明没定义、名字拼写不一致，或未链接对应库。', fix: '检查函数名、参数列表和定义；本机 gcc 编译数学库时加 -lm（浏览器引擎已自动加）。' }
  ];
  function classifyClang(message) {
    for (let i = 0; i < LAB_DIAG_RULES.length; i++) {
      const r = LAB_DIAG_RULES[i];
      const m = message.match(r.re);
      if (m) {
        return {
          title: typeof r.title === 'function' ? r.title(m) : r.title,
          why: typeof r.why === 'function' ? r.why(m) : r.why,
          fix: typeof r.fix === 'function' ? r.fix(m) : r.fix
        };
      }
    }
    return { title: 'Clang 诊断', why: '按行号和列号查看这一行；如果看不出，连同上一行和括号配对一起检查。', fix: '修正这一行后重新运行；对照报错原文里的 ^ 位置。' };
  }
  function parseClangDiagnostics(output) {
    const out = [], seen = {};
    const text = String(output || '');
    const re = /^main\.c:(\d+):(\d+): (fatal error|error|warning|note): (.+)$/gm;
    let m;
    while ((m = re.exec(text))) {
      if (m[3] === 'note') continue;
      const line = Number(m[1]), col = Number(m[2]);
      const msg = m[4].replace(/\s*\[-W[^\]]+\]\s*$/, '').trim();
      const key = line + ':' + col + ':' + msg;
      if (seen[key]) continue;
      seen[key] = 1;
      const k = classifyClang(msg);
      out.push({ severity: m[3] === 'warning' ? 'warning' : 'error', line: line, col: col, message: msg, raw: m[0], title: k.title, why: k.why, fix: k.fix });
    }
    const lines = text.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const lm = lines[i].match(/^(?:wasm-ld|ld|lld): error: (.+)$/);
      if (lm && !seen['ld:' + lm[1]]) {
        seen['ld:' + lm[1]] = 1;
        const k = classifyClang(lm[1]);
        out.push({ severity: 'error', line: 0, col: 0, message: lm[1], raw: lines[i], title: k.title, why: k.why, fix: k.fix });
      }
    }
    return out;
  }
  function runtimeDiag(r) {
    if (r.timeout) {
      return { severity: 'error', line: 0, col: 0, title: '死循环 / 运行超时', why: '程序运行超过 4 秒被强制终止，常见于循环条件永远为真，或循环变量没有向出口更新。', fix: '检查 while/for 的条件和循环变量更新；在循环里临时 printf 变量；递归要确认出口。', raw: 'timeout' };
    }
    if (r.exitCode === 139) {
      return { severity: 'error', line: 0, col: 0, title: '运行时崩溃（退出码 139）', why: 'WASM trap：常见于数组越界、空/野指针解引用、栈溢出（大数组/深递归）、非法内存访问。编译器不会在编译期全部查出。', fix: '用小数据/边界用例检查下标、指针与递归深度；本机用 -fsanitize=address,undefined 定位。', raw: 'Runtime error / exit 139' };
    }
    if (r.exitCode === 134) {
      return { severity: 'error', line: 0, col: 0, title: '程序中止（退出码 134）', why: 'abort()、失败的 assert 或未捕获异常触发 trap；也可能是除以 0、非法指令。', fix: '检查 assert 条件与异常路径；查看上面的 stderr 输出。', raw: 'abort / exit 134' };
    }
    return null;
  }
  function buildLabDiag(r, code) {
    if (!r || r.engine !== 'clang') return '';
    const diags = parseClangDiagnostics(r.output);
    const rt = runtimeDiag(r);
    if (rt) diags.push(rt);
    if (!diags.length) return '';
    const errs = diags.filter(d => d.severity === 'error').length;
    const warns = diags.filter(d => d.severity === 'warning').length;
    const shown = diags.slice(0, 8);
    const srcLines = String(code || '').split('\n');
    const items = shown.map(d => {
      let snip = '';
      if (d.line > 0 && srcLines[d.line - 1] !== undefined) {
        const srcLine = srcLines[d.line - 1].replace(/\t/g, '    ');
        const num = String(d.line);
        const prefix = ' ' + num.padStart(2, ' ') + ' | ';
        const col = Math.max(0, d.col - 1);
        const caret = ' '.repeat(prefix.length) + ' '.repeat(col) + '^';
        snip = '<pre class="diag-snippet"><code>' + esc(prefix + srcLine + '\n' + caret) + '</code></pre>';
      }
      return '<div class="diag-item ' + d.severity + '">' +
        '<div class="diag-row"><span class="diag-badge">' + (d.severity === 'error' ? '错误' : '警告') + '</span><b>' + esc(d.title) + '</b>' +
        (d.line > 0 ? '<button class="diag-jump" type="button" data-action="lab-goto-line" data-line="' + d.line + '">定位第 ' + d.line + ' 行</button>' : '') + '</div>' +
        '<p class="diag-why">' + esc(d.why) + '</p>' + snip +
        '<p class="diag-fix"><b>怎么改：</b>' + esc(d.fix) + '</p>' +
        '<div class="diag-raw">' + esc(d.raw) + '</div></div>';
    }).join('');
    const more = diags.length > shown.length ? '<p class="diag-more">还有 ' + (diags.length - shown.length) + ' 条诊断，见上方终端输出。</p>' : '';
    return '<div class="diag-head"><b>报错诊所</b><span>' + (errs ? errs + ' 个错误' + (warns ? ' · ' + warns + ' 个警告' : '') : warns + ' 个警告（程序仍可运行）') + '</span></div>' + items + more;
  }
  function updateLabDiag(r, code) {
    const box = document.getElementById('lab-diag');
    if (!box) return;
    const html = r ? buildLabDiag(r, code) : '';
    box.hidden = !html;
    box.innerHTML = html;
  }

  function preprocessLab(code) {
    /* JSCPP 2.0.9 不支持 (void) 形参列表；C 中 f() 可接受无参数定义，这里仅做兼容转换。 */
    return String(code).replace(/(\b[A-Za-z_]\w*\s*)\(\s*void\s*\)/g, '$1()');
  }
  function getJscppSource() {
    if (jscppSourcePromise) return jscppSourcePromise;
    jscppSourcePromise = (async function () {
      const inline = document.querySelector('script[data-vendor="jscpp"]');
      if (inline && inline.textContent && inline.textContent.length > 10000) return inline.textContent;
      const res = await fetch('assets/vendor/JSCPP.es5.min.js');
      if (!res.ok) throw new Error('解释器文件加载失败（HTTP ' + res.status + '）');
      return await res.text();
    })();
    jscppSourcePromise.catch(function () { jscppSourcePromise = null; });
    return jscppSourcePromise;
  }
  function runJscppWorker(source, code, input) {
    return new Promise(function (resolve, reject) {
      let worker, url;
      try {
        url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
        worker = new Worker(url);
      } catch (e) { reject(e); return; }
      let out = '', done = false;
      function finish(r) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        try { worker.terminate(); } catch (e) {}
        URL.revokeObjectURL(url);
        resolve(r);
      }
      const timer = setTimeout(function () { finish({ output: out, timeout: true }); }, LAB_TIMEOUT);
      worker.onmessage = function (ev) {
        const d = ev.data || {};
        if (d.type === 'stdio.write') {
          out += d.data;
          if (out.length > LAB_MAX_OUTPUT) {
            out = out.slice(0, LAB_MAX_OUTPUT) + '\n…';
            finish({ output: out, truncated: true });
          }
        } else if (d.id === 1) {
          if (d.err === 0) finish({ output: out, exitCode: d.data });
          else finish({ output: out, error: d.msg || '运行错误' });
        }
      };
      worker.onerror = function (ev) {
        finish({ output: out, error: (ev && ev.message) ? ev.message : '解释器运行失败（Web Worker）' });
      };
      worker.postMessage([1, 'run', code, input, {}]);
    });
  }
  function labCodeMeta(code) {
    return code.split('\n').length + ' 行 · ' + code.length + ' 字符';
  }
  function labHint() {
    if (ui.lab.custom) return '参考代码已载入：按题目样例填写输入后运行';
    const ex = LAB_EXAMPLES[ui.lab.example] || LAB_EXAMPLES.hello;
    return ex.hint || '';
  }
  function canUseClang() {
    return !window.__OFFLINE_SINGLE__ && /^https?:$/.test(location.protocol);
  }
  function loadLabExample(id) {
    const ex = LAB_EXAMPLES[id];
    if (!ex) return;
    if (!ui.lab.engine) ui.lab.engine = defaultLabEngine();
    if (ex.requires === 'clang' && ui.lab.engine !== 'clang' && canUseClang()) ui.lab.engine = 'clang';
    ui.lab.example = id;
    ui.lab.custom = false;
    ui.lab.code = ex.code;
    ui.lab.input = ex.input;
    ui.lab.last = null;
    ui.lab.live = '';
    ui.lab.phase = '';
    ui.lab.elapsed = 0;
    ui.lab.running = false;
    ui.lab.loaded = true;
    render(true);
  }
  function updateLabUi() {
    const btn = document.getElementById('lab-run');
    if (!btn) return;
    const eng = ui.lab.engine || 'jscpp';
    btn.disabled = !!ui.lab.running;
    btn.textContent = ui.lab.running ? '运行中…' : '▶ 运行代码';
    const out = document.getElementById('lab-output');
    const status = document.getElementById('lab-status');
    const meta = document.getElementById('lab-code-meta');
    if (meta) meta.textContent = labCodeMeta(ui.lab.code || '');
    if (!out || !status) return;
    if (ui.lab.running) {
      updateLabDiag(null);
      if (ui.lab.live) { out.textContent = ui.lab.live; out.classList.remove('err'); }
      if (eng === 'clang') {
        status.textContent = ui.lab.phase === 'loading' ? '加载 Clang 21（首次约 23MB）…'
          : ui.lab.phase === 'busy' ? '编译中…' : ui.lab.phase === 'ready' ? '运行中…' : '启动中…';
      } else {
        status.textContent = '运行中…（含解释器初始化）';
      }
      status.className = 'lab-st running';
      return;
    }
    out.classList.remove('err');
    const r = ui.lab.last;
    if (!r) {
      updateLabDiag(null);
      out.textContent = '点击“运行代码”，输出会显示在这里。';
      status.textContent = '等待运行';
      status.className = 'lab-st';
      return;
    }
    let text = r.output || '';
    let st = '';
    let bad = false;
    if (r.timeout) {
      if (r.timeoutReason === 'load') {
        text += (text && !/\n$/.test(text) ? '\n' : '') + '⏱ 加载/编译超过 120 秒，已终止。首次使用需联网下载约 23MB 的 Clang 工具链。';
      } else {
        text += (text && !/\n$/.test(text) ? '\n' : '') + '⏱ ' + (r.engine === 'clang' ? '程序运行' : '运行') + '超过 ' + (LAB_TIMEOUT / 1000) + ' 秒，已强制终止（可能是死循环）。';
      }
      st = '超时终止 · ' + ui.lab.elapsed + ' ms'; bad = true;
    } else if (r.error) {
      text += (text && !/\n$/.test(text) ? '\n' : '') + '✗ ' + r.error;
      if (r.engine === 'clang') text += '\n提示：真编译首次使用需联网下载约 23MB 工具链；若当前无法访问 jsDelivr，可切换「离线极速 · JSCPP」完成练习。';
      st = '运行错误 · ' + ui.lab.elapsed + ' ms'; bad = true;
    } else if (r.truncated && r.exitCode == null) {
      st = '输出过长，已截断 · ' + ui.lab.elapsed + ' ms'; bad = true;
    } else if (r.engine === 'clang' && r.exitCode === 1 && /Compilation failed\.|error:/i.test(text)) {
      if (!text) text = '（编译失败，没有输出）';
      st = '编译失败 · ' + ui.lab.elapsed + ' ms'; bad = true;
    } else {
      if (!text) text = '（程序没有输出）';
      st = '退出码 ' + r.exitCode + ' · ' + ui.lab.elapsed + ' ms';
      if (r.truncated) { st += ' · 输出已截断'; bad = true; }
    }
    out.textContent = text;
    out.classList.toggle('err', bad);
    status.textContent = st;
    status.className = 'lab-st' + (bad ? ' err' : '');
    updateLabDiag(r, r.codeSnapshot || ui.lab.code);
  }
  async function runLab() {
    if (ui.lab.running) return;
    const codeEl = document.getElementById('lab-code');
    const inputEl = document.getElementById('lab-input');
    if (!codeEl) return;
    if (!ui.lab.engine) ui.lab.engine = defaultLabEngine();
    const engine = ui.lab.engine;
    if (engine === 'clang' && !canUseClang()) { toast('离线单文件不支持真编译，请使用「离线极速 · JSCPP」'); return; }
    ui.lab.code = codeEl.value;
    ui.lab.input = inputEl ? inputEl.value : '';
    if (!ui.lab.code.trim()) { toast('先写一点代码'); return; }
    ui.lab.running = true;
    ui.lab.last = null;
    ui.lab.live = '';
    ui.lab.phase = engine === 'clang' ? 'loading' : '';
    updateLabUi();
    const t0 = performance.now();
    let r;
    try {
      if (engine === 'clang') {
        r = await runClangCompiler(ui.lab.code, ui.lab.input, ui.lab.standard, function (text) {
          ui.lab.live = text;
          const out = document.getElementById('lab-output');
          if (out && ui.lab.running) { out.textContent = text || '正在加载 Clang…'; out.classList.remove('err'); }
        });
      } else {
        const src = await getJscppSource();
        r = await runJscppWorker(src, preprocessLab(ui.lab.code), ui.lab.input);
        r.engine = 'jscpp';
      }
    } catch (e) {
      r = { engine: engine, output: '', error: (e && e.message) || '解释器加载失败' };
    }
    if (engine === 'clang' && r) r.codeSnapshot = ui.lab.code;
    ui.lab.last = r;
    ui.lab.elapsed = Math.max(0, Math.round(performance.now() - t0));
    ui.lab.running = false;
    ui.lab.live = '';
    ui.lab.phase = '';
    updateLabUi();
  }
  function viewLab() {
    if (!ui.lab.engine) ui.lab.engine = defaultLabEngine();
    const engine = ui.lab.engine;
    if (!ui.lab.loaded) {
      ui.lab.loaded = true;
    }
    if (!labExamplesFor(engine).includes(ui.lab.example)) {
      ui.lab.example = 'hello';
      ui.lab.code = LAB_EXAMPLES.hello.code;
      ui.lab.input = LAB_EXAMPLES.hello.input;
      ui.lab.last = null;
    }
    if (!ui.lab.code) {
      const ex0 = LAB_EXAMPLES[ui.lab.example] || LAB_EXAMPLES.hello;
      ui.lab.code = ex0.code;
      ui.lab.input = ex0.input;
    }
    const canClang = canUseClang();
    const chips = labExamplesFor(engine).map(function (k) {
      return '<button class="chip' + (ui.lab.example === k && !ui.lab.custom ? ' active' : '') + '" type="button" data-action="lab-example" data-example="' + k + '">' + esc(LAB_EXAMPLES[k].name) + '</button>';
    }).join('');
    const engineBtns = '<div class="lab-engine" role="group" aria-label="运行引擎">' +
      '<button class="lab-engine-btn' + (engine === 'clang' ? ' active' : '') + '" type="button" data-action="lab-engine" data-engine="clang"' + (canClang ? '' : ' disabled') + '>' +
        '<b>真编译 · Clang 21</b><small>' + (canClang ? '完整 C17 · 首次下载约 23MB' : '仅在线版可用（离线单文件请用 JSCPP）') + '</small></button>' +
      '<button class="lab-engine-btn' + (engine === 'jscpp' ? ' active' : '') + '" type="button" data-action="lab-engine" data-engine="jscpp">' +
        '<b>离线极速 · JSCPP</b><small>教学子集 · 断网可用</small></button>' +
      '</div>';
    const stdDefs = [['c89', 'C89（老教材）'], ['c99', 'C99'], ['c11', 'C11'], ['c17', 'C17（推荐）'], ['c23', 'C23（现代 C）']];
    const stdSelect = engine === 'clang'
      ? '<div class="lab-std"><label for="lab-std">C 标准</label><select id="lab-std" aria-label="C 语言标准">' +
        stdDefs.map(function (x) { return '<option value="' + x[0] + '"' + (ui.lab.standard === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') +
        '</select><span>考试/蓝桥默认 C17；切 C23 试 <code>bool</code>/<code>nullptr</code>/<code>constexpr</code>；切 C89 看老教材差异</span></div>'
      : '';
    const warn = engine === 'clang'
      ? '<div class="lab-warn good"><b>真编译器：Clang 21 + LLD 编译成 wasm32-wasi，再由 WASI 运行时直接执行。</b> 支持 C89～C23 的常用语法与标准库、结构体、<code>long long</code>、位运算、真实编译诊断与未定义行为表现。限制：只编译单个 <code>.c</code>；<code>stdin</code> 需一次给全；无文件系统/网络/多线程，<code>fopen</code> 等会失败；首次使用需联网下载约 23MB 工具链（之后走浏览器缓存）。程序运行超过 4 秒终止，加载/编译超过 120 秒终止。断网或单文件离线请切「离线极速 · JSCPP」。</div>'
      : '<div class="lab-warn"><b>教学解释器 JSCPP 2.0.9，不是 GCC/Clang 真编译器。</b> 支持常用 C 子集：输入输出、循环、数组、函数、递归、指针传参。为兼容：<code>int f(void)</code> 会自动转成 <code>int f()</code>；<code>scanf("%d", &amp;a[i])</code> 请先读入临时变量再赋给数组元素。<code>struct</code>、<code>long long</code>、位运算与复杂库函数可能报错；未定义行为（UB）不要拿来测试。死循环 4 秒自动终止。要写结构体/位运算/完整 C17，请切「真编译 · Clang 21」。</div>';
    const foot = engine === 'clang'
      ? '真编译由 <b>clang-in-browser</b>（MIT）+ YoWASP Clang 21（Apache-2.0 with LLVM exceptions）+ tiny-wasi-host（MIT）提供；工具链从 jsDelivr 按需加载，代码只在本地 Web Worker 中编译执行，不上传服务器。'
      : '解释器：JSCPP 2.0.9（MIT），由 Web Worker 在本地执行；超时自动终止。它适合练习与验证思路，不保证与真实编译器逐字节一致；涉及 <code>sizeof</code>、溢出、位运算、未定义行为的题，以真编译/本机 GCC/Clang 与讲义为准。';
    return '<div class="view lab-view">' +
      '<section class="page-head"><p class="eyebrow">代码演练场</p><h1>写一段，跑一段</h1><p class="lead">把一个知识点变成肌肉记忆，最快的方式是自己改一行、立刻看结果。默认用真 Clang 编译，并配有中文“报错诊所”；断网或离线单文件可切轻量解释器。代码只在浏览器里运行，不上传服务器。</p></section>' +
      engineBtns +
      stdSelect +
      warn +
      '<section class="lab-example-panel"><div class="lab-example-head"><b>示例</b><span id="lab-example-hint">' + esc(labHint()) + '</span></div><div class="chip-scroll">' + chips + '</div></section>' +
      '<section class="panel lab-editor-card">' +
        '<div class="lab-bar"><span>代码（可自由修改）</span><span id="lab-code-meta">' + esc(labCodeMeta(ui.lab.code || '')) + '</span></div>' +
        '<textarea id="lab-code" class="lab-code" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="C 代码编辑器">' + esc(ui.lab.code || '') + '</textarea>' +
        '<label class="lab-label" for="lab-input">输入（stdin，可选）<span>给 <code>scanf</code> 的数据；多个数用空格或换行分隔</span></label>' +
        '<textarea id="lab-input" class="lab-input" rows="2" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="程序输入">' + esc(ui.lab.input || '') + '</textarea>' +
        '<div class="lab-actions"><button class="btn primary" id="lab-run" type="button" data-action="lab-run">▶ 运行代码</button><button class="btn ghost small" type="button" data-action="lab-clear-output">清空输出</button><button class="btn ghost small" type="button" data-action="lab-reset-example">重置示例</button></div>' +
      '</section>' +
      '<section class="lab-out-card"><div class="lab-out-head"><b>输出终端</b><span id="lab-status" class="lab-st" role="status">等待运行</span></div><pre id="lab-output" class="lab-console" aria-live="polite">点击“运行代码”，输出会显示在这里。</pre></section>' +
      '<section id="lab-diag" class="lab-diag" aria-live="polite" hidden></section>' +
      '<p class="footer-note">' + foot + '</p>' +
    '</div>';
  }

  /* ---------------- Topics ---------------- */
  function filteredTopics() {
    const q = ui.topicQuery.trim().toLowerCase();
    const ch = ui.topicChapter;
    return TOPICS.filter(t => {
      if (ch !== 'all' && String(t.chapter) !== ch) return false;
      if (!q) return true;
      return (t.title + ' ' + t.one + ' ' + t.plain + ' ' + chapterLabel(t.chapter)).toLowerCase().includes(q);
    });
  }
  function topicCardHtml(t) {
    const read = state.readTopics.includes(t.id);
    const linked = (t.linkedNew ? t.linkedNew.length : 0) + (t.linkedOrig ? t.linkedOrig.length : 0);
    const foot = linked ? '关联新题 ' + (t.linkedNew || []).length + ' · 原卷 ' + (t.linkedOrig || []).length : '通用方法 · 全题库适用';
    return '<a class="topic-card' + (read ? ' read' : '') + '" href="#/topic/' + esc(t.id) + '">' +
      '<div class="t-meta"><span class="pill ' + (t.chapter === 0 ? 'gold' : 'chapter') + '">' + esc(chapterLabel(t.chapter)) + '</span>' + (read ? '<span class="read-mark">已读</span>' : '') + '</div>' +
      '<h3>' + esc(t.title) + '</h3><p class="one">' + esc(t.one) + '</p>' +
      '<div class="t-foot"><span>' + esc(foot) + '</span><span class="dot"></span><span>' + (read ? '再读一遍' : '约 3 分钟') + '</span></div></a>';
  }
  function viewTopics() {
    const total = TOPICS.length;
    const read = state.readTopics.length;
    const pct = total ? Math.round(read / total * 100) : 0;
    const active = ui.topicChapter;
    const chDefs = [['all', '全部 ' + total], ['0', '方法课'], ['1', '第1章'], ['2', '第2章'], ['3', '第3章'], ['4', '第4章'], ['5', '第5章'], ['6', '第6章'], ['7', '第7章'], ['8', '第8章']];
    const chips = chDefs.map(([v, l]) => '<button class="chip' + (active === v ? ' active' : '') + '" type="button" data-topic-ch="' + v + '">' + l + '</button>').join('');
    const list = filteredTopics();
    const listHtml = list.length ? list.map(topicCardHtml).join('') : '<div class="empty-state" style="grid-column:1/-1"><b>没有找到匹配的精讲卡</b><p>换个关键词，或切回“全部”。</p><button class="btn ghost small" type="button" data-action="clear-topic-filters">清空搜索</button></div>';
    return '<div class="view">' +
      '<section class="page-head"><p class="eyebrow">精讲</p><h1>先理解，再刷题</h1><p class="lead">' + total + ' 张卡：47 个章节考点 + 3 张方法卡。每张都有“一句话理解 → 通俗讲解 → 代码例 → 易错点 → 常见考法”。</p></section>' +
      '<section class="panel progress-panel" style="margin-top:0"><div class="progress-top"><div class="pt-main"><b>精讲卡阅读进度</b><small>已读 ' + read + ' / ' + total + ' 张 · 读完不等于掌握，要配同考点题验证</small></div><div class="progress-num">' + pct + '<small>%</small></div></div><div class="bar"><i style="width:' + pct + '%"></i></div></section>' +
      '<div class="search-box" style="margin-top:14px">' + I.search + '<input id="topic-search" type="search" inputmode="search" enterkeyhint="search" autocomplete="off" placeholder="搜考点、规则或关键词，如：短路、指针、static" value="' + esc(ui.topicQuery) + '" aria-label="搜索精讲卡"><button class="search-clear" id="topic-clear" type="button" data-action="clear-topic-search" aria-label="清空搜索"' + (ui.topicQuery ? '' : ' hidden') + '>×</button></div>' +
      '<div class="chip-scroll topic-chips" aria-label="按章节筛选精讲">' + chips + '</div>' +
      '<div class="list-caption"><span>显示 <b id="topic-count">' + list.length + '</b> / ' + total + ' 张</span><span>点击卡片阅读</span></div>' +
      '<div class="topic-grid" id="topic-list">' + listHtml + '</div>' +
      '<p class="footer-note">方法卡（m1～m3）不绑定单一考点，适合做题前先读一遍；章节卡与题库考点组一一对应。</p>' +
    '</div>';
  }
  function updateTopicList() {
    const list = filteredTopics();
    const el = document.getElementById('topic-list');
    const cnt = document.getElementById('topic-count');
    const clr = document.getElementById('topic-clear');
    const inp = document.getElementById('topic-search');
    if (cnt) cnt.textContent = String(list.length);
    if (el) el.innerHTML = list.length ? list.map(topicCardHtml).join('') : '<div class="empty-state" style="grid-column:1/-1"><b>没有找到匹配的精讲卡</b><p>换个关键词，或切回“全部”。</p><button class="btn ghost small" type="button" data-action="clear-topic-filters">清空搜索</button></div>';
    if (clr) clr.hidden = !ui.topicQuery;
    if (inp && inp.value !== ui.topicQuery) inp.value = ui.topicQuery;
    document.querySelectorAll('[data-topic-ch]').forEach(b => b.classList.toggle('active', b.getAttribute('data-topic-ch') === ui.topicChapter));
  }
  function viewTopic(id) {
    const t = TMAP.get(id);
    if (!t) return notFoundView('精讲卡不存在', 'topics');
    if (!state.readTopics.includes(id)) markTopicRead(id);
    const pitfalls = (t.pitfalls || []).map(p => '<li>' + esc(p) + '</li>').join('');
    const exams = (t.exams || []).map(p => '<li>' + esc(p) + '</li>').join('');
    const links = [];
    (t.linkedNew || []).forEach(nid => {
      const q = QMAP.get(nid);
      if (q) links.push(linkCard('q/' + q.id, '新题库 · ' + q.style + '（' + q.id.slice(2) + '）', '同考点考法 · 难度 ' + q.difficulty + '/3', true));
    });
    (t.linkedOrig || []).forEach(oid => {
      const q = QMAP.get(oid);
      if (q) links.push(linkCard('q/' + q.id, '原卷 · 第 ' + q.no + ' 题（' + q.style + '）', '期末原卷对应题', true));
    });
    if (!links.length) links.push(linkCard('bank/new', '去新题库练习', '从第 1 章开始，或按章节筛选', true));
    return '<div class="view topic-detail">' +
      '<div class="detail-meta"><span class="pill ' + (t.chapter === 0 ? 'gold' : 'chapter') + '">' + esc(chapterLabel(t.chapter)) + '</span><span class="pill style">精讲卡</span><span class="pill ok">已标记已读</span></div>' +
      '<h1>' + esc(t.title) + '</h1>' +
      '<div class="one-callout"><span>一句话理解</span><p>' + esc(t.one) + '</p></div>' +
      '<section class="panel topic-block"><h2>通俗讲解</h2><div class="prose">' + t.explainHtml + '</div></section>' +
      '<h2 class="sub-h">代码例</h2><pre class="code"><code>' + esc(t.code) + '</code></pre>' +
      '<div class="two-col">' +
        '<section class="panel"><h2 style="font-family:var(--font-display);font-size:20px;margin:0 0 8px">易错点</h2><ol>' + pitfalls + '</ol></section>' +
        '<section class="panel"><h2 style="font-family:var(--font-display);font-size:20px;margin:0 0 8px">常见考法</h2><ul>' + exams + '</ul></section>' +
      '</div>' +
      '<section class="panel linked-panel"><h2>关联练习</h2><div class="link-stack">' + links.join('') + '</div></section>' +
      '<div class="bottom-links"><a class="btn ghost small" href="#/topics">← 全部精讲卡</a><a class="btn ghost small" href="#/note/ch' + (t.chapter >= 1 && t.chapter <= 8 ? t.chapter : '1') + '">读本章详细讲义 →</a></div>' +
      '<p class="footer-note">读完这张卡，回到题目里验证：能不能不看解析说出规则和反例？</p>' +
    '</div>';
  }

  /* ---------------- Notes ---------------- */
  function viewNotes() {
    const read = state.readNotes.length;
    const pct = NOTES.length ? Math.round(read / NOTES.length * 100) : 0;
    const groups = NOTE_GROUPS.map(g => {
      const items = NOTES.filter(n => n.group === g.id);
      if (!items.length) return '';
      const isPlan = g.id === 'plan';
      const cards = items.map(n => {
        const done = state.readNotes.includes(n.id);
        return '<a class="note-card' + (isPlan ? ' feature' : '') + (done ? ' read' : '') + '" href="#/note/' + esc(n.id) + '">' +
          '<div class="n-meta"><span class="pill ' + (isPlan ? 'gold' : (g.id === 'chapter' ? 'chapter' : 'style')) + '">' + esc(n.label) + '</span>' + (done ? '<span class="read-mark">已读</span>' : '') + '</div>' +
          '<h3>' + esc(n.title) + '</h3><p>' + esc(n.sub) + '</p>' +
          '<div class="n-foot"><span>约 ' + n.minutes + ' 分钟</span><span>·</span><span>' + fmt(n.chars) + ' 字</span><span class="go">' + (done ? '再读一遍' : '开始阅读') + ' →</span></div></a>';
      }).join('');
      return '<section class="note-group"><div class="group-head"><h2>' + esc(g.title) + '</h2><p>' + esc(g.desc) + '</p></div><div class="note-grid">' + cards + '</div></section>';
    }).join('');
    return '<div class="view">' +
      '<section class="page-head"><p class="eyebrow">复习资料</p><h1>成体系地过一遍</h1><p class="lead">' + NOTES.length + ' 份系统讲义：总纲、第 1～8 章、蓝桥专项、考前速查、扩展地图与来源校订。和精讲卡互为表里，适合成块阅读与查漏。</p></section>' +
      '<section class="panel progress-panel" style="margin-top:0"><div class="progress-top"><div class="pt-main"><b>讲义阅读进度</b><small>已读 ' + read + ' / ' + NOTES.length + ' 份 · 考前优先看《考前速查》与《来源与校订》</small></div><div class="progress-num">' + pct + '<small>%</small></div></div><div class="bar"><i style="width:' + pct + '%"></i></div></section>' +
      groups +
      '<p class="footer-note">所有讲义均由本站按标准 C 与公开考纲归纳重写；引用来源与校订口径见 <a href="#/note/sources">来源与校订说明</a>。</p>' +
    '</div>';
  }
  function viewNote(id) {
    const n = NMAP.get(id);
    if (!n) return notFoundView('讲义不存在', 'notes');
    if (!state.readNotes.includes(id)) markNoteRead(id);
    const idx = NOTES.findIndex(x => x.id === id);
    const prev = idx > 0 ? NOTES[idx - 1] : null;
    const next = idx >= 0 && idx < NOTES.length - 1 ? NOTES[idx + 1] : null;
    const nav = (prev || next)
      ? '<nav class="note-nav" aria-label="讲义翻页"><div class="nav-pair">' +
          (prev ? '<a class="note-nav-a" href="#/note/' + esc(prev.id) + '"><small>← 上一篇 · ' + esc(prev.label) + '</small><b>' + esc(prev.title) + '</b></a>' : '<span></span>') +
          (next ? '<a class="note-nav-b" href="#/note/' + esc(next.id) + '"><small>下一篇 · ' + esc(next.label) + ' →</small><b>' + esc(next.title) + '</b></a>' : '<span></span>') +
        '</div></nav>'
      : '';
    return '<div class="view">' +
      '<article class="note-article">' +
        '<header class="note-head"><div class="n-meta"><span class="pill chapter">' + esc(n.label) + '</span><span class="pill ok">已标记已读</span></div>' +
          '<h1>' + esc(n.title) + '</h1>' +
          '<p class="note-sub">' + esc(n.sub) + '</p>' +
          '<div class="note-meta"><span>约 ' + n.minutes + ' 分钟</span><span>·</span><span>' + fmt(n.chars) + ' 字</span><span>·</span><span>更新 ' + esc(DATA.meta.updated) + '</span></div>' +
        '</header>' +
        '<div class="note-body prose">' + n.html + '</div>' +
      '</article>' +
      nav +
      '<div class="bottom-links"><a class="btn ghost small" href="#/notes">← 全部复习资料</a>' + (id !== 'sources' ? '<a class="btn ghost small" href="#/note/sources">来源与校订</a>' : '') + '<button class="btn ghost small" type="button" data-action="scroll-top">回到顶部 ↑</button></div>' +
      '<p class="footer-note">读完后去题库找对应章节练 5～10 题，效果比反复阅读更好。</p>' +
    '</div>';
  }

  /* ---------------- Admission checklist ---------------- */
  function viewMust() {
    const done = MUST_QS.filter(q => state.answered[q.id]).length;
    const right = MUST_QS.filter(q => qResult(q.id) === 'right').length;
    const wrong = MUST_QS.filter(q => qResult(q.id) === 'wrong').length;
    const pct = MUST_QS.length ? Math.round(done / MUST_QS.length * 100) : 0;
    const list = MUST_QS.map(q => {
      const tag = q.bank === 'orig' ? '原卷' : (q.bank === 'alg' ? '算法' : (q.bank === 'lab' ? '基础' : (q.chapter === 9 ? '进阶' : '新题')));
      const title = q.bank === 'alg' || q.bank === 'lab' ? q.moduleLabel + ' · ' + q.style + ' · ' + preview(q, 55) : (q.bank === 'orig' ? '第 ' + q.no + ' 题 · ' + preview(q, 55) : q.group + ' · ' + q.style + ' · ' + preview(q, 55));
      const rec = state.answered[q.id];
      const badge = rec ? '<span class="status-badge ' + rec.result + '">' + (rec.result === 'right' ? '已做对' : '做错了') + '</span>' : '<span class="status-badge todo">未做</span>';
      return '<div class="me-row"><button class="me-main" type="button" data-go="q/' + esc(q.id) + '"><span class="pill ' + (q.bank === 'orig' ? 'style' : 'chapter') + '">' + tag + '</span><span class="me-title">' + esc(title) + '</span>' + badge + '</button><button class="mini-btn" type="button" data-action="redo" data-id="' + esc(q.id) + '">重做</button></div>';
    }).join('');
    return '<div class="view">' +
      '<section class="page-head"><p class="eyebrow">名校课程 / 实验室准入</p><h1>准入必做清单</h1><p class="lead">按 985 课程与实验室招新的共同要求挑出的 ' + MUST_QS.length + ' 道硬题：基础 IO/分支/循环/函数、指针、结构体、矩阵、Debug 与核心算法；不要求名校卷，先把这些独立做对。</p></section>' +
      '<section class="panel progress-panel" style="margin-top:0"><div class="progress-top"><div class="pt-main"><b>清单进度：' + done + ' / ' + MUST_QS.length + ' 题</b><small>做对 ' + right + ' · 错题 ' + wrong + ' · 剩余 ' + (MUST_QS.length - done) + ' 题；与《基础衔接路线》第 9 节配套</small></div><div class="progress-num">' + pct + '<small>%</small></div></div><div class="bar"><i style="width:' + pct + '%"></i></div><div class="dx-actions"><button class="btn primary small" type="button" data-action="random-must">随机做一题</button><a class="btn ghost small" href="#/bank/lab">去基础综合</a><a class="btn ghost small" href="#/bank/alg">去算法题库</a><a class="btn ghost small" href="#/diagnose">基础诊断</a></div></section>' +
      '<h2 class="sec-title">31 题清单 <span class="count">点题目进入 · 点重做清空记录</span></h2>' +
      '<div class="panel" style="padding:13px"><div class="me-list">' + list + '</div></div>' +
      '<p class="footer-note">“准入必做”同时标在题库卡片与题目详情中；做完后去“基础诊断（限时 8 分钟）”复测，并在“间隔复习”里定期回炉。</p>' +
    '</div>';
  }

  /* ---------------- Paper builder (组卷模拟) ---------------- */
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function paperPool(scope) {
    const auto = ALL_QS.filter(q => q.type === 'choice' || q.type === 'fill');
    if (scope === 'all') return auto;
    if (scope === 'found') return auto.filter(q => q.bank === 'lab');
    return auto.filter(q => (q.bank === 'new' && q.chapter !== 9) || q.bank === 'orig');
  }
  function stopPaperTimer() { if (paperTimerId) { clearInterval(paperTimerId); paperTimerId = 0; } }
  function tickPaperTimer() {
    if (!ui.paper || ui.paper.phase !== 'exam' || !ui.paper.deadline) { stopPaperTimer(); return; }
    const remain = Math.max(0, ui.paper.deadline - Date.now());
    const sec = Math.ceil(remain / 1000);
    const el = document.getElementById('paper-timer');
    if (el) el.textContent = '剩余 ' + String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
    if (remain <= 0) {
      stopPaperTimer();
      if (parseRoute().name === 'paper' && ui.paper.phase === 'exam') { toast('时间到，自动交卷'); finishPaper(); }
    }
  }
  function startPaperTimer() {
    stopPaperTimer();
    if (!ui.paper || ui.paper.phase !== 'exam' || !ui.paper.deadline) return;
    tickPaperTimer();
    if (ui.paper.deadline > Date.now()) paperTimerId = setInterval(tickPaperTimer, 500);
  }
  function startPaper(cfg) {
    const c = cfg || {
      scope: (document.getElementById('paper-scope') || {}).value || 'core',
      choice: Number((document.getElementById('paper-choice') || {}).value || 10),
      fill: Number((document.getElementById('paper-fill') || {}).value || 5),
      minutes: Number((document.getElementById('paper-time') || {}).value || 30)
    };
    const pool = paperPool(c.scope);
    const cp = shuffle(pool.filter(q => q.type === 'choice'));
    const fp = shuffle(pool.filter(q => q.type === 'fill'));
    const nc = Math.min(Math.max(0, c.choice), cp.length);
    const nf = Math.min(Math.max(0, c.fill), fp.length);
    if (nc + nf === 0) { toast('当前范围没有可用的客观题，请换范围或增加题量'); return; }
    const ids = cp.slice(0, nc).map(q => q.id).concat(fp.slice(0, nf).map(q => q.id));
    const minutes = c.minutes || 30;
    ui.paper = { phase: 'exam', config: { scope: c.scope, choice: nc, fill: nf, minutes: minutes }, ids: ids, answers: {}, deadline: Date.now() + minutes * 60000, startedAt: Date.now(), result: null };
    render();
    window.scrollTo(0, 0);
  }
  function paperAnsweredCount() {
    if (!ui.paper || !ui.paper.ids) return 0;
    let n = 0;
    ui.paper.ids.forEach(id => {
      const q = QMAP.get(id); const a = ui.paper.answers[id];
      if (!q) return;
      if (q.type === 'choice' ? typeof a === 'number' : (typeof a === 'string' && a.trim() !== '')) n++;
    });
    return n;
  }
  function updatePaperStatus() {
    if (!ui.paper || ui.paper.phase !== 'exam') return;
    const el = document.getElementById('paper-answered');
    if (el) el.textContent = String(paperAnsweredCount());
  }
  function finishPaper() {
    if (!ui.paper || ui.paper.phase !== 'exam') return;
    stopPaperTimer();
    let right = 0; const review = [];
    ui.paper.ids.forEach(id => {
      const q = QMAP.get(id); if (!q) return;
      const ans = ui.paper.answers[id];
      let ok = false, your = '未作答';
      if (q.type === 'choice') {
        const correct = new Set([q.answer_index].concat(q.alt_indexes || []));
        ok = typeof ans === 'number' && correct.has(ans);
        your = typeof ans === 'number' ? ('ABCD'[ans] + '. ' + stripHtml((q.optionsHtml || [])[ans] || '')) : '未作答';
      } else {
        ok = typeof ans === 'string' && (q.accepted || []).map(normFill).includes(normFill(ans));
        your = (typeof ans === 'string' && ans.trim()) ? ans.trim() : '未作答';
      }
      if (ok) right++;
      review.push({ q: q, ok: ok, your: your, ans: ans });
    });
    ui.paper.result = { total: review.length, right: right, pct: review.length ? Math.round(right / review.length * 100) : 0, spent: Math.max(0, Math.round((Date.now() - ui.paper.startedAt) / 1000)), review: review };
    ui.paper.phase = 'result';
    render();
    window.scrollTo(0, 0);
  }
  function viewPaperConfig() {
    const c = (ui.paper && ui.paper.config) || { scope: 'core', choice: 10, fill: 5, minutes: 30 };
    const opts = (defs, cur) => defs.map(x => '<option value="' + x[0] + '"' + (String(cur) === String(x[0]) ? ' selected' : '') + '>' + x[1] + '</option>').join('');
    return '<div class="view">' +
      '<section class="page-head"><p class="eyebrow">组卷模拟</p><h1>自己组一套卷</h1><p class="lead">从题库的客观题（单选、判断、填空）随机抽题，按设定时长倒计时；交卷自动评分并给逐题解析。只考客观题；读程序/编程题请回题库自评。</p></section>' +
      '<section class="panel paper-config"><h3>组卷设置</h3>' +
      '<div class="filter-row paper-config-row">' +
        '<label class="field">范围<select id="paper-scope">' + opts([['core', '新题库核心 + 原卷（推荐）'], ['all', '全部题库客观题'], ['found', '基础综合 / 名校期末风格客观题']], c.scope) + '</select></label>' +
        '<label class="field">单选题数<select id="paper-choice">' + opts([[5, '5 题'], [10, '10 题'], [15, '15 题'], [20, '20 题']], c.choice) + '</select></label>' +
        '<label class="field">填空题数<select id="paper-fill">' + opts([[0, '0 题'], [3, '3 题'], [5, '5 题'], [8, '8 题']], c.fill) + '</select></label>' +
        '<label class="field">限时<select id="paper-time">' + opts([[15, '15 分钟'], [30, '30 分钟'], [45, '45 分钟'], [60, '60 分钟']], c.minutes) + '</select></label>' +
      '</div>' +
      '<p class="paper-note">提示：范围“基础综合/名校期末风格”客观题较少，填空题会自动截为可用的 0 题并调整题量；所有试卷独立计分，不写入刷题进度、错题本与诊断。</p>' +
      '<div class="dx-actions"><button class="btn primary" type="button" data-action="paper-start">开始组卷并计时</button><a class="btn ghost" href="#/bank/new">先去题库</a></div></section>' +
      '<p class="footer-note">组卷可反复使用：交卷后点“按同配置再来一套”会重新随机抽题；每次结果只保存在当前会话。</p>' +
    '</div>';
  }
  function viewPaperExam() {
    const ids = ui.paper.ids || [];
    const choiceQ = ids.map(id => QMAP.get(id)).filter(q => q && q.type === 'choice');
    const fillQ = ids.map(id => QMAP.get(id)).filter(q => q && q.type === 'fill');
    const qHtml = (q, num) => {
      const ans = ui.paper.answers[q.id];
      const meta = q.bank === 'orig' ? ('原卷 · 第 ' + q.no + ' 题') : (q.bank === 'new' ? '新题库 · ' + chapterLabel(q.chapter) : q.moduleLabel);
      let body = '<div class="q-stem">' + (q.stemHtml || esc(q.stem || '')) + '</div>';
      if (q.type === 'choice') {
        body += '<div class="options" style="margin-top:10px" role="radiogroup" aria-label="第 ' + num + ' 题选项">' + (q.options || []).map((o, i) =>
          '<button class="opt' + (ans === i ? ' selected' : '') + '" type="button" data-paper-opt="' + i + '" data-qid="' + esc(q.id) + '"><span class="opt-key">' + 'ABCD'[i] + '</span><span class="opt-text">' + (q.optionsHtml && q.optionsHtml[i] ? q.optionsHtml[i] : esc(o)) + '</span></button>').join('') + '</div>';
      } else {
        body += '<input class="paper-fill" type="text" data-paper-fill data-qid="' + esc(q.id) + '" autocomplete="off" placeholder="输入答案后继续" value="' + esc(ans || '') + '" aria-label="第 ' + num + ' 题答案">';
      }
      return '<section class="panel paper-q" data-paper-q="' + esc(q.id) + '"><div class="paper-q-head"><b class="paper-q-no">' + num + '.</b><span class="pill style">' + esc(meta) + '</span><span class="pill">' + esc(q.style) + '</span>' + diffDots(q.difficulty) + '</div>' + body + '</section>';
    };
    let n = 0;
    return '<div class="view paper-view">' +
      '<section class="page-head"><p class="eyebrow">组卷模拟 · 限时 ' + ui.paper.config.minutes + ' 分钟</p><h1>模拟试卷</h1><p class="lead">共 ' + ids.length + ' 题（单选/判断 ' + choiceQ.length + ' 题 + 填空 ' + fillQ.length + ' 题）。全部答完后点“交卷”，或等倒计时自动交卷；中途可点底部导航离开，试卷会保留到重新组卷。</p></section>' +
      '<div class="paper-bar"><span id="paper-timer" class="dx-timer" role="timer">剩余 --:--</span><span class="paper-progress">已答 <b id="paper-answered">' + paperAnsweredCount() + '</b> / ' + ids.length + '</span></div>' +
      (choiceQ.length ? '<h2 class="paper-sec-title">一、单项选择题（含判断）</h2>' + choiceQ.map(q => qHtml(q, ++n)).join('') : '') +
      (fillQ.length ? '<h2 class="paper-sec-title">二、填空题</h2>' + fillQ.map(q => qHtml(q, ++n)).join('') : '') +
      '<div class="paper-submit-wrap"><button class="btn primary wide" type="button" data-action="paper-submit">交卷并查看成绩</button></div>' +
      '<p class="footer-note">交卷前不会显示对错；交卷后给出总分、用时与逐题解析。未作答按错处理。</p>' +
    '</div>';
  }
  function viewPaperResult() {
    const r = ui.paper.result;
    if (!r) return viewPaperConfig();
    const mins = Math.floor(r.spent / 60), secs = r.spent % 60;
    const advice = r.pct >= 90 ? '这套卷完成得很好，基础客观题已经很稳；把错题回炉后可以加大题量或换“全部题库”。' : (r.pct >= 70 ? '基础不错，但还有失分点；逐题看解析，尤其是错题对应的精讲卡。' : '基础客观题仍有漏洞；先在“基础诊断”和“基础综合”补弱项，再回来做组卷。');
    const items = r.review.map((it, i) => {
      const q = it.q;
      let rightText = '';
      if (q.type === 'choice') rightText = 'ABCD'[q.answer_index] + '. ' + stripHtml((q.optionsHtml || [])[q.answer_index] || '');
      else rightText = stripHtml(q.answerHtml || q.answer || '') || ((q.accepted || [])[0] || '');
      return '<details class="dx-review-item ' + (it.ok ? 'ok' : 'bad') + '"><summary><span class="dx-num">' + (i + 1) + '</span><span class="pill ' + (q.bank === 'orig' ? 'style' : 'chapter') + '">' + esc(q.bank === 'orig' ? '原卷第 ' + q.no + ' 题' : (q.bank === 'new' ? chapterLabel(q.chapter) : q.moduleLabel)) + '</span><span class="dx-rev-stem">' + esc(preview(q, 60)) + '</span><span class="dx-mark">' + (it.ok ? '✓ 正确' : '✗ 错误') + '</span></summary><div class="dx-rev-body"><p class="dx-line"><b>你的答案：</b>' + esc(it.your) + '</p><p class="dx-line"><b>正确答案：</b>' + esc(rightText) + '</p><div class="prose-sm">' + (q.explainHtml || '') + '</div><div class="dx-rev-links"><a class="btn ghost small" href="#/q/' + esc(q.id) + '">去题目页</a>' + (q.topicCard ? '<a class="btn ghost small" href="#/topic/' + esc(q.topicCard) + '">回精讲卡</a>' : '') + '</div></div></details>';
    }).join('');
    return '<div class="view">' +
      '<section class="page-head"><p class="eyebrow">组卷成绩</p><h1>模拟卷结果</h1><p class="lead">共 ' + r.total + ' 题 · 用时 ' + mins + ' 分 ' + secs + ' 秒 · 自动判分（未答按错）</p></section>' +
      '<section class="panel dx-summary"><div class="dx-score"><b>' + r.right + '</b><span>/ ' + r.total + '</span><i>' + r.pct + '%</i></div><div><h2>整体建议</h2><p>' + esc(advice) + '</p></div></section>' +
      '<div class="dx-actions"><button class="btn primary" type="button" data-action="paper-retry">按同配置再来一套</button><button class="btn ghost" type="button" data-action="paper-config">重新设置</button><a class="btn ghost" href="#/bank/new">去题库</a></div>' +
      '<h2 class="sec-title">逐题解析 <span class="count">点开看解析</span></h2><div class="dx-review">' + items + '</div>' +
      '<p class="footer-note">组卷结果只保存在当前会话，不写入刷题进度与错题本；想长期复习可把错题补进错题本或题目笔记。</p>' +
    '</div>';
  }
  function viewPaper() {
    if (!ui.paper) ui.paper = { phase: 'config', config: { scope: 'core', choice: 10, fill: 5, minutes: 30 }, ids: [], answers: {}, deadline: 0, startedAt: 0, result: null };
    if (ui.paper.phase === 'exam' && ui.paper.ids && ui.paper.ids.length) return viewPaperExam();
    if (ui.paper.phase === 'result' && ui.paper.result) return viewPaperResult();
    ui.paper.phase = 'config';
    return viewPaperConfig();
  }

  /* ---------------- Spaced review ---------------- */
  function viewReview() {
    const due = dueQuestions();
    const list = due.length
      ? due.map(q => {
        const tag = q.bank === 'orig' ? '原卷' : (q.bank === 'alg' ? '算法' : (q.bank === 'lab' ? '基础' : (q.chapter === 9 ? '进阶' : '新题')));
        const title = q.bank === 'orig' ? '第 ' + q.no + ' 题 · ' + preview(q, 60) : (q.bank === 'alg' || q.bank === 'lab' ? q.moduleLabel + ' · ' + q.style + ' · ' + preview(q, 50) : q.group + ' · ' + q.style + ' · ' + preview(q, 50));
        return '<div class="me-row"><button class="me-main" type="button" data-go="q/' + esc(q.id) + '"><span class="pill ' + (q.bank === 'orig' ? 'style' : 'chapter') + '">' + tag + '</span><span class="me-title">' + esc(title) + '</span></button><button class="mini-btn" type="button" data-action="redo" data-id="' + esc(q.id) + '">重做</button></div>';
      }).join('')
      : '<p class="empty-mini">今天没有到期复习题。做错的题 1 天后、做对的题 7 天后会自动进入这里；先去题库练几题吧。</p>';
    return '<div class="view">' +
      '<section class="page-head"><p class="eyebrow">间隔复习</p><h1>今日复习队列</h1><p class="lead">错题 1 天后到期，做对的题 7 天后到期；重做后按新结果重新计时。到期题按上次作答时间从早到晚排列。</p></section>' +
      '<section class="panel"><div class="progress-top"><div class="pt-main"><b>今日待复习：' + due.length + ' 题</b><small>先做最久没碰的题；做错的题会重新进入 1 天复习周期</small></div><div class="progress-num">' + due.length + '</div></div><div class="dx-actions"><a class="btn ghost small" href="#/me">← 返回我的</a><a class="btn primary small" href="#/bank/new">去题库练新题</a></div></section>' +
      '<h2 class="sec-title">到期列表 <span class="count">' + due.length + '</span></h2>' +
      '<div class="panel" style="padding:13px"><div class="me-list">' + list + '</div></div>' +
      '<p class="footer-note">间隔复习只按本机记录计算；换设备请先在“我的”导出/导入学习记录。</p>' +
    '</div>';
  }

  /* ---------------- Me ---------------- */
  function viewMe() {
    const st = stats();
    const wrongQs = ALL_QS.filter(q => qResult(q.id) === 'wrong');
    const favQs = ALL_QS.filter(q => isFav(q.id));
    const core = NEW_QS.filter(q => q.chapter !== 9);
    const extra = NEW_QS.filter(q => q.chapter === 9);
    const doneOf = arr => arr.filter(q => state.answered[q.id]).length;
    const rows = (arr, mode) => arr.length ? arr.map(q => {
      const tag = q.bank === 'orig' ? '原卷' : (q.chapter === 9 ? '进阶' : '新题');
      const title = q.bank === 'orig' ? '第 ' + q.no + ' 题 · ' + preview(q, 70) : q.group + ' · ' + q.style + ' · ' + preview(q, 60);
      const btn = mode === 'fav'
        ? '<button class="mini-btn" type="button" data-action="unfav" data-id="' + esc(q.id) + '">取消收藏</button>'
        : '<button class="mini-btn" type="button" data-action="redo" data-id="' + esc(q.id) + '">重做</button>';
      return '<div class="me-row"><button class="me-main" type="button" data-go="q/' + esc(q.id) + '"><span class="pill ' + (q.bank === 'orig' ? 'style' : 'chapter') + '">' + tag + '</span><span class="me-title">' + esc(title) + '</span></button>' + btn + '</div>';
    }).join('') : '<p class="empty-mini">' + (mode === 'fav' ? '还没有收藏题目。做题时点「收藏」按钮，本就会出现在这里。' : '错题本是空的——继续做新题，或把不熟的题自评进错题本。') + '</p>';

    const dg = state.diagnose;
    const dov = dg ? dxOverview(dg) : null;
    const dxPanel = dov
      ? '<section class="panel dx-last"><div class="progress-top"><div class="pt-main"><b>最近基础诊断：' + dov.correct + ' / ' + dov.total + '</b><small>' + esc(dg.date || '') + ' · ' + (dov.weak.length ? '待补：' + dov.weak.map(s => '第' + s.ch + '章').join('、') : '8 章全部掌握') + '</small></div><div class="progress-num">' + Math.round(dov.correct / dov.total * 100) + '<small>%</small></div></div><div class="dx-actions"><button class="btn ghost small" type="button" data-action="dx-view-last">查看报告</button><button class="btn primary small" type="button" data-action="dx-start">重新诊断</button></div></section>'
      : '<section class="panel dx-last"><div class="progress-top"><div class="pt-main"><b>还没做过基础诊断</b><small>16 题覆盖 8 章，约 6 分钟；自动生成章节弱项报告</small></div><button class="btn primary small" type="button" data-action="dx-start">开始诊断</button></div></section>';

    const masters = [
      ['新题库 · 核心 94', doneOf(core), core.length, '#/bank/new'],
      ['新题库 · 蓝桥进阶 10', doneOf(extra), extra.length, '#/bank/new'],
      ['原卷 30 题', doneOf(ORIG_QS), ORIG_QS.length, '#/bank/orig'],
      ['算法题库（原创仿真题）', doneOf(ALG_QS), ALG_QS.length, '#/bank/alg'],
      ['基础综合题库', doneOf(LAB_QS), LAB_QS.length, '#/bank/lab'],
      ['精讲卡 50 张', st.topicsRead, TOPICS.length, '#/topics'],
      ['复习讲义 ' + NOTES.length + ' 份', st.notesRead, NOTES.length, '#/notes']
    ].map(([label, d, total, href]) => {
      const p = total ? Math.round(d / total * 100) : 0;
      return '<div class="panel master-panel"><div class="master-row"><b>' + label + '</b><span><a href="' + href + '">' + d + ' / ' + total + ' · ' + p + '%</a></span></div><div class="bar" style="margin:7px 0 0"><i style="width:' + p + '%"></i></div></div>';
    }).join('');

    return '<div class="view">' +
      '<section class="page-head"><p class="eyebrow">我的</p><h1>学习记录与错题本</h1><p class="lead">所有进度只保存在这台设备的浏览器里，不上传服务器。换设备或清缓存前可先导出学习记录。</p></section>' +
      '<div class="stat-grid">' +
        '<div class="stat-card"><b>' + st.done + '</b><span>已做题 / ' + ALL_QS.length + '</span><small>今日已练 ' + todayCount() + ' 题</small></div>' +
        '<div class="stat-card"><b>' + st.acc + '%</b><span>正确率</span><small>对 ' + st.right + ' · 错 ' + st.wrong + '</small></div>' +
        '<div class="stat-card accent"><b>' + st.wrong + '</b><span>错题本</span><small>点错题可重做</small></div>' +
        '<div class="stat-card"><b>' + st.fav + '</b><span>收藏</span><small>精讲已读 ' + st.topicsRead + ' · 讲义已读 ' + st.notesRead + '</small></div>' +
      '</div>' +
      dxPanel +
      '<h2 class="sec-title">准入必做清单 <span class="count">' + MUST_QS.filter(q => state.answered[q.id]).length + ' / ' + MUST_QS.length + '</span></h2>' +
      '<section class="panel dx-last"><div class="progress-top"><div class="pt-main"><b>名校课程 / 实验室准入 · ' + MUST_QS.length + ' 题</b><small>基础、指针、结构体、矩阵、Debug、核心算法；做完去基础诊断限时复测</small></div><a class="btn ghost small" href="#/must">查看清单 →</a></div><div class="bar" style="margin:10px 0 0"><i style="width:' + (MUST_QS.length ? Math.round(MUST_QS.filter(q => state.answered[q.id]).length / MUST_QS.length * 100) : 0) + '%"></i></div></section>' +
      '<h2 class="sec-title">间隔复习</h2>' +
      '<section class="panel dx-last"><div class="progress-top"><div class="pt-main"><b>今日复习：' + dueQuestions().length + ' 题到期</b><small>错题 1 天后、做对 7 天后进入复习队列；重做后按新结果重新计时</small></div><a class="btn ghost small" href="#/review">进入复习 →</a></div></section>' +
      '<h2 class="sec-title">掌握度</h2>' + masters +
      '<h2 class="sec-title">错题本 <span class="count">' + wrongQs.length + '</span></h2>' +
      '<div class="panel" style="padding:13px"><div class="me-list">' + rows(wrongQs, 'wrong') + '</div></div>' +
      '<h2 class="sec-title">我的收藏 <span class="count">' + favQs.length + '</span></h2>' +
      '<div class="panel" style="padding:13px"><div class="me-list">' + rows(favQs, 'fav') + '</div></div>' +
      '<h2 class="sec-title">数据与设置</h2>' +
      '<section class="panel settings-panel"><div class="settings-row"><p>导出 JSON 备份，换设备时可导入合并（同题保留较新记录，收藏/已读取并集）；重置只清空本设备的学习进度（答题、错题、收藏、已读、诊断记录），不会删除题库内容。</p><div class="link-row" style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost small" type="button" data-action="export">导出学习记录</button><button class="btn ghost small" type="button" data-action="import-progress">导入学习记录</button><input id="import-file" type="file" accept=".json,application/json" hidden><button class="btn danger-ghost small" type="button" data-action="reset-all">重置学习进度</button></div></div></section>' +
      '<section class="panel settings-panel"><h3>关于本站</h3><ul class="about-list">' +
        '<li><b>版本：</b>C Sprint v' + esc(DATA.meta.version) + '（' + esc(DATA.meta.updated) + '）</li>' +
        '<li><b>内容规模：</b>' + DATA.meta.stats.totalQuestions + ' 题（新题 ' + DATA.meta.stats.newTotal + ' + 原卷 ' + DATA.meta.stats.orig + '）、' + DATA.meta.stats.topics + ' 张精讲卡、' + DATA.meta.stats.notes + ' 份讲义</li>' +
        '<li><b>正文字符：</b>' + fmt(DATA.meta.stats.bodyChars) + ' / ' + fmt(DATA.meta.stats.budget) + '（汉字 ' + fmt(DATA.meta.stats.hanChars) + '）</li>' +
        '<li><b>范围：</b>期末第 1～8.2 章；8.3 以后与蓝桥进阶只作选做拓展，不混入核心范围。</li>' +
        '<li><b>来源与校订：</b><a href="#/note/sources">查看说明</a> · <b>离线：</b>可安装为 PWA，或使用单文件离线版</li>' +
      '</ul></section>' +
      '<p class="footer-note">C 语言学习资料，仅供个人复习与备赛。原卷版权归原作者/学校所有；解析非官方答案，老师标准不同时以老师为准。</p>' +
    '</div>';
  }

  /* ---------------- modal & actions ---------------- */
  function showConfirm(opts) {
    ui.lastFocus = document.activeElement;
    const okText = opts.okText || '确认';
    modalRoot.innerHTML = '<div class="modal-backdrop" data-modal-backdrop><div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">' +
      '<h3 id="modal-title">' + esc(opts.title || '确认') + '</h3><p>' + esc(opts.text || '') + '</p>' +
      '<div class="modal-actions"><button class="btn ghost small" type="button" data-modal-cancel>取消</button><button class="btn ' + (opts.danger ? 'danger-ghost' : 'primary') + ' small" type="button" data-modal-ok>' + esc(okText) + '</button></div></div></div>';
    ui.modalOk = opts.onOk || null;
    const ok = modalRoot.querySelector('[data-modal-ok]');
    if (ok) ok.focus();
  }
  function closeModal() {
    modalRoot.innerHTML = '';
    ui.modalOk = null;
    if (ui.lastFocus && typeof ui.lastFocus.focus === 'function') { try { ui.lastFocus.focus(); } catch (e) {} }
  }
  function exportState() {
    try {
      const payload = { app: 'c-sprint', version: DATA.meta.version, exportedAt: new Date().toISOString(), state: state };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'c-sprint-progress.json';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1200);
      toast('学习记录已导出');
    } catch (e) { toast('导出失败：浏览器不支持下载'); }
  }
  function redoQuestion(id) {
    if (!QMAP.has(id)) return;
    delete state.answered[id];
    delete ui.selected[id];
    delete ui.revealed[id];
    state.last = id;
    saveState();
  }
  function submitChoice() {
    const route = ui.currentRoute;
    if (!route || route.name !== 'q') return;
    const q = QMAP.get(route.id);
    if (!q || q.type !== 'choice' || state.answered[q.id]) return;
    const sel = ui.selected[q.id];
    if (sel == null) { toast('先选一个选项'); return; }
    const correct = new Set([q.answer_index].concat(q.alt_indexes || []));
    const ok = correct.has(sel);
    recordResult(q.id, ok ? 'right' : 'wrong', { given: sel });
    delete ui.selected[q.id];
    render(true);
    toast(ok ? '回答正确，已记录' : '答错了，已自动加入错题本');
  }
  function submitFill(form) {
    const id = form.getAttribute('data-id');
    const q = QMAP.get(id);
    if (!q || q.type !== 'fill' || state.answered[id]) return;
    const input = form.elements.fill;
    const val = input ? input.value : '';
    if (!val.trim()) { toast('先填写答案再提交'); if (input) input.focus(); return; }
    const accepted = (q.accepted || []).map(normFill);
    const ok = accepted.includes(normFill(val));
    recordResult(id, ok ? 'right' : 'wrong', { given: val.trim().slice(0, 200) });
    ui.revealed[id] = true;
    render(true);
    toast(ok ? '回答正确，已记录' : '答错了，已自动加入错题本');
  }
  function handleAction(btn) {
    const action = btn.getAttribute('data-action');
    const route = ui.currentRoute || parseRoute();
    if (action === 'set-status') {
      filters[btn.getAttribute('data-tab') || 'new'].status = btn.getAttribute('data-value') || 'all';
      render(true);
    } else if (action === 'clear-filters') {
      const tab = btn.getAttribute('data-tab') || 'new';
      filters[tab] = (tab === 'alg' || tab === 'lab') ? { module: 'all', style: 'all', status: 'all', q: '' } : { chapter: 'all', style: 'all', status: 'all', q: '' };
      render(true);
    } else if (action === 'submit-choice') {
      submitChoice();
    } else if (action === 'reveal') {
      if (route.name === 'q') { ui.revealed[route.id] = true; render(true); }
    } else if (action === 'self-right' || action === 'self-wrong') {
      if (route.name !== 'q') return;
      const q = QMAP.get(route.id);
      if (!q || q.type !== 'self' || state.answered[q.id]) return;
      const ok = action === 'self-right';
      recordResult(q.id, ok ? 'right' : 'wrong');
      render(true);
      toast(ok ? '已记录：掌握' : '已加入错题本');
    } else if (action === 'redo') {
      const id = btn.getAttribute('data-id');
      redoQuestion(id);
      if (route.name === 'q' && route.id === id) render(true);
      else go('q/' + id);
    } else if (action === 'unfav') {
      const id = btn.getAttribute('data-id');
      toggleFav(id);
      render(true);
    } else if (action === 'clear-topic-search') {
      ui.topicQuery = '';
      updateTopicList();
    } else if (action === 'clear-bank-search') {
      const tab = btn.getAttribute('data-bank') || 'new';
      if (filters[tab]) filters[tab].q = '';
      const inp = document.getElementById('bank-search');
      if (inp) inp.value = '';
      updateBankList(tab);
    } else if (action === 'clear-topic-filters') {
      ui.topicQuery = ''; ui.topicChapter = 'all';
      const inp = document.getElementById('topic-search'); if (inp) inp.value = '';
      updateTopicList();
    } else if (action === 'scroll-top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (action === 'try-code') {
      const q = QMAP.get(btn.getAttribute('data-id') || '');
      const m = q && String(q.answer || '').match(/```c\r?\n([\s\S]*?)```/);
      if (m) {
        if (!ui.lab.engine) ui.lab.engine = defaultLabEngine();
        ui.lab.code = m[1].trim();
        ui.lab.input = '';
        ui.lab.loaded = true;
        ui.lab.custom = true;
        ui.lab.last = null; ui.lab.live = ''; ui.lab.phase = ''; ui.lab.running = false; ui.lab.elapsed = 0;
        go('lab');
      }
    } else if (action === 'random-question') {
      const tab = btn.getAttribute('data-tab') || 'new';
      const pool = filterQuestions(tab).filter(q => !state.answered[q.id]);
      const all = pool.length ? pool : filterQuestions(tab);
      if (!all.length) { toast('当前筛选下没有题目'); return; }
      const pick = all[Math.floor(Math.random() * all.length)];
      go('q/' + pick.id);
    } else if (action === 'random-must') {
      const pool = MUST_QS.filter(q => !state.answered[q.id]);
      const all = pool.length ? pool : MUST_QS;
      if (!all.length) return;
      go('q/' + all[Math.floor(Math.random() * all.length)].id);
    } else if (action === 'dx-start' || action === 'dx-start-timed') {
      const timed = action === 'dx-start-timed';
      ui.dx = { phase: 'quiz', index: 0, answers: {}, timed: timed, deadline: timed ? Date.now() + 8 * 60 * 1000 : 0 };
      if (route.name === 'diagnose') render(); else go('diagnose');
    } else if (action === 'dx-view-last') {
      if (state.diagnose) { ui.dx.phase = 'report'; if (route.name === 'diagnose') render(); else go('diagnose'); }
    } else if (action === 'dx-select') {
      if (route.name !== 'diagnose' || ui.dx.phase !== 'quiz') return;
      const idx = Math.max(0, Math.min(DIAG_QS.length - 1, ui.dx.index));
      const q = DIAG_QS[idx];
      const opt = parseInt(btn.getAttribute('data-dx-opt'), 10);
      if (q && opt >= 0 && opt < (q.options || []).length) {
        ui.dx.answers[q.id] = opt;
        render(true);
      }
    } else if (action === 'dx-next' || action === 'dx-prev') {
      if (route.name !== 'diagnose' || ui.dx.phase !== 'quiz') return;
      const len = DIAG_QS.length;
      const idx = Math.max(0, Math.min(len - 1, ui.dx.index));
      if (action === 'dx-prev') {
        if (idx > 0) { ui.dx.index = idx - 1; render(true); }
      } else {
        const q = DIAG_QS[idx];
        if (!q) return;
        if (ui.dx.answers[q.id] == null) { toast('先选一个答案，或点“不会，跳过”'); return; }
        if (idx < len - 1) { ui.dx.index = idx + 1; render(true); }
        else finishDiagnose();
      }
    } else if (action === 'dx-skip') {
      if (route.name !== 'diagnose' || ui.dx.phase !== 'quiz') return;
      const len = DIAG_QS.length;
      const idx = Math.max(0, Math.min(len - 1, ui.dx.index));
      if (idx < len - 1) { ui.dx.index = idx + 1; render(true); }
      else finishDiagnose();
    } else if (action === 'dx-finish') {
      if (route.name !== 'diagnose' || ui.dx.phase !== 'quiz') return;
      const idx = Math.max(0, Math.min(DIAG_QS.length - 1, ui.dx.index));
      const q = DIAG_QS[idx];
      if (q && ui.dx.answers[q.id] == null) { toast('先选一个答案，或点“不会，跳过”'); return; }
      finishDiagnose();
    } else if (action === 'paper-start') {
      startPaper();
    } else if (action === 'paper-submit') {
      if (route.name === 'paper' && ui.paper && ui.paper.phase === 'exam') finishPaper();
    } else if (action === 'paper-retry') {
      const cfg = ui.paper && ui.paper.config;
      if (cfg) startPaper(cfg); else startPaper();
    } else if (action === 'paper-config') {
      const cfg = (ui.paper && ui.paper.config) || { scope: 'core', choice: 10, fill: 5, minutes: 30 };
      stopPaperTimer();
      ui.paper = { phase: 'config', config: cfg, ids: [], answers: {}, deadline: 0, startedAt: 0, result: null };
      render();
    } else if (action === 'lab-engine') {
      const mode = btn.getAttribute('data-engine');
      if (mode === 'clang' && !canUseClang()) { toast('离线单文件不支持真编译，请使用「离线极速 · JSCPP」'); return; }
      if (ui.lab.running) return;
      ui.lab.engine = mode === 'clang' ? 'clang' : 'jscpp';
      ui.lab.last = null; ui.lab.live = ''; ui.lab.phase = ''; ui.lab.elapsed = 0;
      const curEx = LAB_EXAMPLES[ui.lab.example];
      if (ui.lab.engine === 'jscpp' && curEx && curEx.requires === 'clang') {
        ui.lab.example = 'hello';
        ui.lab.code = LAB_EXAMPLES.hello.code;
        ui.lab.input = LAB_EXAMPLES.hello.input;
      }
      render(true);
    } else if (action === 'lab-run') {
      runLab();
    } else if (action === 'lab-example') {
      loadLabExample(btn.getAttribute('data-example'));
    } else if (action === 'lab-clear-output') {
      ui.lab.last = null; ui.lab.elapsed = 0; updateLabUi();
    } else if (action === 'lab-reset-example') {
      loadLabExample(ui.lab.example || 'hello');
    } else if (action === 'lab-goto-line') {
      const line = Math.max(1, parseInt(btn.getAttribute('data-line'), 10) || 1);
      const ta = document.getElementById('lab-code');
      if (ta) {
        const ls = ta.value.split('\n');
        let start = 0;
        for (let i = 0; i < line - 1 && i < ls.length; i++) start += ls[i].length + 1;
        const end = start + ((ls[line - 1] || '').length);
        ta.focus();
        try { ta.setSelectionRange(start, end); } catch (e) {}
        ta.scrollTop = Math.max(0, (line / Math.max(1, ls.length)) * ta.scrollHeight - ta.clientHeight / 2);
        toast('已定位到第 ' + line + ' 行');
      }
    } else if (action === 'export') {
      exportState();
    } else if (action === 'import-progress') {
      const inp = document.getElementById('import-file');
      if (inp) inp.click();
    } else if (action === 'reset-all') {
      showConfirm({
        title: '重置全部学习进度？', text: '会清空这台设备上的答题记录、错题本、收藏、精讲与讲义已读状态，且无法撤销。', okText: '清空并重置', danger: true,
        onOk: function () {
          state = defaultState();
          Object.keys(ui.selected).forEach(k => delete ui.selected[k]);
          Object.keys(ui.revealed).forEach(k => delete ui.revealed[k]);
          stopDxTimer();
          ui.dx = { phase: 'intro', index: 0, answers: {}, timed: false, deadline: 0 };
          saveState(); closeModal(); render(); toast('学习进度已重置');
        }
      });
    }
  }

  /* ---------------- events ---------------- */
  document.addEventListener('click', function (e) {
    const t = e.target;
    if (!(t instanceof Element)) return;

    if (t.closest('[data-modal-cancel]')) { e.preventDefault(); closeModal(); return; }
    if (t.closest('[data-modal-ok]')) {
      e.preventDefault();
      const fn = ui.modalOk; closeModal(); if (fn) fn();
      return;
    }
    if (t.matches('[data-modal-backdrop]')) { closeModal(); return; }

    const back = t.closest('[data-back]');
    if (back) {
      e.preventDefault();
      if (navCount > 0) history.back();
      else location.hash = '#/' + (back.getAttribute('data-back') || '');
      return;
    }

    const goEl = t.closest('[data-go]');
    if (goEl) {
      e.preventDefault();
      go(goEl.getAttribute('data-go'));
      return;
    }

    const fav = t.closest('[data-fav]');
    if (fav) {
      e.preventDefault();
      toggleFav(fav.getAttribute('data-fav'));
      render(true);
      return;
    }

    const opt = t.closest('[data-opt]');
    if (opt) {
      const route = parseRoute();
      if (route.name !== 'q') return;
      const q = QMAP.get(route.id);
      if (!q || q.type !== 'choice' || state.answered[q.id] || opt.disabled) return;
      ui.selected[q.id] = Number(opt.getAttribute('data-opt'));
      render(true);
      return;
    }

    const paperOpt = t.closest('[data-paper-opt]');
    if (paperOpt) {
      if (parseRoute().name !== 'paper' || !ui.paper || ui.paper.phase !== 'exam') return;
      const qid = paperOpt.getAttribute('data-qid') || '';
      const q = QMAP.get(qid);
      if (!q || q.type !== 'choice') return;
      ui.paper.answers[qid] = Number(paperOpt.getAttribute('data-paper-opt'));
      render(true);
      return;
    }

    const chip = t.closest('[data-topic-ch]');
    if (chip) {
      ui.topicChapter = chip.getAttribute('data-topic-ch') || 'all';
      updateTopicList();
      return;
    }

    const actionEl = t.closest('[data-action]');
    if (actionEl) {
      e.preventDefault();
      handleAction(actionEl);
    }
  });

  document.addEventListener('change', function (e) {
    const t = e.target;
    if (t && t.id === 'import-file') {
      const file = t.files && t.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = function () {
          try {
            const raw = JSON.parse(String(reader.result));
            const inc = raw && raw.state && typeof raw.state === 'object' ? raw.state : raw;
            if (!inc || typeof inc !== 'object') throw new Error('bad');
            state = mergeStates(state, inc);
            saveState();
            render(true);
            toast('学习记录已导入并合并');
          } catch (err) {
            toast('导入失败：不是有效的 C Sprint 学习记录 JSON');
          }
          t.value = '';
        };
        reader.onerror = function () { toast('导入失败：文件读取失败'); t.value = ''; };
        reader.readAsText(file);
      }
      return;
    }
    if (!(t instanceof HTMLSelectElement)) return;
    if (t.id === 'lab-std') {
      ui.lab.standard = t.value;
      ui.lab.last = null; ui.lab.elapsed = 0; ui.lab.live = '';
      updateLabUi();
      return;
    }
    const key = t.getAttribute('data-filter');
    const tab = t.getAttribute('data-bank');
    if (!key || !tab || !filters[tab]) return;
    filters[tab][key] = t.value;
    render(true);
  });

  document.addEventListener('input', function (e) {
    const t = e.target;
    if (t && t.id === 'bank-search') {
      const tab = t.getAttribute('data-bank') || 'new';
      if (filters[tab]) { filters[tab].q = t.value; updateBankList(tab); }
    } else if (t && t.id === 'q-note') {
      const qid = t.getAttribute('data-qid');
      if (qid && QMAP.has(qid)) {
        state.notes = state.notes || {};
        state.notes[qid] = String(t.value || '').slice(0, 2000);
        saveState();
        const s = document.getElementById('q-note-status');
        if (s) s.textContent = '已保存 · ' + state.notes[qid].length + '/2000';
      }
    } else if (t && t.id === 'topic-search') {
      ui.topicQuery = t.value;
      updateTopicList();
    } else if (t && t.id === 'lab-code') {
      ui.lab.code = t.value;
      const meta = document.getElementById('lab-code-meta');
      if (meta) meta.textContent = labCodeMeta(t.value);
      const dbox = document.getElementById('lab-diag');
      if (dbox) dbox.hidden = true;
    } else if (t && t.id === 'lab-input') {
      ui.lab.input = t.value;
    } else if (t && t.hasAttribute && t.hasAttribute('data-paper-fill')) {
      if (ui.paper && ui.paper.phase === 'exam') {
        const qid = t.getAttribute('data-qid') || '';
        if (QMAP.has(qid)) { ui.paper.answers[qid] = t.value; updatePaperStatus(); }
      }
    }
  });

  document.addEventListener('submit', function (e) {
    const f = e.target;
    if (f && f.matches && f.matches('form[data-form="fill"]')) {
      e.preventDefault();
      submitFill(f);
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modalRoot.innerHTML) { closeModal(); }
    const t = e.target;
    if (t && t.id === 'lab-code' && e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      const s = t.selectionStart, en = t.selectionEnd;
      t.setRangeText('    ', s, en, 'end');
      ui.lab.code = t.value;
      const meta = document.getElementById('lab-code-meta');
      if (meta) meta.textContent = labCodeMeta(t.value);
    }
  });

  /* ---------------- router / render ---------------- */
  function render(keepScroll) {
    const y = keepScroll ? window.scrollY : 0;
    const route = parseRoute();
    ui.currentRoute = route;
    let html = '', title = 'C Sprint';
    if (route.name === 'home') { html = viewHome(); title = 'C Sprint · C 语言期末 × 蓝桥杯'; }
    else if (route.name === 'bank') {
      const bk = ['new', 'orig', 'alg', 'lab'].includes(route.tab) ? route.tab : 'new';
      html = viewBank(bk);
      title = (bk === 'orig' ? '原卷 30 题' : (bk === 'alg' ? '算法题库' : (bk === 'lab' ? '基础综合' : '新题库'))) + ' · C Sprint';
    }
    else if (route.name === 'q') {
      html = viewQuestion(route.id);
      const q = QMAP.get(route.id);
      title = q ? ((q.bank === 'orig' ? '原卷第 ' + q.no + ' 题' : (q.bank === 'alg' ? '算法 · ' + q.moduleLabel : (q.bank === 'lab' ? '基础 · ' + q.moduleLabel : '新题 ' + q.group))) + ' · C Sprint') : '题目不存在 · C Sprint';
    } else if (route.name === 'topics') { html = viewTopics(); title = '精讲卡 · C Sprint'; }
    else if (route.name === 'topic') {
      html = viewTopic(route.id);
      const t = TMAP.get(route.id); title = t ? t.title + ' · C Sprint' : '精讲卡不存在 · C Sprint';
    } else if (route.name === 'notes') { html = viewNotes(); title = '复习资料 · C Sprint'; }
    else if (route.name === 'note') {
      html = viewNote(route.id);
      const n = NMAP.get(route.id); title = n ? n.title + ' · C Sprint' : '讲义不存在 · C Sprint';
    } else if (route.name === 'me') { html = viewMe(); title = '我的 · C Sprint'; }
    else if (route.name === 'lab') { html = viewLab(); title = '代码演练场 · C Sprint'; }
    else if (route.name === 'diagnose') {
      const ph = ui.dx.phase || 'intro';
      if (ph === 'quiz') html = viewDxQuiz();
      else if (ph === 'report' && state.diagnose) html = viewDxReport(state.diagnose);
      else { ui.dx.phase = 'intro'; html = viewDxIntro(); }
      title = '基础概念诊断 · C Sprint';
    }
    else if (route.name === 'review') { html = viewReview(); title = '今日复习 · C Sprint'; }
    else if (route.name === 'must') { html = viewMust(); title = '准入必做清单 · C Sprint'; }
    else if (route.name === 'paper') { html = viewPaper(); title = '组卷模拟 · C Sprint'; }
    else { html = notFoundView('页面不存在', ''); title = '页面不存在 · C Sprint'; }

    app.innerHTML = html;
    renderTopbar(route);
    renderNav(activeNav(route));
    if (route.name === 'lab') updateLabUi();
    if (route.name === 'diagnose' && ui.dx.phase === 'quiz' && ui.dx.timed) startDxTimer(); else stopDxTimer();
    if (route.name === 'paper') startPaperTimer(); else stopPaperTimer();
    document.title = title;
    if (keepScroll) {
      requestAnimationFrame(function () { window.scrollTo(0, y); });
    } else {
      window.scrollTo(0, 0);
    }
  }

  window.addEventListener('hashchange', function () {
    if (firstRender) { firstRender = false; } else { navCount++; }
    render();
    try { app.focus({ preventScroll: true }); } catch (e) {}
  });

  // 启动
  if (!location.hash) { try { history.replaceState(null, '', '#/'); } catch (e) { location.hash = '#/'; } }
  render();
  firstRender = false;
  try { app.focus({ preventScroll: true }); } catch (e) {}

  // PWA：只在 http/https 且非离线单文件时注册
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !window.__OFFLINE_SINGLE__) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }
})();

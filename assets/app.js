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
  const NEW_CORE = NEW_QS.filter(q => q.chapter !== 9);
  const EXTRA_QS = NEW_QS.filter(q => q.chapter === 9);
  const EXTRA_MODULES = [
    { id: 'L1', name: 'L1 枚举 / 模拟' }, { id: 'L2', name: 'L2 前缀和' }, { id: 'L3', name: 'L3 二分' },
    { id: 'L4', name: 'L4 搜索' }, { id: 'L5', name: 'L5 简单 DP' }
  ];
  const ORIG_QS = DATA.origQuestions || [];
  const ALG_QS = DATA.algQuestions || [];
  const ALG_MODULES = DATA.algModules || [];
  const LAB_QS = DATA.labQuestions || [];
  const LAB_MODULES = DATA.labModules || [];
  const SYS_QS = DATA.sysQuestions || [];
  const SYS_PAPERS = DATA.sysPapers || [];
  const SYS_NOTE = DATA.sysNote || '';
  const ORIG_ALL = ORIG_QS.concat(SYS_QS);
  const ALL_QS = NEW_QS.concat(ORIG_QS, SYS_QS, ALG_QS, LAB_QS);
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
  /* 2026-12-29 09:00（北京时间）高级语言程序设计考试；用于“一天极速备考”倒计时 */
  const EXAM_AT = Date.UTC(2026, 11, 29, 1, 0, 0);
  const EXAM_END = EXAM_AT + 2 * 3600000;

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
    return { answered: {}, fav: [], readTopics: [], readNotes: [], flash: [], daily: { date: '', attempts: 0 }, last: null, diagnose: null, notes: {} };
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
    if (Array.isArray(raw.flash)) s.flash = Array.from(new Set(raw.flash.filter(id => typeof id === 'string' && id.length <= 40)));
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
    extra: { module: 'all', style: 'all', status: 'all', q: '' },
    orig: { chapter: 'all', style: 'all', status: 'all', q: '', source: 'all', dedup: false },
    sys: { chapter: 'all', style: 'all', status: 'all', q: '', source: 'all', dedup: false },
    alg: { module: 'all', style: 'all', status: 'all', q: '' },
    lab: { module: 'all', style: 'all', status: 'all', q: '' }
  };
  const ui = {
    selected: {}, revealed: {}, topicQuery: '', topicChapter: 'all',
    ask: { qid: '', draft: '', logs: {}, ctx: {}, pending: null },
    flash: { order: [], idx: 0, flipped: false },
    currentRoute: null, modalOk: null, lastFocus: null,
    lab: { example: 'hello', code: '', input: '', last: null, elapsed: 0, running: false, loaded: false, engine: null, live: '', phase: '', standard: 'c17', custom: false },
    dx: { phase: 'intro', index: 0, answers: {}, timed: false, deadline: 0 },
    paper: { phase: 'config', config: { scope: 'core', choice: 10, fill: 5, minutes: 30 }, ids: [], answers: {}, deadline: 0, startedAt: 0, result: null }
  };
  let dxTimerId = 0;
  let paperTimerId = 0;
  let cramTimerId = 0;
  let swReg = null, swUpdateReady = false, swReloading = false, swHadController = false;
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
    if (parts[0] === 'bank') {
      if (parts[1] === 'sys') return { name: 'bank', tab: 'orig', legacySys: true };
      return { name: 'bank', tab: ['new', 'orig', 'extra', 'alg', 'lab'].includes(parts[1]) ? parts[1] : 'new' };
    }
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
    if (parts[0] === 'cram') return { name: 'cram' };
    if (parts[0] === 'weak') return { name: 'weak' };
    if (parts[0] === 'cards') return { name: 'cards' };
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
    out.flash = Array.from(new Set((out.flash || []).concat(b.flash || [])));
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
    const list = (q.bank === 'orig' || q.bank === 'sys') ? ORIG_ALL : (q.bank === 'alg' ? ALG_QS : (q.bank === 'lab' ? LAB_QS : (q.chapter === 9 ? EXTRA_QS : NEW_CORE)));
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
  function bankLabel(q) { return q.bank === 'orig' ? '原卷' : (q.bank === 'sys' ? '系统卷' : (q.bank === 'alg' ? '算法' : (q.bank === 'lab' ? '基础' : '新题'))); }
  function qCardTitle(q) {
    return q.bank === 'orig' ? '第 ' + q.no + ' 题'
      : (q.bank === 'sys' ? q.paperLabel + '第 ' + q.no + ' 题'
      : (q.bank === 'alg' || q.bank === 'lab' ? q.moduleLabel : '新题 ' + q.group));
  }
  function qShortLine(q, n) {
    if (q.bank === 'orig') return '第 ' + q.no + ' 题 · ' + preview(q, n || 60);
    if (q.bank === 'sys') return q.paperLabel + '第 ' + q.no + ' 题 · ' + q.style + ' · ' + preview(q, n || 55);
    if (q.bank === 'alg' || q.bank === 'lab') return q.moduleLabel + ' · ' + q.style + ' · ' + preview(q, n || 55);
    return q.group + ' · ' + q.style + ' · ' + preview(q, n || 55);
  }
  function qTagLabel(q) {
    return q.bank === 'orig' ? '原卷' : (q.bank === 'sys' ? q.paperLabel : (q.bank === 'alg' ? '算法' : (q.bank === 'lab' ? '基础' : (q.chapter === 9 ? '进阶' : '新题'))));
  }
  function stemKeyOf(q) {
    return stripHtml(q.stemHtml || q.stem || '').replace(/\s+/g, '').toLowerCase().slice(0, 180);
  }
  function isOrigDup(q) {
    if (!q || q.bank !== 'sys') return false;
    if (q.dupOf) return true;
    const k = stemKeyOf(q);
    return SYS_QS.some(x => x.id !== q.id && x.id < q.id && stemKeyOf(x) === k);
  }
  function origDupCount() { return SYS_QS.filter(isOrigDup).length; }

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
        const isSys = q.bank === 'sys';
        const isMod = isAlg || isLab;
        const title = q.bank === 'orig' ? ('第 ' + q.no + ' 题 · ' + q.style) : (isSys ? (q.paperLabel + '第 ' + q.no + ' 题 · ' + q.style) : (isMod ? (q.moduleLabel + ' · ' + q.style) : (q.style + ' · ' + q.group)));
        const backTo = (q.bank === 'orig' || isSys) ? 'bank/orig' : (isAlg ? 'bank/alg' : (isLab ? 'bank/lab' : 'bank/new'));
        html = '<div class="topbar-in detail"><button class="back-btn" type="button" data-back="' + backTo + '" aria-label="返回">' + I.back + '</button>' +
          '<div class="top-title"><small>' + ((q.bank === 'orig' || isSys) ? ('原卷 69 题 · ' + (isSys ? '系统卷' + q.paperLabel : '期末原卷')) : (isAlg ? '算法题库' : (isLab ? '基础综合' : '新题库'))) + '</small><b>' + esc(title) + '</b></div>' +
          '<span class="top-chip">' + esc(isAlg ? '原创仿真题' : (isLab ? '原创变式' : (isSys ? '答案已核验' : (q.chapter === 9 ? '蓝桥进阶' : chapterLabel(q.chapter))))) + '</span></div>';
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
        '<div class="top-title"><small>组卷模拟</small><b>期末仿真卷 / 自由组卷</b></div>' +
        '<span class="top-chip">不计入进度</span></div>';
    } else if (route.name === 'cram') {
      html = '<div class="topbar-in detail"><button class="back-btn" type="button" data-back="" aria-label="返回首页">' + I.back + '</button>' +
        '<div class="top-title"><small>高级语言程序设计</small><b>一天极速备考</b></div>' +
        '<span class="top-chip">12月29日 09:00</span></div>';
    } else if (route.name === 'weak') {
      html = '<div class="topbar-in detail"><button class="back-btn" type="button" data-back="me" aria-label="返回我的">' + I.back + '</button>' +
        '<div class="top-title"><small>按练习记录自动选最弱</small><b>薄弱章节 · 一键补弱</b></div>' +
        '<span class="top-chip">只练错题/弱项</span></div>';
    } else if (route.name === 'cards') {
      const k = (state.flash || []).filter(id => LOCAL_KB.some(e => e.id === id)).length;
      html = '<div class="topbar-in detail"><button class="back-btn" type="button" data-back="" aria-label="返回首页">' + I.back + '</button>' +
        '<div class="top-title"><small>考前速记</small><b>规则闪卡 · ' + k + ' / ' + LOCAL_KB.length + ' 会了</b></div>' +
        '<span class="top-chip">约 5 分钟</span></div>';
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
    if (route.name === 'review' || route.name === 'must' || route.name === 'weak') return 'me';
    if (['bank', 'topics', 'notes', 'me'].includes(route.name)) return route.name;
    if (route.name === 'paper' || route.name === 'cram') return 'home';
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
    const continueLabel = state.last && QMAP.get(state.last) ? '继续上次：' + (nextQ.bank === 'orig' ? '原卷第 ' + nextQ.no + ' 题' : (nextQ.bank === 'sys' ? nextQ.paperLabel + '第 ' + nextQ.no + ' 题' : '新题 ' + nextQ.group)) : (nextQ ? '从原卷开始诊断' : '浏览题库');
    const heroCta = st.done === 0
      ? '<a class="btn primary" href="#/bank/orig">开始原卷诊断' + I.arrow + '</a><a class="btn ghost" href="#/topics">先看精讲卡</a>'
      : '<a class="btn primary" href="' + continueHref + '">' + esc(continueLabel) + I.arrow + '</a><a class="btn ghost" href="#/me">看错题本</a>';

    return '<div class="view">' +
      (swUpdateReady ? swUpdateCardHtml() : '') +
      '<section class="hero">' +
        '<p class="kicker">C SPRINT ' + esc(meta.version) + ' · 期末 × 蓝桥 × 实验室</p>' +
        '<h1>把 C 语言练成<br><em>肌肉记忆</em></h1>' +
        '<p class="hero-lead">期末 1～8.2 章打底，蓝桥杯 C/C++ 赛道进阶，实验室工程功底收尾。一套能刷、能读、能查、能离线带走的 C 语言手册。</p>' +
        '<div class="hero-actions">' + heroCta + '</div>' +
        '<div class="hero-metrics">' +
          '<div><b>' + meta.stats.totalQuestions + '</b><span>道题 · 新题 ' + NEW_CORE.length + ' + 蓝桥 ' + EXTRA_QS.length + ' + 原卷 ' + ORIG_ALL.length + ' + 算法 ' + meta.stats.alg + ' + 基础 ' + meta.stats.lab + '</span></div>' +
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
      '<section class="panel cram-banner"><div class="progress-top"><div class="pt-main"><b>一天极速备考 · 12 月 29 日 09:00 考试</b><small>按考试通知 1:1 组卷：15 单选 + 10 填空 + 5 程序分析 + 4 程序设计 = 100 分 / 120 分钟；先做一套标准卷再回补错题。</small></div><a class="btn primary small" href="#/cram">进入极速备考 →</a></div></section>' +
      dxBanner() + algBanner() + labBanner() +

      '<section class="section">' +
        '<div class="section-head"><h2>三条主线，一套体系</h2><span>目标不同，底层能力相同</span></div>' +
        '<div class="track-grid">' +
          '<article class="track"><span class="t-tag">01 · 期末冲刺</span><h3>先把分拿稳</h3><p>紧扣第 1～8.2 章，把老师爱考的选择、读程序、改错、编程拆成固定动作。</p>' +
            '<ul><li>原卷 30 题 + 系统卷 39 题逐题解析</li><li>47 个考点 × 2 种考法</li><li>读程序六步追踪、编程检查清单</li></ul><a class="t-link" href="#/bank/orig">进入原卷诊断 →</a></article>' +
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
          '<a class="quick-card" href="#/bank/orig"><span class="q-ico">' + I.play + '</span><b>原卷 69 题 · 期末 30 + 系统卷 39</b><span>逐题解析 · 系统卷已核验 · 重复题互链/一键去重 · 按来源筛选</span></a>' +
          '<a class="quick-card" href="#/bank/new"><span class="q-ico">' + I.bolt + '</span><b>新题库 94 题 · 期末核心</b><span>47 个考点组 × 2 种考法：同考点不同题目/不同题型</span></a>' +
          '<a class="quick-card" href="#/bank/extra"><span class="q-ico">' + I.topics + '</span><b>蓝桥进阶 10 题 · 独立题库</b><span>5 组 × 2：枚举/模拟、前缀和、二分、搜索、简单 DP（选做）</span></a>' +
          '<a class="quick-card" href="#/topics"><span class="q-ico">' + I.topics + '</span><b>精讲卡 50 张</b><span>一句话理解 · 代码 · 易错 · 考法</span></a>' +
          '<a class="quick-card" href="#/notes"><span class="q-ico">' + I.lab + '</span><b>详细讲义 ' + NOTES.length + ' 份</b><span>第 1～8 章 + 蓝桥 + 标准库 + 嵌入式 + 拓展</span></a>' +
          '<a class="quick-card paper-entry" href="#/paper"><span class="q-ico">' + I.play + '</span><b>组卷模拟 · 期末标准仿真卷</b><span>15 单选 + 10 填空 + 5 程序分析 + 4 程序设计 = 100 分 / 120 分钟；也可自由组客观题卷</span></a>' +
          '<a class="quick-card cram-entry" href="#/cram"><span class="q-ico">' + I.bolt + '</span><b>一天极速备考 · 考前路线</b><span>按考试通知题型分值：时间分配、4 步冲刺、高频程序设计 4 题</span></a>' +
          '<a class="quick-card cards-entry" href="#/cards"><span class="q-ico">' + I.check + '</span><b>考前速记闪卡 · ' + LOCAL_KB.length + ' 条规则</b><span>5 分钟过一遍：先回忆 → 翻面看定义/代码/易错点 → 标记「会了」</span></a>' +
          '<a class="quick-card weak-entry" href="#/weak"><span class="q-ico">' + I.play + '</span><b>薄弱章节 · 一键补弱</b><span>按正确率找最弱两章/错题，自动生成 10 题补弱卷</span></a>' +
          '<a class="quick-card lab-entry" href="#/lab"><span class="q-ico">' + I.terminal + '</span><span class="lab-entry-text"><b>代码演练场 · Clang 真编译</b><span>真 Clang 21 编译（首次约 23MB）+ 离线极速 JSCPP；本地 Web Worker 执行，代码不上传</span></span><span class="lab-entry-go">进入 →</span></a>' +
        '</div>' +
      '</section>' +

      '<section class="section panel note-panel">' +
        '<h3>怎么用，效率最高</h3>' +
        '<p><b>先做题暴露问题，再回讲义补洞，最后用同考点另一考法验证。</b>每个考点组有 a、b 两题，通常是“概念/单选”配“读程序/编程”。</p>' +
        '<ul><li>做错的题自动进错题本；答对不等于掌握，能口述规则才算。</li><li>每题看完答案后可展开「考点精讲」补细节，并在「追问」区点快捷问题或输入不懂的地方继续问。</li><li>精讲卡按“一句话理解 → 代码 → 易错点 → 常见考法”组织，零基础可直接读；蓝桥进阶 10 题标为选做，不混入期末核心范围。</li><li>答案按标准 C 推导，原卷答案非官方；系统卷两套均已逐题核验并标注瑕疵与重复题。</li></ul>' +
        '<p style="margin-top:10px"><a class="text-btn" href="#/note/bridge">从零基础到 C 熟练：基础衔接路线 →</a><br><a class="text-btn" href="#/note/plan">读完整总纲与阶段计划 →</a></p>' +
      '</section>' +

      '<p class="footer-note"><b>C Sprint v' + esc(meta.version) + '</b> · 更新 ' + esc(meta.updated) + ' · 全站正文约 ' + fmt(meta.stats.bodyChars) + ' 字符（汉字 ' + fmt(meta.stats.hanChars) + '；已取消 20 万字硬上限，仅统计）。学习用资料，原卷版权归原作者；详见 <a href="#/note/sources">来源与校订说明</a>。</p>' +
    '</div>';
  }

  /* ---------------- Bank ---------------- */
  function bankQuestions(tab) { return tab === 'new' ? NEW_CORE : (tab === 'extra' ? EXTRA_QS : (tab === 'orig' ? ORIG_ALL : (tab === 'sys' ? SYS_QS : (tab === 'alg' ? ALG_QS : LAB_QS)))); }
  function filterQuestions(tab) {
    const f = filters[tab];
    return bankQuestions(tab).filter(q => {
      if (tab === 'alg' || tab === 'lab') {
        if (f.module !== 'all' && q.module !== f.module) return false;
      } else if (tab === 'extra') {
        if (f.module !== 'all' && q.group !== f.module) return false;
      } else if (f.chapter !== 'all' && String(q.chapter) !== f.chapter) return false;
      if (tab === 'orig') {
        if (f.source === 'orig' && q.bank !== 'orig') return false;
        if (f.source === 'sys' && q.bank !== 'sys') return false;
        if ((f.source === 's1' || f.source === 's2') && !(q.bank === 'sys' && ('s' + q.paper) === f.source)) return false;
        if (f.dedup && isOrigDup(q)) return false;
      }
      if (f.style !== 'all' && q.style !== f.style) return false;
      if (f.status === 'unanswered' && state.answered[q.id]) return false;
      if (f.status === 'wrong' && qResult(q.id) !== 'wrong') return false;
      if (f.status === 'done' && !state.answered[q.id]) return false;
      if (f.status === 'fav' && !isFav(q.id)) return false;
      if (f.q && f.q.trim()) {
        const term = f.q.trim().toLowerCase();
        const hay = [q.stem, q.answer || '', q.explain || '', q.pitfall || '', q.style || '', q.moduleLabel || '', q.group || '', q.topic || '', q.paperLabel || '', (q.options || []).join(' ')].join(' ').toLowerCase();
        if (!hay.includes(term)) return false;
      }
      return true;
    });
  }
  function styleList(tab) {
    const order = tab === 'orig' ? ['单选', '填空', '读程序', '简答', '编程', '程序填空']
      : (tab === 'sys' ? ['单选', '填空', '读程序', '简答', '编程', '程序填空']
      : (tab === 'alg' ? ['编程', '读程序', '单选', '填空', '程序填空']
      : (tab === 'lab' ? ['判断', '单选', '编程', '改错', '读程序', '程序填空'] : ['单选', '读程序', '填空', '改错', '编程', '程序填空'])));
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
    const isSys = q.bank === 'sys';
    const flags = (q.bank === 'orig' && ORIG_FLAGS[q.no] ? '<span class="pill warn">' + esc(ORIG_FLAGS[q.no]) + '</span>' : (isSys ? '<span class="pill phase">' + esc(q.paperLabel) + ' · 已核验</span>' + (isOrigDup(q) ? '<span class="pill">同题</span>' : '') : (isAlg ? '<span class="pill">仿真题 · 非原题</span>' : (isLab ? '<span class="pill">基础变式</span>' : '')))) + (MUST_IDS.includes(q.id) ? '<span class="pill gold">准入必做</span>' : '');
    const status = rec ? '<span class="status-badge ' + rec.result + '">' + (rec.result === 'right' ? '已做对' : '做错了') + '</span>' : '<span class="status-badge todo">未做</span>';
    const titlePrefix = q.bank === 'orig' ? '<b>第 ' + q.no + ' 题</b> · ' : (isSys ? '<b>' + esc(q.paperLabel) + '第 ' + q.no + ' 题</b> · ' : '');
    const sibQ = q.sibling ? QMAP.get(q.sibling) : null;
    const subline = q.bank === 'orig'
      ? esc(q.score || '') + ' · 考点 ' + esc(q.topic || '')
      : (isSys ? esc(q.score || '') + ' · 考点 ' + esc(q.topic || '') + (q.dupOf ? ' · 同 ' + esc(q.dupOf) : '')
      : (isAlg ? '模块 ' + esc(q.moduleLabel) + ' · 原创改写，参考代码已核对'
      : (isLab ? '模块 ' + esc(q.moduleLabel) + ' · 基础原创变式' : '考点 ' + esc(q.group) + ' · 另一考法：' + (sibQ ? esc(sibQ.style) : '—'))));
    return '<article class="qcard' + cls + '">' +
      '<button class="qcard-hit" type="button" data-go="q/' + esc(q.id) + '" aria-label="打开' + (q.bank === 'orig' ? '原卷第 ' + q.no + ' 题' : (isSys ? esc(q.paperLabel) + '第 ' + q.no + ' 题' : (isModule ? (isAlg ? '算法题 ' : '基础题 ') + esc(q.moduleLabel) : '新题 ' + esc(q.group)))) + '"></button>' +
      '<div class="qcard-top"><span class="' + chapterCls + '">' + esc(chapterText) + '</span><span class="pill style">' + esc(q.style) + '</span>' + flags + diffDots(q.difficulty) + '</div>' +
      '<h3 class="q-title">' + titlePrefix + esc(preview(q, 110)) + '</h3>' +
      '<div class="qcard-bottom">' + status + '<span>' + subline + '</span></div>' +
      '<button class="fav-btn' + (isFav(q.id) ? ' active' : '') + '" type="button" data-fav="' + esc(q.id) + '" aria-label="' + (isFav(q.id) ? '取消收藏' : '收藏') + '" aria-pressed="' + (isFav(q.id) ? 'true' : 'false') + '">' + I.star + '</button>' +
    '</article>';
  }
  function viewBank(tab) {
    if (!['new', 'orig', 'extra', 'alg', 'lab'].includes(tab)) tab = 'new';
    const isAlg = tab === 'alg';
    const isLab = tab === 'lab';
    const isOrig = tab === 'orig';
    const isExtra = tab === 'extra';
    const isSys = tab === 'sys';
    const isMod = isAlg || isLab || isExtra;
    const mods = isExtra ? EXTRA_MODULES : (isAlg ? ALG_MODULES : LAB_MODULES);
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
      const chIds = (tab === 'orig' || tab === 'sys') ? [1, 2, 3, 4, 5, 6, 7, 8] : [1, 2, 3, 4, 5, 6, 7, 8, 9];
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

    const origNote = isOrig
      ? '<details class="orig-note"><summary>原卷 69 题说明：期末原卷 + 系统卷核验结论、重复题与特殊标记</summary><div class="orig-note-body"><p><b>期末原卷 30 题：</b>' + esc(DATA.meta.origNote) + '</p>' +
        '<p><b>考试系统卷 39 题：</b>' + esc(SYS_NOTE) + '</p>' +
        SYS_PAPERS.map(p => '<p><b>' + esc(p.title) + '：</b>' + esc(p.summary) + '</p>').join('') +
        '<p><b>重复检查：</b>系统卷 39 题中 ' + origDupCount() + ' 道与期末原卷/本卷同题（16 道在来源中已标 dupOf，s2-15 与 s1-06 同题干），均已标“同题”并互链；原卷 Q9/Q23 代码相同，按原卷题号保留。点列表上方的「只看不重复」可隐藏 ' + origDupCount() + ' 道系统卷重复题，显示 ' + (ORIG_ALL.length - origDupCount()) + ' 道不重复题。</p></div></details>'
      : '';
    const sysNote = '';
    const algNote = isAlg
      ? '<section class="ext-links"><div><b>真题入口（外部平台）</b><p>本站不复制版权题面；历年真题请到官方/题库平台做，再用下方仿真题补同类模板与代码。</p></div><div class="ext-btns"><a class="btn ghost small" target="_blank" rel="noopener" href="https://www.lanqiao.cn/">蓝桥云课 ↗</a><a class="btn ghost small" target="_blank" rel="noopener" href="https://www.dotcpp.com/">Dotcpp ↗</a><a class="btn ghost small" target="_blank" rel="noopener" href="https://www.luogu.com.cn/">洛谷 ↗</a></div></section>'
      : '';
    const labNote = isLab
      ? '<section class="ext-links"><div><b>基础综合 · 以题带学（原创变式）</b><p>按翁恺/PTA/CS50 等公开基础题型重新命题：输入输出 → 分支 → 循环 → 函数递归 → 指针 → 数组/字符串 → 结构体/矩阵 → Debug 找错。不复制外部题面；每道题先独立写，再看参考代码自评，配合《基础衔接路线》使用。</p></div></section>'
      : '';
    const extraNote = isExtra
      ? '<section class="ext-links"><div><b>蓝桥进阶 · 选做拓展（' + EXTRA_QS.length + ' 题）</b><p>5 个竞赛考点组 × 2 种考法：枚举/模拟（L1）、前缀和（L2）、二分（L3）、搜索（L4）、简单 DP（L5）；每题含思路与易错点。已从新题库拆出为独立题库，不混入期末核心；零基础先保证第 1～8.2 章，学有余力再练。</p></div></section>'
      : '';

    const cards = shown.length
      ? shown.map(questionCard).join('')
      : '<div class="empty-state"><b>当前筛选下没有题目</b><p>换个' + (isMod ? '模块' : '章节') + '/题型/状态，或清空筛选重新看。</p><button class="btn ghost small" type="button" data-action="clear-filters" data-tab="' + tab + '">清空筛选</button></div>';

    const lead = isAlg
      ? '算法题库（蓝桥 C/C++ 方向）：首批 ' + ALG_QS.length + ' 道原创仿真题，覆盖 ' + ALG_MODULES.length + ' 个模块；每题含题意、样例、思路、复杂度、C17 参考代码与易错点。题目为原创改写，不是往年原题；真题入口见下方外部平台。'
      : (isLab
        ? '基础综合（以题带学）：' + LAB_QS.length + ' 道原创变式，覆盖 ' + LAB_MODULES.length + ' 个模块；按翁恺/PTA/CS50 等公开基础题型重新命题，从输入输出、分支、循环、函数递归、指针，到数组/字符串、结构体、矩阵与 Debug 找错。不复制外部题面。'
        : (isOrig
          ? '原卷 69 题 = 期末原卷 30 题 + 考试系统卷 39 题（卷一 16 + 卷二 23，逐题核验）。期末卷保留原题号与特殊标记；系统卷补写“核验结论 + 详细解析 + 易错点”。经重复检查：系统卷有 ' + origDupCount() + ' 题与期末原卷/本卷同题（已互链），原卷 Q9/Q23 同代码按原卷保留；可用来源筛选或「只看不重复（' + (ORIG_ALL.length - origDupCount()) + ' 题）」快速去重。'
          : (isExtra
            ? '蓝桥进阶 10 题：5 个竞赛考点组 × 2 种考法（枚举/模拟、前缀和、二分、搜索、简单 DP）；只作蓝桥杯选做拓展，不混入期末核心 94 题。'
            : '新题库核心 94 题：47 个考点组 × 2 种考法（每个考点 a、b 两题题型/问法不同，均为原创变式）；蓝桥进阶 10 题已拆出为独立「蓝桥」题库；原卷 69 题（期末 30 + 系统卷 39）见「原卷」段。')));
    const progressLabel = tab === 'new' ? '新题库核心进度' : (tab === 'orig' ? '原卷进度（期末 30 + 系统卷 39）' : (isExtra ? '蓝桥进阶进度' : (isAlg ? '算法题库进度' : '基础综合进度')));
    const suffix = tab === 'new' ? '（期末核心 94）' : (tab === 'orig' ? '（原卷 30 + 系统卷 39）' : (isExtra ? '（5 组 × 2 · 选做）' : (isAlg ? '（原创仿真题 · 非往年原题）' : '（基础原创变式 · 以题带学）')));
    const foot = isAlg
      ? '算法题建议：先独立写代码或口述思路，再看参考代码自评；参考代码可复制到「代码演练场」用 Clang 真编译运行。错题自动进入错题本；真题请走外部平台。'
      : (isLab
        ? '基础综合题建议：先独立写代码再看参考代码自评；卡住时只回《基础衔接路线》/精讲卡查对应规则，不要重看长课。参考代码可复制到代码演练场或本机 Dev-C++/VS 编译运行。'
        : (isOrig
          ? '原卷说明：系统卷由用户 2026-12-28 上传的考试系统截图转录，解析开头有「核验结论」；重复题已标“同题”并链接到现有题；已知瑕疵（卷二 Q15 参考答案重复“函数”、卷二 Q22 缺代码、卷二 Q3 D 项 x++=i 非左值）均在解析说明。做错自动进入错题本；每道题做完后可跳「同考点另一考法」。'
          : (isExtra
            ? '蓝桥进阶为选做拓展：每组两题（a 单选/概念，b 读程序/程序填空），要能独立推出结果；系统学算法可继续去「算法」段（30 道原创仿真题，10 模块 × 3 题）。'
            : '提示：做错自动进入错题本；每道题做完后都能跳转到「同考点另一考法」，两题都过才算真正掌握。')));

    const srcCounts = { all: list.length, orig: ORIG_QS.length, s1: SYS_QS.filter(q => q.paper === 1).length, s2: SYS_QS.filter(q => q.paper === 2).length };
    const sourceHtml = isOrig
      ? '<div class="chip-scroll source-chips" aria-label="按来源筛选原卷">' +
        [['all', '全部 ' + srcCounts.all], ['orig', '期末原卷 ' + srcCounts.orig], ['s1', '系统卷一 ' + srcCounts.s1], ['s2', '系统卷二 ' + srcCounts.s2]].map(([v, l]) =>
          '<button class="chip' + (f.source === v ? ' active' : '') + '" type="button" data-action="set-source" data-value="' + v + '">' + l + '</button>').join('') +
        '<button class="chip dedup-chip' + (f.dedup ? ' active' : '') + '" type="button" data-action="toggle-dedup" aria-pressed="' + (f.dedup ? 'true' : 'false') + '">只看不重复 ' + (ORIG_ALL.length - origDupCount()) + '</button>' +
        '</div>'
      : '';
    return '<div class="view bank-shell">' +
      '<section class="page-head"><p class="eyebrow">题库</p><h1>练会，而不是看懂</h1><p class="lead">' + esc(lead) + '</p></section>' +
      '<nav class="segmented" aria-label="题库切换">' +
        '<a class="seg' + (tab === 'new' ? ' active' : '') + '" href="#/bank/new"><b>新题库</b><span>' + NEW_CORE.length + ' 题</span></a>' +
        '<a class="seg' + (tab === 'orig' ? ' active' : '') + '" href="#/bank/orig"><b>原卷</b><span>' + ORIG_ALL.length + ' 题</span></a>' +
        '<a class="seg' + (tab === 'extra' ? ' active' : '') + '" href="#/bank/extra"><b>蓝桥</b><span>' + EXTRA_QS.length + ' 题</span></a>' +
        '<a class="seg' + (tab === 'alg' ? ' active' : '') + '" href="#/bank/alg"><b>算法</b><span>' + ALG_QS.length + ' 题</span></a>' +
        '<a class="seg' + (tab === 'lab' ? ' active' : '') + '" href="#/bank/lab"><b>基础</b><span>' + LAB_QS.length + ' 题</span></a>' +
      '</nav>' +
      '<section class="panel progress-panel">' +
        '<div class="progress-top"><div class="pt-main"><b>' + progressLabel + '</b><small>已做 ' + done + ' / ' + list.length + ' 题' + (done ? ' · 正确率 ' + Math.round(right / done * 100) + '%' : '') + ' · 错题 ' + wrong + '</small></div>' +
          '<div class="progress-num">' + pct + '<small>%</small></div></div>' +
        '<div class="bar' + (tab !== 'new' ? ' accent' : '') + '"><i style="width:' + pct + '%"></i></div>' +
      '</section>' +
      origNote + sysNote + algNote + labNote + extraNote +
      '<section class="filter-panel" aria-label="筛选题目">' +
        '<div class="search-box" style="margin:0 0 9px">' + I.search + '<input id="bank-search" type="search" data-bank="' + tab + '" autocomplete="off" placeholder="搜题目、选项、解析、考点（如：指针、static、qsort）" value="' + esc(f.q || '') + '" aria-label="搜索题目"><button class="search-clear" id="bank-clear" type="button" data-action="clear-bank-search" data-bank="' + tab + '" aria-label="清空搜索"' + (f.q ? '' : ' hidden') + '>×</button></div>' +
        sourceHtml +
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

  /* ---------------- Deep explanation + follow-up ask ---------------- */
  const AI_STORE_KEY = 'c-sprint-ai-v1';
  const AI_DEFAULT = { endpoint: 'https://api.deepseek.com/chat/completions', model: 'deepseek-chat', key: '' };
  function loadAiCfg() {
    try {
      const raw = JSON.parse(localStorage.getItem(AI_STORE_KEY) || 'null');
      if (!raw || typeof raw !== 'object') return { endpoint: AI_DEFAULT.endpoint, model: AI_DEFAULT.model, key: '' };
      return {
        endpoint: String(raw.endpoint || AI_DEFAULT.endpoint).slice(0, 300),
        model: String(raw.model || AI_DEFAULT.model).slice(0, 100),
        key: String(raw.key || '').slice(0, 500)
      };
    } catch (e) { return { endpoint: AI_DEFAULT.endpoint, model: AI_DEFAULT.model, key: '' }; }
  }
  let aiCfg = loadAiCfg();
  function saveAiCfg(cfg) {
    aiCfg = cfg;
    try { localStorage.setItem(AI_STORE_KEY, JSON.stringify(cfg)); } catch (e) {}
  }
  function aiReady() { return !!(aiCfg.key && aiCfg.endpoint && aiCfg.model); }
  function normalizeEndpoint(ep) {
    let s = String(ep || '').trim();
    if (!/^https?:\/\//i.test(s)) s = 'https://' + s;
    s = s.replace(/\/+$/, '');
    if (!/\/chat\/completions$/i.test(s)) s += '/chat/completions';
    return s;
  }
  const ASK_STOP = new Set(['为什么', '怎么', '这个', '一下', '什么', '意思', '不懂', '哪里', '如何', '可以', '是不是', '的话', '请问', '老师', '这题', '题目', '解析', '帮我', '解释', '这一步', '一步', '来的', '最后', '然后', '还是', '没有', '不能', '就是', '一个', '因为', '所以', '如果', '那么', '看不', '不太', '明白', '需要', '应该', '这里', '那个', '怎样', '是否', '具体', '一点', '有点']);
  function askTokens(text) {
    const s = String(text || '').toLowerCase();
    const out = new Set();
    (s.match(/[a-z_][a-z0-9_]{1,}/g) || []).forEach(w => { if (!ASK_STOP.has(w)) out.add(w); });
    (s.match(/\d+/g) || []).forEach(w => { if (w.length >= 2) out.add(w); });
    (s.match(/[\u4e00-\u9fff]+/g) || []).forEach(seg => {
      if (seg.length <= 4 && !ASK_STOP.has(seg)) out.add(seg);
      for (let i = 0; i < seg.length - 1; i++) {
        const w = seg.slice(i, i + 2);
        if (!ASK_STOP.has(w)) out.add(w);
      }
    });
    return Array.from(out);
  }
  function askLog(qid) {
    if (!ui.ask.logs[qid]) ui.ask.logs[qid] = [];
    return ui.ask.logs[qid];
  }
  function askAnswerSummary(q) {
    if (q.type === 'choice') {
      const idxs = [q.answer_index].concat(q.alt_indexes || []);
      return '<p><b>正确答案：</b>' + idxs.map(i => 'ABCD'[i] + '. ' + esc(stripHtml((q.optionsHtml || [])[i] || (q.options || [])[i] || ''))).join('；') + '</p>';
    }
    if (q.type === 'fill') return '<p><b>参考答案：</b>' + esc(stripHtml(q.answerHtml || q.answer || '')) + '</p>';
    return '';
  }
  function askTopicLink(t) {
    return t ? '<p><a class="text-btn" href="#/topic/' + esc(t.id) + '">打开精讲卡：' + esc(t.title) + ' →</a></p>' : '';
  }
  function askTopicPitfalls(t) {
    if (!t || !(t.pitfalls || []).length) return '';
    return '<div class="ask-list"><b>精讲卡里的易错点：</b><ul>' + t.pitfalls.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul></div>';
  }
  function askSnippetCard(label, text, tokens) {
    const low = text.toLowerCase();
    let idx = -1;
    tokens.forEach(tk => { const i = low.indexOf(tk); if (i >= 0 && (idx < 0 || i < idx)) idx = i; });
    if (idx < 0) idx = 0;
    const start = Math.max(0, idx - 90), end = Math.min(text.length, idx + 240);
    return '<div class="ask-snippet"><span class="ask-src">' + esc(label) + '</span><p>' + (start > 0 ? '…' : '') + esc(text.slice(start, end)) + (end < text.length ? '…' : '') + '</p></div>';
  }
  /* ---------- Built-in local AI tutor: curated C knowledge base + topic retrieval ---------- */
  const LOCAL_KB = [
    {
      id: 'inc', topic: '3-3', keys: ['i++', '++i', 'a++', '++a', '自增', '自减', 'i--', '--i', '自加'],
      title: 'i++ 与 ++i（自增/自减）',
      def: 'i++ 是后缀：整个表达式的值是自增前的旧值，用完才把 i 加 1；++i 是前缀：先把 i 加 1，整个表达式的值就是新值。单独写成一句时两者效果一样。',
      simple: '记法：++ 在前，先加再用；++ 在后，先用再加。只有把自增写进别的表达式时，这两种才有区别。',
      code: String.raw`int i = 3, a, b;
a = i++;   /* 先把 3 给 a，再 i 变 4：a=3, i=4 */
b = ++i;   /* i 先变 5，再把 5 给 b：b=5, i=5 */`,
      trap: '同一个表达式里对同一变量多次自增（如 i++ + ++i、printf("%d %d", i++, i++)）在 C 标准里属于未定义行为，不要背某个编译器的结果。'
    },
    {
      id: 'divmod', topic: '3-3', keys: ['整数除法', '取余', '求余', '整除', '负数除法', '向零截断', '模运算', '余数'],
      title: '整数除法与取余（/ 和 %）',
      def: '两个 int 相除，结果还是 int，小数部分直接舍去（C99 起向零截断）：5/2=2，-7/2=-3。% 只能用于整数，结果是余数，符号与被除数相同：5%2=1，-5%2=-1。',
      simple: 'int 除以 int 不会得到小数！想要小数，至少有一个操作数是 double，比如 5.0/2 或 (double)a/b。',
      code: String.raw`int a = 5, b = 2;
printf("%d %d\n", a / b, a % b);   /* 2 1 */
printf("%.2f\n", a / b);           /* 2.00 —— 先做整数除法，再转 double */
printf("%.2f\n", (double)a / b);   /* 2.50 —— 先转换再除 */`,
      trap: '10/3 是 3 不是 3.33；求十位用 n/10%10，别写成 n/10。除数为 0 或对非整数用 % 都会编译/运行出错。'
    },
    {
      id: 'assign', topic: '3-4', keys: ['复合赋值', '赋值运算符', '+=', '-=', '*=', '/=', '%=', '右结合', 'a+=', 'a-=', 'a*='],
      title: '赋值与复合赋值',
      def: 'a += b 等价于 a = a + (b)，其它复合赋值同理。赋值运算符是右结合的：a = b = 3 先算 b = 3，再把 3 赋给 a。',
      simple: '看到 a += 2 就翻译成 a = a + 2；连续赋值从右往左算。',
      code: String.raw`int a = 10;
a += 5;   /* a = 15 */
a -= 3;   /* a = 12 */
a *= 2;   /* a = 24 */
a /= 4;   /* a = 6  */
a %= 4;   /* a = 2  */`,
      trap: 'a += a -= a * a 这类在同一表达式里两次修改同一变量，标准 C 属未定义行为；考试按教材从右往左推，但真实编程绝对不要这样写。'
    },
    {
      id: 'comma', topic: '3-5', keys: ['逗号表达式', '逗号运算符', '逗号', '表达式值', '从左到右'],
      title: '逗号运算符与逗号表达式',
      def: '逗号表达式按从左到右依次计算，整个表达式的值等于最后一个表达式的值。逗号运算符的优先级最低，常出现在 for 的初始化/更新部分。',
      simple: '逗号表达式“都算一遍，只留最后一个结果”。',
      code: String.raw`int a = 1, b = 2, c;
c = (a++, b++, a + b);   /* a=2, b=3, c=5 */
printf("%d\n", (a = 3, a * 2));  /* 6 */`,
      trap: '赋值号 = 的优先级高于逗号：c = a, b 等价于 (c = a), b，不是 c = (a, b)。函数参数之间的逗号不是逗号运算符。'
    },
    {
      id: 'sizeof', topic: '3-5', keys: ['sizeof', '字节数', '占多少字节', '占用内存', '类型大小', '求长度'],
      title: 'sizeof 与类型大小',
      def: 'sizeof 在编译时求类型或变量占用的字节数，结果是 size_t 类型，不是函数。常见大小：char 1、int 4、float 4、double 8（以本机/题目约定为准）。',
      simple: 'sizeof(数组) 算整个数组占多少字节；sizeof(字符串字面量) 要算上末尾的 \\0。',
      code: String.raw`char s[] = "abc";
printf("%d %d\n", (int)sizeof(s), (int)strlen(s));   /* 4 3 */
int a[5] = {1, 2};
printf("%d\n", (int)sizeof(a) / (int)sizeof(a[0]));  /* 5 */`,
      trap: '数组作为函数参数后退化为指针，在函数里 sizeof(a) 变成指针大小（4 或 8），不再是整个数组的字节数。sizeof 后面跟类型要加括号：sizeof(int)。'
    },
    {
      id: 'cast', topic: '3-5', keys: ['类型转换', '强制转换', '隐式转换', '强制类型', '(int)', '(double)', '(float)', '取整'],
      title: '类型转换（隐式与强制）',
      def: '(double)a 把 a 的值临时转成 double 再参与运算，不会改变 a 本身。混合运算时低精度向高精度转换：char/short → int → long → float → double。',
      simple: '想把整数除法变成小数除法，先写 (double)a / b，把其中一个操作数转成小数。',
      code: String.raw`int a = 5, b = 2;
double x = a / b;              /* 2.0，先整除再转 */
double y = (double)a / b;      /* 2.5 */
int z = (int)3.99;             /* 3，直接截断小数部分 */`,
      trap: '强制转换只影响表达式的值，不改变变量本身的类型；(int) 是截断不是四舍五入。'
    },
    {
      id: 'printf', topic: '3-6', keys: ['printf', '%d', '%f', '%.2f', '%c', '%s', '%x', '%o', '格式符', '格式控制', '占位符', '输出格式', '百分号'],
      title: 'printf 格式化输出',
      def: '格式符必须和参数类型匹配：%d/int、%f/float 或 double、%c/字符、%s/字符串、%x/十六进制、%o/八进制、%%/输出一个百分号。%m.nf 表示总宽度 m、小数 n 位。',
      simple: 'printf(%d) 输出整数，%.2f 输出两位小数，%c 输出字符，%s 输出字符串。',
      code: String.raw`printf("%d,%5d,%-5d\n", 12, 12, 12);  /* 12,   12,12    */
printf("%.2f\n", 3.14159);            /* 3.14 */
printf("%c %% %s\n", 'A', "ok");      /* A % ok */`,
      trap: 'printf 里的普通文字、逗号、空格、\\n 都会原样输出，读程序时别只抄数字；%f 默认输出 6 位小数。'
    },
    {
      id: 'scanf', topic: '3-7', keys: ['scanf', '%lf', 'scanf 输入', '输入', '地址符', '取地址符', '输入函数', 'gets', 'fgets'],
      title: 'scanf 格式化输入',
      def: 'scanf 要把输入存进变量，普通变量前必须加 &：scanf("%d", &a)。格式符与类型匹配：int 用 %d、float 用 %f、double 必须用 %lf。',
      simple: 'scanf 记住两点：普通变量前加 &；double 用 %lf。字符数组名本身就是地址，不用加 &。',
      code: String.raw`int a; double d; char name[20];
scanf("%d", &a);
scanf("%lf", &d);
scanf("%s", name);   /* 数组名不加 & */`,
      trap: '读字符串用 %s 遇空格就停；gets 已被 C11 移除且不安全，优先 fgets。漏写 & 是常见编译错误/崩溃原因。'
    },
    {
      id: 'logic', topic: '4-1', keys: ['&&', '||', '逻辑与', '逻辑或', '逻辑非', '短路', '短路求值', '逻辑值', '真值', '逻辑运算'],
      title: '逻辑运算与短路求值',
      def: '&&（与）两侧都为真才为真；||（或）有一侧为真就为真；!（非）真假取反。C 用 0 表示假、非 0 表示真，关系/逻辑运算的结果只有 0 或 1。',
      simple: '短路口诀：&& 左边是假，右边不算；|| 左边是真，右边不算。',
      code: String.raw`int a = 0, b = 0;
if (a++ && ++b) { }   /* 左侧 a++ 得 0，短路：++b 不执行 */
printf("%d %d\n", a, b);  /* 1 0 */`,
      trap: '短路会“跳过”右侧的赋值/自增，追踪变量时必须在草稿上明确写“右侧没执行”。'
    },
    {
      id: 'eq', topic: '4-2', keys: ['==', '= 与 ==', '赋值和相等', '判断相等', 'if(a=1)', '关系运算', '关系表达式', 'if 条件'],
      title: '= 与 ==：赋值还是判断',
      def: '一个 = 是赋值，表达式的值就是赋进去的值；两个 == 才是判断相等，结果为 0 或 1。if (a = 1) 把 1 赋给 a，条件永远为真。',
      simple: '判断相等要写两个等号 ==；if(a=1) 不是比较，是赋值，永远真。',
      code: String.raw`int a = 0;
if (a = 5) printf("yes %d\n", a);   /* 输出 yes 5 */
if (a == 5) printf("equal\n");     /* 输出 equal */`,
      trap: 'switch 的 case 后面不能用关系表达式；判断浮点数相等不要直接用 ==，应看差值是否足够小。'
    },
    {
      id: 'ternary', topic: '4-3', keys: ['?:', '三目', '条件运算符', '条件表达式', '问号冒号', '三元'],
      title: '条件运算符（三目运算符）',
      def: '条件表达式 ? 表达式1 : 表达式2：条件为真取表达式1的值，否则取表达式2的值。它是右结合的，优先级低于关系/逻辑运算、高于赋值。',
      simple: 'a > b ? a : b 就是“a 大取 a，否则取 b”，相当于一句 if-else。',
      code: String.raw`int a = 3, b = 7, m;
m = a > b ? a : b;          /* 7 */
printf("%d\n", a < b ? a : b);  /* 3 */`,
      trap: '条件部分不需要也不应该写成 a > b ? 1 : 0 再去判断；嵌套三目时注意右结合和括号。'
    },
    {
      id: 'switch', topic: '4-4', keys: ['switch', 'case', 'default', '贯穿', 'switch 语句', '开关语句'],
      title: 'switch、case 与 break',
      def: 'switch(表达式) 后跟若干 case 常量: 和可选的 default:。表达式的值匹配哪个 case 就从哪里开始往下执行，直到遇到 break 才跳出整个 switch。',
      simple: 'switch 像“从匹配的 case 入口进去，之后一路往下溜”；不写 break 就会贯穿到下一个 case。',
      code: String.raw`int n = 2;
switch (n) {
case 1: printf("A");
case 2: printf("B");
case 3: printf("C"); break;
default: printf("D");
}   /* 输出 BC */`,
      trap: 'case 后面必须是整型/字符型常量表达式，不能是变量或范围；多个 case 共用一段代码时前面的 case 故意不写 break。'
    },
    {
      id: 'loops', topic: '5-1', keys: ['while', 'do-while', 'do while', 'for', '循环结构', '先判断', '先执行', '至少执行一次', 'for 循环', 'while 循环'],
      title: 'while、do-while 与 for 循环',
      def: 'while 先判断条件再执行，条件一开始为假就一次都不执行；do-while 先执行循环体再判断，至少执行一次；for(初始化; 条件; 更新) 的执行顺序是 初始化 → 判断 → 循环体 → 更新 → 再判断。',
      simple: 'for 和 while 都可能零次执行；do-while 一定先做一次再问要不要继续。',
      code: String.raw`int i;
for (i = 1; i <= 3; i++) printf("%d", i);   /* 123，结束时 i=4 */
i = 5;
while (i < 3) printf("never");              /* 0 次 */
do { printf("once"); } while (i < 3);       /* 1 次 */`,
      trap: 'for 的三个部分都可省略，但分号不能省；for (...); 多写一个分号会让循环体变成空语句。循环结束后循环变量通常停在“第一次不满足条件的值”。'
    },
    {
      id: 'breakcontinue', topic: '5-3', keys: ['break', 'continue', '跳出循环', '跳过本次', '结束循环', 'continue 语句', 'break 语句'],
      title: 'break 与 continue',
      def: 'break 立即结束整个当前层循环（或 switch）；continue 只跳过本次循环剩下的语句，进入下一次循环。在 for 里，continue 之后仍会执行更新表达式。',
      simple: 'break 是“整个循环不干了”；continue 是“这一轮不干了，下一轮继续”。',
      code: String.raw`int i;
for (i = 1; i <= 5; i++) {
    if (i == 2) continue;
    if (i == 4) break;
    printf("%d ", i);
}   /* 1 3 ，结束时 i=4 */`,
      trap: 'break 只跳出最内层一层，不会一次跳出嵌套循环；continue 放在 while 里可能跳过更新语句造成死循环。'
    },
    {
      id: 'bound', topic: '5-4', keys: ['循环次数', '循环边界', '循环结束', '边界条件', 'i<=n', 'i<n', '死循环', '执行几次', '循环几次'],
      title: '循环边界与循环次数',
      def: 'for (i = 0; i < n; i++) 执行 n 次，结束时 i = n；for (i = 1; i <= n; i++) 也执行 n 次，结束时 i = n + 1。数组下标从 0 开始，所以遍历 n 个元素常用 i < n。',
      simple: '数循环次数先看初值和判断条件；结束后再看循环变量被加了第几次（i++ 会多执行一次）。',
      code: String.raw`int i, s = 0;
for (i = 1; i <= 3; i++) s += i;
/* 3 次：s = 1+2+3 = 6，结束时 i = 4 */`,
      trap: '读程序题问“输出什么”时，别忘了 printf 里的 i 可能是退出循环后的值；数组遍历写成 i <= n 会越界。'
    },
    {
      id: 'digit', topic: '5-6', keys: ['各位数字', '数字拆分', '拆位', '水仙花', '逆序数', '回文数', '每位数', '数字之和', '位数'],
      title: '数字拆分：取各位数字',
      def: '个位 = n % 10；十位 = n / 10 % 10；百位 = n / 100 % 10。循环里用 sum += n % 10 累加各位，再 n /= 10 去掉个位，直到 n 为 0。',
      simple: 'n % 10 拿最后一位，n /= 10 砍掉最后一位，循环就能从右往左拆完所有位。',
      code: String.raw`int n = 153, t = n, sum = 0;
while (t > 0) { sum += t % 10; t /= 10; }  /* sum = 9 */
/* 水仙花数判断（三位数）：各位立方和等于本身 */
while (t > 0) { int d = t % 10; cube += d * d * d; t /= 10; }`,
      trap: '循环体内拆位时别直接改题目要求的原变量，先用临时变量 t = n；n 为 0 或负数时循环条件要单独考虑。'
    },
    {
      id: 'prime', topic: '5-7', keys: ['素数', '质数', '素数判断', 'sqrt', '标志变量', '穷举', '只能被1和本身'],
      title: '素数（质数）判断',
      def: '大于 1 且只能被 1 和自身整除的整数是素数。判断 n 是否为素数：从 i = 2 试到 i * i <= n，只要 n % i == 0 就不是素数；循环结束都没整除则是素数。',
      simple: '只需试到根号 n：i * i <= n。先设 ok = 1，发现能整除就 ok = 0 并 break，循环后看 ok 输出。',
      code: String.raw`int n, i, ok = 1;
scanf("%d", &n);
if (n < 2) ok = 0;
for (i = 2; i * i <= n; i++)
    if (n % i == 0) { ok = 0; break; }
printf("%d %s\n", n, ok ? "是素数" : "不是素数");`,
      trap: '0 和 1 不是素数，2 是素数；标志变量每轮外层循环都要重新置 1，否则上一轮的结果会污染下一轮。'
    },
    {
      id: 'arr', topic: '6-1', keys: ['一维数组', '数组下标', '数组初始化', '数组越界', '下标从0', '数组定义', '部分初始化', '数组', '下标'],
      title: '一维数组的定义、初始化与下标',
      def: 'int a[10]; 定义含 10 个元素的数组，下标范围是 0～9，没有 a[10]。初始化 int a[5] = {1, 2}; 时其余元素自动补 0；不初始化又没赋值时局部数组元素是垃圾值。',
      simple: '数组下标从 0 开始，长度 10 的数组最后一个元素是 a[9]，不是 a[10]。',
      code: String.raw`int a[5] = {1, 2};        /* a = {1,2,0,0,0} */
int b[] = {1, 2, 3};       /* 长度自动为 3 */
int i, s = 0;
for (i = 0; i < 5; i++) s += a[i];   /* 不能写 i <= 5 */`,
      trap: 'int a[5] = {0}; 是全部元素置 0，不是只把第一个置 0 其余随机；数组越界在 C 里不报错，可能改坏别处数据。'
    },
    {
      id: 'arr2', topic: '6-3', keys: ['二维数组', '矩阵', '行列', 'a[i][j]', '按行', '二维', '矩阵转置', '鞍点'],
      title: '二维数组与矩阵',
      def: 'int a[3][4]; 是 3 行 4 列的二维数组，a[i][j] 表示第 i 行第 j 列（都从 0 开始）。内存里按行优先存放：先存完第 0 行，再存第 1 行。',
      simple: '两层循环：外层 i 管行，内层 j 管列；遍历时 j 用列数做边界，i 用行数做边界。',
      code: String.raw`int a[2][3] = {{1, 2, 3}, {4, 5, 6}};
int i, j, sum = 0;
for (i = 0; i < 2; i++)
    for (j = 0; j < 3; j++) sum += a[i][j];   /* 21 */
/* 转置：b[j][i] = a[i][j]; 注意 b 的行列数要反过来 */`,
      trap: '定义时第二维长度不能省略（int a[][3] 可以，int a[][] 不行）；遍历行列不要写反边界。'
    },
    {
      id: 'str', topic: '6-4', keys: ['字符串', '\\0', '结束符', '字符数组', '双引号', '字符串结束', '字符长度', 'strlen 和 sizeof'],
      title: "字符数组、字符串与 '\\0' 结束符",
      def: "C 字符串是以 '\\0'（空字符，ASCII 0）结尾的字符数组。char s[] = \"abc\"; 占 4 个字节：'a','b','c','\\0'。用 %s 输出时遇到 '\\0' 才停。",
      simple: "双引号字符串末尾自动带一个看不见的 '\\0'，所以长度 3 的字符串至少需要 4 个字节的数组。",
      code: String.raw`char s[] = "abc";
/* s[0]='a' s[1]='b' s[2]='c' s[3]='\0' */
printf("%s %d\n", s, (int)strlen(s));   /* abc 3 */
char t[3] = "abc";   /* 合法但没有 '\0'，不能当字符串用 %s 输出 */`,
      trap: "字符 '0' 和数字 0 不是一回事：'0' 的 ASCII 是 48。char s[3] = \"abc\"; 没有结束符，后续操作会越界。"
    },
    {
      id: 'strfn', topic: '6-5', keys: ['strlen', 'strcpy', 'strcat', 'strcmp', '字符串函数', 'string.h', 'strncpy', 'strlen 和 sizeof', 'sizeof 和 strlen', 'sizeof和strlen', 'strcmp 返回值'],
      title: '常用字符串函数',
      def: 'strlen(s) 求字符串长度（不含 \\0）；strcpy(dst, src) 复制；strcat(dst, src) 拼接；strcmp(a, b) 比较，相等返回 0，a>b 返回正数，a<b 返回负数。都需要 <string.h>。',
      simple: 'strcmp 相等是 0（不是 1！）；strlen 不算结束符，sizeof 算数组全部字节。',
      code: String.raw`char a[20] = "ab", b[] = "cd";
strcat(a, b);                 /* a = "abcd" */
printf("%d %d\n", (int)strlen(a), strcmp("ab", "ab"));  /* 4 0 */
printf("%d\n", strcmp("abc", "abd"));  /* 负数（'c' < 'd'） */`,
      trap: 'strcpy/strcat 不检查目标数组是否够大，考试按给定容量推；不能用 == 比较两个字符串的内容（比较的是地址），要用 strcmp。'
    },
    {
      id: 'arrparam', topic: '6-6', keys: ['数组名', '数组名和指针', '数组传参', '数组作为参数', '数组作参数', '传首地址', '首地址', '数组参数', '数组和指针', '指针和数组', '数组名与指针'],
      title: '数组名作参数（传首地址）',
      def: '数组名在大多数表达式里代表首元素地址。void f(int a[], int n) 的形参 a 实际上是指针 int *a，函数里改 a[i] 就是改调用处数组的元素。',
      simple: '数组传参传的是首地址，不是整个数组复制；所以在函数里能改到原数组，但 sizeof(a) 变成了指针大小。',
      code: String.raw`void fill(int a[], int n) {
    int i;
    for (i = 0; i < n; i++) a[i] = i * i;
}
int main(void) {
    int x[4];
    fill(x, 4);              /* x = {0,1,4,9} */
    return 0;
}`,
      trap: '函数形参写作 int a[] 或 int a[10] 都会被当成 int *a，长度必须另传一个参数 n；sizeof(a) 在函数里不是整个数组大小。'
    },
    {
      id: 'sort', topic: '6-7', keys: ['冒泡', '冒泡排序', '选择排序', '排序', '交换', 'n-1', '趟', '二分查找', '顺序查找'],
      title: '冒泡排序与选择排序',
      def: '冒泡排序：外层 i 控制 n-1 趟，内层 j 从 0 到 n-2-i，比较相邻 a[j] 与 a[j+1]，前者大就交换；每趟把最大的沉到末尾。选择排序：每趟找到最小元素的下标再与开头交换。',
      simple: '冒泡是“相邻两两比较，大的往后挪”；交换要用临时变量 t = a[j]; a[j] = a[j+1]; a[j+1] = t;。',
      code: String.raw`int i, j, t, a[5] = {5, 3, 8, 1, 2};
for (i = 0; i < 5 - 1; i++)
    for (j = 0; j < 5 - 1 - i; j++)
        if (a[j] > a[j + 1]) {
            t = a[j]; a[j] = a[j + 1]; a[j + 1] = t;
        }
/* 升序：1 2 3 5 8 */`,
      trap: '内层边界写成 j < n 会访问 a[j+1] 越界；降序改 a[j] < a[j+1]；交换三行别漏写中间变量。'
    },
    {
      id: 'func', topic: '7-1', keys: ['函数声明', '函数定义', '函数原型', '函数调用', '声明与定义', '形参', '实参', '返回值', 'return', '函数'],
      title: '函数的声明、定义与调用',
      def: '函数定义是写出函数体；函数声明（原型）只告诉编译器函数名、返回类型、参数个数和类型，末尾必须有分号。函数定义放在调用后面时，调用前必须先声明。',
      simple: '先声明后调用：原型以分号结尾，定义后面不加分号；形参是函数里的局部变量，实参是调用时传进去的值。',
      code: String.raw`int add(int a, int b);   /* 函数声明（原型） */
int main(void) {
    printf("%d\n", add(2, 3));   /* 实参 2、3 */
    return 0;
}
int add(int a, int b) {   /* 函数定义 */
    return a + b;
}`,
      trap: '函数可以嵌套调用，不能嵌套定义；return 后可以跟表达式，也可以只有 return; 用于 void；函数名不能与同作用域变量重名。'
    },
    {
      id: 'passvalue', topic: '7-2', keys: ['值传递', '地址传递', '传值', '传地址', '形参副本', '副本', '修改实参', '改变实参', '值传递和地址传递'],
      title: '值传递与地址传递',
      def: 'C 只有值传递：调用函数时把实参的值复制给形参。普通变量形参是副本，函数里改形参不影响实参；传指针（地址）时，函数可以通过 *p 改调用处的变量，数组名作参数传的也是地址。',
      simple: '普通形参改不了实参；要让函数改外面的变量，就传地址并在函数里改 *p。',
      code: String.raw`void f1(int x) { x = 100; }        /* 改不了实参 */
void f2(int *p) { *p = 100; }       /* 能改实参 */
int a = 1;
f1(a);       /* a 还是 1 */
f2(&a);      /* a 变成 100 */`,
      trap: '在函数里只交换两个指针形参 p、q 本身，不能交换调用处的两个变量；必须交换 *p、*q。'
    },
    {
      id: 'rec', topic: '7-3', keys: ['递归', '终止条件', '递归出口', '调用栈', '先调用后输出', '汉诺塔', '递归函数'],
      title: '递归：终止条件与调用/输出顺序',
      def: '递归是函数直接或间接调用自己。递归必须满足两点：有终止条件（出口），每次调用都向出口靠近。读递归题要画调用栈，分清 printf 写在递归调用之前还是之后。',
      simple: '递归就是“套娃”：先一路调用进去，碰到出口再一层层返回；先调用后输出是把最深层先打印。',
      code: String.raw`int fact(int n) {
    if (n <= 1) return 1;       /* 出口 */
    return n * fact(n - 1);
}
void printRev(int n) {
    if (n == 0) return;
    printf("%d", n);            /* 先输出：5 4 3 2 1 */
    printRev(n - 1);
}`,
      trap: '递归没有出口或参数不向出口靠近会栈溢出；递归调用写在 printf 前/后会让输出顺序完全反过来。'
    },
    {
      id: 'scope', topic: '7-4', keys: ['作用域', '局部变量', '全局变量', '同名', '遮蔽', '生命周期', '生存期', '变量作用范围'],
      title: '作用域：局部变量与全局变量',
      def: '局部变量定义在函数/复合语句内部，只在该范围内有效，优先于同名全局变量（同名遮蔽）；全局变量定义在所有函数外部，从定义处起到文件结束都有效，未初始化默认是 0。',
      simple: '函数里能用的是：自己的局部变量优先，其次外部的全局变量；离开大括号就失效。',
      code: String.raw`int x = 10;                 /* 全局变量 */
void f(void) {
    int x = 20;             /* 局部变量，遮蔽全局 x */
    printf("%d\n", x);      /* 20 */
}
void g(void) {
    printf("%d\n", x);      /* 10 */
}`,
      trap: '局部变量不初始化是垃圾值；同一作用域不能定义同名变量；在复合语句里定义的变量出了大括号就不能再用。'
    },
    {
      id: 'static', topic: '7-5', keys: ['static', 'static局部', 'static变量', '静态局部变量', '静态变量', '静态局部', '只初始化一次', '跨调用', '存储类别', 'auto', 'register', 'extern', '静态存储'],
      title: 'static 局部变量与存储类别',
      def: 'static 局部变量只在第一次进入函数时初始化一次，之后每次调用都保留上一次的值；生命周期是整个程序，但作用域仍只在它所在的函数/块内。',
      simple: '普通局部变量每次调用都重新开始；static 局部变量只初始化一次，下次调用接着上次的值往上加。',
      code: String.raw`void f(void) {
    int a = 0;          /* 每次调用都从 0 开始 */
    static int b = 0;   /* 只初始化一次，跨调用保留 */
    a++; b++;
    printf("%d %d\n", a, b);
}
/* 连续调用 3 次：1 1 / 1 2 / 1 3 */`,
      trap: 'static 局部变量只在第一次进入时初始化，写 static int b = 0; 后不会每次调用都清零；它和同名全局变量不同，只能在函数内访问。'
    },
    {
      id: 'ptr', topic: '8-1', keys: ['指针', '指针变量', '取地址', '解引用', '&a', '*p', 'int *', '指针定义', '地址', '指针和地址'],
      title: '指针与指针变量',
      def: '指针变量存的是地址：int *p = &a; 表示 p 指向 a。*p 是解引用，取 p 所指向变量的值；&a 是取 a 的地址。& 与 * 在指针上互为逆运算：*&a 等价于 a。',
      simple: 'p 是地址，*p 是那个变量本身；改 *p 就是改变量 a 的值。',
      code: String.raw`int a = 5, *p = &a;
printf("%d\n", *p);   /* 5 */
*p = 8;               /* 等价于 a = 8 */
printf("%d\n", a);    /* 8 */
int *p, q;            /* 只有 p 是指针，q 是普通 int */`,
      trap: 'int *p, q; 里 * 只属于 p；指针必须先指向合法变量再解引用，未初始化的野指针不能读写。'
    },
    {
      id: 'wildptr', topic: '8-3', keys: ['野指针', '空指针', 'NULL', '悬空指针', '未初始化指针', '指针初始化', '野指针危害', '内存泄漏'],
      title: '野指针与 NULL',
      def: '野指针是指向未知/已释放地址的指针（未初始化或指向已失效的局部变量）。定义指针时 Init 为 NULL 或让它指向一个合法变量；解引用前必须确认它指向有效内存。',
      simple: '指针没指向的时候就设成 NULL；不要读写野指针，也不要解引用 NULL。',
      code: String.raw`int a = 3;
int *p = NULL;   /* 先置空 */
p = &a;          /* 指向合法变量后再用 */
if (p != NULL) printf("%d\n", *p);   /* 3 */`,
      trap: 'int *p; *p = 5; 没有让 p 指向任何变量就写入，是典型错误；函数返回局部变量的地址会得到悬空指针。'
    },
    {
      id: 'swap', topic: '8-5', keys: ['swap', '交换两个', '交换变量', '交换两个变量', '交换函数', '临时变量'],
      title: '用指针参数实现 swap',
      def: '交换两个变量要传它们的地址：void swap(int *x, int *y) 里用临时变量交换 *x 和 *y。只传普通变量时形参是副本，改不了调用处。',
      simple: '交换三步：t = *x; *x = *y; *y = t; 调用时写 swap(&a, &b)。',
      code: String.raw`void swap(int *x, int *y) {
    int t = *x; *x = *y; *y = t;
}
int main(void) {
    int a = 3, b = 7;
    swap(&a, &b);
    printf("%d %d\n", a, b);   /* 7 3 */
    return 0;
}`,
      trap: '函数体里写成 t = x; x = y; y = t; 只交换了形参指针本身，实参没变；调用时别漏 &。'
    },
    {
      id: 'struct', keys: ['结构体', 'struct', '->', '成员', 'typedef struct', 'typedef', '结构体变量'],
      title: '结构体、成员访问与 typedef',
      def: 'struct 把不同类型的数据组合成一个整体。普通结构体变量用 . 访问成员；结构体指针用 -> 访问成员（p->name 等价于 (*p).name）。typedef 可以给类型起别名。',
      simple: '变量用点 .，指针用箭头 ->；typedef struct { ... } Student; 之后可以直接写 Student s;。',
      code: String.raw`typedef struct {
    char name[20];
    int age;
} Student;
Student s = {"Tom", 18};
Student *p = &s;
printf("%s %d\n", p->name, s.age);   /* Tom 18 */
p->age = 19;                          /* 等价于 s.age = 19 */`,
      trap: 'p->age 不能写成 p.age（p 是指针，p.age 会报错）；结构体赋值 s2 = s1 会整体复制所有成员，但含字符数组时不能直接用 = 赋字符串，要用 strcpy。'
    },
    {
      id: 'macro', topic: '1-3', keys: ['#define', '宏定义', '宏', '预处理', '#include', '头文件', '预处理命令', '文件包含'],
      title: '预处理命令：#include 与 #define',
      def: '#include <stdio.h> 是预处理命令，把头文件内容包含进来，行末不加分号；#define N 10 定义符号常量/宏，预处理时原样替换文本，也不加分号。',
      simple: '以 # 开头的预处理命令独占一行且不加分号；#define 是“查找替换”，const 才是真正的变量。',
      code: String.raw`#include <stdio.h>
#define N 5
#define SQR(x) ((x) * (x))
printf("%d\n", N);            /* 5 */
printf("%d\n", SQR(1 + 2));   /* 9：宏参数要加括号 */`,
      trap: '有参数的宏要整体加括号，否则 SQR(1+2) 展开成 1+2*1+2；宏定义行末写分号会把分号也替换进代码里，容易出错。'
    },
    {
      id: 'leap', topic: '4-2', keys: ['闰年', '平年', '闰年判断', '年份判断'],
      title: '闰年判断条件',
      def: '闰年条件：能被 4 整除且不能被 100 整除，或者能被 400 整除。写成表达式：(year % 4 == 0 && year % 100 != 0) || year % 400 == 0。',
      simple: '四年一闰，百年不闰，四百年再闰；用 && 和 || 组合，注意括号。',
      code: String.raw`int year = 2000;
if ((year % 4 == 0 && year % 100 != 0) || year % 400 == 0)
    printf("%d 是闰年\n", year);
else
    printf("%d 不是闰年\n", year);`,
      trap: '不要把 || 写成 &&；1900 不是闰年（能被 100 整除但不能被 400 整除），2000 是闰年。'
    },
    {
      id: 'fib', topic: '7-8', keys: ['斐波那契', 'fibonacci', 'fib', '递推', '数列'],
      title: '斐波那契数列：递归与递推',
      def: '斐波那契数列：F(1)=F(2)=1，从第 3 项起 F(n)=F(n-1)+F(n-2)。递归写法直观但重复计算多；循环递推只需几个变量，效率更高。',
      simple: '递归：return n <= 2 ? 1 : f(n-1) + f(n-2); 循环：每次把前两项相加并往后挪。',
      code: String.raw`int fib(int n) {
    int a = 1, b = 1, c, i;
    if (n <= 2) return 1;
    for (i = 3; i <= n; i++) { c = a + b; a = b; b = c; }
    return b;
}   /* fib(5) = 5 */`,
      trap: '递归出口写成 n == 1 会漏掉 n == 2；递归求 fib(40) 会重复计算很多次，考试若给很大 n 应改用循环。'
    },
    {
      id: 'data', topic: '3-1', keys: ['数据类型', '取值范围', '溢出', 'int 范围', 'float', 'double', '整型', '实型', '长整型', '字节数'],
      title: '数据类型与取值范围',
      def: '常见大小（以本机/题目约定为准）：char 1 字节、short 2 字节、int 4 字节、long long 8 字节、float 4 字节、double 8 字节。4 字节 int 的范围约 -21 亿～21 亿；float 约 6～7 位有效数字，double 约 15～16 位。',
      simple: '整数用 int，小数用 double；char 存单个字符，本质上也是 1 字节整数。大数要想到 long long，精确小数别用 float。',
      code: String.raw`int a = 2147483647;   /* 4 字节 int 的最大值 */
/* a = a + 1 会溢出：有符号整数溢出在 C 标准里是未定义行为 */
long long big = 1234567890123LL;
double d = 1.0 / 3;   /* 0.333333...，不要用 float 存高精度金额 */`,
      trap: 'int 除以 int 仍是 int；float 只有约 6～7 位有效数字，不要直接用 == 比较两个浮点数；char 参与运算时会提升为 int。'
    },
    {
      id: 'ascii', topic: '3-2', keys: ['ascii', 'ascii 码', '字符', '字符常量', '大小写', '大小写转换', '转义字符', '字符比较'],
      title: '字符、ASCII 码与转义字符',
      def: "字符在 C 里按 ASCII 码存成整数：'A'=65、'a'=97、'0'=48、空格=32、'\\0'=0、'\\n'=10。所以 'a' - 'A' = 32，小写转大写可写 ch - 'a' + 'A'。",
      simple: "字符要加单引号：'A' 是字符，\"A\" 是字符串；'0' 的码值是 48，不是数字 0。",
      code: String.raw`char c = 'A';
printf("%c %d\n", c + 32, c);      /* a 65 */
char d = 'a' - 'a' + 'A';          /* 转成大写 'A' */
printf("%d\n", '9' - '0');         /* 9：字符数字转数值 */`,
      trap: "char c = 65; 存的是 'A' 不是 \"65\"；'0' != 0；字符串 \"0\" 占 2 个字节（'0' 和 '\\0'）；判断字符范围要写 c >= 'a' && c <= 'z'。"
    },
    {
      id: 'nested', topic: '5-5', keys: ['嵌套循环', '双重循环', '两层循环', '外层', '内层', '九九乘法', '打印图形', '执行次数'],
      title: '嵌套循环：外层管行、内层管列',
      def: '外层循环每执行一次，内层循环都要从头完整跑一遍。若外层 m 次、内层每次 n 次，循环体总共执行 m×n 次。break/continue 只作用于它所在的最内层循环。',
      simple: '外层控制“第几行”，内层控制“这一行打印几个”。内层循环变量要在外层循环体里重新赋初值。',
      code: String.raw`int i, j;
for (i = 1; i <= 3; i++) {          /* 3 行 */
    for (j = 1; j <= 4; j++)        /* 每行 4 个 */
        printf("*");
    printf("\n");
}
/* 输出：**** 换行，共 3 行；printf("*") 执行 12 次 */`,
      trap: '内层边界别误用外层变量；把内层循环写在另一个循环外面会变成顺序执行；break 只能跳出最内层，想跳出两层要用标志变量或直接 return。'
    },
    {
      id: 'ptrarith', topic: '8-2', keys: ['指针运算', 'p+1', '*(p+i)', '指针加减', 'p[i]', '指针自增', '指针移动', '地址差', '指针比较'],
      title: '指针运算与数组访问',
      def: '若 p 指向数组首元素，则 p+1 指向下一个元素（地址增加 sizeof(*p) 字节）；*(p+i)、p[i]、a[i] 三者等价。两个同数组指针相减，结果是相差的元素个数。',
      simple: 'p 是地址，*p 是元素；p+1 是下一个元素的地址，*(p+1) 才是下一个元素。',
      code: String.raw`int a[3] = {10, 20, 30};
int *p = a;                        /* 等价于 &a[0] */
printf("%d %d %d\n", *p, *(p + 1), p[2]);   /* 10 20 30 */
p++;
printf("%d\n", *p);                /* 20 */
printf("%d\n", (int)(&a[2] - &a[0]));       /* 2 */`,
      trap: '*p + 1 是“元素值加 1”，*(p+1) 才是“下一个元素”；*(p+1) 不要写成 *p+1；指针只能在同一数组内移动和相减，越界解引用是 UB。'
    },
    {
      id: 'bit', keys: ['位运算', '按位与', '按位或', '异或', '左移', '右移', '取位', '置位', 'x & (x-1)', 'lowbit'],
      title: '位运算基础',
      def: '按位运算：&（与）、|（或）、^（异或）、~（取反）、<<（左移）、>>（右移）。x & 1 取最低位；x & (x - 1) 清除最低位的 1；x << 1 等价于乘 2；无符号数 >> 1 等价于除以 2。',
      simple: '判断奇偶用 x & 1，比 x % 2 更直观；左移一位等于乘 2，右移一位等于除以 2（无符号数）。',
      code: String.raw`int x = 13;                 /* 二进制 1101 */
printf("%d %d %d\n", x & 1, (x >> 1) & 1, x & (x - 1)); /* 1 0 12 */
int y = 1 << 3;             /* 8，即 2 的 3 次方 */
int z = 5 ^ 3;              /* 6，异或：不同为 1 */`,
      trap: '别把 & 写成 &&（&& 是逻辑与）、| 写成 ||；位运算优先级低于 ==，写 (x & 1) == 0 要加括号；有符号负数左移/右移可能是 UB 或实现定义，考试优先用 unsigned。'
    },
    {
      id: 'file', keys: ['文件', 'fopen', 'fclose', 'fprintf', 'fscanf', 'fgets', 'fputs', 'FILE', '文件操作', '文件读写', 'feof'],
      title: '文件读写四步',
      def: '① FILE *fp = fopen("a.txt", "r"); ② 判断 fp != NULL；③ 用 fscanf/fprintf/fgets/fputs 读写；④ fclose(fp)。模式 "r" 只读、"w" 只写并清空原文件、"a" 追加；加 b 表示二进制。',
      simple: '打开 → 判空 → 读写 → 关闭。fscanf 和 scanf 用法像，只是第一个参数是 fp：fscanf(fp, "%d", &x)。',
      code: String.raw`FILE *fp = fopen("data.txt", "w");
if (fp == NULL) { printf("open failed\n"); return 1; }
fprintf(fp, "%d %s\n", 3, "ok");
fclose(fp);
fp = fopen("data.txt", "r");
int n; char s[20];
if (fp != NULL) { fscanf(fp, "%d %s", &n, s); fclose(fp); }`,
      trap: 'fopen 后必须判 NULL，用完必须 fclose；"w" 会清空原文件；while (!feof(fp)) 容易多读一次，应直接判断 fscanf/fgets 的返回值。'
    },
    {
      id: 'malloc', keys: ['malloc', 'free', '动态内存', 'calloc', 'realloc', '堆内存', '内存泄漏', '野指针释放'],
      title: '动态内存 malloc/free',
      def: 'malloc(n) 在堆上申请 n 字节，返回 void*（失败返回 NULL）；用完必须 free(p)；free 后把指针置 NULL，避免悬空指针。',
      simple: 'malloc 要乘元素个数和 sizeof：int *p = malloc(n * sizeof(int)); 判 NULL → 使用 → free(p)。',
      code: String.raw`int *p = (int *)malloc(5 * sizeof(int));
if (p == NULL) return 1;       /* 申请失败 */
for (int i = 0; i < 5; i++) p[i] = i * i;
free(p);                       /* 释放 */
p = NULL;                      /* 防止悬空 */`,
      trap: '不要写 int *p = malloc(5); 只申请 5 字节；不要 free 两次或访问已 free 的内存；free 只能释放 malloc/calloc/realloc 返回的地址，不能 free 栈数组。'
    },
    {
      id: 'ident', topic: '1-2', keys: ['标识符', '关键字', '命名规则', '变量名', '合法标识符', '命名', '保留字', '大小写敏感', '关键字有哪些'],
      title: '标识符与关键字：变量怎么起名',
      def: '标识符由字母、数字、下划线组成，不能以数字开头，不能是关键字，区分大小写。合法：sum、max2、_count；非法：2sum、a-b、int。关键字（如 int、return、if、for、static）已有特殊含义，不能当变量名。',
      simple: '起名口诀：字母或下划线开头，后面跟字母/数字/下划线；不能数字开头、不能跟关键字重名、大小写不同算两个名字。',
      code: String.raw`int sum2 = 0;      /* 合法 */
int _count = 1;    /* 合法，下划线开头也可以 */
/* int 2sum = 0;   非法：数字开头 */
/* int int = 3;    非法：int 是关键字 */
int Sum = 1, sum = 2;  /* 合法：Sum 和 sum 是两个变量 */`,
      trap: '变量名不能数字开头；不能含空格、中文逗号、减号；关键字不能当变量名；C 区分大小写，Sum 和 sum 不是同一个变量。'
    },
    {
      id: 'base', topic: '3-1', keys: ['进制', '二进制', '八进制', '十六进制', '补码', '原码', '反码', '进制转换', '0x', '位权'],
      title: '进制与补码：0x、0 开头要小心',
      def: '十进制正常写；以 0 开头表示八进制（017 = 15）；以 0x 开头表示十六进制（0x1A = 26）。printf 用 %d 按十进制输出、%x 按十六进制输出、%o 按八进制输出。负整数在计算机里用补码存储。',
      simple: '看到 0 开头先按八进制读，看到 0x 开头按十六进制读；八进制只含 0～7。',
      code: String.raw`int a = 017;      /* 八进制 17 = 十进制 15 */
int b = 0x1A;     /* 十六进制 1A = 十进制 26 */
printf("%d %x %o\n", b, b, b);  /* 26 1a 32 */
printf("%d\n", -1 & 0xFF);      /* 255：-1 补码全 1 */`,
      trap: '018 不是合法八进制（出现数字 8）；%x/%o 按无符号输出；负数原码/反码/补码转换题按“取反加 1”求补码；printf 输出进制只是显示方式，变量值不变。'
    },
    {
      id: 'precedence', topic: '3-8', keys: ['优先级', '运算符优先级', '结合性', '表达式求值', '运算符顺序', '括号', '先算哪个', '运算顺序'],
      title: '运算符优先级：不确定就加括号',
      def: '大致顺序：括号/单目（!、++、--、sizeof、强制转换）→ 算术（* / % 高于 + -）→ 移位 → 关系（< > <= >=）→ 相等（== !=）→ 按位与 & → 异或 ^ → 按位或 | → 逻辑与 && → 逻辑或 || → 条件 ?: → 赋值 = → 逗号。赋值和条件运算符是右结合。',
      simple: '记两个易错点：乘除高于加减；位运算 & | 低于 ==，写 (x & 1) == 0 必须加括号。',
      code: String.raw`int a = 2 + 3 * 4;          /* 14，不是 20 */
int b = (2 + 3) * 4;        /* 20 */
if ((x & 1) == 0) { }       /* 正确：先算 x&1，再判断是否等于 0 */
int c = a > b ? a : b;      /* 条件运算符低于关系运算 */`,
      trap: 'x & 1 == 0 实际是 x & (1 == 0)，结果不对；!a == b 是 (!a) == b；a = b = 3 从右往左；逻辑 && || 左边能决定结果时右边不执行。'
    },
    {
      id: 'chario', topic: '3-7', keys: ['getchar', 'putchar', '输入缓冲区', '字符输入', '读字符', '回车', '换行', '清空缓冲区', '缓冲区'],
      title: 'getchar / putchar 与输入缓冲区',
      def: 'getchar() 从输入缓冲区读一个字符，返回 int（EOF 表示结束）；putchar(c) 输出一个字符。scanf("%d") 读完整数后，回车符 \\n 会留在缓冲区，紧接着的 getchar() 会先读到这个换行。',
      simple: 'getchar 一次只拿一个字符，连空格和回车都算；scanf 读数字后留下的回车会被下一个 getchar 捡走。',
      code: String.raw`int c;
printf("输入一串字符：");
while ((c = getchar()) != '\n')   /* 读到回车结束 */
    putchar(c);
/* 清掉残留回车：while (getchar() != '\n'); */
char ch;
scanf(" %c", &ch);   /* %c 前加空格：跳过空白字符（含回车） */`,
      trap: 'getchar 返回 int，别用 char 变量接再和 EOF 比较；scanf(" %c") 里的空格能跳回车；不要用 fflush(stdin) 清输入，标准 C 不保证有效。'
    },
    {
      id: 'else', topic: '4-2', keys: ['悬空else', 'else if', 'else 配对', 'if else', '嵌套 if', '条件判断', '大括号', '缩进'],
      title: 'if-else 与悬空 else',
      def: 'else 总是和它上面离它最近、尚未配对的 if 配对，和缩进无关。写多个分支用 else if；即使分支只有一句，也建议加大括号，避免配对错。',
      simple: '哪个 if 离 else 最近，else 就跟谁；拿不准就加大括号。',
      code: String.raw`if (a > 0)
    if (b > 0)
        printf("both");   /* 这个 else 配的是 if (b > 0) */
    else
        printf("a>0 but b<=0");
/* 想配外层 if，必须给内层加大括号 */
if (a > 0) {
    if (b > 0) printf("both");
} else {
    printf("a<=0");
}`,
      trap: '缩进好看不代表 else 配对正确；if (a = 1) 是赋值不是比较；多个条件互斥时用 else if，不要写成一串独立的 if。'
    },
    {
      id: 'arrmax', topic: '6-2', keys: ['最大值', '最小值', '逆序', '数组遍历', '数组统计', '求平均', '下标记录', '数组最值', '数组求和'],
      title: '一维数组遍历：最值、逆序与统计',
      def: '求最大值：先令 max = a[0]，再从 i=1 遍历到 n-1，遇到 a[i] > max 就更新；同时记录下标可找到位置。逆序：i 从 0 到 n/2-1，交换 a[i] 与 a[n-1-i]。求和/平均：先累加，再除以 n（求小数要转 double）。',
      simple: '最大值用第一个元素当擂主，不要拿 0 当擂主（数组全是负数会错）；逆序只换前一半，别换两次。',
      code: String.raw`int a[5] = {3, 9, -2, 7, 1}, n = 5;
int max = a[0], idx = 0, i, t, sum = 0;
for (i = 1; i < n; i++)
    if (a[i] > max) { max = a[i]; idx = i; }
for (i = 0; i < n; i++) sum += a[i];   /* 求和 */
for (i = 0; i < n / 2; i++) {         /* 逆序 */
    t = a[i]; a[i] = a[n - 1 - i]; a[n - 1 - i] = t;
}
double avg = (double)sum / n;         /* 别写 sum / n */`,
      trap: 'max 初值写 0 会让全负数数组出错；逆序循环到 i < n/2 而不是 i < n；求平均先用 (double) 转换；遍历边界用 i < n 不要 i <= n。'
    },
    {
      id: 'gcd', topic: '7-8', keys: ['最大公约数', '最小公倍数', 'gcd', 'lcm', '辗转相除', '欧几里得', '公约数', '公倍数'],
      title: '最大公约数 gcd 与最小公倍数 lcm',
      def: '辗转相除法：gcd(a,b) 在 b 不为 0 时反复做 r = a % b; a = b; b = r; 最后 a 就是最大公约数。最小公倍数 = a / gcd(a,b) * b，先除后乘可减小溢出。',
      simple: 'gcd 就是“大数除以小数取余，反复替换直到余数为 0”；lcm = 两数乘积 ÷ gcd。',
      code: String.raw`int gcd(int a, int b) {
    while (b != 0) { int r = a % b; a = b; b = r; }
    return a;
}
int lcm(int a, int b) {
    return a / gcd(a, b) * b;
}
/* gcd(12, 18) = 6；lcm(12, 18) = 36 */`,
      trap: '循环条件是 b != 0，返回 a 不是 b；lcm 写成 a * b / gcd 可能溢出；题目要求正数时注意 0 和负数；函数原型写在调用之前。'
    },
    {
      id: 'palindrome', topic: '6-4', keys: ['回文', '回文字符串', '字符串反转', '反转字符串', 'strlen 遍历', '字符串比较', '字符统计', '回文串', '字符串逆序'],
      title: '字符串反转与回文判断',
      def: '回文判断：用两个下标 i=0、j=strlen(s)-1，向中间靠拢，逐个比较 s[i] 与 s[j]；只要有一对不同就不是回文。反转字符串：交换 s[i] 与 s[j]，直到 i >= j。',
      simple: '回文就是正着读反着读一样：一头一尾配对比较，一次往中间走一步。',
      code: String.raw`int isPal(char s[]) {
    int i = 0, j = (int)strlen(s) - 1;
    while (i < j) {
        if (s[i] != s[j]) return 0;
        i++; j--;
    }
    return 1;
}
/* "level" -> 1；"abc" -> 0 */`,
      trap: 'j 的初值是 strlen(s)-1（下标），不是 strlen(s)；不能用 char *p = "abc"; 再改 p[i]，字符串字面量只读；判断字符数组是否回文前确保有 \\0。'
    },
    {
      id: 'binary', topic: '6-7', keys: ['二分查找', '折半查找', 'binary search', '有序数组', '查找', '中点', 'mid', '二分'],
      title: '二分查找：有序数组才能折半',
      def: '前提是数组已升序排好。用 low=0、high=n-1，每轮 mid=(low+high)/2，若 a[mid]==x 返回 mid；若 a[mid]<x 则 low=mid+1；否则 high=mid-1；循环到 low>high 返回 -1。',
      simple: '每次看中间：中间小了去右边，中间大了去左边；边界更新一定要 ±1，否则死循环。',
      code: String.raw`int bsearch(int a[], int n, int x) {
    int low = 0, high = n - 1, mid;
    while (low <= high) {
        mid = (low + high) / 2;
        if (a[mid] == x) return mid;
        if (a[mid] < x) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}`,
      trap: '数组未排序不能二分；high 写成 n 越界；low=mid 或 high=mid 可能死循环；循环条件 low <= high，不是 low < high。'
    },
    {
      id: 'trace', topic: 'm1', keys: ['读程序', '六步', '写结果', '程序输出', '跟踪', '模拟执行', '追踪', '怎么读程序', '读程序题'],
      title: '读程序写结果：六步追踪法',
      def: '① 先看 main 从哪开始、定义了哪些变量和初值；② 在草稿上列变量表，每执行一行就更新；③ 循环按“轮次”逐轮记录，别忘了更新表达式；④ 函数调用先算实参，再进函数，区分值传递与地址传递；⑤ 特别留意 ++/--、短路求值、printf 的输出格式和普通文字；⑥ 写完按顺序核对输出换行/空格。',
      simple: '读程序不要心算，拿笔列表：每一轮 i、sum 各是多少，写出来就不会错。',
      code: String.raw`int i, sum = 0;
for (i = 1; i <= 4; i++) {
    if (i == 3) continue;   /* 跳过 i=3 的 sum 累加 */
    sum += i;
}
printf("%d %d\n", i, sum);  /* 1+2+4=7；结束时 i=5 -> 5 7 */`,
      trap: '别漏 printf 里的普通文字、空格和换行；循环结束后循环变量还会再自增一次；continue 在 for 里仍会执行 i++；函数值传递不会改外层变量。'
    },
    {
      id: 'program', topic: 'm2', keys: ['编程题', '怎么写', '模板', '程序设计题', '写代码', '审题', '框架', '编程题步骤', '程序题'],
      title: '编程题：从审题到检查的固定模板',
      def: '① 圈出输入格式/输出格式/数据范围/样例；② 用自然语言写出 3～5 步算法；③ 写骨架：头文件、main、变量定义、输入；④ 写核心循环/分支，必要时拆函数；⑤ 用样例手算一遍，再检查边界（0、1、负数、最大值）；⑥ 检查分号、括号、return 0。',
      simple: '先写对，再写好：输入 → 处理 → 输出，三段写清楚；变量先初始化，循环边界用 < n。',
      code: String.raw`#include <stdio.h>
int main(void) {
    int n, i, sum = 0;
    scanf("%d", &n);              /* 1. 输入 */
    for (i = 1; i <= n; i++)      /* 2. 处理 */
        sum += i;
    printf("%d\n", sum);          /* 3. 输出 */
    return 0;
}`,
      trap: '函数声明/变量类型/数组长度要写全；scanf 普通变量加 &；累加变量初始化 0；数组遍历别越界；题目要小数时记得 (double) 转换；最后一定检查输出格式。'
    },
    {
      id: 'checklist', topic: 'm3', keys: ['检查清单', '检查', '粗心', '丢分', '考场', '做完检查', '验算', '满分检查', '易丢分'],
      title: '考场检查清单与常见丢分点',
      def: '单选：看清问“正确/错误/不正确”，用排除法，别改第一直觉除非确定。填空：看问的是值还是地址、要不要写分号、大小写/括号是否完整。读程序：核对输出顺序、空格换行、循环结束值。编程：变量初始化、边界、数组下标、分号括号、return 0；先易后难，留 5 分钟检查。',
      simple: '交卷前只查五件事：题目问法、输出格式、循环边界、数组下标、分号括号。',
      code: '',
      trap: '常见丢分：把 = 写成 == 或反过来；for 后面多写分号；数组下标从 1 开始；忘记初始化；scanf 漏 &；%lf 与 %f 混用；改了第一直觉反而改错。'
    },
    {
      id: 'ptrfn', keys: ['指针数组', '数组指针', '函数指针', '行指针', '回调', 'int *p[3]', 'int (*p)[3]', 'typedef 函数指针'],
      title: '指针数组、数组指针与函数指针',
      def: '看 * 和谁先结合：int *p[3] 是数组，含 3 个 int* 指针（指针数组）；int (*p)[3] 是指针，指向含 3 个 int 的数组（数组指针/行指针）；int (*fp)(int,int) 是函数指针，指向“接收两个 int、返回 int”的函数。',
      simple: '[] 优先于 *：没有括号的是“指针数组”，有括号的是“数组指针”；函数名加 & 可赋给函数指针。',
      code: String.raw`int *p[3];          /* 指针数组：3 个 int* */
int (*q)[3];        /* 数组指针：指向 int[3] */
int a[2][3];
q = a;              /* q 指向第 0 行，q+1 指向第 1 行 */
int add(int x, int y) { return x + y; }
int (*fp)(int, int) = add;
printf("%d\n", fp(2, 3));   /* 5 */`,
      trap: 'int *p[3] 和 int (*p)[3] 含义完全不同；函数指针定义里的括号不能省；q+1 跳过一整行（3 个 int），不是 1 个 int；函数指针赋值时函数签名要匹配。'
    }
  ];
  function askCtxFor(qid) {
    if (!ui.ask.ctx) ui.ask.ctx = {};
    if (!ui.ask.ctx[qid]) ui.ask.ctx[qid] = { kb: '', topic: '' };
    return ui.ask.ctx[qid];
  }
  function askLoose(text) {
    let s = String(text || '').toLowerCase();
    s = s.replace(/[\uff01-\uff5e]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xfee0)).replace(/\u3000/g, ' ');
    s = s.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
    return s.replace(/\s+/g, ' ').trim();
  }
  function askNorm(text) { return askLoose(text).replace(/\s+/g, ''); }
  function askKbFind(text) {
    const low = askNorm(text);
    if (!low) return null;
    let best = null, bestScore = 0;
    LOCAL_KB.forEach(e => {
      let sc = 0;
      const titleN = askNorm(e.title);
      if (titleN && low.indexOf(titleN) >= 0) sc += 12;
      e.keys.forEach(k => {
        const kk = askNorm(k);
        if (kk && low.indexOf(kk) >= 0) sc += kk.length * 2 + 1;
      });
      if (sc > bestScore) { best = e; bestScore = sc; }
    });
    return bestScore >= 3 ? best : null;
  }
  function askTopicFind(text, minScore) {
    const toks = askTokens(askLoose(text)).filter(w => w.length >= 2 && !/^\d+$/.test(w));
    if (!toks.length) return null;
    let best = null, bestScore = 0;
    (DATA.topics || []).forEach(t => {
      const title = String(t.title || '').toLowerCase();
      const one = String(t.one || '').toLowerCase();
      let sc = 0;
      toks.forEach(tk => {
        if (title.indexOf(tk) >= 0) sc += 5;
        else if (one.indexOf(tk) >= 0) sc += 1;
      });
      if (sc > bestScore) { bestScore = sc; best = t; }
    });
    const need = minScore == null ? 10 : minScore;
    return bestScore >= need ? best : null;
  }
  function askNearestTopic(text) { return askTopicFind(text, 5); }
  function askCodeFrom(text) {
    const m = String(text || '').match(/```(?:c|C)?\r?\n([\s\S]*?)```/);
    return m ? m[1].trim() : '';
  }
  function askIntent(text) {
    const s = askLoose(text);
    if (!s) return 'free';
    if (/^(你好|您好|hi\b|hello|在吗|你是谁|你叫什么|你能做什么|你会什么|help\b)/i.test(s)) return 'hello';
    if (/^(谢谢|多谢|感谢|thanks\b|thank you)/i.test(s)) return 'thanks';
    if (/考考我|出题|来一题|测测我|小测|测验|考我一题|再出一题|测试一下/.test(s)) return 'quiz';
    if (/大白话|再讲|简单点|简单讲|通俗|人话|听不懂|看不懂|没懂|不明白|没听懂|换个说法/.test(s)) return 'simpler';
    if (/举个例子|举例|例子|示例|举个例/.test(s)) return 'example';
    if (/易错|陷阱|坑|注意什么|容易错|错在|常错/.test(s)) return 'trap';
    if (/换个考法|换个数|变式|类似题|再出|练习一下|练一题/.test(s)) return 'variant';
    if (/步骤|一步步|怎么推|怎么算|过程|推导|怎么得出|怎么来的|怎么变成/.test(s)) return 'step';
    if (/为什么|为何|怎么会有|原因/.test(s)) return 'why';
    if (/答案|选什么|选哪个|选哪项|结果是|输出什么|等于多少|得多少|是多少/.test(s)) return 'answer';
    if (/概念|什么意思|是什么|定义|区别|对比|有何不同|有什么不同|怎么理解|如何理解/.test(s)) return 'concept';
    return 'free';
  }
  function askFollowHtml(keys) {
    const labels = { simpler: '大白话再讲', example: '举个例子', trap: '易错点', step: '怎么推', variant: '练变式', why: '为什么', answer: '看答案', quiz: '考考我' };
    const list = (keys || []).filter(k => labels[k]);
    if (!list.length) return '';
    return '<div class="ask-follow"><span>继续问：</span>' + list.map(k => '<button class="ask-follow-btn" type="button" data-action="ask-chip" data-key="' + k + '">' + labels[k] + '</button>').join('') + '</div>';
  }
  function askKbHtml(e) {
    const t = e.topic ? TMAP.get(e.topic) : null;
    let h = '<p><b>' + esc(e.title) + '</b></p><div class="prose-sm"><p>' + esc(e.def) + '</p></div>' +
      (e.simple ? '<p class="ask-bridge"><b>大白话：</b>' + esc(e.simple) + '</p>' : '');
    if (e.code) h += '<pre class="code" data-lang="c"><code>' + esc(e.code) + '</code></pre>';
    if (e.trap) h += '<p class="ask-bridge"><b>易错：</b>' + esc(e.trap) + '</p>';
    if (t) {
      h += '<details class="ask-mini"><summary>展开精讲卡原文：' + esc(t.title) + '</summary><div class="prose-sm">' + (t.explainHtml || '') + '</div></details>' + askTopicLink(t);
    }
    return h + askFollowHtml(['simpler', 'example', 'trap', 'variant', 'quiz']);
  }
  function askTopicAnswerHtml(t) {
    return '<p><b>精讲卡 · ' + esc(t.title) + '</b></p><p>' + esc(t.one) + '</p>' +
      '<details class="ask-mini" open><summary>展开精讲卡要点</summary><div class="prose-sm">' + (t.explainHtml || '') + '</div>' +
      (t.code ? '<pre class="code" data-lang="c"><code>' + esc(t.code) + '</code></pre>' : '') + '</details>' +
      askTopicPitfalls(t) + askTopicLink(t) + askFollowHtml(['simpler', 'example', 'variant', 'quiz']);
  }
  function askQuizHtml(q) {
    const seen = new Set([q.id]);
    const picks = [];
    const add = id => { if (id && !seen.has(id) && QMAP.has(id)) { seen.add(id); picks.push(QMAP.get(id)); } };
    add(q.sibling);
    (q.relatedNew || []).forEach(add);
    add(q.dupOf);
    const topicKey = q.topicCard || q.topic || q.group || '';
    if (topicKey) {
      const same = ALL_QS.filter(x => !seen.has(x.id) && (x.topicCard === topicKey || x.topic === topicKey || x.group === topicKey));
      same.sort((a, b) => (state.answered && state.answered[a.id] ? 1 : 0) - (state.answered && state.answered[b.id] ? 1 : 0));
      same.slice(0, 4).forEach(x => { if (!seen.has(x.id)) { seen.add(x.id); picks.push(x); } });
    }
    if (!picks.length) {
      ALL_QS.filter(x => !seen.has(x.id) && x.bank === 'new' && x.chapter === q.chapter).slice(0, 3).forEach(x => picks.push(x));
    }
    if (!picks.length) return '<p>这道题暂无同类变式可出。可以回到 <a class="text-btn" href="#/bank/new">题库</a> 随机抽一题练手。</p>' + askFollowHtml(['simpler', 'trap']);
    ui.ask.quizIdx = (ui.ask.quizIdx || 0) + 1;
    const c = picks[(ui.ask.quizIdx - 1) % picks.length];
    const tag = c.bank === 'orig' ? '原卷' : (c.bank === 'sys' ? c.paperLabel : (c.bank === 'alg' ? '算法' : (c.bank === 'lab' ? '基础' : '新题')));
    return '<p><b>随堂小测：先独立做一题，再回来看解析</b></p>' +
      '<p><span class="pill chapter">' + esc(tag) + '</span> ' + esc(qShortLine(c, 70)) + '</p>' +
      '<p class="ask-bridge">答案不会在这里显示：点进题目页自己作答（可选/提交后才会展开答案与解析），做完再回来继续追问。</p>' +
      '<p><a class="text-btn" href="#/q/' + esc(c.id) + '">去做这道题 →</a></p>' +
      askFollowHtml(['why', 'trap', 'variant', 'simpler']);
  }
  function localAskHtml(q, key, rawText) {
    const t0 = q.topicCard ? TMAP.get(q.topicCard) : null;
    const ctx = askCtxFor(q.id);
    const explainHtml = q.explainHtml || esc(q.explain || '');
    const pitfallHtml = q.pitfall ? (q.pitfallHtml || esc(q.pitfall)) : '';
    const text = String(rawText || '').trim();
    const explicit = ['why', 'step', 'trap', 'variant', 'topic', 'simpler', 'example', 'quiz', 'mistake'].includes(key);
    const directKb = text ? askKbFind(text) : null;
    const directTopic = text ? askTopicFind(text) : null;
    const curKb = directKb || (ctx.kb ? LOCAL_KB.find(x => x.id === ctx.kb) : null);
    const curTopic = directTopic || (ctx.topic ? TMAP.get(ctx.topic) : null) || t0;
    const setQuestionCtx = () => { ctx.kb = ''; ctx.topic = q.topicCard || ''; };
    if (key === 'mistake') {
      setQuestionCtx();
      const rec = state.answered[q.id] || null;
      let mine = '';
      if (rec) {
        if (q.type === 'choice' && typeof rec.given === 'number') {
          const chosen = 'ABCD'[rec.given] + '. ' + stripHtml((q.optionsHtml || [])[rec.given] || (q.options || [])[rec.given] || '');
          mine = '<p class="ask-bridge"><b>你当时选了：</b>' + esc(chosen) + '</p>';
        } else if (typeof rec.given === 'string' && rec.given.trim()) {
          mine = '<p class="ask-bridge"><b>你当时填的是：</b>' + esc(rec.given) + '</p>';
        }
      }
      const ans = askAnswerSummary(q);
      const refBlock = q.type === 'self' && q.answerHtml ? '<div class="prose-sm"><b>参考答案：</b>' + q.answerHtml + '</div>' : '';
      return '<p><b>错因复盘：先对答案，再找错在哪一步</b></p>' + mine + (ans || refBlock) +
        '<div class="prose-sm"><b>正确思路：</b>' + explainHtml + '</div>' +
        (pitfallHtml ? '<div class="prose-sm"><b>本题易错点：</b>' + pitfallHtml + '</div>' : '') +
        (q.type === 'self' ? '<p class="ask-bridge"><b>补弱建议：</b>先遮住参考答案独立重做一遍；写完对照，重点检查变量初值、循环边界和输出格式。</p>' : '') +
        (t0 ? '<p class="ask-bridge"><b>回到概念：</b>' + esc(t0.one) + '</p>' + askTopicLink(t0) : '') +
        askFollowHtml(['step', 'trap', 'variant', 'quiz']);
    }
    if (key === 'why') {
      setQuestionCtx();
      return askAnswerSummary(q) + '<p><b>依据：</b></p><div class="prose-sm">' + explainHtml + '</div>' +
        (t0 ? '<p class="ask-bridge"><b>回到概念：</b>' + esc(t0.one) + '</p>' + askTopicLink(t0) : '') +
        askFollowHtml(['simpler', 'example', 'trap', 'variant', 'quiz']);
    }
    if (key === 'step') {
      setQuestionCtx();
      return '<p><b>按解析逐步核对：</b></p><div class="prose-sm">' + explainHtml + '</div>' +
        (q.answerHtml && q.type === 'self' ? '<p class="ask-bridge">参考代码/答案见上方「参考答案」；先遮住答案独立写一遍，再逐步对照。</p>' : '') +
        askFollowHtml(['simpler', 'example', 'trap', 'variant', 'quiz']);
    }
    if (key === 'trap') {
      setQuestionCtx();
      return (pitfallHtml ? '<div class="prose-sm"><b>本题易错点：</b>' + pitfallHtml + '</div>' : '<p>本题解析没有单列易错点，重点看解析里的关键条件。</p>') +
        (q.point ? '<p class="ask-bridge"><b>考点定位：</b>' + esc(q.point) + '</p>' : '') +
        askTopicPitfalls(t0) + askTopicLink(t0) + askFollowHtml(['simpler', 'example', 'variant', 'quiz']);
    }
    if (key === 'variant') {
      ctx.kb = ''; if (t0) ctx.topic = t0.id;
      const links = [];
      if (q.sibling && QMAP.has(q.sibling)) { const s = QMAP.get(q.sibling); links.push('<li><a class="text-btn" href="#/q/' + esc(s.id) + '">同考点另一考法：' + esc(s.style) + ' · ' + esc(preview(s, 42)) + ' →</a></li>'); }
      (q.relatedNew || []).forEach(nid => { const nq = QMAP.get(nid); if (nq) links.push('<li><a class="text-btn" href="#/q/' + esc(nid) + '">同考点新题变式：' + esc(nq.style) + ' · ' + esc(preview(nq, 42)) + ' →</a></li>'); });
      if (q.dupOf && QMAP.has(q.dupOf)) links.push('<li><a class="text-btn" href="#/q/' + esc(q.dupOf) + '">对照现有同题：' + esc(q.dupOf) + ' →</a></li>');
      if (t0) links.push('<li><a class="text-btn" href="#/topic/' + esc(t0.id) + '">回看精讲卡的“常见考法”：' + esc(t0.title) + ' →</a></li>');
      return '<p><b>换个数、换个问法，先独立做同考点变式再回看解析：</b></p>' +
        (links.length ? '<ul class="ask-links">' + links.join('') + '</ul>' : '<p>这道题暂无直接关联的变式；可在题库里搜同考点编号 <code>' + esc(q.topic || q.group || '') + '</code>。</p>') +
        (explainHtml ? '<details class="ask-mini"><summary>对照本题核心解析</summary><div class="prose-sm">' + explainHtml + '</div></details>' : '') +
        askFollowHtml(['simpler', 'trap', 'quiz']);
    }
    if (key === 'quiz') return askQuizHtml(q);
    if (key === 'topic') {
      ctx.kb = ''; if (t0) ctx.topic = t0.id;
      if (!t0) {
        return '<p>本题是<strong>' + esc(q.bank === 'alg' ? '算法仿真题' : (q.bank === 'lab' ? '基础综合题' : '综合题')) + '</strong>，没有绑定单张精讲卡。建议回看上方「解析」「参考答案」和「易错点」，或到 <a class="text-btn" href="#/topics">精讲卡总览</a> 找同章规则。</p><div class="prose-sm">' + explainHtml + '</div>' + askFollowHtml(['simpler', 'example', 'trap', 'quiz']);
      }
      return askTopicAnswerHtml(t0);
    }
    if (key === 'simpler') {
      if (curKb) {
        ctx.kb = curKb.id; ctx.topic = curKb.topic || ctx.topic || '';
        return '<p><b>用大白话讲「' + esc(curKb.title) + '」：</b></p><div class="prose-sm"><p>' + esc(curKb.simple || curKb.def) + '</p></div>' +
          (curKb.code ? '<pre class="code" data-lang="c"><code>' + esc(curKb.code) + '</code></pre>' : '') +
          (curKb.trap ? '<p class="ask-bridge"><b>易错：</b>' + esc(curKb.trap) + '</p>' : '') +
          askFollowHtml(['example', 'trap', 'variant']);
      }
      if (curTopic) {
        ctx.kb = ''; ctx.topic = curTopic.id;
        return '<p><b>用大白话讲「' + esc(curTopic.title) + '」：</b></p><p>' + esc(curTopic.one) + '</p>' +
          (curTopic.code ? '<p class="ask-bridge">先看最小代码，再对照上面的解析：</p><pre class="code" data-lang="c"><code>' + esc(curTopic.code) + '</code></pre>' : '') +
          askTopicLink(curTopic) + askFollowHtml(['example', 'trap', 'variant']);
      }
      return '<p class="ask-bridge">这道题没有绑定概念卡，先用一句话抓核心：</p>' + localAskHtml(q, 'why', '');
    }
    if (key === 'example') {
      if (curKb) {
        ctx.kb = curKb.id; ctx.topic = curKb.topic || ctx.topic || '';
        return '<p><b>例子：' + esc(curKb.title) + '</b></p>' +
          (curKb.code ? '<pre class="code" data-lang="c"><code>' + esc(curKb.code) + '</code></pre>' : '<div class="prose-sm"><p>' + esc(curKb.def) + '</p></div>') +
          (curKb.trap ? '<p class="ask-bridge"><b>注意：</b>' + esc(curKb.trap) + '</p>' : '') +
          askFollowHtml(['simpler', 'trap', 'variant']);
      }
      if (curTopic) {
        ctx.kb = ''; ctx.topic = curTopic.id;
        return '<p><b>例子来自精讲卡：' + esc(curTopic.title) + '</b></p>' +
          (curTopic.code ? '<pre class="code" data-lang="c"><code>' + esc(curTopic.code) + '</code></pre>' : '<p>' + esc(curTopic.one) + '</p>') +
          askTopicLink(curTopic) + askFollowHtml(['simpler', 'trap', 'variant']);
      }
      const code = askCodeFrom(q.stem) || askCodeFrom(q.explain) || askCodeFrom(q.answer);
      if (code) return '<p><b>题目里的最小例子：</b></p><pre class="code" data-lang="c"><code>' + esc(code) + '</code></pre><p class="ask-bridge">可以把它复制到「代码演练场」改一改再运行。</p>' + askFollowHtml(['trap', 'variant']);
      return '<p>这道题没有可直接展示的代码例子，也没有绑定精讲卡。可以打开 <a class="text-btn" href="#/topics">50 张精讲卡</a> 找同章概念，每张卡都有最小代码。</p>' + askFollowHtml(['simpler', 'trap', 'variant']);
    }
    // free-text local AI
    if (!explicit) {
      const intent = askIntent(text);
      if (intent === 'hello') {
        return '<p><b>我是内置本地 AI 助教（离线规则引擎）。</b>不联网、不用填 Key，回答只依据：本题题目/答案/解析/易错点 + 50 张精讲卡 + 内置 C 规则知识库。</p>' +
          '<p>你可以这样问：</p><ul class="ask-links"><li>“为什么是这个答案？”</li><li>“i++ 和 ++i 有什么区别？”</li><li>“用大白话再讲一遍”或“举个例子”</li><li>“考考我” / “给我出一题”</li><li>“最容易错在哪？”或“换个考法练练”</li></ul>' +
          '<p class="ask-bridge">开放式的自由发挥（比如编新题、写长文）本地引擎做不了，可以再配 API Key 用上面的「AI 追问」。</p>';
      }
      if (intent === 'thanks') return '<p>不客气，弄懂比做快更重要。还有哪里卡住就继续问；想练同类题可以点「考考我」或「换个考法」。</p>' + askFollowHtml(['quiz', 'variant', 'trap']);
      if (intent === 'quiz') return askQuizHtml(q);
      if (directKb) {
        ctx.kb = directKb.id; ctx.topic = directKb.topic || '';
        return askKbHtml(directKb);
      }
      if (directTopic) {
        ctx.kb = ''; ctx.topic = directTopic.id;
        return askTopicAnswerHtml(directTopic);
      }
      if (intent === 'answer') {
        setQuestionCtx();
        if (q.type === 'choice' || q.type === 'fill') return askAnswerSummary(q) + '<div class="prose-sm"><b>简要依据：</b>' + explainHtml + '</div>' + askFollowHtml(['step', 'trap', 'example']);
        return '<p><b>参考答案已在上方「参考答案」里；这里把要点再列一遍：</b></p><div class="prose-sm">' + (q.answerHtml || esc(q.answer || '')) + '</div>' + askFollowHtml(['step', 'trap', 'simpler']);
      }
      if (['simpler', 'example', 'trap', 'variant', 'step', 'why'].includes(intent)) {
        return localAskHtml(q, intent, '');
      }
    }
    // retrieval fallback: search question context + all 50 topic cards
    const toks = askTokens(text);
    const cands = [];
    const addCand = (label, raw, weight, topicId) => {
      const plain = stripHtml(raw).replace(/\s+/g, ' ').trim();
      if (plain.length >= 8) cands.push({ label: label, text: plain, weight: weight, topicId: topicId || '' });
    };
    addCand('本题解析', explainHtml, 2.2, '');
    if (pitfallHtml) addCand('本题易错点', pitfallHtml, 2.2, '');
    if (q.answerHtml) addCand('本题参考答案', q.answerHtml, 1.2, '');
    if (t0) {
      addCand('精讲卡 · ' + t0.title, t0.explainHtml || '', 2.0, t0.id);
      (t0.pitfalls || []).forEach(p => addCand('精讲卡易错点 · ' + t0.title, esc(p), 1.8, t0.id));
    }
    (DATA.topics || []).forEach(t => {
      if (t0 && t.id === t0.id) return;
      addCand('精讲卡 · ' + t.title, t.explainHtml || '', 1.0, t.id);
      (t.pitfalls || []).forEach(p => addCand('精讲卡易错点 · ' + t.title, esc(p), 0.8, t.id));
    });
    const hits = [];
    if (toks.length) {
      cands.forEach(c => {
        let rawSc = 0;
        const low = c.text.toLowerCase();
        toks.forEach(tk => { if (low.indexOf(tk) >= 0) rawSc += tk.length; });
        if (rawSc > 0) hits.push({ c: c, sc: rawSc * c.weight });
      });
      hits.sort((a, b) => b.sc - a.sc);
      /* 过滤弱命中：非本题的泛化片段至少要两个/更长 token，避免把无关问题硬匹配到某张精讲卡 */
      if (hits.length && hits[0].sc < 4) hits.length = 0;
    }
    if (!hits.length) {
      const near = askNearestTopic(text);
      if (near) {
        ctx.kb = ''; ctx.topic = near.id;
        return '<p class="ask-bridge">没有完全命中，最接近的精讲卡是：</p>' + askTopicAnswerHtml(near);
      }
      return '<p>本地知识库没有直接命中「' + esc(text || '') + '」。</p><p class="ask-bridge">可以换一种问法（带上概念名，如“static 局部变量是什么意思”“数组名作参数”），或点上面的快捷问题，也可以说“考考我”做一道同考点题；本地答不了时再用「AI 追问」或「复制追问卡」。</p>' + askFollowHtml(['simpler', 'trap', 'variant', 'quiz']);
    }
    const top = hits.slice(0, 3);
    const topicIds = [];
    top.forEach(h => { if (h.c.topicId && !topicIds.includes(h.c.topicId)) topicIds.push(h.c.topicId); });
    const html = '<p><b>本地知识库检索到最相关的原文片段：</b></p>' +
      top.map(h => askSnippetCard(h.c.label, h.c.text, toks)).join('') +
      (topicIds.length ? '<p class="ask-bridge">相关精讲卡：' + topicIds.map(id => { const tt = TMAP.get(id); return tt ? '<a class="text-btn" href="#/topic/' + esc(id) + '">' + esc(tt.title) + ' →</a>' : ''; }).filter(Boolean).join(' · ') + '</p>' : '') +
      '<p class="ask-bridge">如果这些片段还没讲透，可以继续点「大白话再讲」「考考我」或改用「AI 追问」。</p>' + askFollowHtml(['simpler', 'trap', 'variant', 'quiz']);
    return html;
  }
  function askLogHtml(q) {
    const logs = ui.ask.logs[q.id] || [];
    if (!logs.length) return '<p class="ask-empty">还没有提问。先点一个快捷问题，或在下面输入你不懂的地方——本地 AI 助教离线作答，不联网。</p>';
    return logs.map(m => {
      if (m.role === 'you') return '<div class="ask-msg you"><span class="ask-who">你</span><div>' + esc(m.text) + '</div></div>';
      if (m.role === 'local') return '<div class="ask-msg local"><span class="ask-who">本地追问 · 依据本题解析与精讲卡</span><div class="ask-msg-body">' + m.html + '</div></div>';
      return '<div class="ask-msg ai' + (m.loading ? ' loading' : '') + (m.error ? ' error' : '') + '"><span class="ask-who">联网 AI 追问' + (m.loading ? ' · 正在思考…' : (m.error ? ' · 未完成' : '')) + '</span><pre class="ask-ai-text">' + esc(m.text || '') + '</pre></div>';
    }).join('');
  }
  function refreshAskLog() {
    const el = document.getElementById('ask-log');
    const qid = ui.ask.qid;
    const q = qid ? QMAP.get(qid) : null;
    if (!el || !q) return;
    el.innerHTML = askLogHtml(q);
  }
  function buildAskPrompt(q, question) {
    const t = q.topicCard ? TMAP.get(q.topicCard) : null;
    const lines = ['你是我的 C 语言期末助教。请只围绕下面这道题和我的疑问，用更通俗的话分步讲解，不要只重复解析原文。', '', '【题目】', q.stem || ''];
    if (q.options && q.options.length) lines.push('', '【选项】', q.options.map((o, i) => 'ABCD'[i] + '. ' + (q.optionsText ? q.optionsText[i] : o)).join('\n'));
    lines.push('', '【参考答案】', q.answer || '', '', '【解析】', q.explain || '');
    if (q.pitfall) lines.push('', '【易错点】', q.pitfall);
    if (t) lines.push('', '【相关精讲：' + t.title + '】', t.one || '', String(t.explain || '').slice(0, 2600));
    lines.push('', '【我的疑问】', question || '请把这道题的解析讲得更详细，重点讲每一步为什么这么做。', '',
      '【回答要求】', '1. 先用一句话直接回答；', '2. 再按 2–4 步解释原因/推导，必要时给最小例子；', '3. 指出一个最容易错的地方；', '4. 若涉及未定义行为、实现差异或题目表述瑕疵，明确说明；', '5. 不确定就说不确定，不要编造。');
    return lines.join('\n');
  }
  function askPanelHtml(q) {
    if (ui.ask.qid !== q.id) { ui.ask.qid = q.id; ui.ask.draft = ''; }
    const chips = [['why', '为什么是这个答案？'], ['step', '这一步怎么推出来的？'], ['trap', '最容易错在哪？'], ['variant', '换个考法会怎样？'], ['topic', '回看相关精讲卡']];
    const isWrongQ = qResult(q.id) === 'wrong';
    return '<section class="panel ask-panel" id="ask-panel" data-qid="' + esc(q.id) + '">' +
      '<div class="ask-head"><div><h3>不懂就问：内置本地 AI 助教</h3><p>离线可用、不联网、不填 Key：点快捷问题或直接输入疑问；也可以说“考考我”出同考点小测。它只依据本题解析/答案/易错点、50 张精讲卡与内置 C 规则知识库作答，不编造；开放式问题可再用下面可选的「AI 追问」。</p></div><span class="pill chapter">本地 AI</span></div>' +
      '<div class="ask-chips">' + chips.map(c => '<button class="chip ask-chip" type="button" data-action="ask-chip" data-key="' + c[0] + '">' + esc(c[1]) + '</button>').join('') + (isWrongQ ? '<button class="chip ask-chip ask-miss" type="button" data-action="ask-chip" data-key="mistake">再问一次：我错在哪？</button>' : '') + '</div>' +
      '<div class="ask-log" id="ask-log" aria-live="polite">' + askLogHtml(q) + '</div>' +
      '<form class="ask-form" data-form="ask" data-id="' + esc(q.id) + '" autocomplete="off">' +
        '<input id="ask-input" type="text" placeholder="输入疑问，例如：i++ 和 ++i 有什么区别？ / 考考我 / 用大白话再讲一遍" value="' + esc(ui.ask.draft || '') + '" aria-label="本地 AI 追问内容">' +
        '<div class="ask-btns"><button class="btn primary small" type="submit">问本地 AI</button><button class="btn ghost small" type="button" data-action="ask-ai">AI 追问' + (aiReady() ? '' : ' · 需配置') + '</button><button class="btn ghost small" type="button" data-action="ask-copy">复制追问卡</button></div>' +
      '</form>' +
      '<details class="ask-ai-config" id="ask-ai-config"><summary>联网 AI 深度追问设置（可选 · 自带 API Key · 只存本机）</summary>' +
        '<div class="ask-ai-fields">' +
          '<label class="field">接口地址<input id="ai-endpoint" type="url" value="' + esc(aiCfg.endpoint) + '" placeholder="https://api.deepseek.com/chat/completions" autocomplete="off"></label>' +
          '<label class="field">模型名<input id="ai-model" type="text" value="' + esc(aiCfg.model) + '" placeholder="deepseek-chat" autocomplete="off"></label>' +
          '<label class="field">API Key<input id="ai-key" type="password" value="" placeholder="' + (aiCfg.key ? '已保存，留空保持不变' : 'sk-...') + '" autocomplete="off"></label>' +
          '<div class="ask-ai-actions"><button class="btn ghost small" type="button" data-action="ai-save">保存设置</button><button class="btn ghost small" type="button" data-action="ai-clear">清除 Key</button><span class="ask-ai-status">' + (aiReady() ? '当前：已配置 · ' + esc(aiCfg.model) : '当前：未配置（仍可用本地追问与复制追问卡）') + '</span></div>' +
        '</div>' +
        '<p class="ask-ai-note">本地 AI 助教已经能离线回答概念/步骤/易错点等问题；这里配置的是可选的联网大模型，默认使用 DeepSeek 的 OpenAI 兼容接口，也可换任意兼容 <code>POST /chat/completions</code> 的地址。Key 只存在当前浏览器 localStorage，不写入导出文件；公共电脑用完请清除。若接口跨域受限或网络失败，用「复制追问卡」粘贴到任意 AI 网页版。</p>' +
      '</details>' +
      '<details class="ask-why"><summary>为什么这样设计？（依据与边界）</summary><div class="ask-why-body">' +
        '<ul>' +
          '<li><b>先工作样例、再追问：</b>WorkedGen（ACE 2024）发现分步工作样例对初学者有用，但学生最想要的是“为什么这样选”的决策过程，以及可继续追问的问答；所以这里把解析拆成步骤 + 易错点 + 追问。</li>' +
          '<li><b>聚焦反馈比泛泛解释更有效：</b>2025 年一项 LLM 编程导师研究发现，带历史上下文的聚焦反馈比只看当前状态更有用（N=9 的小样本，证据强度有限）；因此 AI 追问会把本题题目、答案、解析、精讲一起作为上下文。</li>' +
          '<li><b>用检索约束生成：</b>2025 年教育 RAG 综述指出，把回答锚定在外部知识上可降低幻觉；因此本地追问只摘录本题解析与精讲卡原文，AI 追问也要求只依据给定资料、不确定就说明。</li>' +
          '<li><b>不把 AI 当标准答案：</b>LLM 反馈仍会出错，且可能造成依赖；AI 回答只作补充，考试以教材/老师口径为准。</li>' +
        '</ul>' +
        '<p>文献：<a href="https://doi.org/10.1145/3636243.3636252" target="_blank" rel="noopener">WorkedGen (ACE 2024)</a> · <a href="https://doi.org/10.1145/3723010.3723034" target="_blank" rel="noopener">LLM Programming Tutor (ECSEE 2025)</a> · <a href="https://doi.org/10.1016/j.caeai.2025.100417" target="_blank" rel="noopener">RAG for Education Survey (CAEAI 2025)</a> · <a href="https://doi.org/10.1145/3626252.3630960" target="_blank" rel="noopener">Tiered GPT-4 Feedback (SIGCSE 2024)</a></p>' +
      '</div></details>' +
    '</section>';
  }
  function deepTopicHtml(q) {
    const t = q.topicCard ? TMAP.get(q.topicCard) : null;
    if (!t) return '';
    const code = t.code ? '<pre class="code" data-lang="c"><code>' + esc(t.code) + '</code></pre>' : '';
    const pits = (t.pitfalls || []).length ? '<div class="deep-pitfalls"><b>精讲卡列出的易错点</b><ul>' + t.pitfalls.map(p => '<li>' + esc(p) + '</li>').join('') + '</ul></div>' : '';
    return '<details class="panel deep-topic" id="deep-topic"><summary><span><b>展开考点精讲：' + esc(t.title) + '</b><small>' + esc(t.one) + '</small></span><span class="deep-open">展开看概念、代码与易错点</span></summary>' +
      '<div class="deep-topic-body"><div class="prose-sm">' + (t.explainHtml || '') + '</div>' + code + pits +
      '<a class="btn ghost small" href="#/topic/' + esc(t.id) + '">打开完整精讲卡 →</a></div></details>';
  }
  function submitLocalAsk(key) {
    const qid = ui.ask.qid;
    const q = qid ? QMAP.get(qid) : null;
    if (!q) return;
    const input = document.getElementById('ask-input');
    const text = key ? '' : String((input && input.value) || ui.ask.draft || '').trim();
    if (!key && !text) { toast('先输入你不懂的地方'); if (input) input.focus(); return; }
    const log = askLog(q.id);
    if (key) {
      const labels = { why: '为什么是这个答案？', step: '这一步怎么推出来的？', trap: '最容易错在哪？', variant: '换个考法会怎样？', topic: '回看相关精讲卡', simpler: '用大白话再讲一遍', example: '举个例子', quiz: '考考我', mistake: '再问一次：我错在哪？' };
      log.push({ role: 'you', text: labels[key] || key });
      log.push({ role: 'local', html: localAskHtml(q, key, '') });
    } else {
      log.push({ role: 'you', text: text });
      log.push({ role: 'local', html: localAskHtml(q, 'free', text) });
    }
    ui.ask.draft = '';
    if (input) input.value = '';
    refreshAskLog();
  }
  function submitAiAsk() {
    const qid = ui.ask.qid;
    const q = qid ? QMAP.get(qid) : null;
    if (!q) return;
    const input = document.getElementById('ask-input');
    const text = String((input && input.value) || ui.ask.draft || '').trim();
    if (!text) { toast('先输入你的问题，再点 AI 追问'); if (input) input.focus(); return; }
    if (!aiReady()) {
      const cfg = document.getElementById('ask-ai-config');
      if (cfg) { cfg.open = true; if (cfg.scrollIntoView) cfg.scrollIntoView({ block: 'nearest' }); }
      toast('本地 AI 离线可用；要用联网 AI 请先在下方填 API Key，或点「复制追问卡」');
      return;
    }
    const log = askLog(q.id);
    log.push({ role: 'you', text: text });
    const holder = { role: 'ai', text: 'AI 正在结合本题题目、答案、解析与精讲卡思考…', loading: true };
    log.push(holder);
    ui.ask.draft = '';
    if (input) input.value = '';
    refreshAskLog();
    const endpoint = normalizeEndpoint(aiCfg.endpoint);
    const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), 60000) : 0;
    const sysPrompt = '你是严谨的 C 语言期末助教。只依据用户给出的题目资料和标准 C 规则回答，先直接回答，再分步解释原因，最后指出一个易错点；如果资料不足、涉及未定义行为/实现定义/题目瑕疵，要明确说明，不要编造。用简体中文，简洁清楚。';
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + aiCfg.key },
      body: JSON.stringify({ model: aiCfg.model, temperature: 0.2, stream: false, messages: [
        { role: 'system', content: sysPrompt },
        { role: 'user', content: buildAskPrompt(q, text) }
      ] }),
      signal: controller ? controller.signal : undefined
    }).then(res => res.json().catch(() => null).then(data => {
      if (!res.ok) {
        const msg = data && data.error && data.error.message ? data.error.message : ('HTTP ' + res.status);
        throw new Error(msg);
      }
      const content = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
      if (!content) throw new Error('接口返回为空或格式不兼容');
      holder.text = String(content).trim();
      holder.loading = false;
    })).catch(err => {
      holder.loading = false;
      holder.error = true;
      holder.text = 'AI 请求失败：' + (err && err.message ? err.message : '网络错误') + '\n\n可以改用「复制追问卡」，粘贴到 DeepSeek / 豆包 / ChatGPT 网页版继续问；本地追问不受影响。';
    }).then(() => {
      if (timer) clearTimeout(timer);
      if (ui.ask.qid === q.id) refreshAskLog();
    });
  }
  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text);
    return new Promise((resolve, reject) => {
      try {
        const ta = document.createElement('textarea');
        ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        const ok = document.execCommand('copy');
        ta.remove();
        if (ok) resolve(); else reject(new Error('copy failed'));
      } catch (e) { reject(e); }
    });
  }
  function copyAskPrompt() {
    const qid = ui.ask.qid;
    const q = qid ? QMAP.get(qid) : null;
    if (!q) return;
    const input = document.getElementById('ask-input');
    const text = String((input && input.value) || ui.ask.draft || '').trim();
    copyText(buildAskPrompt(q, text)).then(() => toast('追问卡已复制，粘贴到 AI 网页版即可继续问')).catch(() => toast('复制失败：请手动选中输入框文字复制'));
  }
  function saveAiFromForm() {
    const ep = document.getElementById('ai-endpoint');
    const md = document.getElementById('ai-model');
    const ky = document.getElementById('ai-key');
    const key = (ky && ky.value.trim()) || aiCfg.key;
    if (!key) { toast('请填写 API Key'); if (ky) ky.focus(); return; }
    saveAiCfg({
      endpoint: normalizeEndpoint(ep && ep.value.trim() || AI_DEFAULT.endpoint),
      model: (md && md.value.trim()) || AI_DEFAULT.model,
      key: key
    });
    const st = document.querySelector('.ask-ai-status');
    if (st) st.textContent = '当前：已配置 · ' + aiCfg.model + '（只存本机）';
    if (ky) ky.value = '';
    const aiBtn = document.querySelector('.ask-panel [data-action="ask-ai"]');
    if (aiBtn) aiBtn.textContent = 'AI 追问';
    toast('AI 设置已保存到本机（不写入导出记录）');
  }
  function clearAi() {
    saveAiCfg({ endpoint: aiCfg.endpoint || AI_DEFAULT.endpoint, model: aiCfg.model || AI_DEFAULT.model, key: '' });
    const ky = document.getElementById('ai-key');
    if (ky) { ky.value = ''; ky.placeholder = 'sk-...'; }
    const st = document.querySelector('.ask-ai-status');
    if (st) st.textContent = '当前：未配置（仍可用本地追问与复制追问卡）';
    const aiBtn = document.querySelector('.ask-panel [data-action="ask-ai"]');
    if (aiBtn) aiBtn.textContent = 'AI 追问 · 需配置';
    toast('已清除本机保存的 API Key');
  }

  /* ---------------- Question detail ---------------- */
  function viewQuestion(id) {
    const q = QMAP.get(id);
    if (!q) return notFoundView('题目不存在', 'bank/new');
    if (state.last !== id) { state.last = id; saveState(); }
    const rec = state.answered[id];
    const isAlgQ = q.bank === 'alg' || q.bank === 'lab';
    const isLabQ = q.bank === 'lab';
    const isSysQ = q.bank === 'sys';
    const flags = q.bank === 'orig' && ORIG_FLAGS[q.no]
      ? '<span class="pill warn">' + esc(ORIG_FLAGS[q.no]) + '</span>'
      : (isSysQ
        ? '<span class="pill phase">系统卷 · ' + esc(q.paperLabel) + '第 ' + q.no + ' 题 · ' + esc(q.score || '') + '</span><span class="pill chapter">答案已核验</span>' + (q.dupOf ? '<a class="pill" href="#/q/' + esc(q.dupOf) + '">同现有题 ' + esc(q.dupOf) + ' ↗</a>' : '')
        : (isAlgQ ? '<span class="pill">' + (isLabQ ? '基础原创变式 · 以题带学' : '原创仿真题 · 非往年原题') + '</span>' : ''));
    const bankPill = q.bank === 'orig' ? '<span class="pill style">原卷 · 第 ' + q.no + ' 题</span>'
      : (isSysQ ? '<span class="pill style">系统卷 · ' + esc(q.paperLabel) + '第 ' + q.no + ' 题</span>'
      : (isAlgQ ? '<span class="pill extra">' + (isLabQ ? '基础综合' : '算法题库') + '</span>' : '<span class="pill chapter">新题库</span>'));
    const modulePill = isAlgQ
      ? '<span class="pill chapter">' + esc(q.moduleLabel) + '</span>'
      : '<span class="pill ' + (q.chapter === 9 ? 'extra' : 'chapter') + '">' + esc(chapterLabel(q.chapter)) + '</span>';
    const topicText = q.bank === 'orig' ? '考点 ' + esc(q.topic || '')
      : (isSysQ ? '考点 ' + esc(q.topic || '') : (isAlgQ ? '模块 ' + esc(q.moduleLabel) : '考点组 ' + esc(q.group)));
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
      const topicForLead = q.topicCard && TMAP.has(q.topicCard) ? TMAP.get(q.topicCard) : null;
      const explainLead = (topicForLead && String(q.explain || '').length < 220)
        ? '<div class="explain-lead"><b>考点定位：</b>' + esc(topicForLead.title) + ' — ' + esc(topicForLead.one) + '</div>'
        : '';
      answerHtml = '<section class="panel answer-panel"><h3>参考答案</h3><div class="prose-sm">' + (q.answerHtml || esc(q.answer || '')) + '</div></section>' +
        '<section class="panel explain-panel"><h3>解析</h3>' + explainLead + '<div class="prose-sm">' + (q.explainHtml || esc(q.explain || '')) + '</div></section>';
      if (q.pitfall) answerHtml += '<section class="panel pitfall-panel"><h3>易错点</h3><div class="prose-sm">' + (q.pitfallHtml || esc(q.pitfall)) + '</div></section>';
      answerHtml += deepTopicHtml(q);
      answerHtml += askPanelHtml(q);
    }

    const sib = q.sibling ? QMAP.get(q.sibling) : null;
    const related = [];
    if (sib) related.push(linkCard('q/' + sib.id, '同考点另一考法', sib.style + ' · 考点 ' + sib.group, true));
    if ((q.bank === 'orig' || isSysQ) && q.relatedNew && q.relatedNew.length) {
      q.relatedNew.slice(0, 4).forEach(nid => {
        const nq = QMAP.get(nid);
        if (nq) related.push(linkCard('q/' + nq.id, '新题库 · 同考点变式', nq.style + ' · 考点 ' + nq.group, true));
      });
    }
    if (isSysQ && q.dupOf && QMAP.has(q.dupOf)) related.push(linkCard('q/' + q.dupOf, '对照现有同题', q.dupOf + ' · ' + QMAP.get(q.dupOf).style, true));
    if (q.topicCard && TMAP.has(q.topicCard)) related.push(linkCard('topic/' + q.topicCard, '回看精讲卡', TMAP.get(q.topicCard).title, true));
    const nextQ = nextQuestion(q);
    if (nextQ) related.push(linkCard('q/' + nextQ.id, '下一题', nextQ.bank === 'orig' ? '原卷第 ' + nextQ.no + ' 题 · ' + nextQ.style : (nextQ.bank === 'sys' ? nextQ.paperLabel + '第 ' + nextQ.no + ' 题 · ' + nextQ.style : (nextQ.bank === 'alg' ? '算法题库 · ' + nextQ.moduleLabel + ' · ' + nextQ.style : (nextQ.bank === 'lab' ? '基础综合 · ' + nextQ.moduleLabel + ' · ' + nextQ.style : '新题 ' + nextQ.group + ' · ' + nextQ.style))), true));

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
      '<p class="footer-note">' + (q.bank === 'orig' ? '原卷答案非官方，按标准 C 推导；若老师给出标准答案，以老师为准。' : (isSysQ ? '系统卷由用户 2026-12-28 上传的考试系统截图逐题转录并核验；解析中的“核验结论”说明系统答案与用户作答的正误，题目/答案表述瑕疵已单独标注。' : (isLabQ ? '基础综合题为原创变式，按公开基础题型改写，不复制外部题面；参考代码可在代码演练场或本机 Dev-C++/VS 编译运行，练到能独立重写。' : (isAlgQ ? '算法题为原创仿真题，参考代码已核对；它不是往年原题，真题请到蓝桥云课/Dotcpp/洛谷等平台练习。' : '本站新题均为原创变式；同一考点组的两题考法不同，建议都完成。')))) + '</p>' +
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
    return auto.filter(q => (q.bank === 'new' && q.chapter !== 9) || q.bank === 'orig' || (q.bank === 'sys' && !isOrigDup(q)));
  }
  function paperCorePool() {
    return ALL_QS.filter(q => (q.bank === 'new' && q.chapter !== 9) || q.bank === 'orig' || (q.bank === 'sys' && !isOrigDup(q)));
  }
  function chapterQuestions(ch) {
    if (ch < 1 || ch > 8) return [];
    return NEW_QS.filter(q => q.chapter === ch)
      .concat(ORIG_QS.filter(q => q.chapter === ch), SYS_QS.filter(q => q.chapter === ch && !isOrigDup(q)));
  }
  function chapterStats() {
    return [1, 2, 3, 4, 5, 6, 7, 8].map(ch => {
      const pool = chapterQuestions(ch);
      let right = 0, wrong = 0, done = 0;
      pool.forEach(q => {
        const r = qResult(q.id);
        if (r === 'right') right++;
        else if (r === 'wrong') wrong++;
        if (r) done++;
      });
      const att = right + wrong;
      return { ch: ch, label: chapterLabel(ch), total: pool.length, done: done, right: right, wrong: wrong, att: att, acc: att ? Math.round(right / att * 100) : null };
    });
  }
  function weakChaptersAuto(n) {
    const st = chapterStats();
    const att = st.filter(x => x.att > 0).sort((a, b) => (a.acc - b.acc) || (b.wrong - a.wrong) || (a.att - b.att));
    const pick = att.slice(0, n || 2).map(x => x.ch);
    return pick.length ? pick : [1, 2];
  }
  function weakPickQuestions(cfg) {
    let pool;
    if (cfg.wrongOnly) {
      pool = ALL_QS.filter(q => qResult(q.id) === 'wrong');
    } else {
      const chs = (cfg.chapters && cfg.chapters.length) ? cfg.chapters : [1, 2];
      pool = [];
      chs.forEach(ch => chapterQuestions(ch).forEach(q => { if (!pool.includes(q)) pool.push(q); }));
    }
    if (!pool.length) return [];
    const prio = q => {
      if (cfg.wrongOnly) return 0;
      const r = qResult(q.id);
      if (r === 'wrong') return 0;
      if (!r) return 1;
      return 2;
    };
    const rank = arr => shuffle(arr).sort((a, b) => prio(a) - prio(b));
    const choices = rank(pool.filter(q => q.type === 'choice'));
    const fills = rank(pool.filter(q => q.type === 'fill'));
    const selfs = rank(pool.filter(q => q.type === 'self'));
    const chosen = [];
    const take = (arr, n) => arr.slice(0, n).forEach(q => { if (!chosen.includes(q)) chosen.push(q); });
    take(choices, 6); take(fills, 2); take(selfs, 2);
    if (chosen.length < 8) rank(pool.filter(q => !chosen.includes(q))).slice(0, 10 - chosen.length).forEach(q => chosen.push(q));
    if (!chosen.length && pool.length) pool.slice(0, 10).forEach(q => chosen.push(q));
    return chosen.slice(0, 12).map(q => q.id);
  }
  function startWeakPaper(spec) {
    spec = String(spec || 'auto');
    if (spec === 'wrong') {
      const ids = weakPickQuestions({ wrongOnly: true });
      if (!ids.length) { toast('错题本是空的，先做几题或做基础诊断'); return; }
      startPaper({ mode: 'weak', wrongOnly: true, label: '错题重练（错题优先 · 共 ' + ids.length + ' 题）', minutes: 15 });
      return;
    }
    let chs;
    if (spec === 'auto') chs = weakChaptersAuto(2);
    else chs = spec.split(',').map(Number).filter(x => x >= 1 && x <= 8);
    if (!chs.length) chs = weakChaptersAuto(2);
    const had = chapterStats().some(x => x.att > 0);
    if (!weakPickQuestions({ chapters: chs }).length) { toast('这些章节暂无可用题目，换个章节试试'); return; }
    const label = chs.length > 1
      ? ('第 ' + chs.join('、') + ' 章 · ' + (spec === 'auto' ? (had ? '自动选最弱两章' : '先打基础两章') : '专项补弱'))
      : ('第 ' + chs[0] + ' 章 · 专项补弱');
    startPaper({ mode: 'weak', chapters: chs, label: label, minutes: 20 });
  }
  /* 标准仿真卷：严格按 2026-12-29 考试通知：15 单选×2 + 10 填空×1 + 5 程序分析×4 + 4 程序设计×10 = 100 分 */
  function standardPaperIds() {
    const core = paperCorePool();
    const choices = shuffle(core.filter(q => q.type === 'choice')).slice(0, 15);
    const fills = shuffle(core.filter(q => q.type === 'fill')).slice(0, 10);
    const analyses = shuffle(core.filter(q => q.type === 'self' && q.style === '读程序')).slice(0, 5);
    /* o-11 带“谈谈感受”的主观论述，不适合限时程序设计题；其余 4 道核心编程题正好组成 40 分 */
    const designs = shuffle(core.filter(q => q.type === 'self' && q.style === '编程' && q.id !== 'o-11')).slice(0, 4);
    return choices.concat(fills, analyses, designs).map(q => q.id);
  }
  function paperSectionOf(q) {
    if (q.type === 'choice') return 'choice';
    if (q.type === 'fill') return 'fill';
    if (q.style === '读程序') return 'analysis';
    return 'design';
  }
  function paperPointsOf(q, mode) {
    const sec = paperSectionOf(q);
    if (sec === 'choice') return 2;
    if (sec === 'fill') return 1;
    if (mode === 'standard') return sec === 'analysis' ? 4 : 10;
    return 4;
  }
  function paperPoint(q) {
    const raw = q.point ? stripHtml(q.pointHtml || q.point) : '';
    const topic = q.topicCard && TMAP.get(q.topicCard) ? TMAP.get(q.topicCard).title : '';
    const how = q.style === '读程序' ? '读程序写结果' : (q.style === '编程' ? '手写完整程序' : (q.style === '单选' ? '单项选择' : q.style));
    return [how, raw || topic || (q.group || '')].filter(Boolean).join(' · ');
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
    let c = cfg;
    if (!c) {
      c = {
        mode: 'objective',
        scope: (document.getElementById('paper-scope') || {}).value || 'core',
        choice: Number((document.getElementById('paper-choice') || {}).value || 10),
        fill: Number((document.getElementById('paper-fill') || {}).value || 5),
        minutes: Number((document.getElementById('paper-time') || {}).value || 30)
      };
    }
    let paper;
    if (c.mode === 'weak') {
      const ids = weakPickQuestions(c);
      if (!ids.length) { toast(c.wrongOnly ? '错题本是空的，先去做题或做基础诊断' : '这些章节暂无可用题目，换章节试试'); return; }
      const minutes = Number(c.minutes) || (c.wrongOnly ? 15 : 20);
      paper = {
        phase: 'exam',
        config: { mode: 'weak', wrongOnly: !!c.wrongOnly, chapters: c.chapters || [], label: c.label || '薄弱章节补弱卷', minutes: minutes },
        ids: ids, answers: {}, deadline: Date.now() + minutes * 60000, startedAt: Date.now(), result: null, openReview: null
      };
    } else if (c.mode === 'standard') {
      const ids = standardPaperIds();
      if (ids.length < 34) { toast('题库核心题量不足（需要 15 单选 + 10 填空 + 5 读程序 + 4 编程）'); return; }
      const minutes = 120;
      paper = {
        phase: 'exam',
        config: { mode: 'standard', scope: 'core', choice: 15, fill: 10, minutes: minutes },
        ids: ids, answers: {}, deadline: Date.now() + minutes * 60000, startedAt: Date.now(), result: null, openReview: null
      };
    } else {
      const pool = paperPool(c.scope || 'core');
      const cp = shuffle(pool.filter(q => q.type === 'choice'));
      const fp = shuffle(pool.filter(q => q.type === 'fill'));
      const nc = Math.min(Math.max(0, Number(c.choice) || 0), cp.length);
      const nf = Math.min(Math.max(0, Number(c.fill) || 0), fp.length);
      if (nc + nf === 0) { toast('当前范围没有可用的客观题，请换范围或增加题量'); return; }
      const ids = cp.slice(0, nc).map(q => q.id).concat(fp.slice(0, nf).map(q => q.id));
      const minutes = Number(c.minutes) || 30;
      paper = {
        phase: 'exam',
        config: { mode: 'objective', scope: c.scope || 'core', choice: nc, fill: nf, minutes: minutes },
        ids: ids, answers: {}, deadline: Date.now() + minutes * 60000, startedAt: Date.now(), result: null, openReview: null
      };
    }
    ui.paper = paper;
    if (parseRoute().name === 'paper') { render(); window.scrollTo(0, 0); }
    else go('paper');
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
  function recalcPaperResult(r) {
    let maxScore = 0, earned = 0, objMax = 0, objEarned = 0, selfMax = 0, selfEarned = 0, pending = 0, objRight = 0;
    (r.review || []).forEach(it => {
      maxScore += it.points;
      earned += it.earned || 0;
      if (it.kind === 'self') {
        selfMax += it.points;
        selfEarned += it.earned || 0;
        if (!it.selfDone) pending++;
      } else {
        objMax += it.points;
        objEarned += it.earned || 0;
        if (it.ok) objRight++;
      }
    });
    r.maxScore = maxScore;
    r.earned = earned;
    r.pct = maxScore ? Math.round(earned / maxScore * 100) : 0;
    r.objectiveMax = objMax;
    r.objectiveEarned = objEarned;
    r.objectiveRight = objRight;
    r.selfMax = selfMax;
    r.selfEarned = selfEarned;
    r.pending = pending;
    return r;
  }
  function finishPaper() {
    if (!ui.paper || ui.paper.phase !== 'exam') return;
    stopPaperTimer();
    const mode = (ui.paper.config && ui.paper.config.mode) || 'objective';
    const review = [];
    ui.paper.ids.forEach(id => {
      const q = QMAP.get(id); if (!q) return;
      const ans = ui.paper.answers[id];
      const kind = (q.type === 'choice' || q.type === 'fill') ? q.type : 'self';
      const points = paperPointsOf(q, mode);
      let ok = false, your = '未作答', earned = 0;
      if (kind === 'choice') {
        const correct = new Set([q.answer_index].concat(q.alt_indexes || []));
        ok = typeof ans === 'number' && correct.has(ans);
        your = typeof ans === 'number' ? ('ABCD'[ans] + '. ' + stripHtml((q.optionsHtml || [])[ans] || '')) : '未作答';
        earned = ok ? points : 0;
      } else if (kind === 'fill') {
        ok = typeof ans === 'string' && (q.accepted || []).map(normFill).includes(normFill(ans));
        your = (typeof ans === 'string' && ans.trim()) ? ans.trim() : '未作答';
        earned = ok ? points : 0;
      } else {
        ok = null;
        your = (typeof ans === 'string' && ans.trim()) ? ans.trim() : '未作答';
        earned = 0;
      }
      review.push({ q: q, kind: kind, points: points, ok: ok, your: your, ans: ans, earned: earned, selfDone: kind !== 'self' });
    });
    const result = { review: review, spent: Math.max(0, Math.round((Date.now() - ui.paper.startedAt) / 1000)) };
    recalcPaperResult(result);
    ui.paper.result = result;
    ui.paper.openReview = null;
    ui.paper.phase = 'result';
    render();
    window.scrollTo(0, 0);
  }
  function viewPaperConfig() {
    const raw = (ui.paper && ui.paper.config) || {};
    const c = raw.mode === 'standard'
      ? { scope: 'core', choice: 10, fill: 5, minutes: 30 }
      : { scope: raw.scope || 'core', choice: raw.choice || 10, fill: raw.fill || 5, minutes: raw.minutes || 30 };
    const opts = (defs, cur) => defs.map(x => '<option value="' + x[0] + '"' + (String(cur) === String(x[0]) ? ' selected' : '') + '>' + x[1] + '</option>').join('');
    const bp = [
      ['15', '单项选择题', '每题 2 分 · 共 30 分'],
      ['10', '填空题', '每空 1 分 · 共 10 分'],
      ['5', '程序分析题', '每小题 4 分 · 共 20 分'],
      ['4', '程序设计题', '每小题 10 分 · 共 40 分']
    ].map(x => '<div class="paper-bp"><b>' + x[0] + '</b><span>' + x[1] + '</span><small>' + x[2] + '</small></div>').join('');
    return '<div class="view">' +
      '<section class="page-head"><p class="eyebrow">组卷模拟 · 期末冲刺</p><h1>期末仿真卷与自由组卷</h1><p class="lead">按班级考试通知的题型分值 1:1 生成标准仿真卷：<b>100 分 / 120 分钟</b>；抽题池已整合原卷 69 题（期末 30 + 系统卷 39，系统卷自动去重），也可以只用客观题快速刷一套或去「薄弱章节」定向补弱。所有试卷逐题带考法、解析与得分。</p></section>' +
      '<section class="panel paper-std-panel"><h3>期末标准仿真卷 <span class="pill gold">100 分 · 120 分钟</span></h3>' +
      '<div class="paper-blueprint">' + bp + '</div>' +
      '<p class="paper-note"><b>命题依据：</b>2026-12-29 09:00–11:00 高级语言程序设计考试通知（题型与分值 1:1）。从题库核心（新题 94 + 期末原卷 30 + 系统卷去重 22，共 146 题）随机抽题；单选、填空交卷自动判分；程序分析、程序设计交卷后对照参考答案，点“满分 / 半分 / 0 分”自评，总分实时更新。每次重抽都会换题（程序设计从 4 道核心编程题中抽取）。</p>' +
      '<div class="dx-actions"><button class="btn primary" type="button" data-action="paper-start-standard">开始期末标准仿真卷（100 分）</button><a class="btn accent" href="#/weak">薄弱章节补弱</a><a class="btn ghost" href="#/cram">一天极速备考</a><a class="btn ghost" href="#/note/quick">考前速查</a></div></section>' +
      '<section class="panel paper-config"><h3>自定义客观题快速卷</h3>' +
      '<div class="filter-row paper-config-row">' +
        '<label class="field">范围<select id="paper-scope">' + opts([['core', '新题库核心 + 原卷 69（含系统卷去重，推荐）'], ['all', '全部题库客观题（含系统卷重复题）'], ['found', '基础综合 / 名校期末风格客观题']], c.scope) + '</select></label>' +
        '<label class="field">单选题数<select id="paper-choice">' + opts([[5, '5 题'], [10, '10 题'], [15, '15 题'], [20, '20 题']], c.choice) + '</select></label>' +
        '<label class="field">填空题数<select id="paper-fill">' + opts([[0, '0 题'], [3, '3 题'], [5, '5 题'], [8, '8 题']], c.fill) + '</select></label>' +
        '<label class="field">限时<select id="paper-time">' + opts([[15, '15 分钟'], [30, '30 分钟'], [45, '45 分钟'], [60, '60 分钟']], c.minutes) + '</select></label>' +
      '</div>' +
      '<p class="paper-note">客观题计分：单选 2 分/题、填空 1 分/题；核心范围已整合原卷 69 题（期末 30 + 系统卷 39，自动排除系统卷 17 道重复题，用 52 道不重复原卷）；“基础综合 / 名校期末风格”客观题较少时会自动截为可用题数。所有试卷独立计分，不写入刷题进度、错题本与诊断。</p>' +
      '<div class="dx-actions"><button class="btn primary" type="button" data-action="paper-start">开始客观题组卷</button><a class="btn ghost" href="#/bank/new">先去题库</a></div></section>' +
      '<p class="footer-note">组卷可反复使用：交卷后点“按同配置再来一套”会重新随机抽题；每次结果只保存在当前会话。</p>' +
    '</div>';
  }
  function viewPaperExam() {
    const cfg = ui.paper.config || {};
    const isWeak = cfg.mode === 'weak';
    const mode = cfg.mode === 'standard' ? 'standard' : 'objective';
    const ids = ui.paper.ids || [];
    const qs = ids.map(id => QMAP.get(id)).filter(Boolean);
    const sectionTitle = { choice: '一、单项选择题', fill: '二、填空题', analysis: '三、程序分析题', design: '四、程序设计题' };
    const groups = ['choice', 'fill', 'analysis', 'design'].map(key => ({ key: key, qs: qs.filter(q => paperSectionOf(q) === key) })).filter(g => g.qs.length);
    const totalPts = qs.reduce((s, q) => s + paperPointsOf(q, mode), 0);
    const choiceN = qs.filter(q => q.type === 'choice').length;
    const fillN = qs.filter(q => q.type === 'fill').length;
    const selfN = qs.length - choiceN - fillN;
    const qHtml = (q, num) => {
      const ans = ui.paper.answers[q.id];
      const pts = paperPointsOf(q, mode);
      const sec = paperSectionOf(q);
      const meta = q.bank === 'orig' ? ('原卷 · 第 ' + q.no + ' 题') : (q.bank === 'new' ? ('新题库 · ' + chapterLabel(q.chapter)) : (q.bank === 'sys' ? ('系统卷 · ' + q.paperLabel + '第 ' + q.no + ' 题') : (q.moduleLabel || '题库')));
      let body = '<div class="q-stem">' + (q.stemHtml || esc(q.stem || '')) + '</div>';
      if (q.type === 'choice') {
        body += '<div class="options" style="margin-top:10px" role="radiogroup" aria-label="第 ' + num + ' 题选项">' + (q.options || []).map((o, i) =>
          '<button class="opt' + (ans === i ? ' selected' : '') + '" type="button" data-paper-opt="' + i + '" data-qid="' + esc(q.id) + '"><span class="opt-key">' + 'ABCD'[i] + '</span><span class="opt-text">' + (q.optionsHtml && q.optionsHtml[i] ? q.optionsHtml[i] : esc(o)) + '</span></button>').join('') + '</div>';
      } else if (q.type === 'fill') {
        body += '<input class="paper-fill" type="text" data-paper-fill data-qid="' + esc(q.id) + '" autocomplete="off" placeholder="输入答案后继续" value="' + esc(ans || '') + '" aria-label="第 ' + num + ' 题答案">';
      } else {
        const rows = q.style === '编程' ? 8 : 4;
        const ph = q.style === '编程' ? '写下完整 C 程序（或关键步骤）；交卷后对照参考答案自评' : '写出输出 / 答案；交卷后对照参考答案自评';
        body += '<textarea class="paper-fill paper-code" data-paper-fill data-qid="' + esc(q.id) + '" rows="' + rows + '" placeholder="' + ph + '" aria-label="第 ' + num + ' 题答案">' + esc(typeof ans === 'string' ? ans : '') + '</textarea>';
      }
      return '<section class="panel paper-q" data-paper-q="' + esc(q.id) + '" data-paper-section="' + sec + '"><div class="paper-q-head"><b class="paper-q-no">' + num + '.</b><span class="pill style">' + esc(meta) + '</span><span class="pill">' + esc(q.style) + '</span><span class="pill gold">' + pts + ' 分</span>' + diffDots(q.difficulty) + '</div>' +
        '<div class="paper-point">考法：' + esc(paperPoint(q)) + '</div>' + body + '</section>';
    };
    const sectionsHtml = groups.map(g => {
      const unitPts = paperPointsOf(g.qs[0], mode);
      const unit = g.key === 'choice' ? '每题' : (g.key === 'fill' ? '每空' : '每小题');
      const total = unitPts * g.qs.length;
      return '<h2 class="paper-sec-title" data-paper-section="' + g.key + '">' + sectionTitle[g.key] + '（' + unit + ' ' + unitPts + ' 分，共 ' + total + ' 分）</h2>' +
        g.qs.map((q, i) => qHtml(q, i + 1)).join('');
    }).join('');
    const title = isWeak ? '薄弱章节补弱卷' : (mode === 'standard' ? '期末标准仿真卷' : '客观题模拟卷');
    const lead = isWeak
      ? '共 ' + qs.length + ' 题 · 满分 ' + totalPts + ' 分 · 限时 ' + cfg.minutes + ' 分钟 · ' + (cfg.label || '针对薄弱章节/错题') + '。优先抽错题与未做题；单选/填空自动判分，读程序/编程交卷后对照参考答案自评。'
      : (mode === 'standard'
      ? '满分 100 分 · 限时 120 分钟 · 按考试通知 1:1 组卷：15 单选 + 10 填空 + 5 程序分析 + 4 程序设计。客观题自动判分；程序分析与程序设计交卷后对照参考答案自评。'
      : '共 ' + qs.length + ' 题（单选 ' + choiceN + ' + 填空 ' + fillN + '）· 满分 ' + totalPts + ' 分；交卷自动判分。只考客观题，读程序/编程题请用“期末标准仿真卷”或回题库自评。');
    return '<div class="view paper-view">' +
      '<section class="page-head"><p class="eyebrow">' + (isWeak ? '薄弱补弱卷 · 限时 ' + cfg.minutes + ' 分钟' : (mode === 'standard' ? '期末标准仿真卷 · 限时 120 分钟' : '客观题模拟卷 · 限时 ' + cfg.minutes + ' 分钟')) + '</p><h1>' + title + '</h1><p class="lead">' + lead + '</p></section>' +
      '<div class="paper-bar"><span id="paper-timer" class="dx-timer" role="timer">剩余 --:--</span><span class="paper-progress">已答 <b id="paper-answered">' + paperAnsweredCount() + '</b> / ' + qs.length + '</span></div>' +
      '<p class="paper-note paper-score-rule">计分：' + (mode === 'standard' ? '单选 2 分/题 · 填空 1 分/空 · 程序分析 4 分/题 · 程序设计 10 分/题 · 满分 100 分' : (isWeak ? '单选 2 分/题 · 填空 1 分/空 · 读程序/编程 4 分/题 · 满分 ' + totalPts + ' 分' : '单选 2 分/题 · 填空 1 分/空 · 满分 ' + totalPts + ' 分')) + '。中途可离开，试卷保留；交卷前不显示答案。</p>' +
      sectionsHtml +
      '<div class="paper-submit-wrap"><button class="btn primary wide" type="button" data-action="paper-submit">' + ((mode === 'standard' || isWeak) ? '交卷：自动判客观题 + 主观题自评' : '交卷并查看成绩') + '</button></div>' +
      '<p class="footer-note">交卷前不会显示对错；交卷后给出总分、用时与逐题解析。未作答按错/0 分处理；程序分析/程序设计可自评满分、半分或 0 分。</p>' +
    '</div>';
  }
  function viewPaperResult() {
    const r = ui.paper.result;
    if (!r) return viewPaperConfig();
    recalcPaperResult(r);
    const isWeak = !!(ui.paper.config && ui.paper.config.mode === 'weak');
    const mode = (ui.paper.config && ui.paper.config.mode) || 'objective';
    const mins = Math.floor(r.spent / 60), secs = r.spent % 60;
    let advice;
    if (r.pending > 0) {
      advice = '客观题已得 ' + r.objectiveEarned + ' / ' + r.objectiveMax + ' 分；还有 ' + r.pending + ' 道程序分析 / 程序设计题待自评。展开逐题解析，对照参考答案点“满分 / 半分 / 0 分”，总分和百分比会自动更新。';
    } else if (r.pct >= 85) {
      advice = '这套卷得分很稳（' + r.pct + '%）。把错题和自评失分的题回炉，再按同蓝图抽一套练速度；程序设计题要能独立手写完整代码。';
    } else if (r.pct >= 70) {
      advice = '基础不错，但还有明显失分点（' + r.pct + '%）。先逐题看解析，把错题对应的精讲卡和考前速查补一遍，再回来抽一套。';
    } else {
      advice = '目前得分 ' + r.pct + '% ，基础题仍有漏洞。先做基础诊断和“一天极速备考”，把单选/填空高频规则与 4 道核心编程题练熟，再回来做整卷。';
    }
    const items = r.review.map((it, i) => {
      const q = it.q;
      const isSelf = it.kind === 'self';
      let cls = '';
      if (isSelf) cls = !it.selfDone ? 'pending' : (it.earned >= it.points ? 'ok' : (it.earned > 0 ? 'skip' : 'bad'));
      else cls = it.ok ? 'ok' : 'bad';
      let mark;
      if (isSelf) mark = it.selfDone ? (it.earned + '/' + it.points + ' 分') : '待自评';
      else mark = (it.ok ? '✓ 正确 ' : '✗ 错误 ') + it.earned + '/' + it.points + ' 分';
      let rightText = '';
      if (q.type === 'choice') rightText = 'ABCD'[q.answer_index] + '. ' + stripHtml((q.optionsHtml || [])[q.answer_index] || '');
      else if (q.type === 'fill') rightText = stripHtml(q.answerHtml || q.answer || '') || ((q.accepted || [])[0] || '');
      const tag = q.bank === 'orig' ? '原卷第 ' + q.no + ' 题' : (q.bank === 'new' ? chapterLabel(q.chapter) : (q.bank === 'sys' ? ('系统卷' + q.paperLabel + '第 ' + q.no + ' 题') : (q.moduleLabel || '题库')));
      let scoreBtns = '';
      if (isSelf) {
        const active = w => {
          if (!it.selfDone) return false;
          if (w === 'full') return it.earned === it.points;
          if (w === 'half') return it.earned > 0 && it.earned < it.points;
          return it.earned === 0;
        };
        const b = (w, label) => '<button class="btn ' + (active(w) ? 'primary' : 'ghost') + ' small" type="button" data-action="paper-self-score" data-id="' + esc(q.id) + '" data-score="' + w + '">' + label + '</button>';
        scoreBtns = '<div class="paper-self-grade"><span>自评得分：</span>' + b('full', '满分 ' + it.points) + b('half', '半分 ' + Math.ceil(it.points / 2)) + b('zero', '0 分') + '</div>';
      }
      const yourHtml = isSelf
        ? '<div class="dx-line"><b>你的答案：</b></div><pre class="paper-ans-pre">' + esc(it.your) + '</pre>'
        : '<p class="dx-line"><b>你的答案：</b>' + esc(it.your) + '</p>';
      const refHtml = isSelf
        ? '<div class="paper-ref"><b>参考答案：</b><div class="prose-sm">' + (q.answerHtml || esc(q.answer || '')) + '</div></div>'
        : '<p class="dx-line"><b>正确答案：</b>' + esc(rightText) + '</p>';
      return '<details class="dx-review-item ' + cls + '" data-id="' + esc(q.id) + '"' + (ui.paper.openReview === q.id ? ' open' : '') + '><summary><span class="dx-num">' + (i + 1) + '</span><span class="pill ' + (q.bank === 'orig' ? 'style' : 'chapter') + '">' + esc(tag) + '</span><span class="pill">' + esc(q.style) + '</span><span class="dx-rev-stem">' + esc(preview(q, 50)) + '</span><span class="dx-mark">' + mark + '</span></summary><div class="dx-rev-body">' +
        '<p class="dx-line"><b>考法：</b>' + esc(paperPoint(q)) + '</p>' + yourHtml + refHtml +
        '<div class="paper-explain"><b>解析：</b><div class="prose-sm">' + (q.explainHtml || esc(q.explain || '')) + '</div></div>' +
        (q.pitfall ? '<div class="paper-pitfall"><b>易错点：</b><div class="prose-sm">' + (q.pitfallHtml || esc(q.pitfall)) + '</div></div>' : '') +
        scoreBtns +
        '<div class="dx-rev-links"><a class="btn ghost small" href="#/q/' + esc(q.id) + '">去题目页</a>' + (q.topicCard && TMAP.has(q.topicCard) ? '<a class="btn ghost small" href="#/topic/' + esc(q.topicCard) + '">回精讲卡：' + esc(TMAP.get(q.topicCard).title) + '</a>' : '') + '</div></div></details>';
    }).join('');
    const breakdown = '<div class="paper-breakdown"><span>客观题 <b>' + r.objectiveEarned + ' / ' + r.objectiveMax + '</b></span>' +
      (r.selfMax ? '<span>主观题 <b>' + r.selfEarned + ' / ' + r.selfMax + '</b></span><span>待自评 <b>' + r.pending + '</b> 题</span>' : '') +
      '<span>满分 <b>' + r.maxScore + '</b> 分</span></div>';
    const retryLabel = isWeak ? '再抽一套补弱卷' : (mode === 'standard' ? '按同蓝图再抽一套' : '按同配置再来一套');
    const weakActions = isWeak
      ? '<div class="dx-actions"><button class="btn primary" type="button" data-action="paper-retry">' + retryLabel + '</button><a class="btn ghost" href="#/weak">换薄弱章节</a><a class="btn ghost" href="#/me">看错题本</a><a class="btn ghost" href="#/cram">一天极速备考</a></div>'
      : '<div class="dx-actions"><button class="btn primary" type="button" data-action="paper-retry">' + retryLabel + '</button><button class="btn ghost" type="button" data-action="paper-config">重新设置</button><a class="btn ghost" href="#/cram">一天极速备考</a><a class="btn ghost" href="#/bank/new">去题库</a></div>';
    return '<div class="view">' +
      '<section class="page-head"><p class="eyebrow">' + (isWeak ? '薄弱章节补弱卷 · 成绩单' : (mode === 'standard' ? '期末标准仿真卷 · 成绩单' : '组卷成绩')) + '</p><h1>' + (isWeak ? '补弱卷结果' : (mode === 'standard' ? '标准卷结果' : '模拟卷结果')) + '</h1><p class="lead">共 ' + r.review.length + ' 题 · 用时 ' + mins + ' 分 ' + secs + ' 秒 · 满分 ' + r.maxScore + ' 分 · ' + ((mode === 'standard' || isWeak) ? '客观题自动判分 + 主观题自评' : '自动判分，未答按错') + '</p></section>' +
      '<section class="panel dx-summary"><div class="dx-score"><b>' + r.earned + '</b><span>/ ' + r.maxScore + '</span><i>' + r.pct + '%</i></div><div><h2>整体建议</h2><p>' + esc(advice) + '</p>' + breakdown + '</div></section>' +
      weakActions +
      (r.pending > 0 ? '<p class="paper-pending-tip">还有 <b>' + r.pending + '</b> 道主观题待自评：点开对应题目 → 对照参考答案 → 点“满分 / 半分 / 0 分”。</p>' : '') +
      '<h2 class="sec-title">逐题解析 <span class="count">点开看考法、答案与解析</span></h2><div class="dx-review">' + items + '</div>' +
      '<p class="footer-note">组卷结果只保存在当前会话，不写入刷题进度与错题本；想长期复习可把错题补进错题本或题目笔记。程序设计题建议在纸上手写后再对照参考代码。</p>' +
    '</div>';
  }
  function viewWeak() {
    const cs = chapterStats();
    const att = cs.filter(x => x.att > 0).sort((a, b) => (a.acc - b.acc) || (b.wrong - a.wrong) || (a.ch - b.ch));
    const ranked = att.concat(cs.filter(x => !x.att).sort((a, b) => a.ch - b.ch));
    const weakest = att[0] || null;
    const weak2 = weakChaptersAuto(2);
    const wrongN = ALL_QS.filter(q => qResult(q.id) === 'wrong').length;
    const rows = ranked.map(sp => {
      const accTxt = sp.acc == null ? '未练' : sp.acc + '%';
      const barW = sp.acc == null ? 0 : sp.acc;
      const chWrong = chapterQuestions(sp.ch).filter(q => qResult(q.id) === 'wrong');
      const short = CMAP.get(sp.ch) ? CMAP.get(sp.ch).short : '';
      return '<section class="panel weak-row">' +
        '<div class="weak-head"><div><b>' + sp.label + ' · ' + esc(short) + '</b><small>已做 ' + sp.done + ' / ' + sp.total + ' · 对 ' + sp.right + ' · 错 ' + sp.wrong + '</small></div><span class="weak-acc' + (sp.acc != null && sp.acc < 60 ? ' low' : '') + '">' + accTxt + '</span></div>' +
        '<div class="bar"><i style="width:' + barW + '%"></i></div>' +
        '<div class="weak-actions"><button class="btn primary small" type="button" data-action="weak-start" data-ch="' + sp.ch + '">' + (sp.att ? '补弱第 ' + sp.ch + ' 章' : '练第 ' + sp.ch + ' 章') + '</button>' +
        (chWrong.length ? '<a class="btn ghost small" href="#/q/' + esc(chWrong[0].id) + '">看错题（' + chWrong.length + '）</a>' : '') +
        '<a class="btn ghost small" href="#/note/ch' + sp.ch + '">看讲义</a><a class="btn ghost small" href="#/cards">闪卡</a></div></section>';
    }).join('');
    return '<div class="view weak-view">' +
      '<section class="page-head"><p class="eyebrow">按练习记录自动诊断</p><h1>薄弱章节 · 一键补弱</h1><p class="lead">按你已做题目的正确率排序（新题核心 + 期末原卷 + 系统卷去重题，共 8 章）。点章节直接生成补弱小卷：6 单选 + 2 填空 + 2 主观，优先错题与未做题，限时 20 分钟；交卷后逐题解析、主观题可自评。</p></section>' +
      '<section class="panel weak-hero"><div class="progress-top"><div class="pt-main"><b>' + (weakest ? ('当前最弱：' + weakest.label + ' · 正确率 ' + weakest.acc + '%') : '还没有足够的练习记录') + '</b><small>' + (weakest ? ('自动选最弱两章：' + weak2.map(x => '第' + x + '章').join('、') + ' · 错题本 ' + wrongN + ' 题') : ('先做基础诊断或原卷 69 题摸底；也可以直接按第 1、2 章开始补弱 · 错题本 ' + wrongN + ' 题')) + '</small></div></div>' +
      '<div class="dx-actions"><button class="btn primary" type="button" data-action="weak-start" data-ch="auto">一键补弱（最弱两章 · 最多 12 题 / 20 分钟）</button>' +
      '<button class="btn accent" type="button" data-action="weak-start" data-ch="wrong"' + (wrongN ? '' : ' disabled') + '>错题一键重练（' + wrongN + ' 题）</button>' +
      '<a class="btn ghost" href="#/diagnose">做基础诊断</a><a class="btn ghost" href="#/cards">' + LOCAL_KB.length + ' 条速记闪卡</a></div></section>' +
      '<h2 class="sec-title">8 章掌握度 <span class="count">最弱在前 · 未练在后</span></h2><div class="weak-grid">' + rows + '</div>' +
      '<p class="footer-note">补弱卷只保存在当前会话，不写入刷题进度与错题本；做完后回“错题本 / 精讲卡 / 闪卡”继续补弱。统计口径：新题核心 94 + 期末原卷 30 + 系统卷去重 22（不含蓝桥进阶、算法、基础综合）。</p>' +
    '</div>';
  }
  function flashKnownIds() {
    const valid = new Set(LOCAL_KB.map(e => e.id));
    return new Set((state.flash || []).filter(id => valid.has(id)));
  }
  function flashDeck() {
    const byId = new Map(LOCAL_KB.map(e => [e.id, e]));
    if (!ui.flash.order || !ui.flash.order.length) ui.flash.order = LOCAL_KB.map(e => e.id);
    const deck = ui.flash.order.map(id => byId.get(id)).filter(Boolean);
    return deck.length ? deck : LOCAL_KB.slice();
  }
  function flashAdvance(skipKnown) {
    const deck = flashDeck();
    if (!deck.length) return;
    const known = flashKnownIds();
    const idx = Math.max(0, Math.min(deck.length - 1, ui.flash.idx || 0));
    let next = idx;
    for (let step = 1; step <= deck.length; step++) {
      const ni = (idx + step) % deck.length;
      if (!skipKnown || !known.has(deck[ni].id)) { next = ni; break; }
    }
    ui.flash.idx = next;
    ui.flash.flipped = false;
  }
  function viewFlash() {
    const deck = flashDeck();
    const known = flashKnownIds();
    const total = deck.length, knownN = deck.filter(e => known.has(e.id)).length;
    if (knownN >= total) {
      return '<div class="view flash-view">' +
        '<section class="page-head"><p class="eyebrow">考前速记 · 5 分钟</p><h1>规则闪卡</h1><p class="lead">' + total + ' 条高频规则：先自己回忆，再翻面看定义 / 代码 / 易错点；点“会了”记录，下次优先考不会的。</p></section>' +
        '<section class="panel flash-done"><b>' + total + ' 条规则已全部标记「会了」</b><p>考前想再快速过一遍，可以清空熟练标记重新打乱抽考；也可以直接去「一天极速备考」做标准卷。</p><div class="dx-actions"><button class="btn primary" type="button" data-action="flash-reset">清空标记，再来一轮</button><a class="btn ghost" href="#/cram">一天极速备考</a><a class="btn ghost" href="#/weak">薄弱章节补弱</a></div></section></div>';
    }
    let idx = Math.max(0, Math.min(deck.length - 1, ui.flash.idx || 0));
    if (known.has(deck[idx].id)) {
      for (let step = 0; step < deck.length; step++) {
        const ni = (idx + step) % deck.length;
        if (!known.has(deck[ni].id)) { idx = ni; break; }
      }
      ui.flash.idx = idx;
      ui.flash.flipped = false;
    }
    const e = deck[idx];
    const t = e.topic ? TMAP.get(e.topic) : null;
    const flipped = !!ui.flash.flipped;
    const pct = total ? Math.round(knownN / total * 100) : 0;
    const back = flipped
      ? '<div class="flash-back"><div class="prose-sm"><p>' + esc(e.def) + '</p></div>' +
        (e.simple ? '<p class="ask-bridge"><b>大白话：</b>' + esc(e.simple) + '</p>' : '') +
        (e.code ? '<pre class="code" data-lang="c"><code>' + esc(e.code) + '</code></pre>' : '') +
        (e.trap ? '<p class="ask-bridge"><b>易错：</b>' + esc(e.trap) + '</p>' : '') +
        (t ? '<p><a class="text-btn" href="#/topic/' + esc(t.id) + '">打开精讲卡：' + esc(t.title) + ' →</a></p>' : '') + '</div>'
      : '<p class="flash-prompt">先别翻面：用自己的话说出它的定义、关键规则和最易错的一点，再对照答案。</p>';
    return '<div class="view flash-view">' +
      '<section class="page-head"><p class="eyebrow">考前速记 · 约 5 分钟</p><h1>规则闪卡</h1><p class="lead">' + total + ' 条高频规则（来自内置 C 规则知识库）：先回忆，再翻面看定义 / 最小代码 / 易错点；点“会了”记录，下次优先考不会的。</p></section>' +
      '<section class="panel progress-panel" style="margin-top:0"><div class="progress-top"><div class="pt-main"><b>已会 ' + knownN + ' / ' + total + '</b><small>不会的会优先出现；熟练标记保存在本机，导出学习记录时一并合并</small></div><div class="progress-num">' + pct + '<small>%</small></div></div><div class="bar"><i style="width:' + pct + '%"></i></div></section>' +
      '<section class="panel flash-card"><div class="flash-meta"><span class="pill chapter">第 ' + (idx + 1) + ' / ' + total + ' 张</span><span>' + (flipped ? '答案面' : '题目面') + '</span></div>' +
      '<h2>' + esc(e.title) + '</h2>' + back +
      '<div class="flash-actions"><button class="btn ghost small" type="button" data-action="flash-move" data-dir="-1">← 上一张</button>' +
      (!flipped
        ? '<button class="btn primary" type="button" data-action="flash-flip">翻面看答案</button>'
        : '<button class="btn primary small" type="button" data-action="flash-known">会了 ✓</button><button class="btn accent small" type="button" data-action="flash-again">再看一次</button>') +
      '<button class="btn ghost small" type="button" data-action="flash-move" data-dir="1">下一张 →</button></div></section>' +
      '<div class="dx-actions"><button class="btn ghost small" type="button" data-action="flash-shuffle">打乱顺序重抽</button><button class="btn ghost small" type="button" data-action="flash-reset">清空熟练标记</button><a class="btn ghost small" href="#/cram">一天极速备考</a></div>' +
    '</div>';
  }
  function cramRemainText() {
    const now = Date.now();
    if (now >= EXAM_END) return '考试已结束（2026-12-29 11:00）';
    if (now >= EXAM_AT) return '正在考试中 · 11:00 结束';
    const mins = Math.max(0, Math.floor((EXAM_AT - now) / 60000));
    const days = Math.floor(mins / 1440), hours = Math.floor((mins % 1440) / 60), mm = mins % 60;
    return '距开考 ' + (days > 0 ? days + ' 天 ' : '') + hours + ' 小时 ' + mm + ' 分钟';
  }
  function stopCramTimer() { if (cramTimerId) { clearInterval(cramTimerId); cramTimerId = 0; } }
  function startCramTimer() {
    stopCramTimer();
    const tick = () => {
      const el = document.getElementById('cram-countdown');
      if (el) el.textContent = cramRemainText();
    };
    tick();
    cramTimerId = setInterval(tick, 30000);
  }
  function viewCram() {
    const progIds = ['n-5-6-b', 'o-21', 'o-24', 'o-13'];
    const analysisIds = ['o-03', 'o-09', 'n-6-5-b', 'n-7-5-b', 'n-8-4-b'];
    const qRow = (id, tag) => {
      const q = QMAP.get(id);
      if (!q) return '';
      const title = q.bank === 'orig' ? ('原卷第 ' + q.no + ' 题 · ' + preview(q, 56)) : (chapterLabel(q.chapter) + ' · ' + preview(q, 56));
      return '<a class="cram-q-row" href="#/q/' + esc(id) + '"><span class="pill ' + (q.bank === 'orig' ? 'style' : 'chapter') + '">' + esc(tag) + '</span><span class="cram-q-title">' + esc(title) + '</span><span class="cram-q-go">去做 →</span></a>';
    };
    const blueprint = [
      ['一、单项选择题', '15 题 × 2 分', '30 分', '约 25 分钟'],
      ['二、填空题', '10 空 × 1 分', '10 分', '约 10 分钟'],
      ['三、程序分析题', '5 题 × 4 分', '20 分', '约 30 分钟'],
      ['四、程序设计题', '4 题 × 10 分', '40 分', '约 50 分钟'],
      ['检查与涂卡', '—', '—', '约 5 分钟']
    ].map(r => '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td><td><b>' + r[2] + '</b></td><td>' + r[3] + '</td></tr>').join('');
    const mustDone = MUST_QS.filter(q => state.answered[q.id]).length;
    const wrongN = ALL_QS.filter(q => qResult(q.id) === 'wrong').length;
    const steps = [
      ['① 现在 · 先做一套标准卷', '严格按 120 分钟或分两次完成；单选/填空交卷自动判分，程序分析与程序设计对照参考答案自评（满分 / 半分 / 0 分），先知道自己能拿多少分。', '<button class="btn primary small" type="button" data-action="paper-start-standard">开始 100 分标准卷</button>'],
      ['② 今晚 · 吃透 4 道程序设计题', '遮住答案，在纸上手写完整程序（含 #include、主函数、输入输出），写不出再看解析并重写一遍；4 题全在题库核心中。', '<a class="btn ghost small" href="#/topics">回精讲卡</a>'],
      ['③ 明早 · 速查 + 错题回炉', '过一遍考前速查与高频规则，清掉错题本；做一次“基础诊断”定位薄弱章节，只补最弱的两章。', '<a class="btn ghost small" href="#/note/quick">考前速查</a><a class="btn ghost small" href="#/me">错题本</a>'],
      ['④ 进考场 · 按分值分配时间', '先客观题（约 35 分钟），再程序分析（约 30 分钟），最后程序设计（约 50 分钟）；留 5 分钟检查分号、括号、数组下标、字符串结束符与格式控制符。', '<a class="btn ghost small" href="#/diagnose">基础诊断</a>']
    ].map(s => '<div class="cram-step"><div class="cram-step-head"><b>' + s[0] + '</b></div><p>' + s[1] + '</p><div class="cram-step-act">' + s[2] + '</div></div>').join('');
    const quickRules = [
      ['自增与表达式', 'i++ 先用后加，++i 先加后用；&& / || 短路，左侧能定结果就不算右侧。'],
      ['整数与字符', '0x 十六进制、0 开头八进制；\'0\' 的 ASCII 是 48，\'A\' 是 65，\'a\' 是 97。'],
      ['格式符', '%d 整数、%f 默认 6 位小数、%.2f 两位小数、%c 字符、%s 字符串、%x 十六进制、%o 八进制。'],
      ['数组与字符串', '下标从 0 开始；字符串末尾有 \'\\0\'，sizeof 算数组总字节，strlen 不算结束符。'],
      ['函数与存储类别', '普通形参是值传递，改不了实参；数组名作形参退化为指针；static 局部变量只初始化一次、调用间保留。'],
      ['指针', 'int *p = &a; *p 改的是 a 本身；传指针才能让函数修改调用者的变量。'],
      ['结构体', '用 . 访问成员，用 -> 通过指针访问；typedef struct { ... } Name; 后可直接写 Name x;。'],
      ['常见算法', '累加/累乘、素数判断（2～sqrt(n)）、闰年、水仙花数、冒泡排序、fibonacci 递归与递推。']
    ].map(r => '<tr><td><b>' + r[0] + '</b></td><td>' + r[1] + '</td></tr>').join('');
    return '<div class="view cram-view">' +
      '<section class="page-head"><p class="eyebrow">高级语言程序设计 · 2026-12-29 周二 09:00–11:00</p><h1>一天极速备考</h1><p class="lead">考场：二教 A203（以准考证为准）。按考试通知 1:1 组卷：<b>15 单选 + 10 填空 + 5 程序分析 + 4 程序设计 = 100 分 / 120 分钟</b>。时间有限，按下面的顺序只做提分最快的事。</p></section>' +
      '<section class="panel cram-hero"><div class="cram-count"><small>距离考试</small><b id="cram-countdown">' + esc(cramRemainText()) + '</b><span>2026-12-29 09:00 开考 · 11:00 结束</span></div>' +
      '<div class="dx-actions"><button class="btn primary" type="button" data-action="paper-start-standard">开始标准仿真卷（100 分）</button><a class="btn accent" href="#/note/quick">考前速查</a><a class="btn ghost" href="#/diagnose">基础诊断</a></div></section>' +
      '<h2 class="sec-title">考试结构与时间分配 <span class="count">满分 100</span></h2>' +
      '<section class="panel"><div class="table-wrap"><table class="cram-table"><thead><tr><th>题型</th><th>题量</th><th>分值</th><th>建议用时</th></tr></thead><tbody>' + blueprint + '</tbody></table></div></section>' +
      '<h2 class="sec-title">4 步冲刺路线 <span class="count">按顺序做</span></h2>' +
      '<div class="cram-steps">' + steps + '</div>' +
      '<h2 class="sec-title">必会 4 道程序设计题 <span class="count">40 分大题</span></h2>' +
      '<section class="panel cram-list">' + progIds.map(id => qRow(id, '程序设计')).join('') + '<p class="paper-note">这 4 题正好覆盖标准卷的程序设计题池：各位数字之和、100～200 素数、水仙花数、冒泡排序。原卷 o-11（折纸珠峰）带“谈谈感受”，只作选练，不进入标准卷。</p></section>' +
      '<h2 class="sec-title">5 道程序分析代表题 <span class="count">读程序写结果</span></h2>' +
      '<section class="panel cram-list">' + analysisIds.map(id => qRow(id, '程序分析')).join('') + '<p class="paper-note">程序分析题考的是“按语句顺序模拟执行”：先标变量初值，再逐行追踪循环/函数调用/指针修改，最后注意输出格式（空格、换行、小数位）。</p></section>' +
      '<h2 class="sec-title">考前速查高频规则 <span class="count">进考场前过一遍</span></h2>' +
      '<section class="panel"><div class="table-wrap"><table class="cram-table cram-table-2"><tbody>' + quickRules + '</tbody></table></div><div class="dx-actions"><a class="btn ghost small" href="#/note/quick">完整考前速查</a><a class="btn ghost small" href="#/topics">50 张精讲卡</a><a class="btn ghost small" href="#/notes">16 份讲义</a></div></section>' +
      '<h2 class="sec-title">其他提分入口 <span class="count">按剩余时间选</span></h2>' +
      '<div class="cram-links">' +
        '<a class="cram-link" href="#/must"><b>准入必做 ' + mustDone + ' / ' + MUST_QS.length + '</b><span>高频基础清单，优先补未做</span></a>' +
        '<a class="cram-link" href="#/me"><b>错题本 ' + wrongN + ' 题</b><span>清错题，回看解析与精讲卡</span></a>' +
        '<a class="cram-link" href="#/review"><b>今日复习 ' + dueQuestions().length + ' 题</b><span>间隔复习到期题</span></a>' +
        '<a class="cram-link" href="#/bank/orig"><b>原卷 69 题 · 含系统卷 39</b><span>期末原卷 30 + 系统卷 39（已核验，可只看不重复 52 题）</span></a>' +
        '<a class="cram-link" href="#/weak"><b>薄弱章节 · 一键补弱</b><span>自动找最弱两章/错题，生成补弱卷</span></a>' +
        '<a class="cram-link" href="#/cards"><b>考前速记闪卡 ' + LOCAL_KB.length + ' 条</b><span>5 分钟回忆定义/代码/易错点</span></a>' +
        '<a class="cram-link" href="#/paper"><b>自由组卷</b><span>换题量、换范围继续练</span></a>' +
        '<a class="cram-link" href="#/lab"><b>代码演练场</b><span>Clang 真编译验证手写代码</span></a>' +
      '</div>' +
      '<p class="footer-note">标准卷与组卷结果只保存在当前会话，不写入刷题进度、错题本与诊断；做完标准卷后回“错题本/精讲卡”继续补弱项。祝考试顺利。</p>' +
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
        const tag = qTagLabel(q);
        const title = qShortLine(q, 55);
        return '<div class="me-row"><button class="me-main" type="button" data-go="q/' + esc(q.id) + '"><span class="pill ' + ((q.bank === 'orig' || q.bank === 'sys') ? 'style' : 'chapter') + '">' + esc(tag) + '</span><span class="me-title">' + esc(title) + '</span></button><button class="mini-btn" type="button" data-action="redo" data-id="' + esc(q.id) + '">重做</button></div>';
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
      const tag = qTagLabel(q);
      const title = qShortLine(q, 65);
      const btn = mode === 'fav'
        ? '<button class="mini-btn" type="button" data-action="unfav" data-id="' + esc(q.id) + '">取消收藏</button>'
        : '<button class="mini-btn" type="button" data-action="ask-wrong" data-id="' + esc(q.id) + '">问错因</button><button class="mini-btn" type="button" data-action="redo" data-id="' + esc(q.id) + '">重做</button>';
      return '<div class="me-row"><button class="me-main" type="button" data-go="q/' + esc(q.id) + '"><span class="pill ' + ((q.bank === 'orig' || q.bank === 'sys') ? 'style' : 'chapter') + '">' + esc(tag) + '</span><span class="me-title">' + esc(title) + '</span></button>' + btn + '</div>';
    }).join('') : '<p class="empty-mini">' + (mode === 'fav' ? '还没有收藏题目。做题时点「收藏」按钮，本就会出现在这里。' : '错题本是空的——继续做新题，或把不熟的题自评进错题本。') + '</p>';

    const dg = state.diagnose;
    const dov = dg ? dxOverview(dg) : null;
    const wcs = chapterStats();
    const watt = wcs.filter(x => x.att > 0).sort((a, b) => (a.acc - b.acc) || (b.wrong - a.wrong));
    const w1 = watt[0] || null;
    const weakPanel = '<h2 class="sec-title">薄弱章节 · 一键补弱</h2><section class="panel weak-teaser"><div class="progress-top"><div class="pt-main"><b>' + (w1 ? ('当前最弱：' + w1.label + ' · 正确率 ' + w1.acc + '%') : '还没足够的练习记录') + '</b><small>按正确率找最弱两章 / 错题一键生成补弱卷（最多 12 题）</small></div><a class="btn primary small" href="#/weak">查看 / 补弱 →</a></div></section>';
    const dxPanel = dov
      ? '<section class="panel dx-last"><div class="progress-top"><div class="pt-main"><b>最近基础诊断：' + dov.correct + ' / ' + dov.total + '</b><small>' + esc(dg.date || '') + ' · ' + (dov.weak.length ? '待补：' + dov.weak.map(s => '第' + s.ch + '章').join('、') : '8 章全部掌握') + '</small></div><div class="progress-num">' + Math.round(dov.correct / dov.total * 100) + '<small>%</small></div></div><div class="dx-actions"><button class="btn ghost small" type="button" data-action="dx-view-last">查看报告</button><button class="btn primary small" type="button" data-action="dx-start">重新诊断</button></div></section>'
      : '<section class="panel dx-last"><div class="progress-top"><div class="pt-main"><b>还没做过基础诊断</b><small>16 题覆盖 8 章，约 6 分钟；自动生成章节弱项报告</small></div><button class="btn primary small" type="button" data-action="dx-start">开始诊断</button></div></section>';

    const masters = [
      ['新题库 · 核心 94', doneOf(core), core.length, '#/bank/new'],
      ['蓝桥进阶 · 独立题库 10', doneOf(extra), extra.length, '#/bank/extra'],
      ['原卷 ' + ORIG_ALL.length + ' 题（期末 30 + 系统卷 39）', doneOf(ORIG_ALL), ORIG_ALL.length, '#/bank/orig'],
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
      dxPanel + weakPanel +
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
        '<li><b>内容规模：</b>' + DATA.meta.stats.totalQuestions + ' 题（新题 ' + DATA.meta.stats.newTotal + ' + 原卷 ' + DATA.meta.stats.orig + ' + 系统卷 ' + (DATA.meta.stats.sys || 0) + ' + 算法 ' + DATA.meta.stats.alg + ' + 基础 ' + DATA.meta.stats.lab + '）、' + DATA.meta.stats.topics + ' 张精讲卡、' + DATA.meta.stats.notes + ' 份讲义</li>' +
        '<li><b>正文字符：</b>' + fmt(DATA.meta.stats.bodyChars) + ' / ' + fmt(DATA.meta.stats.budget) + '（汉字 ' + fmt(DATA.meta.stats.hanChars) + '）</li>' +
        '<li><b>范围：</b>期末第 1～8.2 章；8.3 以后与蓝桥进阶只作选做拓展，不混入核心范围。</li>' +
        '<li><b>解析与追问：</b>每题解析可展开“考点精讲”；看完可问内置本地 AI 助教（离线，不填 Key，检索本题解析/易错点/50 张精讲卡 + 内置 C 规则知识库），也可选用自己的 API Key 联网 AI 追问；AI 设置单独保存、不写入导出文件。</li>' +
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
    } else if (action === 'set-source') {
      filters.orig.source = btn.getAttribute('data-value') || 'all';
      render(true);
    } else if (action === 'toggle-dedup') {
      filters.orig.dedup = !filters.orig.dedup;
      render(true);
    } else if (action === 'clear-filters') {
      const tab = btn.getAttribute('data-tab') || 'new';
      filters[tab] = (tab === 'alg' || tab === 'lab') ? { module: 'all', style: 'all', status: 'all', q: '' } : { chapter: 'all', style: 'all', status: 'all', q: '', source: 'all', dedup: false };
      render(true);
    } else if (action === 'submit-choice') {
      submitChoice();
    } else if (action === 'ask-chip') {
      submitLocalAsk(btn.getAttribute('data-key') || 'why');
    } else if (action === 'ask-ai') {
      submitAiAsk();
    } else if (action === 'ask-copy') {
      copyAskPrompt();
    } else if (action === 'ai-save') {
      saveAiFromForm();
    } else if (action === 'ai-clear') {
      clearAi();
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
    } else if (action === 'paper-start-standard') {
      startPaper({ mode: 'standard' });
    } else if (action === 'weak-start') {
      startWeakPaper(btn.getAttribute('data-ch') || 'auto');
    } else if (action === 'ask-wrong') {
      const id = btn.getAttribute('data-id') || '';
      if (!QMAP.has(id)) return;
      ui.ask.pending = { id: id, key: 'mistake' };
      go('q/' + id);
    } else if (action === 'flash-flip') {
      ui.flash.flipped = true; render(true);
    } else if (action === 'flash-known') {
      const deck = flashDeck(); const cur = deck[Math.max(0, Math.min(deck.length - 1, ui.flash.idx || 0))];
      if (cur) {
        if (!Array.isArray(state.flash)) state.flash = [];
        if (!state.flash.includes(cur.id)) state.flash.push(cur.id);
        saveState(); flashAdvance(true); render(true); toast('已标记会了：' + cur.title);
      }
    } else if (action === 'flash-again') {
      flashAdvance(false); render(true);
    } else if (action === 'flash-move') {
      const deck = flashDeck(); if (!deck.length) return;
      const dir = Number(btn.getAttribute('data-dir')) < 0 ? -1 : 1;
      ui.flash.idx = ((Math.max(0, ui.flash.idx || 0) + dir) % deck.length + deck.length) % deck.length;
      ui.flash.flipped = false; render(true);
    } else if (action === 'flash-shuffle') {
      ui.flash.order = shuffle(LOCAL_KB.map(e => e.id)); ui.flash.idx = 0; ui.flash.flipped = false; render(true); toast('已打乱闪卡顺序');
    } else if (action === 'flash-reset') {
      state.flash = []; saveState(); ui.flash.idx = 0; ui.flash.flipped = false; render(true); toast('已清空闪卡熟练标记');
    } else if (action === 'sw-reload') {
      doSwReload();
    } else if (action === 'paper-self-score') {
      if (!ui.paper || ui.paper.phase !== 'result' || !ui.paper.result) return;
      const id = btn.getAttribute('data-id') || '';
      const w = btn.getAttribute('data-score') || 'zero';
      const it = (ui.paper.result.review || []).find(x => x.q && x.q.id === id && x.kind === 'self');
      if (!it) return;
      it.earned = w === 'full' ? it.points : (w === 'half' ? Math.ceil(it.points / 2) : 0);
      it.selfDone = true;
      ui.paper.openReview = id;
      recalcPaperResult(ui.paper.result);
      render(true);
    } else if (action === 'paper-submit') {
      if (route.name === 'paper' && ui.paper && ui.paper.phase === 'exam') finishPaper();
    } else if (action === 'paper-retry') {
      const cfg = ui.paper && ui.paper.config;
      if (cfg) startPaper(cfg); else startPaper();
    } else if (action === 'paper-config') {
      const cfg = (ui.paper && ui.paper.config) || { scope: 'core', choice: 10, fill: 5, minutes: 30 };
      stopPaperTimer();
      if (cfg.mode === 'weak') { ui.paper = { phase: 'config', config: { scope: 'core', choice: 10, fill: 5, minutes: 30 }, ids: [], answers: {}, deadline: 0, startedAt: 0, result: null }; go('weak'); return; }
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

  document.addEventListener('toggle', function (e) {
    const d = e.target;
    if (!d || !d.matches || !d.matches('details.dx-review-item')) return;
    if (!ui.paper || ui.paper.phase !== 'result') return;
    const id = d.getAttribute('data-id') || '';
    if (!id) return;
    if (d.open) ui.paper.openReview = id;
    else if (ui.paper.openReview === id) ui.paper.openReview = null;
  }, true);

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
    } else if (t && t.id === 'ask-input') {
      ui.ask.draft = t.value;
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
    } else if (f && f.matches && f.matches('form[data-form="ask"]')) {
      e.preventDefault();
      submitLocalAsk('');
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

  function swUpdateCardHtml() {
    return '<section class="panel sw-update-card" id="sw-update-card"><div class="progress-top"><div class="pt-main"><b>发现新版本 · 新题库/新功能已下载</b><small>刷新后生效；不刷新也可以继续用当前页面。离线单文件请重新复制最新 HTML。</small></div><button class="btn primary small" type="button" data-action="sw-reload">立即更新</button></div></section>';
  }
  function showSwUpdateBar() {
    if (document.getElementById('sw-update-bar')) return;
    const bar = document.createElement('div');
    bar.id = 'sw-update-bar';
    bar.className = 'sw-update-bar';
    bar.setAttribute('role', 'status');
    bar.innerHTML = '<span>发现新版本，刷新即可用上最新题库</span><button class="btn primary small" type="button" id="sw-update-bar-btn">立即更新</button>';
    document.body.appendChild(bar);
    const b = document.getElementById('sw-update-bar-btn');
    if (b) b.addEventListener('click', doSwReload);
  }
  function refreshSwUpdateUi() {
    if (!swUpdateReady) return;
    if (parseRoute().name === 'home') { if (!document.getElementById('sw-update-card')) render(true); }
    else showSwUpdateBar();
  }
  function doSwReload() {
    if (swReloading) return;
    swReloading = true;
    location.reload();
  }

  /* ---------------- router / render ---------------- */
  function render(keepScroll) {
    const y = keepScroll ? window.scrollY : 0;
    const route = parseRoute();
    ui.currentRoute = route;
    let html = '', title = 'C Sprint';
    if (route.name === 'home') { html = viewHome(); title = 'C Sprint · C 语言期末 × 蓝桥杯'; }
    else if (route.name === 'bank') {
      const bk = ['new', 'orig', 'extra', 'alg', 'lab'].includes(route.tab) ? route.tab : 'new';
      if (bk === 'orig' && route.legacySys) { filters.orig.source = 'sys'; filters.orig.dedup = false; }
      html = viewBank(bk);
      title = (bk === 'orig' ? '原卷 69 题（期末 30 + 系统卷 39）' : (bk === 'extra' ? '蓝桥进阶 10 题' : (bk === 'alg' ? '算法题库' : (bk === 'lab' ? '基础综合' : '新题库核心 94 题')))) + ' · C Sprint';
    }
    else if (route.name === 'q') {
      html = viewQuestion(route.id);
      const q = QMAP.get(route.id);
      title = q ? ((q.bank === 'orig' ? '原卷第 ' + q.no + ' 题' : (q.bank === 'sys' ? '系统卷' + q.paperLabel + '第 ' + q.no + ' 题' : (q.bank === 'alg' ? '算法 · ' + q.moduleLabel : (q.bank === 'lab' ? '基础 · ' + q.moduleLabel : '新题 ' + q.group)))) + ' · C Sprint') : '题目不存在 · C Sprint';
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
    else if (route.name === 'cram') { html = viewCram(); title = '一天极速备考 · C Sprint'; }
    else if (route.name === 'weak') { html = viewWeak(); title = '薄弱章节 · 一键补弱 · C Sprint'; }
    else if (route.name === 'cards') { html = viewFlash(); title = '考前速记闪卡 · C Sprint'; }
    else { html = notFoundView('页面不存在', ''); title = '页面不存在 · C Sprint'; }

    app.innerHTML = html;
    renderTopbar(route);
    renderNav(activeNav(route));
    if (route.name === 'lab') updateLabUi();
    if (route.name === 'diagnose' && ui.dx.phase === 'quiz' && ui.dx.timed) startDxTimer(); else stopDxTimer();
    if (route.name === 'paper') startPaperTimer(); else stopPaperTimer();
    if (route.name === 'cram') startCramTimer(); else stopCramTimer();
    document.title = title;
    if (route.name === 'q' && ui.ask.pending && ui.ask.pending.id === route.id) {
      const pa = ui.ask.pending; ui.ask.pending = null;
      const pq = QMAP.get(route.id);
      if (pq && qResult(pq.id) === 'wrong') {
        setTimeout(function () {
          submitLocalAsk(pa.key || 'mistake');
          const ap = document.getElementById('ask-panel');
          if (ap && ap.scrollIntoView) ap.scrollIntoView({ block: 'start' });
        }, 70);
      }
    }
    if (keepScroll) {
      requestAnimationFrame(function () { window.scrollTo(0, y); });
    } else {
      window.scrollTo(0, 0);
    }
  }

  window.addEventListener('hashchange', function () {
    if (firstRender) { firstRender = false; } else { navCount++; }
    const _r0 = parseRoute();
    if (_r0.name === 'bank' && _r0.tab === 'orig' && !_r0.legacySys) { filters.orig.source = 'all'; filters.orig.dedup = false; }
    render();
    try { app.focus({ preventScroll: true }); } catch (e) {}
  });

  // 启动
  if (!location.hash) { try { history.replaceState(null, '', '#/'); } catch (e) { location.hash = '#/'; } }
  render();
  firstRender = false;
  try { app.focus({ preventScroll: true }); } catch (e) {}

  // PWA：只在 http/https 且非离线单文件时注册；发现新版本时首页顶部提示/其他页底部条提示
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && !window.__OFFLINE_SINGLE__) {
    window.addEventListener('load', function () {
      swHadController = !!navigator.serviceWorker.controller;
      navigator.serviceWorker.register('./sw.js', { updateViaCache: 'none' }).then(function (reg) {
        swReg = reg;
        if (reg.waiting) { swUpdateReady = true; refreshSwUpdateUi(); }
        reg.addEventListener('updatefound', function () {
          const nw = reg.installing;
          if (!nw) return;
          nw.addEventListener('statechange', function () {
            if (nw.state === 'installed' && navigator.serviceWorker.controller) {
              swUpdateReady = true; refreshSwUpdateUi();
            }
          });
        });
        setTimeout(function () { try { reg.update(); } catch (e) {} }, 4000);
        document.addEventListener('visibilitychange', function () {
          if (!document.hidden && swReg) { try { swReg.update(); } catch (e) {} }
        });
        window.addEventListener('online', function () { if (swReg) { try { swReg.update(); } catch (e) {} } });
      }).catch(function () {});
      navigator.serviceWorker.addEventListener('controllerchange', function () {
        if (!swHadController) { swHadController = true; return; }
        swUpdateReady = true; refreshSwUpdateUi();
      });
    });
  }
})();

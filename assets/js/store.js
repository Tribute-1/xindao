/* 心岛 · 本地状态与派生数据 */
(function () {
  const KEY = 'xindao.v2';
  const DAY = 86400000;

  const pad = n => String(n).padStart(2, '0');
  const dayKey = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const startOfDay = d => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

  const weights = { joy: 1, calm: .84, sad: .3, anxious: .38, angry: .24, lonely: .3, weary: .18 };

  const seedRecords = () => XD.seed.map(([ago, mood, ni, tags, hour], i) => {
    const base = startOfDay(new Date()) - ago * DAY + hour * 3600000;
    return {
      id: 'sd' + i,
      mood, note: XD.seedNotes[ni] || '',
      tags: (tags || []).map(t => XD.tags[t]).filter(Boolean),
      at: base,
    };
  }).sort((a, b) => b.at - a.at);

  const blank = () => ({
    records: [],
    prefs: { theme: 'day', notify: true, sound: true, name: '' },
    user: { phone: '', signedIn: false },
  });

  const store = {
    KEY, DAY, dayKey, startOfDay,
    s: blank(),

    boot() {
      let raw = null;
      try { raw = localStorage.getItem(KEY); } catch (e) { /* file:// or blocked */ }
      if (raw) {
        try { this.s = Object.assign(blank(), JSON.parse(raw)); } catch (e) { this.s = blank(); }
      } else {
        this.s = blank();
        this.s.records = seedRecords();
        this.save();
      }
      return this;
    },

    save() {
      try { localStorage.setItem(KEY, JSON.stringify(this.s)); } catch (e) {}
    },

    get records() { return this.s.records.slice().sort((a, b) => b.at - a.at); },
    get prefs() { return this.s.prefs; },

    add({ mood, note, tags }) {
      const rec = { id: 'r' + Date.now() + Math.floor(Math.random() * 900), mood, note, tags: tags || [], at: Date.now() };
      this.s.records.unshift(rec);
      this.save();
      return rec;
    },

    remove(id) {
      this.s.records = this.s.records.filter(r => r.id !== id);
      this.save();
    },

    setPref(k, v) { this.s.prefs[k] = v; this.save(); },

    reset(withSeed) {
      this.s.records = withSeed ? seedRecords() : [];
      this.save();
    },
  };

  /* ── 派生 ─────────────────────────────────────────────── */
  const logic = {
    weight: weights,
    dayKey,
    startOfDay,

    byDay() {
      const m = {};
      store.records.forEach(r => {
        const k = dayKey(new Date(r.at));
        (m[k] = m[k] || []).push(r);
      });
      return m;
    },

    dayMood(k) {
      const list = (this.byDay()[k] || []);
      if (!list.length) return null;
      return logic.dominant(list);
    },

    dominant(list) {
      const c = {};
      list.forEach(r => (c[r.mood] = (c[r.mood] || 0) + 1));
      return Object.keys(c).sort((a, b) => c[b] - c[a])[0];
    },

    counts(list) {
      const c = {};
      (list || store.records).forEach(r => (c[r.mood] = (c[r.mood] || 0) + 1));
      return c;
    },

    total() { return store.s.records.length; },

    todayRecords() {
      const k = dayKey(new Date());
      return store.records.filter(r => dayKey(new Date(r.at)) === k);
    },

    streak() {
      const days = this.byDay();
      let n = 0;
      let cursor = startOfDay(new Date());
      if (!days[dayKey(new Date(cursor))]) cursor -= DAY;
      while (days[dayKey(new Date(cursor))]) { n++; cursor -= DAY; }
      return n;
    },

    xp(list) {
      const src = list || store.s.records;
      return src.reduce((sum, r) => sum + XD.xpPerRecord + (r.note && r.note.length > 18 ? XD.xpNoteBonus : 0), 0);
    },

    level(xp) {
      const v = xp == null ? this.xp() : xp;
      let i = 0;
      while (i + 1 < XD.levels.length && v >= XD.levels[i + 1]) i++;
      const floor = XD.levels[i];
      const ceiling = XD.levels[i + 1] == null ? floor + 300 : XD.levels[i + 1];
      return {
        level: i + 1, into: v - floor, span: ceiling - floor,
        pct: Math.max(4, Math.min(100, Math.round(((v - floor) / (ceiling - floor)) * 100))),
        next: ceiling, xp: v,
      };
    },

    nextIsland() {
      const n = this.total();
      return XD.islands.find(i => i.need > n) || null;
    },

    islandProgress() {
      const n = this.total();
      const next = this.nextIsland();
      if (!next) return { pct: 100, got: n, need: n, next: null };
      const prev = XD.islands.filter(i => i.need <= n).slice(-1)[0];
      const from = prev ? prev.need : 0;
      return {
        pct: Math.max(3, Math.round(((n - from) / (next.need - from)) * 100)),
        got: n, need: next.need, next,
      };
    },

    unlocked() {
      const n = this.total();
      return XD.islands.filter(i => n >= i.need);
    },

    /* 最近 N 天的点：每天的主情绪与数值 */
    trend(days) {
      const out = [];
      const today = startOfDay(new Date());
      for (let i = days - 1; i >= 0; i--) {
        const d = new Date(today - i * DAY);
        const k = dayKey(d);
        const list = (this.byDay()[k] || []);
        const mood = list.length ? this.dominant(list) : null;
        const avg = list.length
          ? list.reduce((s, r) => s + (weights[r.mood] || .5), 0) / list.length
          : null;
        out.push({ date: d, key: k, mood, avg, count: list.length });
      }
      return out;
    },

    /* 连续多少天里出现过某情绪，出现几次 */
    moodStreak(key) {
      const list = store.records.filter(r => r.mood === key);
      const days = new Set(list.map(r => dayKey(new Date(r.at))));
      let n = 0;
      let cursor = startOfDay(new Date());
      if (!days.has(dayKey(new Date(cursor)))) cursor -= DAY;
      while (days.has(dayKey(new Date(cursor)))) { n++; cursor -= DAY; }
      return { days: n, times: list.length, list };
    },

    greeting() {
      const h = new Date().getHours();
      if (h < 5) return '夜深了';
      if (h < 11) return '早上好';
      if (h < 14) return '中午好';
      if (h < 18) return '下午好';
      return '晚上好';
    },

    prettyDate(d) {
      const dt = d || new Date();
      const w = ['日', '一', '二', '三', '四', '五', '六'][dt.getDay()];
      return `${dt.getMonth() + 1} 月 ${dt.getDate()} 日 · 星期${w}`;
    },

    /* 岛屿舞台图：随等级换景 */
    stageArt() {
      const lv = this.level().level;
      return ['island-home', 'island-atlas', 'island-login', 'island-bloom', 'island-first'][Math.min(4, lv - 1)];
    },
  };

  XD.store = store;
  XD.logic = logic;
})();
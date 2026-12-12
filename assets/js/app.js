/* 心岛 · 应用层：路由、天空、交互 */
(function () {
  const { icon, face, esc, brandMark, mmss } = XD.ui;
  const $ = s => document.querySelector(s);
  const main = $('#main');
  const railEl = $('#rail');
  const topbar = $('#topbar');
  const footEl = $('#footnote');
  const modalRoot = $('#modal-root');
  const toastEl = $('#toast');

  const state = {
    route: 'welcome', atlas: null, cal: null, range: 7, moodTab: 'week',
    lastRecord: null, menu: false, breathe: null, audio: null,
  };
  XD.state = state;

  const NAV = [
    { key: 'home', label: '首页', icon: 'home', href: '#/home' },
    { key: 'record', label: '情绪记录', icon: 'heart', href: '#/record' },
    { key: 'companion', label: '情绪陪伴', icon: 'cloud', href: '#/companion/breathe' },
    { key: 'island', label: '岛屿成长', icon: 'sprout', href: '#/island' },
    { key: 'stats', label: '数据统计', icon: 'chart', href: '#/stats' },
    { key: 'settings', label: '设置', icon: 'gear', href: '#/settings' },
  ];

  /* ── 天空：星星 ─────────────────────────────────────────── */
  function seeded(seed) {
    let s = seed;
    return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  }

  function buildStars() {
    const rand = seeded(20241212);
    const host = $('#stars');
    const n = window.innerWidth < 760 ? 34 : 62;
    let html = '';
    for (let i = 0; i < n; i++) {
      const x = rand() * 100, y = rand() * 100;
      const size = 1.6 + rand() * 3.4;
      html += `<i class="star" style="left:${x.toFixed(2)}%;top:${y.toFixed(2)}%;--s:${size.toFixed(1)}px;--o:${(0.25 + rand() * 0.6).toFixed(2)};--t:${(5 + rand() * 9).toFixed(1)}s;--d:${(-rand() * 9).toFixed(1)}s"></i>`;
    }
    const bigs = [[16, 18, 26], [78, 12, 34], [88, 46, 20], [8, 62, 17], [62, 6, 22], [40, 88, 15]];
    bigs.forEach(([x, y, s], i) => {
      html += `<i class="star star--big" style="left:${x}%;top:${y}%;--s:${s}px;--o:${(0.5 + rand() * 0.4).toFixed(2)};--t:${(7 + rand() * 5).toFixed(1)}s;--d:${(i * -1.7).toFixed(1)}s">` +
        `<svg viewBox="0 0 24 24" fill="none" stroke="rgba(255,240,205,.75)" stroke-width="1.1" stroke-linejoin="round">
          <path d="M12 1.6C13 9 15 11 22.4 12 15 13 13 15 12 22.4 11 15 9 13 1.6 12 9 11 11 9 12 1.6z" fill="rgba(255,238,200,.9)"/>
        </svg></i>`;
    });
    host.innerHTML = html;
  }

  /* ── 情绪染色 ─────────────────────────────────────────── */
  function applyMood(key, strength) {
    const e = XD.emotionMap[key] || XD.emotionMap.calm;
    const root = document.documentElement;
    document.body.dataset.mood = e.key;
    root.style.setProperty('--mood-a', e.sky[0]);
    root.style.setProperty('--mood-b', e.sky[1]);
    root.style.setProperty('--mood-tint', String(strength == null ? 0.5 : strength));
  }

  /* ── 侧栏 / 顶栏 ───────────────────────────────────────── */
  function activeNav(route) {
    if (route === 'record') return 'record';
    if (route === 'companion') return 'companion';
    if (route === 'island' || route === 'atlas' || route === 'unlock') return 'island';
    if (route === 'stats' || route === 'calendar' || route === 'mood') return 'stats';
    if (route === 'settings' || route === 'goodnight') return 'settings';
    return 'home';
  }

  function buildChrome(route) {
    const act = activeNav(route);
    railEl.innerHTML = `
      <span class="rail__glow" aria-hidden="true"></span>
      <a class="brand" href="#/home" aria-label="心岛首页">
        ${brandMark('brand__mark')}
        <span class="brand__text">
          <span class="brand__name">心岛</span>
          <span class="brand__sub">XINDAO</span>
        </span>
      </a>
      <nav class="nav" aria-label="主导航">
        ${NAV.map(n => `<a class="nav__item" href="${n.href}" ${act === n.key ? 'aria-current="page"' : ''}>
          ${icon(n.icon)}<span>${n.label}</span></a>`).join('')}
      </nav>
      <div class="rail__foot">
        <p class="rail__motto">把情绪种进岛屿<br>它们会长成风景</p>
      </div>`;

    topbar.innerHTML = `
      <div class="avatar-menu">
        <button class="avatar" data-menu-toggle aria-expanded="false" aria-haspopup="menu">
          <span class="avatar__face">${icon('user')}</span>
          ${icon('chevronDown', 'avatar__chev')}
        </button>
        <div class="menu" data-menu hidden role="menu">
          <p class="menu__head">${XD.store.s.user.phone ? XD.store.s.user.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '小岛旅人'}</p>
          <button class="menu__item" data-modal="account" role="menuitem">${icon('user')} 账号信息</button>
          <a class="menu__item" href="#/settings" role="menuitem">${icon('gear')} 设置</a>
          <a class="menu__item" href="#/goodnight" role="menuitem">${icon('moon')} 晚安，离开</a>
          <button class="menu__item" data-logout role="menuitem">${icon('logout')} 退出登录</button>
        </div>
      </div>`;

    footEl.innerHTML = `<span>心岛 · 把情绪种进岛屿里</span><span>${XD.logic.total()} 次记录 · 只存在这台设备</span>`;
  }

  /* ── 路由 ─────────────────────────────────────────────── */
  const ROUTES = {
    welcome: () => XD.views.welcome(),
    login: (arg) => XD.views.login(arg),
    home: () => XD.views.home(),
    record: () => XD.views.record(),
    recorded: () => XD.views.recorded(state.lastRecord),
    companion: (tab) => XD.views.companion(tab || 'breathe'),
    island: () => XD.views.island(),
    atlas: () => XD.views.atlas(state.atlas),
    unlock: () => XD.views.unlock(),
    stats: () => XD.views.stats(state.range),
    calendar: () => XD.views.calendar(state.cal),
    mood: (key) => XD.views.mood(key || 'joy', state.moodTab),
    settings: () => XD.views.settings(),
    goodnight: () => XD.views.goodnight(),
  };

  const TITLES = {
    welcome: '心岛 · 把情绪，种进岛屿里',
    login: '登录 · 心岛',
    home: '首页 · 心岛',
    record: '记录情绪 · 心岛',
    recorded: '记录成功 · 心岛',
    companion: '情绪陪伴 · 心岛',
    island: '岛屿成长 · 心岛',
    atlas: '岛屿图鉴 · 心岛',
    unlock: '岛屿解锁 · 心岛',
    stats: '情绪统计 · 心岛',
    calendar: '情绪日历 · 心岛',
    mood: '情绪详情 · 心岛',
    settings: '设置 · 心岛',
    goodnight: '晚安 · 心岛',
  };

  const NIGHT_ROUTES = { welcome: 1, login: 1, goodnight: 1 };
  const NO_CHROME = { welcome: 1, login: 1, goodnight: 1 };

  function parseHash() {
    const raw = (location.hash || '#/').replace(/^#/, '');
    const parts = raw.split('/').filter(Boolean);
    return { name: parts[0] || 'welcome', arg: parts[1] };
  }

  let lastRoute = null;

  function render() {
    const { name, arg } = parseHash();
    if (!ROUTES[name]) { location.hash = '#/'; return; }
    state.route = name;

    const isNight = !!NIGHT_ROUTES[name];
    document.body.dataset.sky = isNight ? 'night' : (XD.store.prefs.theme === 'day' || !XD.store.prefs.theme ? 'day' : XD.store.prefs.theme);
    document.body.dataset.chrome = NO_CHROME[name] ? 'none' : 'full';
    document.body.dataset.route = name;
    document.title = TITLES[name] || '心岛';

    // 情绪染色：记录页跟随选择，其余跟随最近一次记录
    if (name === 'record' && state.pick) {
      applyMood(state.pick, 0.85);
    } else {
      const last = XD.store.records[0];
      applyMood(last ? last.mood : 'calm', last ? 0.55 : 0.35);
    }

    if (NO_CHROME[name]) {
      railEl.innerHTML = '';
      topbar.innerHTML = '';
      footEl.innerHTML = '';
      railEl.removeAttribute('aria-label');
    } else {
      buildChrome(name);
    }

    try {
      main.innerHTML = ROUTES[name](arg);
    } catch (err) {
      console.error('[心岛] 页面渲染失败：', name, err);
      main.innerHTML = `<div class="paper p-error">
        <p class="eyebrow">这一页没画好</p>
        <h1 class="h2">这一页暂时没能打开</h1>
        <p class="small">出问题的部分已经记在控制台里了。先回岛上看一眼，或者刷新一次再试。</p>
        <a class="btn btn--primary btn--sm" href="#/home" style="margin-top:18px">回到岛屿</a>
      </div>`;
    }
    main.classList.remove('is-enter');
    void main.offsetWidth;
    main.classList.add('is-enter');

    if (lastRoute !== name) window.scrollTo(0, 0);
    lastRoute = name;

    // 页面挂载
    if (name === 'record') mountRecord();
    if (name === 'companion') mountCompanion(arg);
    if (name === 'stats') mountStats();
    if (name === 'atlas') mountAtlas();

    // 音频只在音乐页播放
    if (!(name === 'companion' && arg === 'music')) stopAudio();
    if (name !== 'companion' || arg !== 'breathe') stopBreathe();
  }

  /* ── 记录页 ───────────────────────────────────────────── */
  let pick = 'joy';

  function mountRecord() {
    pick = 'joy';
    state.pick = pick;
    applyMood(pick, 0.8);
    const group = main.querySelectorAll('[data-mood-pick]');
    const ta = main.querySelector('[data-note]');
    const count = main.querySelector('[data-count]');
    const whisper = main.querySelector('[data-whisper]');

    group.forEach(btn => btn.addEventListener('click', () => {
      pick = btn.dataset.moodPick;
      state.pick = pick;
      group.forEach(b => b.setAttribute('aria-checked', String(b.dataset.moodPick === pick)));
      const e = XD.emotionMap[pick];
      whisper.textContent = e.whisper;
      ta.placeholder = e.prompt;
      applyMood(pick, 0.85);
    }));

    ta.addEventListener('input', () => {
      count.textContent = `${ta.value.length} / 200`;
    });

    document.querySelectorAll('[data-tag]').forEach(chip => chip.addEventListener('click', () => {
      chip.setAttribute('aria-pressed', chip.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
    }));

    const addBtn = document.querySelector('[data-tag-add]');
    if (addBtn) addBtn.addEventListener('click', () => {
      const list = document.querySelector('[data-tags]');
      list.insertAdjacentHTML('beforeend', `<button class="chip" data-tag="#自定义标签" aria-pressed="true">#自定义标签</button>`);
      addBtn.remove();
      toast('标签已加上');
    });

    main.querySelector('[data-submit]').addEventListener('click', submitRecord);
    ta.addEventListener('keydown', ev => {
      if ((ev.metaKey || ev.ctrlKey) && ev.key === 'Enter') { ev.preventDefault(); submitRecord(); }
    });
  }

  function submitRecord() {
    const note = (main.querySelector('[data-note]') || {}).value || '';
    const tags = Array.from(main.querySelectorAll('[data-tag][aria-pressed="true"]')).map(b => b.dataset.tag);
    const before = XD.logic.total();
    XD.store.add({ mood: pick, note: note.trim(), tags });
    const xp = XD.xpPerRecord + (note.trim().length > 18 ? XD.xpNoteBonus : 0);
    state.lastRecord = { mood: pick, xp, first: before === 0 };
    state.pick = null;
    location.hash = '#/recorded';
  }

  /* ── 陪伴页 ───────────────────────────────────────────── */
  function mountCompanion(tab) {
    if (tab === 'music') mountMusic();
    if (tab === 'breathe') mountBreathe();
    if (tab === 'talk') mountTalk();
    if (tab === 'whisper') mountWhisper();
  }

  /* 呼吸 */
  const breathe = { raf: 0, t0: 0, playing: false, cycles: 0, total: 120 };

  function mountBreathe() {
    stopBreathe();
    breathe.playing = false;
    breathe.cycles = 0;
    const btn = main.querySelector('[data-breathe-play]');
    if (!btn) return;
    btn.addEventListener('click', () => {
      if (breathe.playing) { stopBreathe(); btn.innerHTML = icon('play'); btn.setAttribute('aria-label', '开始呼吸练习'); }
      else { startBreathe(btn); }
    });
  }

  function startBreathe(btn) {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    breathe.playing = true;
    breathe.t0 = performance.now();
    btn.innerHTML = icon('pause');
    btn.setAttribute('aria-label', '暂停呼吸练习');
    const ring = main.querySelector('[data-ring]');
    const phaseEl = main.querySelector('[data-phase]');
    const cueEl = main.querySelector('[data-cue]');
    const elapsedEl = main.querySelector('[data-elapsed]');
    const meterEl = main.querySelector('[data-breathe-meter]');
    const cyclesEl = main.querySelector('[data-cycles]');
    const core = main.querySelector('.ring__core');
    const PH = [[0, 4, '吸气', '跟着呼吸，放松身心吧'], [4, 8, '停留', '停一停，让空气待一会儿'], [8, 14, '呼气', '慢慢吐出来，肩膀放下去']];

    const tick = now => {
      if (!breathe.playing) return;
      const el = (now - breathe.t0) / 1000;
      if (el >= breathe.total) { finishBreathe(); return; }
      const cyc = el % 14;
      const ph = PH.find(p => cyc >= p[0] && cyc < p[1]) || PH[0];
      const left = Math.ceil(ph[1] - cyc);
      phaseEl.textContent = ph[3];
      cueEl.textContent = `${ph[2]} ${left}s`;
      ring.style.setProperty('--p', (cyc / 14 * 100).toFixed(2));
      ring.classList.add('is-live');
      if (!reduce) core.style.transform = `scale(${(ph[2] === '吸气' ? 0.92 + (cyc - ph[0]) / (ph[1] - ph[0]) * 0.16 : ph[2] === '呼气' ? 1.08 - (cyc - ph[0]) / (ph[1] - ph[0]) * 0.16 : 1.07).toFixed(3)})`;
      elapsedEl.textContent = mmss(el);
      meterEl.style.width = `${(el / breathe.total) * 100}%`;
      const c = Math.floor(el / 14);
      if (c !== breathe.cycles) { breathe.cycles = c; cyclesEl.textContent = c; }
      breathe.raf = requestAnimationFrame(tick);
    };
    breathe.raf = requestAnimationFrame(tick);

    function finishBreathe() {
      stopBreathe();
      btn.innerHTML = icon('play');
      const phaseEl2 = main.querySelector('[data-phase]');
      if (phaseEl2) phaseEl2.textContent = '两分钟，你把自己还给了自己';
      toast('呼吸练习完成了，岛上风很轻');
    }
  }

  function stopBreathe() {
    breathe.playing = false;
    cancelAnimationFrame(breathe.raf);
    const ring = main.querySelector('[data-ring]');
    if (ring) ring.classList.remove('is-live');
  }

  /* 音乐：现场合成的环境音 */
  const audio = { ctx: null, master: null, nodes: [], playing: false, idx: 0, t0: 0, offset: 0, raf: 0, kind: 'track', sceneKey: '' };

  function ensureCtx() {
    if (audio.ctx) return audio.ctx;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audio.ctx = new Ctx();
    audio.master = audio.ctx.createGain();
    audio.master.gain.value = 0;
    audio.master.connect(audio.ctx.destination);
    return audio.ctx;
  }

  /* root：基频；filter：低通；noise：风的比例 */
  function startAmbient(root, filterHz, noiseAmt) {
    const ctx = ensureCtx();
    if (!ctx) { toast('这个浏览器不支持声音'); return false; }
    if (ctx.state === 'suspended') ctx.resume();
    stopAudio(true);
    const g = audio.master;
    g.gain.cancelScheduledValues(ctx.currentTime);
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 2.4);

    const freqs = [root, root * 1.5, root * 2.0, root * 3.0];
    const gains = [0.5, 0.3, 0.16, 0.07];
    const nodes = [];
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (i % 2 ? 4 : -3);
      const og = ctx.createGain();
      og.gain.value = gains[i] * 0.5;
      const lfo = ctx.createOscillator();
      lfo.frequency.value = 0.05 + i * 0.017;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = gains[i] * 0.28;
      lfo.connect(lfoGain).connect(og.gain);
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = filterHz || 900;
      osc.connect(og).connect(filter).connect(g);
      osc.start();
      lfo.start();
      nodes.push(osc, lfo, og, lfoGain, filter);
    });

    // 一点点空气声
    const bufLen = 2 * ctx.sampleRate;
    const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < bufLen; i++) d[i] = (Math.random() * 2 - 1) * 0.5;
    const noise = ctx.createBufferSource();
    noise.buffer = buf; noise.loop = true;
    const nf = ctx.createBiquadFilter();
    nf.type = 'bandpass'; nf.frequency.value = 700; nf.Q.value = 0.5;
    const ng = ctx.createGain(); ng.gain.value = Math.max(0.01, noiseAmt == null ? 0.05 : noiseAmt);
    noise.connect(nf).connect(ng).connect(g);
    noise.start();
    nodes.push(noise, nf, ng);

    audio.nodes = nodes;
    audio.playing = true;
    audio.t0 = performance.now();
    audio.offset = 0;
    return true;
  }

  function startAudio(idx) {
    const tr = XD.tracks[idx];
    if (!startAmbient(tr.root, 900, 0.05)) return;
    audio.idx = idx;
    audio.kind = 'track';
    audio.sceneKey = '';
    document.querySelectorAll('[data-scene]').forEach(el => el.classList.remove('is-playing'));
    tickAudio();
  }

  function tickAudio() {
    if (!audio.playing || audio.kind !== 'track') return;
    const tr = XD.tracks[audio.idx];
    const el = audio.offset + (performance.now() - audio.t0) / 1000;
    const nowEl = main.querySelector('[data-track-now]');
    const meter = main.querySelector('[data-track-meter]');
    if (nowEl) nowEl.textContent = mmss(Math.min(el, tr.sec));
    if (meter) meter.style.width = `${Math.min(100, el / tr.sec * 100)}%`;
    if (el >= tr.sec) { selectTrack((audio.idx + 1) % XD.tracks.length, true); return; }
    audio.raf = requestAnimationFrame(tickAudio);
  }

  function stopAudio(soft) {
    audio.playing = false;
    cancelAnimationFrame(audio.raf);
    if (!audio.ctx) return;
    const ctx = audio.ctx;
    if (!soft) {
      audio.master.gain.cancelScheduledValues(ctx.currentTime);
      audio.master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.6);
    }
    const nodes = audio.nodes.slice();
    audio.nodes = [];
    setTimeout(() => nodes.forEach(n => { try { n.stop && n.stop(); } catch (e) {} try { n.disconnect && n.disconnect(); } catch (e) {} }), 700);
    const btn = main.querySelector('[data-track-play]');
    if (btn) btn.innerHTML = icon('play');
    document.querySelectorAll('[data-scene].is-playing').forEach(el => el.classList.remove('is-playing'));
    document.querySelectorAll('[data-modal] [data-track-play]').forEach(el => { el.innerHTML = icon('play'); });
  }

  function selectTrack(i, autoplay) {
    audio.idx = i;
    const tr = XD.tracks[i];
    const tEl = main.querySelector('[data-track-title]');
    const nEl = main.querySelector('[data-track-note]');
    const aEl = main.querySelector('[data-track-all]');
    if (tEl) tEl.textContent = tr.title;
    if (nEl) nEl.textContent = tr.note;
    if (aEl) aEl.textContent = mmss(tr.sec);
    main.querySelectorAll('[data-track]').forEach(li => li.classList.toggle('is-active', Number(li.dataset.track) === i));
    const nowEl = main.querySelector('[data-track-now]');
    if (nowEl) nowEl.textContent = '00:00';
    if (autoplay || audio.playing) startAudio(i);
  }

  function mountMusic() {
    const tr = XD.tracks[audio.idx] || XD.tracks[0];
    const tEl = main.querySelector('[data-track-title]');
    if (tEl) tEl.textContent = tr.title;
    const nEl = main.querySelector('[data-track-note]');
    if (nEl) nEl.textContent = tr.note;
    const aEl = main.querySelector('[data-track-all]');
    if (aEl) aEl.textContent = mmss(tr.sec);
    main.querySelectorAll('[data-track]').forEach(li => li.classList.toggle('is-active', Number(li.dataset.track) === audio.idx));

    const playBtn = main.querySelector('[data-track-play]');
    playBtn.innerHTML = audio.playing ? icon('pause') : icon('play');
    playBtn.addEventListener('click', () => {
      if (audio.playing) { stopAudio(); playBtn.innerHTML = icon('play'); }
      else { startAudio(audio.idx); playBtn.innerHTML = icon('pause'); }
    });
    main.querySelector('[data-track-next]').addEventListener('click', () => selectTrack((audio.idx + 1) % XD.tracks.length, true));
    main.querySelector('[data-track-prev]').addEventListener('click', () => selectTrack((audio.idx + XD.tracks.length - 1) % XD.tracks.length, true));

    main.querySelectorAll('[data-track-play-n]').forEach(b => b.addEventListener('click', ev => {
      ev.stopPropagation();
      selectTrack(Number(b.dataset.trackPlayN), true);
      main.querySelector('[data-track-play]').innerHTML = icon('pause');
    }));

    const like = main.querySelector('[data-track-like]');
    like.addEventListener('click', () => {
      const on = like.getAttribute('aria-pressed') === 'true';
      like.setAttribute('aria-pressed', String(!on));
      toast(on ? '已取消收藏' : `已收藏「${XD.tracks[audio.idx].title}」`);
    });
  }

  /* 疏导 */
  function mountTalk() {
    const lineEl = main.querySelector('[data-talk-line]');
    let i = 0;
    const shuffle = main.querySelector('[data-talk-shuffle]');
    if (shuffle) shuffle.addEventListener('click', () => {
      i = (i + 1) % XD.talkLines.length;
      lineEl.textContent = XD.talkLines[i];
    });
    const start = main.querySelector('[data-talk-start]');
    if (start) start.addEventListener('click', () => openMethod('breathe'));
    main.querySelectorAll('[data-method]').forEach(b => b.addEventListener('click', () => openMethod(b.dataset.method)));
  }

  /* 密语 */
  function mountWhisper() {
    const textEl = main.querySelector('[data-whisper-text]');
    const fromEl = main.querySelector('[data-whisper-from]');
    const next = main.querySelector('[data-whisper-next]');
    const setQuote = q => {
      textEl.textContent = `“${q.t}”`;
      fromEl.textContent = `—— ${q.from} ♡`;
      textEl.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16,1,.3,1)' });
    };
    if (next) next.addEventListener('click', () => {
      let q = XD.quotes[Math.floor(Math.random() * XD.quotes.length)];
      if (`“${q.t}”` === textEl.textContent) q = XD.quotes[(XD.quotes.indexOf(q) + 1) % XD.quotes.length];
      setQuote(q);
    });
    main.querySelectorAll('[data-whisper-set]').forEach(b => b.addEventListener('click', () => {
      const q = XD.quotes.find(x => x.t === b.dataset.whisperSet);
      if (q) setQuote(q);
    }));
    const all = main.querySelector('[data-whisper-all]');
    if (all) all.addEventListener('click', () => openWhisperList());
  }

  /* ── 统计 / 图鉴挂载 ───────────────────────────────────── */
  function mountStats() {
    const sel = main.querySelector('[data-range]');
    if (sel) sel.addEventListener('change', () => { state.range = Number(sel.value); render(); });
  }

  function mountAtlas() {
    // 交互在全局委托里处理
  }

  /* ── 弹层 ─────────────────────────────────────────────── */
  const MODALS = {
    account: () => ({
      title: '账号信息',
      body: `<div class="persona" style="margin-bottom:18px">
          <span class="persona__pic">${icon('user')}</span>
          <div><p class="persona__name">${XD.store.s.user.phone ? XD.store.s.user.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '小岛旅人'}</p>
          <p class="persona__meta">${XD.store.prefs.name || '还没有取名字'}</p></div>
        </div>
        <label class="field"><span class="field__icon">${icon('pencil')}</span>
          <input class="field__input" data-name-input placeholder="给自己的岛屿一个名字" value="${esc(XD.store.prefs.name || '')}" maxlength="16">
        </label>
        <p class="tiny" style="margin-top:14px">已经在这里记录 ${XD.logic.total()} 次心情，连续 ${XD.logic.streak()} 天。</p>`,
      actions: `<button class="btn btn--quiet" data-close>先不改</button><button class="btn btn--primary" data-save-name>保存</button>`,
    }),
    theme: () => ({
      title: '主题切换',
      body: `<p class="small" style="margin-bottom:16px">天空的颜色会换，岛上的东西不会变。</p>
        <div class="themegrid">
          ${XD.themes.map(t => `<button class="themecard themecard--${t.key} ${XD.store.prefs.theme === t.key ? 'is-on' : ''}" data-set-theme="${t.key}">
            <span class="themecard__sky"></span>
            <span class="themecard__name">${t.name}</span>
            <span class="themecard__note">${t.note}</span>
          </button>`).join('')}
        </div>`,
      actions: `<button class="btn btn--quiet" data-close>完成</button>`,
    }),
    privacy: () => ({
      title: '隐私设置',
      body: `<p class="small">心岛不联网、不上传、不分析。你写下的每一句话都存在这台设备的浏览器里（localStorage），换一台电脑就看不到它们了。</p>
        <ul class="privacylist">
          <li>${icon('check')} 不收集手机号以外的信息</li>
          <li>${icon('check')} 记录仅本地保存，清空浏览器数据会一并清掉</li>
          <li>${icon('check')} 没有第三方统计脚本</li>
        </ul>`,
      actions: `<button class="btn btn--primary" data-close>我知道了</button>`,
    }),
    cache: () => ({
      title: '清除缓存',
      body: `<p class="small">会清掉页面里临时的动画和音频缓存，你的 ${XD.logic.total()} 条记录不会受影响。</p>`,
      actions: `<button class="btn btn--quiet" data-close>算了</button><button class="btn btn--primary" data-clear-cache>清除缓存</button>`,
    }),
    reset: () => ({
      title: '重新开始',
      body: `<p class="small">会删掉全部 ${XD.logic.total()} 条记录与 ${XD.logic.unlocked().length} 座已解锁的岛屿，回到第一次打开心岛的样子。这个操作没办法撤销。</p>
        <p class="small" style="margin-top:10px;color:var(--ink-3)">想留下点什么的话，先截个图吧。</p>`,
      actions: `<button class="btn btn--quiet" data-close>保留记录</button><button class="btn btn--danger" data-reset>确认清空</button>`,
    }),
    seed: () => ({
      title: '载入示例记录',
      body: `<p class="small">会写入 25 条虚构的心情记录，覆盖最近一个月。可以看看岛屿长满、日历填满的样子，之后随时可以「重新开始」。</p>`,
      actions: `<button class="btn btn--quiet" data-close>不用了</button><button class="btn btn--primary" data-seed>载入并看看</button>`,
    }),
  };

  function openSheet(cfg) {
    modalRoot.hidden = false;
    modalRoot.innerHTML = `<div class="modal" role="dialog" aria-modal="true" aria-label="${cfg.title || '面板'}">
      <button class="modal__close" data-close aria-label="关闭">${icon('close')}</button>
      ${cfg.eyebrow ? `<p class="eyebrow">${cfg.eyebrow}</p>` : ''}
      ${cfg.title ? `<h2 class="modal__title">${cfg.title}</h2>` : ''}
      <div class="modal__body">${cfg.body || ''}</div>
      ${cfg.actions ? `<div class="modal__actions">${cfg.actions}</div>` : ''}
    </div>`;
    modalRoot.dataset.sheet = cfg.key || '';
    const focusable = modalRoot.querySelector('[data-autofocus]') || modalRoot.querySelector('.modal__close');
    if (focusable) focusable.focus({ preventScroll: true });
    trapFocus(modalRoot.querySelector('.modal'));
  }

  function openModal(key) {
    const def = MODALS[key];
    if (!def) return;
    const cfg = typeof def === 'function' ? def() : def;
    openSheet(Object.assign({ key }, cfg));
  }

  function closeModal() {
    modalRoot.hidden = true;
    modalRoot.innerHTML = '';
    modalRoot.dataset.modal = '';
  }

  function trapFocus(container) {
    if (!container) return;
    container.addEventListener('keydown', ev => {
      if (ev.key !== 'Tab') return;
      const items = Array.from(container.querySelectorAll('button, [href], input, textarea, [tabindex]:not([tabindex="-1"])'))
        .filter(el => !el.disabled && el.offsetParent !== null);
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
      else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
    });
  }

  /* 分步疏导：一步一步走完，最后可以直接去记录 */
  function openMethod(key) {
    const m = XD.methods.find(x => x.key === key) || XD.methods[0];
    state.session = { key: m.key, step: 0 };
    drawSession();
  }

  function drawSession() {
    if (!state.session) return;
    const m = XD.methods.find(x => x.key === state.session.key) || XD.methods[0];
    const i = Math.min(state.session.step, m.steps.length - 1);
    const last = i === m.steps.length - 1;
    openSheet({
      key: 'session',
      eyebrow: `${m.title} · ${i + 1} / ${m.steps.length}`,
      title: m.title,
      body: `<p class="session__step">${m.steps[i]}</p>
        <div class="session__dots">${m.steps.map((_, k) => `<i class="${k <= i ? 'is-on' : ''}"></i>`).join('')}</div>
        <p class="tiny session__hint">${m.desc} · 慢慢来，走几步都可以</p>`,
      actions: `${i > 0
          ? `<button class="btn btn--quiet" data-session-prev>上一步</button>`
          : `<button class="btn btn--quiet" data-close>先不练了</button>`}
        ${last
          ? `<a class="btn btn--primary" href="#/record" data-close data-autofocus>把它记下来</a>`
          : `<button class="btn btn--primary" data-session-next data-autofocus>下一步</button>`}`,
    });
  }

  function openWhisperList() {
    openSheet({
      key: 'whisperlist',
      eyebrow: '往期密语',
      title: '写给你的每一句',
      body: `<ul class="quotelist">
        ${XD.quotes.map(q => `<li class="quotelist__item"><span class="quotelist__icon">${icon(q.icon)}</span><p>${q.t}</p></li>`).join('')}
      </ul>`,
      actions: `<button class="btn btn--primary" data-close>收好</button>`,
    });
  }

  function openPlaylist() {
    openSheet({
      key: 'playlist',
      eyebrow: '音乐歌单',
      title: '五个可以反复听的傍晚',
      body: `<ul class="quotelist">
        ${XD.tracks.map((t, i) => `<li class="quotelist__item quotelist__item--track">
          <span class="quotelist__icon">${icon('music')}</span>
          <p><b>${t.title}</b><br><span class="tiny">${t.note} · ${mmss(t.sec)}</span></p>
          <button class="track__play" data-play-track="${t.id}" aria-label="播放 ${t.title}">${icon('play')}</button>
        </li>`).join('')}
      </ul>`,
      actions: `<button class="btn btn--primary" data-close>知道啦</button>`,
    });
  }

  /* ── 场景音：点一下就真的响 ───────────────────────────── */
  const SCENE_VOICE = {
    moon: { root: 130.81, filter: 520, noise: 0.02 },
    sprout: { root: 174.61, filter: 880, noise: 0.05 },
    cloud: { root: 196.0, filter: 1150, noise: 0.03 },
    drop: { root: 220.0, filter: 1500, noise: 0.08 },
    flower: { root: 246.94, filter: 980, noise: 0.03 },
    star: { root: 164.81, filter: 760, noise: 0.04 },
  };

  function playScene(kind, label) {
    if (audio.kind === 'scene' && audio.sceneKey === kind && audio.playing) {
      stopAudio();
      toast('已停下，岛上又安静了');
      return;
    }
    const voice = SCENE_VOICE[kind] || SCENE_VOICE.moon;
    stopAudio(true);
    startAmbient(voice.root, voice.filter, voice.noise);
    audio.kind = 'scene';
    audio.sceneKey = kind;
    document.querySelectorAll('[data-scene]').forEach(el =>
      el.classList.toggle('is-playing', el.dataset.scene === kind));
    toast(`正在播放「${label}」`);
  }

  /* ── 提示 ─────────────────────────────────────────────── */
  let toastTimer = 0;
  function toast(msg) {
    toastEl.innerHTML = `${icon('sparkle')}<span>${esc(msg)}</span>`;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('is-on'), 2600);
  }

  /* ── 全局委托 ─────────────────────────────────────────── */
  document.addEventListener('click', ev => {
    const t = ev.target;
    const closest = sel => t.closest(sel);

    if (closest('[data-close]')) { closeModal(); return; }
    if (t === modalRoot) { closeModal(); return; }

    const menuToggle = closest('[data-menu-toggle]');
    if (menuToggle) {
      const menu = main.parentElement.querySelector('[data-menu]') || topbar.querySelector('[data-menu]');
      const open = menu.hasAttribute('hidden');
      menu.toggleAttribute('hidden', !open);
      menuToggle.setAttribute('aria-expanded', String(open));
      return;
    }
    if (!t.closest('.avatar-menu')) {
      const menu = topbar.querySelector('[data-menu]');
      if (menu) { menu.setAttribute('hidden', ''); const b = topbar.querySelector('[data-menu-toggle]'); if (b) b.setAttribute('aria-expanded', 'false'); }
    }

    const modalBtn = closest('button[data-modal], a[data-modal]');
    if (modalBtn) { openModal(modalBtn.dataset.modal); return; }

    const logout = closest('[data-logout]');
    if (logout) { XD.store.s.user = { phone: '', signedIn: false }; XD.store.save(); location.hash = '#/'; return; }

    const themeBtn = closest('[data-set-theme]');
    if (themeBtn) {
      XD.store.setPref('theme', themeBtn.dataset.setTheme);
      document.body.dataset.sky = themeBtn.dataset.setTheme;
      modalRoot.querySelectorAll('[data-set-theme]').forEach(b => b.classList.toggle('is-on', b === themeBtn));
      toast(`换成「${XD.themes.find(x => x.key === themeBtn.dataset.setTheme).name}」了`);
      return;
    }
    const swatch = closest('[data-theme]');
    if (swatch) {
      XD.store.setPref('theme', swatch.dataset.theme);
      render();
      toast(`主题：${XD.themes.find(x => x.key === swatch.dataset.theme).name}`);
      return;
    }

    const toggle = closest('[data-toggle]');
    if (toggle) {
      const on = toggle.getAttribute('aria-checked') === 'true';
      toggle.setAttribute('aria-checked', String(!on));
      XD.store.setPref(toggle.dataset.toggle, !on);
      toast(on ? '通知已关闭' : '好的，每天 21:00 提醒你');
      return;
    }

    const saveName = closest('[data-save-name]');
    if (saveName) {
      const v = (modalRoot.querySelector('[data-name-input]') || {}).value || '';
      XD.store.setPref('name', v.trim());
      closeModal(); render(); toast('保存好了');
      return;
    }
    const clearCache = closest('[data-clear-cache]');
    if (clearCache) { closeModal(); toast('缓存清理完了，记录还在'); return; }

    const resetBtn = closest('[data-reset]');
    if (resetBtn) {
      XD.store.reset(false); closeModal(); location.hash = '#/home'; render(); toast('岛屿回到了最开始的样子');
      return;
    }
    const seedBtn = closest('[data-seed]');
    if (seedBtn) {
      XD.store.reset(true); closeModal(); location.hash = '#/home'; render(); toast('示例记录载入好了');
      return;
    }

    const atlasJump = closest('[data-atlas-jump]');
    if (atlasJump) {
      const key = atlasJump.dataset.atlasJump;
      const idx = XD.islands.findIndex(i => (key === 'origin' ? !i.mood : i.mood === key));
      if (idx >= 0) { state.atlas = idx; render(); }
      return;
    }
    const atlasStep = closest('[data-atlas-step]');
    if (atlasStep) {
      const cur = state.atlas == null ? 1 : state.atlas;
      state.atlas = Math.max(0, Math.min(XD.islands.length - 1, cur + Number(atlasStep.dataset.atlasStep)));
      render();
      return;
    }

    const calDay = closest('[data-cal-day]');
    if (calDay) {
      state.cal = Object.assign({}, state.cal, { sel: calDay.dataset.calDay });
      render();
      return;
    }
    const calStep = closest('[data-cal-step]');
    if (calStep) {
      const now = new Date();
      const base = state.cal || { y: now.getFullYear(), m: now.getMonth() };
      let y = base.y, m = base.m + Number(calStep.dataset.calStep);
      if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; }
      state.cal = { y, m, sel: base.sel };
      render();
      return;
    }

    const moodTab = closest('[data-mood-tab]');
    if (moodTab) { state.moodTab = moodTab.dataset.moodTab; render(); return; }

    const shuffle = closest('[data-shuffle-scenes]');
    if (shuffle) {
      const pool = XD.scenes.concat(XD.stories);
      const pick4 = [];
      while (pick4.length < 4) {
        const s = pool[Math.floor(Math.random() * pool.length)];
        if (!pick4.includes(s)) pick4.push(s);
      }
      const host = main.querySelector('[data-scenes]');
      if (host) host.innerHTML = XD.ui.sceneCards(pick4);
      return;
    }
    const scene = closest('[data-scene]');
    if (scene) {
      const label = (scene.querySelector('.scene__title') || {}).textContent || '这段声音';
      playScene(scene.dataset.scene, label);
      return;
    }

    const link = closest('[data-link]');
    if (link && link.dataset.link === 'playlist') { openPlaylist(); return; }

    const sessNext = closest('[data-session-next]');
    if (sessNext && state.session) { state.session.step++; drawSession(); return; }
    const sessPrev = closest('[data-session-prev]');
    if (sessPrev && state.session) { state.session.step = Math.max(0, state.session.step - 1); drawSession(); return; }

    const playTrack = closest('[data-play-track]');
    if (playTrack) {
      const id = playTrack.dataset.playTrack;
      const idx = Math.max(0, XD.tracks.findIndex(t => t.id === id));
      selectTrack(idx, true);
      const nowPlaying = audio.playing && audio.kind === 'track' && audio.idx === idx;
      modalRoot.querySelectorAll('[data-play-track]').forEach(b => {
        b.innerHTML = icon(b.dataset.playTrack === id && nowPlaying ? 'pause' : 'play');
      });
      if (nowPlaying) toast(`正在播放「${XD.tracks[idx].title}」`);
      return;
    }

    const oauth = closest('[data-oauth]');
    if (oauth) { toast(`${oauth.dataset.oauth}登录还在路上，先用手机号吧`); return; }

    const authTab = closest('[data-auth]');
    if (authTab) { location.hash = authTab.dataset.auth === 'register' ? '#/login/register' : '#/login'; return; }

    const eye = closest('[data-eye]');
    if (eye) {
      const input = eye.parentElement.querySelector('input');
      const isPw = input.type === 'password';
      input.type = isPw ? 'text' : 'password';
      eye.setAttribute('aria-label', isPw ? '隐藏密码' : '显示密码');
      return;
    }
  });

  /* ── 登录提交 ─────────────────────────────────────────── */
  document.addEventListener('submit', ev => {
    const form = ev.target.closest('.login__form');
    if (!form) return;
    ev.preventDefault();
    const phone = form.phone.value.trim();
    const pwd = form.password.value;
    const err = form.querySelector('[data-error]');
    const fail = msg => { err.hidden = false; err.textContent = msg; form.phone.focus(); };
    if (!/^1\d{10}$/.test(phone)) return fail('请输入 11 位手机号，第一位是 1');
    if (pwd.length < 6) return fail('密码至少 6 位，随便什么都可以');
    err.hidden = true;
    XD.store.s.user = { phone, signedIn: true };
    XD.store.save();
    toast('欢迎回来，旅人');
    setTimeout(() => { location.hash = '#/home'; }, 260);
  });

  /* ── 键盘 ─────────────────────────────────────────────── */
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape') {
      if (!modalRoot.hidden) { closeModal(); return; }
      const menu = topbar.querySelector('[data-menu]');
      if (menu && !menu.hasAttribute('hidden')) menu.setAttribute('hidden', '');
    }
  });

  /* ── 启动 ─────────────────────────────────────────────── */
  XD.store.boot();
  buildStars();
  applyMood((XD.store.records[0] || {}).mood || 'calm', 0.5);
  window.addEventListener('hashchange', render);
  window.addEventListener('resize', () => { buildStars(); });
  render();
})();
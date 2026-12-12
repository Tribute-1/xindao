/* 心岛 · 视图（上）：公共零件 + 入口 / 首页 / 记录 / 陪伴 */
(function () {
  const ART = 'assets/art/';

  /* ── 小工具 ──────────────────────────────────────────── */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const shade = (hex, amt) => {
    const n = parseInt(hex.slice(1), 16);
    const f = v => Math.max(0, Math.min(255, v + amt));
    return '#' + [f(n >> 16), f((n >> 8) & 255), f(n & 255)].map(v => v.toString(16).padStart(2, '0')).join('');
  };

  /* ── 图标 ────────────────────────────────────────────── */
  const ICONS = {
    home: 'M3.2 10.8 12 3.4l8.8 7.4V19a1.6 1.6 0 0 1-1.6 1.6h-4.6v-6.2H9.4v6.2H4.8A1.6 1.6 0 0 1 3.2 19z',
    heart: 'M12 20.4C8.2 17.6 4 14.5 4 10.7A4.7 4.7 0 0 1 12 7.2a4.7 4.7 0 0 1 8 3.5c0 3.8-4.2 6.9-8 9.7z',
    sprout: 'M12 21v-7.4M12 13.6C12 10.2 9.3 7.5 6 7.5c0 3.4 2.7 6.1 6 6.1zM12 13.6c0-3.4 2.7-6.1 6-6.1 0 3.4-2.7 6.1-6 6.1z',
    chart: 'M5 20v-6M10 20V7M15 20v-9M20 20V4',
    gear: 'M12 2.9l1.5 2.2 2.6-.6.4 2.7 2.4 1.2-1.4 2.3 1.4 2.3-2.4 1.2-.4 2.7-2.6-.6L12 21.1l-1.5-2.2-2.6.6-.4-2.7-2.4-1.2 1.4-2.3L5.1 11l2.4-1.2.4-2.7 2.6.6z',
    gearDot: 'M12 15.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4z',
    chevronRight: 'M9.5 5.5 16 12l-6.5 6.5',
    chevronLeft: 'M14.5 5.5 8 12l6.5 6.5',
    chevronDown: 'M5.5 9.5 12 16l6.5-6.5',
    arrowRight: 'M4.5 12h15M13.5 6l6 6-6 6',
    play: 'M8.5 5.4v13.2L19.4 12z',
    pause: 'M8.6 5.5h3v13h-3zM13.4 5.5h3v13h-3z',
    prev: 'M7 5.6v12.8M19 5.6 9.4 12l9.6 6.4z',
    next: 'M17 5.6v12.8M5 5.6 14.6 12 5 18.4z',
    close: 'M6 6l12 12M18 6 6 18',
    check: 'M5 12.8 9.4 17 19 6.6',
    lock: 'M7.4 10.2h9.2v9.2H7.4zM9.6 10.2V7.8a2.4 2.4 0 0 1 4.8 0v2.4',
    plus: 'M12 5v14M5 12h14',
    refresh: 'M20.2 12a8.2 8.2 0 1 1-2.4-5.8M20.6 4.2v4.4h-4.4',
    moon: 'M20.4 14.6A8.8 8.8 0 0 1 9.4 3.6a8.8 8.8 0 1 0 11 11z',
    cloud: 'M7 18h9.6a3.6 3.6 0 0 0 .3-7.2 5.6 5.6 0 0 0-10.8 1.3A3.7 3.7 0 0 0 7 18z',
    drop: 'M12 3.2s5.6 6.2 5.6 9.8a5.6 5.6 0 0 1-11.2 0C6.4 9.4 12 3.2 12 3.2z',
    flower: 'M12 8.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 0 0 0-6.4zM12 8.8V5.2M12 15.2v3.6M8.8 12H5.2M15.2 12h3.6M9.7 9.7 6.9 6.9M14.3 9.7l2.8-2.8M9.7 14.3l-2.8 2.8M14.3 14.3l2.8 2.8',
    jar: 'M9 8.4V6.6A1.6 1.6 0 0 1 10.6 5h2.8A1.6 1.6 0 0 1 15 6.6v1.8M7.6 8.4h8.8l1 11.2a1.6 1.6 0 0 1-1.6 1.8H8.2a1.6 1.6 0 0 1-1.6-1.8z',
    pencil: 'M4.2 19.8h4L19.4 8.6a2 2 0 0 0 0-2.8l-1.2-1.2a2 2 0 0 0-2.8 0L4.2 15.8zM14.6 6.4l3 3',
    user: 'M12 12.4a4.2 4.2 0 1 0 0-8.4 4.2 4.2 0 0 0 0 8.4zM4.4 20.4c0-3.6 3.4-5.8 7.6-5.8s7.6 2.2 7.6 5.8',
    bell: 'M18 16.4v-4.6a6 6 0 1 0-12 0v4.6l-1.8 2.8h15.6zM9.8 21.2a2.4 2.4 0 0 0 4.4 0',
    palette: 'M12 3.6a8.4 8.4 0 1 0 0 16.8c1.6 0 2.2-1 1.6-2-.8-1.4.2-2.8 1.8-2.8h1.8a2.8 2.8 0 0 0 2.8-2.8A8.4 8.4 0 0 0 12 3.6z',
    paletteDots: 'M8.4 9.6h.01M12 7.6h.01M15.4 9.6h.01',
    shield: 'M12 3.2 19 6v5.4c0 4.4-3 8.2-7 9.6-4-1.4-7-5.2-7-9.6V6z',
    trash: 'M4.8 6.8h14.4M9.4 6.8V4.4h5.2v2.4M6.8 6.8l1 13.4h8.4l1-13.4',
    logout: 'M14.6 4.6H5.4v14.8h9.2M12.4 12h8.4M17.6 8.4l4 3.6-4 3.6',
    music: 'M9.4 18V6.4l10-2v11.2M9.4 18a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 0 1 4.8 0zM19.4 15.6a2.4 2.4 0 1 1-4.8 0 2.4 2.4 0 0 1 4.8 0z',
    send: 'M4 12 20.4 4l-5.6 16-3.4-6.4z',
    eye: 'M2.6 12S6.2 6 12 6s9.4 6 9.4 6-3.6 6-9.4 6S2.6 12 2.6 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
    phone: 'M7.6 3.4h8.8a1.8 1.8 0 0 1 1.8 1.8v13.6a1.8 1.8 0 0 1-1.8 1.8H7.6a1.8 1.8 0 0 1-1.8-1.8V5.2a1.8 1.8 0 0 1 1.8-1.8zM10.6 17.6h2.8',
    lockSmall: 'M8 11h8v8H8zM9.6 11V8.8a2.4 2.4 0 0 1 4.8 0V11',
    calendar: 'M5 6.4h14v13.2H5zM5 10.4h14M9 4v3.2M15 4v3.2',
    grid: 'M4.4 4.4h6v6h-6zM13.6 4.4h6v6h-6zM4.4 13.6h6v6h-6zM13.6 13.6h6v6h-6z',
    sparkle: 'M12 2.4c.7 5.4 2.2 6.9 7.6 7.6-5.4.7-6.9 2.2-7.6 7.6-.7-5.4-2.2-6.9-7.6-7.6 5.4-.7 6.9-2.2 7.6-7.6z',
    star: 'M12 3.2l2.6 5.7 6.2.7-4.6 4.2 1.2 6.1L12 16.9l-5.4 3 1.2-6.1L3.2 9.6l6.2-.7z',
    leaf: 'M5 19c0-7 4.6-12 14-12 0 9.4-5 14-14 12zM5 19c2-4 5-7 9-9',
    bulb: 'M12 3.4a5.8 5.8 0 0 0-3.4 10.5V16h6.8v-2.1A5.8 5.8 0 0 0 12 3.4zM9.8 18.6h4.4M10.6 21h2.8',
    heartbeat: 'M2.6 12.4h4L9 6.8l3 10.4 2.6-4.8h6.8',
    sun: 'M12 16.4a4.4 4.4 0 1 0 0-8.8 4.4 4.4 0 0 0 0 8.8zM12 2.6v2.2M12 19.2v2.2M4.4 12H2.2M21.8 12h-2.2M6.2 6.2 4.6 4.6M19.4 19.4l-1.6-1.6M6.2 17.8l-1.6 1.6M19.4 4.6l-1.6 1.6',
    more: 'M6 12h.01M12 12h.01M18 12h.01',
  };
  const FILLED = { play: 1, pause: 1, star: 1, sparkle: 1, prev: 1, next: 1 };

  function icon(name, cls) {
    const d = ICONS[name] || ICONS.sparkle;
    const filled = FILLED[name];
    return `<svg class="${cls || ''}" viewBox="0 0 24 24" aria-hidden="true" ` +
      `${filled ? 'fill="currentColor" stroke="none"' : 'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"'}` +
      `><path d="${d}"/></svg>`;
  }

  /* ── 脸谱 ────────────────────────────────────────────── */
  const EYES = {
    joy: '<path d="M20.6 31.6q4.5-5.4 9 0"/><path d="M42.4 31.6q4.5-5.4 9 0"/>',
    calm: '<path d="M20.6 32.8q4.5-3.8 9 0"/><path d="M42.4 32.8q4.5-3.8 9 0"/>',
    sad: '<path d="M20 29.6q4.6 4.6 9.2 0"/><path d="M42.8 29.6q4.6 4.6 9.2 0"/>',
    anxious: '<circle cx="25" cy="33" r="2.6" fill="currentColor" stroke="none"/><circle cx="47" cy="33" r="2.6" fill="currentColor" stroke="none"/>',
    angry: '<circle cx="25" cy="33" r="2.8" fill="currentColor" stroke="none"/><circle cx="47" cy="33" r="2.8" fill="currentColor" stroke="none"/>',
    lonely: '<circle cx="25.4" cy="33.4" r="2.2" fill="currentColor" stroke="none"/><circle cx="46.6" cy="33.4" r="2.2" fill="currentColor" stroke="none"/>',
    weary: '<path d="M20.4 33.4h9"/><path d="M42.6 33.4h9"/><path d="M20.4 33.4q4.5 3 9 0"/><path d="M42.6 33.4q4.5 3 9 0"/>',
  };
  const BROWS = {
    sad: '<path d="M18.6 23.4q5-2.8 10-1"/><path d="M53.4 23.4q-5-2.8-10-1"/>',
    anxious: '<path d="M19.4 23.6l9 3.2"/><path d="M52.6 23.6l-9 3.2"/>',
    angry: '<path d="M18.4 23.2l10.4 4.6"/><path d="M53.6 23.2l-10.4 4.6"/>',
  };
  const MOUTH = {
    joy: '<path d="M27.4 41.6q8.6 7.6 17.2 0"/>',
    calm: '<path d="M30.4 43.6q5.6 3.8 11.2 0"/>',
    sad: '<ellipse cx="36" cy="47.2" rx="7.4" ry="5.4" fill="currentColor" opacity=".82" stroke="none"/>',
    anxious: '<path d="M28.4 45.4q3.8-3.2 7.6 0t7.6 0"/>',
    angry: '<path d="M28 48.2q8-7.4 16 0"/>',
    lonely: '<path d="M31 45.4h10"/>',
    weary: '<circle cx="36" cy="45.4" r="3.2"/>',
  };
  const EXTRA = {
    sad: '<path d="M22.6 37.6q1.6 3.2 0 4.6a2.3 2.3 0 0 1-3.2-1.6c0-1.2.8-2 1.6-3z" fill="#CDEBFA" stroke="none"/><path d="M49.6 37.6q1.6 3.2 0 4.6a2.3 2.3 0 0 1-3.2-1.6c0-1.2.8-2 1.6-3z" fill="#CDEBFA" stroke="none"/>',
    anxious: '<path d="M56.6 20.6c2 3.2 3 4.8 3 6.6a3 3 0 0 1-6 0c0-1.8 1-3.4 3-6.6z" fill="#CFEAF8" stroke="none" opacity=".95"/>',
    angry: '<path d="M13.6 16.4q3.4-3.2 6.8 0M48 16.4q3.4-3.2 6.8 0" opacity=".55" stroke-width="2"/>',
    weary: '<path d="M50 21.4h4.6l-4.6 5.2h4.6" stroke-width="1.8" opacity=".65"/><path d="M57.6 14.6h3.4l-3.4 4h3.4" stroke-width="1.6" opacity=".45"/>',
    lonely: '<path d="M48.4 22.4h1M52.4 22.4h1M56.4 22.4h1" opacity=".45" stroke-width="2.4"/>',
  };

  let FACE_SEQ = 0;
  function face(key, cls) {
    const e = XD.emotionMap[key] || XD.emotions[0];
    const gid = 'fg-' + e.key + '-' + (++FACE_SEQ);
    return `<span class="face ${cls || ''}" style="--face-color:${e.face}">` +
      `<svg class="face__svg" viewBox="0 0 72 72" role="img" aria-label="${e.label}">` +
      `<defs><radialGradient id="${gid}" cx="36%" cy="28%" r="78%">` +
      `<stop offset="0%" stop-color="${shade(e.face, 34)}"/>` +
      `<stop offset="46%" stop-color="${e.face}"/>` +
      `<stop offset="100%" stop-color="${shade(e.face, -26)}"/>` +
      `</radialGradient></defs>` +
      `<circle cx="36" cy="36" r="33.6" fill="url(#${gid})"/>` +
      `<ellipse cx="33" cy="21" rx="15" ry="8" fill="#fff" opacity=".14"/>` +
      `<ellipse cx="18.4" cy="42.6" rx="5.4" ry="3.4" fill="${e.blush}" opacity=".42"/>` +
      `<ellipse cx="53.6" cy="42.6" rx="5.4" ry="3.4" fill="${e.blush}" opacity=".42"/>` +
      `<g fill="none" stroke="${e.faceInk}" stroke-width="2.5" stroke-linecap="round">` +
      (BROWS[e.key] || '') + (EYES[e.key] || '') + (MOUTH[e.key] || '') + (EXTRA[e.key] || '') +
      `</g></svg></span>`;
  }

  /* ── 画片 ────────────────────────────────────────────── */
  function plate(name, cls, alt) {
    return `<img class="plate__img ${cls || ''}" src="${ART}${name}.png" alt="${alt || ''}" decoding="sync">`;
  }
  function art(name, opts) {
    const o = opts || {};
    return `<div class="plate ${o.float ? 'plate--float' : ''} ${o.cls || ''}">` +
      (o.glow ? '<span class="plate__glow"></span>' : '') +
      plate(name, '', o.alt) +
      (o.sparks || '') + `</div>`;
  }
  function sparks() {
    const pos = [[8, 12, 20], [86, 16, 26], [72, 82, 16], [18, 78, 14], [50, 4, 18]];
    return pos.map(([x, y, s], i) =>
      `<span class="spark" style="left:${x}%;top:${y}%;width:${s}px;height:${s}px;animation-delay:${i * 1.3}s">` +
      `<svg viewBox="0 0 24 24" fill="currentColor"><path d="${ICONS.sparkle}"/></svg></span>`).join('');
  }

  /* ── 公共片段 ────────────────────────────────────────── */
  const brandMark = (cls) => `<svg class="${cls || ''}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">` +
    `<path d="M32 38V14"/><path d="M32 21c0-5.4 4-9.4 9.4-9.4 0 5.4-4 9.4-9.4 9.4z"/>` +
    `<path d="M32 28.6c0-5.4-4-9.4-9.4-9.4 0 5.4 4 9.4 9.4 9.4z"/>` +
    `<path d="M32 34.6c0-4.8 3.4-8.2 7.8-8.2 0 4.8-3.4 8.2-7.8 8.2z"/>` +
    `<path d="M32 40c0-4.8-3.4-8.2-7.8-8.2 0 4.8 3.4 8.2 7.8 8.2z"/>` +
    `<path d="M15.4 47c4.4-2.6 10.2-4 16.6-4s12.2 1.4 16.6 4c-3.2 4.6-9.4 7.4-16.6 7.4S18.6 51.6 15.4 47z"/>` +
    `<path d="M25 55.6c1 2 1.2 3.4.6 4.8M39 55.6c-1 2-1.2 3.4-.6 4.8"/></svg>`;

  const personaSvg = icon('user');

  /* ── 首屏 ────────────────────────────────────────────── */
  function welcome() {
    return `<div class="p-welcome">
      <div class="welcome__veil"></div>
      <div class="welcome__text">
        <div class="welcome__logowrap">
          <svg class="welcome__ring" viewBox="0 0 440 230" aria-hidden="true">
            <defs>
              <linearGradient id="ringGrad" x1="0" y1="1" x2="1" y2="0">
                <stop offset="0%" stop-color="#F7D492" stop-opacity="0"/>
                <stop offset="38%" stop-color="#F7D492" stop-opacity=".9"/>
                <stop offset="100%" stop-color="#FFE9BC" stop-opacity=".3"/>
              </linearGradient>
            </defs>
            <ellipse cx="220" cy="115" rx="206" ry="96" fill="none"
              stroke="url(#ringGrad)" stroke-width="1.7"
              stroke-dasharray="1160 110" stroke-dashoffset="150"
              transform="rotate(-9 220 115)"/>
          </svg>
          <h1 class="welcome__logo">心岛</h1>
          <span class="welcome__logo-star">✦</span>
        </div>
        <p class="welcome__kicker">情绪日记 × 会生长的浮岛</p>
        <p class="welcome__tagline">把情绪，种进岛屿里</p>
        <p class="welcome__meta">记录一次心情，岛上天色会变、花会开、灯会亮。<br>所有内容只留在这台设备上。</p>
        <div class="welcome__actions">
          <a class="welcome__btn welcome__btn--primary" href="#/login">登录</a>
          <a class="welcome__btn welcome__btn--paper" href="#/login/register">注册</a>
        </div>
        <a class="welcome__browse" href="#/home">先逛逛这座岛 ${icon('arrowRight')}</a>
      </div>
      <div class="welcome__art">
        ${art('island-login', { float: true, glow: true, sparks: sparks(), alt: '漂浮在夜空里的心岛' })}
      </div>
      <div class="welcome__foot">在「心岛」与更好的自己相遇</div>
    </div>`;
  }

  /* ── 登录 ────────────────────────────────────────────── */
  function login(mode) {
    const isReg = mode === 'register';
    return `<div class="p-login">
      <div class="login__art">${art('island-login', { float: true, slow: true, glow: true, sparks: sparks() })}</div>
      <div class="login__lang">${icon('sun')} 简体中文 ${icon('chevronDown')}</div>
      <a class="login__back" href="#/">‹ 回到首页</a>
      <div class="login__col">
        <div class="login__brand">
          ${brandMark('login__brand-svg')}
          <span class="login__brand-name">心岛</span>
        </div>
        <div class="login__card">
          <div class="login__tabs" role="tablist" aria-label="登录或注册">
            <button class="login__tab" role="tab" data-auth="login" aria-selected="${!isReg}">${icon('user')} 登录</button>
            <button class="login__tab" role="tab" data-auth="register" aria-selected="${isReg}">${icon('user')} 注册</button>
          </div>
          <form class="login__form" novalidate>
            <label class="field">
              <span class="field__icon">${icon('phone')}</span>
              <input class="field__input" name="phone" inputmode="numeric" autocomplete="tel" placeholder="请输入手机号" aria-label="手机号">
            </label>
            <label class="field">
              <span class="field__icon">${icon('lockSmall')}</span>
              <input class="field__input" name="password" type="password" autocomplete="current-password" placeholder="请输入密码" aria-label="密码">
              <button class="field__eye" type="button" data-eye aria-label="显示密码">${icon('eye')}</button>
            </label>
            <p class="field__error" data-error hidden></p>
            <button class="btn btn--primary btn--block login__submit" type="submit">
              <span class="btn__spark">✦</span>${isReg ? '注册并进入心岛' : '登录'}
            </button>
            <div class="login__aux">
              <a href="#/login" class="link">忘记密码？</a>
              <a href="#/login" class="link">验证码登录</a>
            </div>
            <div class="login__third">
              <i></i><span>第三方登录</span><i></i>
            </div>
            <div class="login__oauth">
              <button type="button" data-oauth="微信" aria-label="用微信登录">${icon('send')} 微信</button>
              <button type="button" data-oauth="QQ" aria-label="用 QQ 登录">${icon('cloud')} QQ</button>
              <button type="button" data-oauth="微博" aria-label="用微博登录">${icon('eye')} 微博</button>
            </div>
          </form>
        </div>
        <p class="login__note">登录即表示你同意《心岛服务条款》，所有心情只保存在这台设备上。</p>
      </div>
    </div>`;
  }

  /* ── 首页 ────────────────────────────────────────────── */
  function home() {
    const L = XD.logic;
    const total = L.total();
    const today = L.todayRecords();
    const lv = L.level();
    const last = total ? (today[0] || XD.store.records[0]) : null;
    const lastEmo = last ? XD.emotionMap[last.mood] : null;
    const streak = L.streak();

    let title, sub;
    if (!total) {
      title = '还没有记录过情绪哦';
      sub = '快来和小岛分享今天的心情吧';
    } else if (today.length) {
      title = '今天的心情，已经种下去了';
      sub = `第 ${total} 次记录 · 小岛今天长高了一点点`;
    } else {
      title = '今天还没有记录呢';
      sub = '小岛在等你，说一句今天的事';
    }

    const stageArt = total === 0 ? 'island-home' : L.stageArt();

    return `<div class="p-home">
      <header class="home__head">
        <p class="eyebrow">${L.prettyDate()} · ${streak > 1 ? `已连续记录 ${streak} 天` : '新的开始'}</p>
        <h1 class="display home__title">${title}</h1>
        <p class="lede home__sub">${sub}</p>
        <p class="home__sky">
          <i class="home__sky-dot" style="background:${lastEmo ? lastEmo.face : 'var(--mint)'}"></i>
          ${lastEmo ? `今天的天空是「${lastEmo.label}」色` : '天空还是空的'}
          ${lastEmo ? `<a class="home__sky-link" href="#/mood/${lastEmo.key}">看看 ${icon('chevronRight')}</a>` : ''}
        </p>
      </header>

      <div class="home__stage">
        <div class="home__plate">
          ${art(stageArt, { float: true, glow: true, sparks: sparks(), alt: '你的心岛' })}
        </div>
        <a class="btn btn--primary btn--lg home__cta" href="#/record">
          <span class="btn__spark">✦</span>${today.length ? '再记一条' : '记录情绪'}<span class="btn__spark">✦</span>
        </a>
        ${today.length ? `<div class="home__today">
            ${face(today[0].mood, 'face--sm')}
            <p class="home__today-text">${esc(today[0].note) || '（今天没有写什么，也是一种记录）'}</p>
          </div>` : ''}
      </div>

      <div class="home__facts">
        <div class="fact"><span class="fact__num num">${streak}</span><span class="fact__label">连续天数</span></div>
        <div class="fact"><span class="fact__num num">Lv.${lv.level}</span><span class="fact__label">岛屿等级</span></div>
        <div class="fact"><span class="fact__num num">${L.unlocked().length}</span><span class="fact__label">座岛屿</span></div>
        <div class="fact fact--wide"><span class="fact__num num">${L.nextIsland() ? L.nextIsland().need - total : 0}</span><span class="fact__label">${L.nextIsland() ? `次记录后解锁「${L.nextIsland().name}」` : '所有岛屿都已解锁'}</span></div>
      </div>
    </div>`;
  }

  /* ── 情绪记录 ────────────────────────────────────────── */
  function record() {
    const pick = 'joy';
    const emo = XD.emotionMap[pick];
    return `<div class="p-record">
      <header class="record__head">
        <p class="eyebrow">情绪记录 · 第 ${XD.logic.total() + 1} 次</p>
        <h1 class="h1 record__title">把此刻的情绪，<br>轻轻告诉我吧</h1>
      </header>

      <div class="record__sheet">
        <div class="moodrow" role="radiogroup" aria-label="选择此刻的情绪">
          ${XD.emotions.map((e, i) => `
            <button class="moodbtn" role="radio" aria-checked="${e.key === pick}" data-mood-pick="${e.key}"
              style="--face-color:${e.face};--i:${i}">
              <span class="moodbtn__halo"></span>
              ${face(e.key, 'moodbtn__face')}
              <span class="moodbtn__label">${e.label}</span>
            </button>`).join('')}
        </div>

        <p class="record__whisper" data-whisper>${emo.whisper}</p>

        <div class="noteArea">
          <textarea class="noteArea__input" data-note maxlength="200" rows="3"
            placeholder="${emo.prompt}" aria-label="想对它说点什么"></textarea>
          <div class="noteArea__foot">
            <span class="noteArea__hint">写几个字就好，不用完整</span>
            <span class="noteArea__count num" data-count>0 / 200</span>
          </div>
        </div>

        <div class="record__tags">
          <span class="tiny record__tags-label">贴上今天的标签</span>
          <div class="cluster" data-tags>
            ${XD.tags.slice(0, 6).map((t, i) => `<button class="chip" type="button" data-tag="${esc(t)}" aria-pressed="${i === 0}">${t}</button>`).join('')}
            <button class="chip chip--add" type="button" data-tag-add>${icon('plus')}</button>
          </div>
        </div>

        <div class="record__foot">
          <span class="record__kbd"><kbd>Ctrl</kbd> + <kbd>Enter</kbd> 也能保存</span>
          <button class="btn btn--primary record__submit" data-submit>
            <span class="btn__spark">✦</span>记录情绪<span class="btn__spark">+</span>
          </button>
        </div>
      </div>
    </div>`;
  }

  /* ── 记录成功 ────────────────────────────────────────── */
  function recorded(meta) {
    const m = meta || {};
    const first = !!m.first;
    const mood = XD.emotionMap[m.mood || (XD.store.records[0] || {}).mood || 'joy'];
    return `<div class="p-recorded">
      <div class="recorded__head">
        <p class="eyebrow">${first ? '第 1 次记录' : `已记录 ${XD.logic.total()} 次`} · 成长值 +${m.xp || 10}</p>
        <h1 class="display recorded__title">${first ? '太好了<br>这是你的第一次记录' : '记下来了<br>小岛已经收到了'}</h1>
        <p class="lede">小岛正在悄悄发生变化…</p>
      </div>
      <div class="recorded__art">${art('island-first', { float: true, glow: true, sparks: sparks() })}</div>
      <div class="recorded__foot">
        <div class="bubble recorded__bubble">
          ${face(mood.key, 'face--sm')}
          <p class="bubble__text">${first ? '一朵小花已经在岛上绽放了，这只是开始哦' : `这一份「${mood.label}」，被好好收在了${mood.island}。`}</p>
        </div>
        <a class="btn btn--primary" href="#/island"><span class="btn__spark">✦</span>查看岛屿 ${icon('chevronRight')}</a>
      </div>
    </div>`;
  }

  /* ── 情绪陪伴 ────────────────────────────────────────── */
  const COMPANION_TABS = [
    { key: 'breathe', label: '呼吸练习', icon: 'heartbeat' },
    { key: 'music', label: '治愈音乐', icon: 'music' },
    { key: 'talk', label: '情绪疏导', icon: 'cloud' },
    { key: 'whisper', label: '暖心密语', icon: 'jar' },
  ];

  function companionHead(tab, title, sub) {
    return `<header class="cmp__head">
      <div class="cmp__intro">
        <p class="eyebrow">情绪陪伴</p>
        <h1 class="h1">${title}</h1>
        <p class="lede">${sub}</p>
      </div>
      <div class="tabs cmp__tabs" role="tablist" aria-label="陪伴方式">
        ${COMPANION_TABS.map(t => `<a class="tab" role="tab" href="#/companion/${t.key}"
          aria-selected="${t.key === tab}">${icon(t.icon)} ${t.label}</a>`).join('')}
      </div>
    </header>`;
  }

  function companion(tab) {
    const t = tab || 'breathe';
    const map = {
      breathe: ['情柔地陪伴你<br>每一个情绪时刻', '你可以选择一种方式，让自己慢慢平静下来'],
      music: ['让旋律，接住今天', '挑一首，把耳朵借给岛屿一会儿'],
      talk: ['和情绪，好好谈谈', '在这里，找到与情绪和解的方式 ♡'],
      whisper: ['有人在这儿，说给你听', '在这里，和情绪好好相处 ♡'],
    };
    const [title, sub] = map[t] || map.breathe;
    let body = '';
    if (t === 'breathe') body = breathePanel();
    else if (t === 'music') body = musicPanel();
    else if (t === 'talk') body = talkPanel();
    else body = whisperPanel();
    return `<div class="p-companion">${companionHead(t, title, sub)}${body}</div>`;
  }

  function breathePanel() {
    return `<div class="breathe">
      <div class="paper breathe__panel">
        <div class="breathe__stage">
          <div class="ring" data-ring style="--p:0">
            <div class="ring__track"></div>
            <div class="ring__bar"></div>
            <div class="ring__core">${face('calm', 'face--lg')}</div>
          </div>
          <div class="breathe__copy">
            <p class="eyebrow">4 · 4 · 6</p>
            <h2 class="h2" data-phase>跟着呼吸，放松身心吧</h2>
            <p class="breathe__cue" data-cue>吸气 4s</p>
            <p class="small breathe__guide">吸气 4 秒 · 停留 4 秒 · 呼气 6 秒</p>
            <button class="breathe__play" data-breathe-play aria-label="开始呼吸练习"><span class="breathe__play-ico">${icon('play')}</span><span>开始两分钟</span></button>
          </div>
        </div>
        <div class="breathe__bottom">
          <div class="breathe__time"><span class="num" data-elapsed>00:00</span> / <span class="num">02:00</span></div>
          <div class="meter meter--violet breathe__meter"><div class="meter__fill" data-breathe-meter style="width:0%"></div></div>
          <div class="breathe__cycles tiny"><span class="num" data-cycles>0</span> 轮完成</div>
        </div>
      </div>
      <div class="breathe__aside">
        ${art('bear-cloud', { float: true, slow: true, glow: true })}
        <p class="margin-note breathe__note">小岛也在跟着呼吸</p>
      </div>
    </div>`;
  }

  function musicPanel() {
    return `<div class="music">
      <div class="paper music__player">
        <div class="music__art">
          ${art('bear-music', { float: true })}
          <span class="music__notes">♪ ♫ ♪</span>
        </div>
        <div class="music__info">
          <h2 class="h2" data-track-title>${XD.tracks[0].title}</h2>
          <p class="small" data-track-note>${XD.tracks[0].note}</p>
          <div class="music__seek">
            <div class="meter meter--thin"><div class="meter__fill" data-track-meter style="width:0%"></div></div>
            <span class="music__time num"><span data-track-now>00:00</span> / <span data-track-all>03:45</span></span>
          </div>
          <div class="music__controls">
            <button class="ctrl ctrl--sm" data-track-prev aria-label="上一首">${icon('prev')}</button>
            <button class="ctrl ctrl--main" data-track-play aria-label="播放">${icon('play')}</button>
            <button class="ctrl ctrl--sm" data-track-next aria-label="下一首">${icon('next')}</button>
            <button class="ctrl ctrl--like" data-track-like aria-label="收藏" aria-pressed="false">${icon('heart')}</button>
          </div>
        </div>
      </div>

      <div class="paper music__list">
        <div class="between music__list-head">
          <h3 class="h3">${icon('music')} 音乐歌单</h3>
          <button class="link" data-link="playlist">查看更多 ${icon('chevronRight')}</button>
        </div>
        <ul class="tracklist" data-tracklist>
          ${XD.tracks.map((tr, i) => `<li class="track ${i === 0 ? 'is-active' : ''}" data-track="${i}">
            <span class="track__thumb"><img src="assets/art/${(XD.emotionMap[tr.mood] || {}).art || 'island-home'}.png" alt=""></span>
            <span class="track__meta"><b>${tr.title}</b><span class="num">${mmss(tr.sec)}</span></span>
            <span class="track__bars"><i></i><i></i><i></i></span>
            <button class="track__play" data-track-play-n="${i}" aria-label="播放 ${tr.title}">${icon('play')}</button>
          </li>`).join('')}
        </ul>
      </div>

      <div class="paper music__scenes">
        <div class="between music__scenes-head">
          <h3 class="h3">${icon('star')} 场景推荐</h3>
          <button class="link" data-shuffle-scenes>换一换 ${icon('refresh')}</button>
        </div>
        <div class="scenes" data-scenes>${sceneCards(XD.scenes)}</div>
      </div>
    </div>`;
  }

  function sceneCards(list) {
    return list.map(s => {
      const e = XD.emotionMap[s.mood] || XD.emotions[0];
      return `<button class="scene" data-scene="${s.icon}">
        <span class="scene__art"><img src="assets/art/${e.big || e.art}.png" alt=""></span>
        <span class="scene__icon">${icon(s.icon)}</span>
        <span class="scene__body">
          <span class="scene__title">${s.title}</span>
          <span class="scene__desc">${s.desc}</span>
        </span>
        <span class="scene__play">${icon('play')}</span>
      </button>`;
    }).join('');
  }

  function talkPanel() {
    return `<div class="talk">
      <div class="talk__art">${art('bear-music', { float: true, slow: true, glow: true })}<span class="talk__notes">♪ ♫</span></div>
      <div class="talk__col">
        <div class="paper talk__assistant">
          <div class="between">
            <h3 class="h3">${icon('star')} 情绪小助手</h3>
            <button class="link" data-talk-shuffle>换一换 ${icon('refresh')}</button>
          </div>
          <div class="talk__msg">
            <span class="talk__cloud">${icon('cloud')}</span>
            <p class="talk__line" data-talk-line>${XD.talkLines[0]}</p>
            <span class="talk__heart">♡</span>
          </div>
          <button class="btn btn--primary btn--sm talk__go" data-talk-start>${icon('play')} 开始疏导</button>
        </div>

        <div class="paper talk__methods">
          <h3 class="h3">${icon('star')} 情绪疏导方式</h3>
          <div class="methods">
            ${XD.methods.map(m => `<button class="method" data-method="${m.key}">
              <span class="method__icon">${icon(m.key === 'breathe' ? 'heartbeat' : m.key === 'write' ? 'pencil' : m.key === 'mindful' ? 'leaf' : 'flower')}</span>
              <span class="method__text"><b>${m.title}</b><span>${m.desc}</span></span>
              ${icon('chevronRight', 'method__chev')}
            </button>`).join('')}
          </div>
        </div>
      </div>
    </div>
    <div class="paper talk__stories">
      <div class="between music__scenes-head">
        <h3 class="h3">${icon('star')} 大家都在用</h3>
        <button class="link" data-shuffle-scenes>换一批 ${icon('refresh')}</button>
      </div>
      <div class="scenes" data-scenes>${sceneCards(XD.stories)}</div>
    </div>`;
  }

  function whisperPanel() {
    const q = XD.quotes[0];
    return `<div class="whisper">
      <div class="whisper__art">${art('bear-music', { float: true, slow: true, glow: true })}<span class="talk__notes">♪ ♪</span></div>
      <div class="whisper__col">
        <div class="paper whisper__today">
          <div class="between">
            <h3 class="h3">${icon('star')} 今日的暖心密语</h3>
            <button class="link" data-whisper-next>换一句 ${icon('refresh')}</button>
          </div>
          <div class="whisper__quote">
            <div class="whisper__jar">${art('scene-jar', {})}</div>
            <blockquote class="whisper__text" data-whisper-text>“${q.t}”</blockquote>
            <cite class="whisper__from" data-whisper-from>—— ${q.from} ♡</cite>
          </div>
        </div>
        <div class="paper whisper__past">
          <div class="between">
            <h3 class="h3">${icon('star')} 往期密语</h3>
            <button class="link" data-whisper-all>查看更多 ${icon('chevronRight')}</button>
          </div>
          <div class="pastgrid">
            ${XD.quotes.slice(1, 5).map(x => `<button class="past" data-whisper-set="${esc(x.t)}">
              <span class="past__icon">${icon(x.icon)}</span>
              <span class="past__text">${x.t.length > 12 ? x.t.slice(0, 12) + '…' : x.t}</span>
            </button>`).join('')}
          </div>
        </div>
      </div>
    </div>`;
  }

  const mmss = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

  XD.ui = { esc, shade, icon, face, art, plate, sparks, brandMark, personaSvg, mmss, sceneCards };

  XD.views = Object.assign(XD.views || {}, {
    welcome, login, home, record, recorded, companion,
    breathePanel, musicPanel, talkPanel, whisperPanel,
  });
})();
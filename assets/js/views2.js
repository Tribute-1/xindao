/* 心岛 · 视图（下）：岛屿 / 图鉴 / 解锁 / 统计 / 日历 / 详情 / 设置 / 晚安 */
(function () {
  const { esc, icon, face, art, sparks, mmss } = XD.ui;
  const L = () => XD.logic;

  /* ── 岛屿成长 ────────────────────────────────────────── */
  function island() {
    const lv = L().level();
    const total = L().total();
    const streak = L().streak();
    const un = L().unlocked();
    const lastIsland = un[un.length - 1];

    const landmarks = [
      { name: '小木屋', art: 'isle-happy', got: total >= 1 },
      { name: '花田', art: 'isle-calm', got: total >= 3 },
      { name: '息林', art: 'island-atlas', got: total >= 5 },
      { name: '瀑布', art: 'island-login', got: total >= 8 },
      { name: '云朵伙伴', art: 'bear-cloud', got: total >= 1 },
    ];

    const log = [
      { icon: 'star', title: `解锁「${lastIsland ? lastIsland.name : '初始岛'}」`, meta: `累计 ${lastIsland ? lastIsland.need : 0} 次情绪记录`, value: '+20' },
      { icon: 'sprout', title: `连续记录 ${streak} 天`, meta: '岛屿正在为你变暖', value: '' },
      { icon: 'heart', title: `累计记录 ${total} 次心情`, meta: '每一次都被收好了', value: `+${L().xp()}` },
      { icon: 'moon', title: `岛屿升到 Lv.${lv.level}`, meta: `还差 ${Math.max(0, lv.next - lv.xp)} 点成长值`, value: '' },
    ];

    return `<div class="p-island">
      <header class="island__head">
        <div class="island__intro">
          <p class="eyebrow">岛屿成长</p>
          <h1 class="h1">我的岛屿成长</h1>
          <p class="lede">每一次的记录，都是岛屿成长的力量 ♡</p>
        </div>
        <div class="levelcard">
          <div class="levelcard__top">
            <span class="levelcard__lv num">Lv.${lv.level}</span>
            <div class="meter"><div class="meter__fill" style="width:${lv.pct}%"></div></div>
            <span class="levelcard__xp num">${lv.into} / ${lv.span}</span>
          </div>
          <div class="levelcard__foot tiny">${L().nextIsland() ? `记录 ${L().nextIsland().need - total} 次后解锁「${L().nextIsland().name}」` : '所有岛屿都已解锁'}</div>
        </div>
      </header>

      <div class="island__grid">
        <div class="paper paper--sky island__stage">
          <div class="island__stage-top">
            <span class="badge badge--gold">${icon('star')} ${lastIsland ? lastIsland.name : '初始岛'}</span>
            <span class="tiny">${L().prettyDate()}</span>
          </div>
          ${art(L().stageArt(), { float: true, glow: true, sparks: sparks(), alt: '你的岛屿' })}
          <p class="island__stage-note">你的岛屿，正在慢慢变好 <span class="gold">✦</span></p>
        </div>

        <div class="paper island__log">
          <div class="between island__log-head">
            <h2 class="h2">成长记录</h2>
            ${icon('chevronDown', 'island__log-chev')}
          </div>
          <ol class="timeline">
            ${log.map(i => `<li class="timeline__item">
              <span class="timeline__dot">${icon(i.icon)}</span>
              <div class="timeline__body">
                <p class="timeline__title">${i.title}</p>
                <p class="timeline__meta">${i.meta}</p>
              </div>
              ${i.value ? `<span class="timeline__value num">${i.value}</span>` : ''}
            </li>`).join('')}
          </ol>
        </div>
      </div>

      <div class="paper island__landmarks">
        <div class="between">
          <h2 class="h2">已解锁的景观</h2>
          <a class="link" href="#/atlas">全部图鉴 ${icon('chevronRight')}</a>
        </div>
        <div class="landmarks">
          ${landmarks.map(l => `<div class="landmark ${l.got ? '' : 'is-locked'}">
            <span class="landmark__pic"><img src="assets/art/${l.art}.png" alt="" loading="lazy"></span>
            <span class="landmark__name">${l.name}</span>
            ${l.got ? '' : `<span class="landmark__lock">${icon('lock')}</span>`}
          </div>`).join('')}
        </div>
      </div>
    </div>`;
  }

  /* ── 图鉴 ────────────────────────────────────────────── */
  function atlas(idx) {
    const total = L().total();
    const list = XD.islands;
    const i = Math.max(0, Math.min(list.length - 1, idx == null ? Math.min(1, list.length - 1) : idx));
    const cur = list[i];
    const got = total >= cur.need;
    const emo = cur.mood ? XD.emotionMap[cur.mood] : null;

    return `<div class="p-atlas">
      <header class="atlas__head">
        <p class="eyebrow">岛屿图鉴</p>
        <h1 class="h1">岛屿成长</h1>
        <p class="lede">在记录中，解锁更多的岛屿与风景 ♡</p>
      </header>

      <div class="atlas__filters cluster">
        ${XD.emotions.map(e => `<button class="chip" data-atlas-jump="${e.key}" aria-pressed="${cur.mood === e.key}">
            ${face(e.key, 'chip__face')} ${e.label}</button>`).join('')}
        <button class="chip" data-atlas-jump="origin" aria-pressed="${!cur.mood}">
          ${icon('home', 'chip__ico')} 初始岛</button>
      </div>

      <div class="atlas__main">
        <div class="atlas__art">
          <button class="atlas__nav atlas__nav--prev" data-atlas-step="-1" aria-label="上一座岛" ${i === 0 ? 'disabled' : ''}>${icon('chevronLeft')}</button>
          ${art(cur.big || cur.art, { float: true, glow: true, sparks: sparks(), alt: cur.name })}
          <button class="atlas__nav atlas__nav--next" data-atlas-step="1" aria-label="下一座岛" ${i === list.length - 1 ? 'disabled' : ''}>${icon('chevronRight')}</button>
        </div>

        <div class="paper atlas__detail">
          <div class="atlas__detail-head">
            <h2 class="h2">${icon('star')} ${cur.name}</h2>
            ${emo ? `<span class="badge badge--gold">${face(emo.key, 'badge__face')} ${emo.label}岛屿</span>` : `<span class="badge badge--muted">初始岛屿</span>`}
          </div>
          <p class="atlas__poem">${emo ? emo.poem.join('<br>') : cur.desc}</p>
          <div class="atlas__cond">
            <p class="tiny">解锁条件</p>
            <div class="atlas__cond-row">
              ${face(emo ? emo.key : 'calm', 'face--sm')}
              <span class="atlas__cond-text">${cur.cond}</span>
              <span class="atlas__cond-num num">${Math.min(total, cur.need)} / ${cur.need}</span>
              <span class="atlas__cond-mark ${got ? 'is-ok' : ''}">${icon(got ? 'check' : 'lock')}</span>
            </div>
            <div class="meter meter--mint"><div class="meter__fill" style="width:${Math.max(4, Math.min(100, total / cur.need * 100))}%"></div></div>
          </div>
          ${emo ? `<p class="atlas__scribble">${emo.label}，是最好的治愈 ♡</p>` : ''}
        </div>
      </div>

      <div class="paper atlas__shelf">
        <div class="between">
          <h2 class="h2">已解锁的岛屿 <span class="tiny">${L().unlocked().length} / ${XD.islands.length}</span></h2>
          <a class="link" href="#/unlock">解锁进度 ${icon('chevronRight')}</a>
        </div>
        <div class="shelf">
          ${XD.islands.filter(s => s.need > 0).map(s => {
            const ok = total >= s.need;
            return `<button class="shelf__card ${ok ? '' : 'is-locked'}" data-atlas-jump="${s.mood}" aria-label="${s.name}">
              <span class="shelf__pic"><img src="assets/art/${s.art}.png" alt="" loading="lazy"></span>
              <span class="shelf__name">${s.name}</span>
              <span class="badge ${ok ? 'badge--ok' : 'badge--muted'}">${ok ? '已解锁' : `${s.need} 次`}</span>
            </button>`;
          }).join('')}
        </div>
      </div>
    </div>`;
  }

  /* ── 岛屿解锁 ────────────────────────────────────────── */
  function unlock() {
    const total = L().total();
    const lv = L().level();
    const next = L().nextIsland();
    const path = XD.islands.filter(s => s.need > 0).slice(0, 4);
    const prog = L().islandProgress();

    return `<div class="p-unlock">
      <header class="unlock__head">
        <div>
          <p class="eyebrow">岛屿解锁</p>
          <h1 class="h1">与情绪相伴，<br>解锁更多的岛屿风景 ♡</h1>
        </div>
        <div class="levelcard levelcard--flat">
          <div class="levelcard__top">
            <span class="levelcard__star">${icon('star')}</span>
            <span class="tiny">当前成长值</span>
            <span class="levelcard__lv num">Lv.${lv.level}</span>
          </div>
          <div class="levelcard__top">
            <div class="meter"><div class="meter__fill" style="width:${lv.pct}%"></div></div>
            <span class="levelcard__xp num">${lv.into} / ${lv.span}</span>
          </div>
        </div>
      </header>

      <div class="unlock__path">
        ${path.map((s, i) => {
          const ok = total >= s.need;
          return `<div class="unlock__stage ${ok ? 'is-ok' : 'is-locked'}">
            <span class="unlock__art">${art(s.big || s.art, { float: ok, glow: ok, alt: s.name })}</span>
            <span class="unlock__mark">${icon(ok ? 'check' : 'lock')}</span>
            <span class="unlock__name">${s.name}</span>
            <span class="unlock__cond tiny">${ok ? `第 ${s.need} 次记录时解锁` : `还差 ${s.need - total} 次`}</span>
            ${i < path.length - 1 ? `<span class="unlock__arrow">${icon('chevronRight')}</span>` : ''}
          </div>`;
        }).join('')}
      </div>

      <div class="paper unlock__cond">
        <div class="between">
          <h2 class="h2">解锁条件</h2>
          <span class="tiny">${prog.next ? `下一座：${prog.next.name}` : '全部解锁'}</span>
        </div>
        <div class="unlock__cond-row">
          <div class="unlock__cond-icon">${face(next ? next.mood || 'calm' : 'calm', 'face--sm')}</div>
          <div class="unlock__cond-main">
            <p class="unlock__cond-title">${next ? next.cond : '你已经解锁了全部岛屿'}</p>
            <div class="meter"><div class="meter__fill" style="width:${prog.pct}%"></div></div>
          </div>
          <span class="unlock__cond-num num">${Math.min(total, prog.need)} / ${prog.need}</span>
          <a class="btn btn--primary" href="#/record">去记录 ${icon('arrowRight')}</a>
        </div>
      </div>
    </div>`;
  }

  /* ── 统计 ────────────────────────────────────────────── */
  function stats(range) {
    const days = range === 30 ? 30 : 7;
    const data = L().trend(days);
    const counts = L().counts();
    const totalRec = L().total();
    const chart = trendChart(data, days);

    const slices = XD.emotions
      .map(e => ({ e, n: counts[e.key] || 0 }))
      .filter(s => s.n > 0)
      .sort((a, b) => b.n - a.n);

    return `<div class="p-stats">
      <header class="stats__head">
        <div>
          <p class="eyebrow">数据统计</p>
          <h1 class="h1">情绪统计</h1>
        </div>
        <div class="select">
          <select data-range aria-label="选择统计范围">
            <option value="7" ${days === 7 ? 'selected' : ''}>最近 7 天</option>
            <option value="30" ${days === 30 ? 'selected' : ''}>最近 30 天</option>
          </select>
          ${icon('chevronDown')}
        </div>
      </header>

      <div class="paper stats__trend">
        <div class="between">
          <h2 class="h2">情绪趋势</h2>
          <span class="tiny">${days === 7 ? '这一周的你，像一条慢慢起伏的线' : '这一个月，你的天气变化'}</span>
        </div>
        <div class="chart">
          <div class="chart__axis">
            ${XD.emotions.map((e, i) => `<span class="chart__face" style="--i:${i}" title="${e.label}">${face(e.key, 'face--xs')}</span>`).join('')}
          </div>
          <div class="chart__plot">
            <div class="chart__rows">${XD.emotions.map(() => '<i></i>').join('')}</div>
            ${chart.svg}
            <div class="chart__dots">${chart.dots}</div>
            <div class="chart__labels">${chart.labels}</div>
          </div>
        </div>
        <p class="chart__note tiny">${totalRec ? `共 ${totalRec} 次记录 · 每一颗点，都是你那天最常出现的情绪` : '还没有记录，先从今天开始吧'}</p>
      </div>

      <div class="stats__lower">
        <div class="paper stats__donut">
          <h2 class="h2">情绪占比</h2>
          <div class="donutwrap">
            ${donut(slices, totalRec)}
            <ul class="legend">
              ${slices.map(s => `<li class="legend__item">
                <span class="legend__dot" style="background:${s.e.face}"></span>
                <span class="legend__label">${s.e.label}</span>
                <span class="legend__pct num">${Math.round(s.n / Math.max(1, totalRec) * 100)}%</span>
              </li>`).join('')}
            </ul>
          </div>
        </div>

        <div class="paper stats__cal">
          <div class="between">
            <h2 class="h2">情绪日历</h2>
            <a class="link" href="#/calendar">完整日历 ${icon('chevronRight')}</a>
          </div>
          <div class="minical">
            <div class="minical__week">${['一', '二', '三', '四', '五', '六', '日'].map(w => `<span>周${w}</span>`).join('')}</div>
            <div class="minical__days">${minical()}</div>
          </div>
          <p class="tiny">圆圈的颜色，是那天最常出现的情绪。</p>
        </div>
      </div>
    </div>`;
  }

  function trendChart(data, days) {
    const W = 1000, H = 300, PADX = 26;
    const idxOf = k => XD.emotions.findIndex(e => e.key === k);
    const filled = [];
    let last = null;
    data.forEach((d, i) => {
      const v = d.mood ? idxOf(d.mood) : last;
      last = v;
      filled.push({ ...d, row: v, x: PADX + (i / Math.max(1, data.length - 1)) * (W - PADX * 2) });
    });
    // 前面还没有数据时，用后一个值补
    let nextVal = null;
    for (let i = filled.length - 1; i >= 0; i--) {
      if (filled[i].row == null) filled[i].row = nextVal;
      else nextVal = filled[i].row;
    }
    const pts = filled.filter(p => p.row != null).map(p => ({ x: p.x, y: 26 + p.row * ((H - 52) / (XD.emotions.length - 1)), p }));
    if (!pts.length) return { svg: '', dots: '', labels: '' };

    const path = smooth(pts);
    const area = `${path} L${pts[pts.length - 1].x} ${H} L${pts[0].x} ${H} Z`;

    const dots = pts.map(p => {
      const e = XD.emotionMap[p.p.mood] || null;
      const left = (p.x / W) * 100;
      const top = (p.y / H) * 100;
      return `<span class="chart__dot ${e ? '' : 'is-hollow'}" style="left:${left}%;top:${top}%;--c:${e ? e.face : '#fff'}"
        title="${p.p.date.getMonth() + 1}月${p.p.date.getDate()}日 · ${e ? e.label : ''}">
        ${e ? `<span class="chart__dot-face">${face(e.key, 'face--xxs')}</span>` : ''}
      </span>`;
    }).join('');

    const every = days > 14 ? 5 : 1;
    const labels = filled.map((p, i) => (i % every === 0 || i === filled.length - 1)
      ? `<span class="chart__label" style="left:${(p.x / W) * 100}%">${p.date.getDate()}</span>` : '').join('');

    const svg = `<svg class="chart__svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="lineGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stop-color="#B9A6EE"/>
          <stop offset="46%" stop-color="#8C77DE"/>
          <stop offset="100%" stop-color="#E8B45C"/>
        </linearGradient>
        <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#B9A6EE" stop-opacity=".34"/>
          <stop offset="100%" stop-color="#B9A6EE" stop-opacity="0"/>
        </linearGradient>
      </defs>
      <path d="${area}" fill="url(#areaGrad)"/>
      <path d="${path}" fill="none" stroke="url(#lineGrad)" stroke-width="3.4" stroke-linecap="round"
        vector-effect="non-scaling-stroke"/>
    </svg>`;

    return { svg, dots, labels };
  }

  function smooth(pts) {
    if (pts.length < 2) return `M${pts[0].x} ${pts[0].y} L${pts[0].x + 8} ${pts[0].y}`;
    let d = `M${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2;
      const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
      const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }
    return d;
  }

  function donut(slices, total) {
    const R = 40, C = 2 * Math.PI * R;
    let acc = 0;
    const segs = slices.map(s => {
      const frac = s.n / Math.max(1, total);
      const seg = `<circle class="donut__seg" cx="60" cy="60" r="${R}" fill="none" stroke="${s.e.face}"
        stroke-width="16" stroke-linecap="butt"
        stroke-dasharray="${Math.max(0, frac * C - 3).toFixed(2)} ${C}"
        stroke-dashoffset="${(-acc * C).toFixed(2)}"
        transform="rotate(-90 60 60)" opacity=".92"></circle>`;
      acc += frac;
      return seg;
    }).join('');

    return `<div class="donut">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="${R}" fill="none" stroke="rgba(94,80,140,.1)" stroke-width="16"/>
        ${segs}
      </svg>
      <div class="donut__core">${face(slices[0] ? slices[0].e.key : 'calm', 'face--md')}
        <span class="donut__num num">${total}</span>
        <span class="donut__cap">次记录</span>
      </div>
    </div>`;
  }

  function minical() {
    const today = L().startOfDay(new Date());
    const cells = [];
    for (let w = 4; w >= 0; w--) {
      for (let d = 6; d >= 0; d--) {
        const day = new Date(today - (w * 7 + d) * 86400000);
        const key = L().dayKey(day);
        const mood = L().dayMood(key);
        const e = mood ? XD.emotionMap[mood] : null;
        cells.push(`<span class="minical__day ${e ? 'has' : ''}" style="${e ? `background:${e.face}40;border-color:${e.face}80` : ''}" title="${key}">${day.getDate()}</span>`);
      }
    }
    return cells.join('');
  }

  /* ── 情绪日历 ────────────────────────────────────────── */
  function calendar(state) {
    const cal = state || {};
    const now = new Date();
    const y = cal.y == null ? now.getFullYear() : cal.y;
    const m = cal.m == null ? now.getMonth() : cal.m;
    const first = new Date(y, m, 1);
    const startPad = (first.getDay() + 6) % 7;
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const todayKey = L().dayKey(now);
    const selKey = cal.sel || todayKey;

    let cells = '';
    for (let i = 0; i < startPad; i++) cells += '<span class="cal__cell is-empty"></span>';
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const mood = L().dayMood(key);
      const e = mood ? XD.emotionMap[mood] : null;
      const isSel = key === selKey;
      cells += `<button class="cal__cell ${e ? 'has' : ''} ${isSel ? 'is-sel' : ''} ${key === todayKey ? 'is-today' : ''}"
        data-cal-day="${key}" ${e ? `style="--c:${e.face};--c2:${e.face}66"` : ''}
        aria-label="${m + 1}月${d}日${e ? ' · ' + e.label : ''}" aria-pressed="${isSel}">
        <span class="cal__num num">${d}</span>
        ${e ? `<span class="cal__face">${face(e.key, 'face--xxs')}</span>` : ''}
      </button>`;
    }

    const dayRecs = XD.store.records.filter(r => L().dayKey(new Date(r.at)) === selKey);
    const selMood = dayRecs.length ? L().dominant(dayRecs) : null;
    const selEmo = selMood ? XD.emotionMap[selMood] : null;
    const [yy, mm, dd] = selKey.split('-');

    return `<div class="p-cal">
      <header class="cal__head">
        <div>
          <p class="eyebrow">情绪日历</p>
          <h1 class="h1">情绪日历</h1>
          <p class="lede">回望每一天的心情轨迹 ♡</p>
        </div>
        <div class="cal__legend cluster">
          ${XD.emotions.map(e => `<span class="cal__legend-item"><i style="background:${e.face}"></i>${e.label}</span>`).join('')}
        </div>
      </header>

      <div class="cal__grid">
        <div class="paper cal__month">
          <div class="cal__month-head">
            <button class="cal__nav" data-cal-step="-1" aria-label="上个月">${icon('chevronLeft')}</button>
            <h2 class="h2 num">${y} 年 ${m + 1} 月</h2>
            <button class="cal__nav" data-cal-step="1" aria-label="下个月">${icon('chevronRight')}</button>
          </div>
          <div class="cal__weekdays">${['一', '二', '三', '四', '五', '六', '日'].map(w => `<span>周${w}</span>`).join('')}</div>
          <div class="cal__cells">${cells}</div>
        </div>

        <div class="paper cal__side">
          <div class="cal__side-head">
            <span class="tiny">${yy} 年</span>
            <h2 class="h2 num">${Number(mm)} 月 ${Number(dd)} 日</h2>
          </div>
          ${selEmo ? `
            <div class="cal__bigface">${face(selEmo.key, 'face--xl')}</div>
            <p class="cal__mood">${selEmo.label}</p>
            <p class="cal__words">${selEmo.words.join(' · ')}</p>
            <div class="cal__entries">
              ${dayRecs.slice(0, 3).map(r => `<p class="cal__entry">${esc(r.note) || '（没有写下什么）'}</p>`).join('')}
            </div>
            <div class="cal__island"><img src="assets/art/${selEmo.big || selEmo.art}.png" alt=""></div>
          ` : `
            <div class="empty cal__empty">
              <span class="cal__empty-face">${face('calm', 'face--lg')}</span>
              <p class="empty__title">这一天还是空白</p>
              <p class="empty__text">空白也是记录的一种。想补一句的话，随时可以。</p>
            </div>
          `}
          <a class="btn btn--paper btn--block btn--sm cal__cta" href="#/record">${icon('plus')} 记录这一天的心情</a>
        </div>
      </div>
    </div>`;
  }

  /* ── 情绪详情 ────────────────────────────────────────── */
  function mood(key, tab) {
    const e = XD.emotionMap[key] || XD.emotions[0];
    const st = L().moodStreak(e.key);
    const list = st.list.slice(0, 4);
    const all = L().counts()[e.key] || 0;
    const pct = Math.round(all / Math.max(1, L().total()) * 100);
    const tabNow = tab || 'week';

    const weekly = (() => {
      const out = [];
      for (let w = 3; w >= 0; w--) {
        const end = L().startOfDay(new Date()) - w * 7 * 86400000;
        const start = end - 6 * 86400000;
        const n = XD.store.records.filter(r => r.mood === e.key && r.at >= start && r.at < end + 86400000).length;
        out.push(n);
      }
      return out;
    })();
    const maxW = Math.max(1, ...weekly);

    return `<div class="p-mood">
      <a class="link mood__back" href="#/stats">${icon('chevronLeft')} 回到统计</a>
      <header class="mood__head">
        <p class="eyebrow">情绪详情</p>
        <h1 class="h1">情绪详情</h1>
        <p class="lede">关于这份情绪的更多记录 ♡</p>
      </header>

      <div class="paper mood__card">
        <div class="mood__top">
          <div class="mood__identity">
            ${face(e.key, 'face--xl')}
            <div class="mood__names">
              <h2 class="h1 mood__name">${e.label}</h2>
              <p class="mood__words">${e.words.join(' · ')}</p>
              <p class="tiny">${st.days > 1 ? `连续 ${st.days} 天出现` : '最近出现'} ${st.times} 次 · 占全部记录的 ${pct}%</p>
            </div>
          </div>
          <div class="mood__art">${art(e.big || e.art, { float: true, glow: true })}</div>
        </div>

        <div class="tabs mood__tabs" role="tablist">
          <button class="tab" role="tab" data-mood-tab="week" aria-selected="${tabNow === 'week'}">本周记录</button>
          <button class="tab" role="tab" data-mood-tab="growth" aria-selected="${tabNow === 'growth'}">晶体变化</button>
        </div>

        ${tabNow === 'week' ? `
          <ul class="mood__list">
            ${list.length ? list.map(r => `<li class="mood__row">
              <span class="mood__date num">${new Date(r.at).getMonth() + 1} 月 ${new Date(r.at).getDate()} 日</span>
              <span class="mood__note">${esc(r.note) || '（没有写下什么）'}</span>
              <span class="mood__thumb"><img src="assets/art/${e.art}.png" alt=""></span>
            </li>`).join('') : `<li class="empty"><p class="empty__title">这段时间还没有出现过「${e.label}」</p><p class="empty__text">它来的时候，记得告诉小岛。</p></li>`}
          </ul>
        ` : `
          <div class="mood__growth">
            <p class="small">最近四周，「${e.label}」出现的次数。柱子长高，说明它在你的岛上越来越常见了。</p>
            <div class="bars">
              ${weekly.map((n, i) => `<div class="bar">
                <div class="bar__fill" style="height:${Math.max(6, n / maxW * 100)}%;background:linear-gradient(180deg,${e.face},${XD.ui.shade(e.face, -26)})"></div>
                <span class="bar__num num">${n}</span>
                <span class="bar__cap">${['三周前', '两周前', '上周', '本周'][i]}</span>
              </div>`).join('')}
            </div>
          </div>
        `}

        <a class="btn btn--primary mood__cta" href="#/island">
          <span class="btn__spark">✦</span>查看岛屿变化 ${icon('chevronRight')}
        </a>
      </div>
    </div>`;
  }

  /* ── 设置 ────────────────────────────────────────────── */
  function settings() {
    const p = XD.store.prefs;
    const theme = p.theme || 'night';
    return `<div class="p-settings">
      <header class="settings__head">
        <p class="eyebrow">设置</p>
        <h1 class="h1">一些小小的设置，<br>让这里更贴合你 ♡</h1>
      </header>

      <div class="paper settings__panel">
        <div class="rowlist">
          <button class="row" data-modal="account">
            <span class="row__icon" style="color:#9640B8;--chip-bg:linear-gradient(150deg,#F4DEFB,#EDCFF7)">${icon('user')}</span>
            <span class="row__label">账号信息</span>
            <span class="row__end"><span class="row__meta">${XD.store.s.user.phone ? XD.store.s.user.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2') : '未登录'}</span>${icon('chevronRight')}</span>
          </button>

          <div class="row row--static">
            <span class="row__icon" style="color:#B87A1C;--chip-bg:linear-gradient(150deg,#FDECCF,#FADFB0)">${icon('bell')}</span>
            <span class="row__label">通知设置<em class="row__sub">每天晚上 21:00 提醒我记录</em></span>
            <span class="row__end">
              <button class="switch" role="switch" data-toggle="notify" aria-checked="${p.notify !== false}" aria-label="通知设置"></button>
            </span>
          </div>

          <button class="row" data-modal="theme">
            <span class="row__icon" style="color:#5B45BE;--chip-bg:linear-gradient(150deg,#E7E2FB,#DACFF7)">${icon('palette')}</span>
            <span class="row__label">主题切换<em class="row__sub">${(XD.themes.find(t => t.key === theme) || {}).name} · ${(XD.themes.find(t => t.key === theme) || {}).note}</em></span>
            <span class="row__end">
              <span class="swatches">
                ${XD.themes.map(t => `<i class="swatch swatch--${t.key} ${t.key === theme ? 'is-on' : ''}" data-theme="${t.key}" title="${t.name}"></i>`).join('')}
              </span>
              ${icon('chevronRight')}
            </span>
          </button>

          <button class="row" data-modal="privacy">
            <span class="row__icon" style="color:#4762BD;--chip-bg:linear-gradient(150deg,#DEE9FB,#CFDDF8)">${icon('shield')}</span>
            <span class="row__label">隐私设置<em class="row__sub">心情只存在这台设备上</em></span>
            <span class="row__end">${icon('chevronRight')}</span>
          </button>

          <button class="row" data-modal="cache">
            <span class="row__icon" style="color:#C24A70;--chip-bg:linear-gradient(150deg,#FCDEE8,#F8CCDA)">${icon('trash')}</span>
            <span class="row__label">清除缓存<em class="row__sub">清理临时数据，不清除记录</em></span>
            <span class="row__end">${icon('chevronRight')}</span>
          </button>
        </div>
      </div>

      <div class="paper settings__panel settings__panel--data">
        <p class="eyebrow">你的数据</p>
        <div class="rowlist">
          <button class="row" data-modal="reset">
            <span class="row__icon" style="color:#5B5478;--chip-bg:linear-gradient(150deg,#ECEAF2,#DFDBE9)">${icon('refresh')}</span>
            <span class="row__label">重新开始<em class="row__sub">清空全部 ${L().total()} 条记录，回到第一次打开心岛的样子</em></span>
            <span class="row__end">${icon('chevronRight')}</span>
          </button>
          <button class="row" data-modal="seed">
            <span class="row__icon" style="color:#2B8467;--chip-bg:linear-gradient(150deg,#D8F2E6,#C5EAD9)">${icon('sprout')}</span>
            <span class="row__label">载入示例记录<em class="row__sub">用一段虚构的心情历史，看看岛屿长满的样子</em></span>
            <span class="row__end">${icon('chevronRight')}</span>
          </button>
        </div>
      </div>

      <div class="settings__fare">
        <a class="btn btn--paper" href="#/goodnight">${icon('moon')} 晚安，离开</a>
        <p class="tiny">所有内容都保存在浏览器本地 · 心岛 v1.0</p>
      </div>
    </div>`;
  }

  /* ── 晚安 ────────────────────────────────────────────── */
  function goodnight() {
    return `<div class="p-night">
      <div class="night__sky">
        ${art('island-windmill', { float: true, slow: true, sparks: sparks() })}
      </div>
      <h1 class="night__line">无论今天的你是什么情绪，<br>都值得被温柔以待 <span class="night__heart">♡</span></h1>
      <div class="night__art">${art('bear-night', { float: true, slow: true, glow: true })}</div>
      <div class="bubble bubble--flat night__bubble">
        <p class="bubble__text">给今天的你一个小小的拥抱，<br>愿明天的岛屿，更加灿烂 <span class="gold">✦</span></p>
      </div>
      <div class="night__actions">
        <a class="btn btn--ghost" href="#/home">${icon('home')} 回到岛屿</a>
        <span class="tiny">第 ${L().total()} 次记录 · 已连续 ${L().streak()} 天</span>
      </div>
    </div>`;
  }

  XD.views = Object.assign(XD.views || {}, { island, atlas, unlock, stats, calendar, mood, settings, goodnight });
})();
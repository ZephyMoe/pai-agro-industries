/* PAI v2 — interactions. No libraries: every module below is plain DOM + pointer events. */
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const MEDIA = window.PAI_MEDIA || { crops: {}, journey: [] };
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

  const year = $('[data-year]');
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- shared: media layers ---------- */
  const makeLayer = (host, m) => {
    const el = document.createElement('div');
    el.className = 'layer' + (m && m.soft ? ' soft' : '') + (m && !m.img ? ' blank' : '');
    if (m && m.img) el.style.backgroundImage = `url("${m.img}")`;
    else if (m && m.tint) el.style.setProperty('--tint', m.tint);
    if (m && m.video) {
      const v = document.createElement('video');
      v.muted = true; v.playsInline = true; v.preload = 'none';
      v.src = m.video;
      v.addEventListener('error', () => v.remove());
      // the still underneath is the clip's first frame, so each loop dissolves back to it instead of cutting
      v.addEventListener('timeupdate', () => { if (v.duration - v.currentTime < 0.8) v.classList.add('fade'); });
      v.addEventListener('ended', () => { v.currentTime = 0; v.play().catch(() => {}); });
      v.addEventListener('playing', () => { if (v.currentTime < 0.5) v.classList.remove('fade'); });
      el.appendChild(v);
    }
    host.appendChild(el);
    return el;
  };
  const showLayer = (layers, i, visible = true) => layers.forEach((l, k) => {
    const on = k === i;
    l.classList.toggle('on', on);
    const v = $('video', l);
    if (v) { if (on && visible) v.play().catch(() => {}); else v.pause(); }
  });
  const inView = new Map();
  const viewWatch = new IntersectionObserver((es) => es.forEach((e) => {
    inView.set(e.target, e.isIntersecting);
    e.target.dispatchEvent(new CustomEvent('viewchange', { detail: e.isIntersecting }));
  }), { threshold: 0.15 });

  /* ---------- 1 · crop stage ---------- */
  const CROPS = [
    { id: 'citrus', name: 'oranges', form: 'Oranges', lede: 'Navel and Valencia oranges from 2,000 hectares of our own farms in Sharkia and Sinai.' },
    { id: 'mandarins', name: 'mandarins', form: 'Mandarins', lede: 'Egyptian mandarins: Fremont, Mirav, Murcott, Gold and Clementine.' },
    { id: 'lemons', name: 'lemons', form: 'Lemons', lede: 'Egyptian lemons: Eureka.' },
    { id: 'grapefruit', name: 'grapefruit', form: 'Grapefruit', lede: 'Egyptian grapefruit, part of our citrus range.' },
    { id: 'grapes', name: 'grapes', form: 'Grapes', lede: 'Egyptian grapes, one of the four crops we specialize in exporting.' },
    { id: 'strawberries', name: 'strawberries', form: 'Strawberries', lede: 'Egyptian strawberries, part of our fresh range.' },
    { id: 'pomegranate', name: 'pomegranates', form: 'Pomegranate', lede: 'Egyptian pomegranates, one of the four crops we specialize in exporting.' },
    { id: 'dates', name: 'dates', form: 'Dates', lede: 'Egyptian dates: Siwi and Medjool.' },
    { id: 'garlic', name: 'garlic', form: 'Garlic', lede: 'Egyptian garlic, part of our fresh range.' },
    { id: 'onions', name: 'onions', form: 'Onions', lede: 'Egyptian onions, one of the four crops we specialize in exporting.' },
    { id: 'potatoes', name: 'potatoes', form: 'Potatoes', lede: 'Egyptian potatoes, part of our fresh range.' },
    { id: 'sweetpotato', name: 'sweet potato', form: 'Sweet potato', lede: 'Egyptian sweet potato, part of our fresh range.' },
  ];
  const stage = $('.stage');
  const stageMedia = $('.stage__media');
  const cropLayers = CROPS.map((c) => makeLayer(stageMedia, MEDIA.crops[c.id]));
  const dockBtns = $$('.dock__btn');
  const word = $('.swap__word');
  const stageTag = $('[data-ai-tag]', stage);
  let cropIdx = 0, autoOn = !reduce, autoT = 0;
  viewWatch.observe(stage);

  dockBtns.forEach((b) => {
    const m = MEDIA.crops[b.dataset.crop];
    if (m && (m.thumb || m.img)) $('i', b).style.setProperty('--thumb', `url("${m.thumb || m.img}")`);
    else if (m && m.tint) $('i', b).style.setProperty('--thumb', `radial-gradient(circle at 35% 30%, #fff8, ${m.tint} 55%)`);
  });

  const setCrop = (i, animate = true) => {
    cropIdx = (i + CROPS.length) % CROPS.length;
    const c = CROPS[cropIdx];
    document.body.dataset.crop = c.id;
    dockBtns.forEach((b, k) => { b.setAttribute('aria-selected', k === cropIdx); b.tabIndex = k === cropIdx ? 0 : -1; });
    showLayer(cropLayers, cropIdx, inView.get(stage) !== false);
    $$('[data-crop-name]').forEach((n) => { n.textContent = c.name; });
    $('[data-crop-lede]').textContent = c.lede;
    const m = MEDIA.crops[c.id];
    stageTag.hidden = !(m && m.ai);
    if (animate && !reduce) {
      word.classList.remove('in'); word.classList.add('out');
      setTimeout(() => { word.textContent = c.name; word.classList.remove('out'); word.classList.add('in'); }, 260);
    } else word.textContent = c.name;
    autoT = 0;
  };
  dockBtns.forEach((b, k) => {
    b.addEventListener('click', () => { autoOn = false; setCrop(k); });
    b.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      e.preventDefault(); autoOn = false;
      setCrop(cropIdx + (e.key === 'ArrowRight' ? 1 : -1));
      dockBtns[cropIdx].focus();
    });
  });
  stage.addEventListener('viewchange', (e) => showLayer(cropLayers, cropIdx, e.detail));
  setCrop(0, false);

  // the light follows the pointer
  let lx = 68, ly = 42, tx = 68, ty = 42;
  stage.addEventListener('pointermove', (e) => {
    const r = stage.getBoundingClientRect();
    tx = ((e.clientX - r.left) / r.width) * 100; ty = ((e.clientY - r.top) / r.height) * 100;
  });
  stage.addEventListener('pointerleave', () => { tx = 68; ty = 42; });

  // "Ask for <crop>" carries the crop into the enquiry
  $('[data-enquire-crop]').addEventListener('click', () => pickRadio('crop', CROPS[cropIdx].form));

  /* ---------- 2 · journey ---------- */
  const STAGES = [
    { name: 'Planting', title: 'Planted on our own land', text: 'Pyramids owns 2,000 hectares of orange farms in Sharkia and Sinai. The farms have held GLOBALG.A.P. certification for many years across the total planted area, renewed every year.', facts: ['2,000 hectares', 'Sharkia · Sinai', 'GLOBALG.A.P.'] },
    { name: 'Harvesting', title: 'Up to 50,000 tons a year', text: 'Navel and Valencia oranges, all high quality and grown for export. Pyramids oranges are counted among the best Egyptian oranges.', facts: ['50,000 tons / year', 'Navel', 'Valencia'] },
    { name: 'Packaging', title: 'Two fully automatic lines', text: 'Our self-owned packing house in Abou Hammad, Sharkia covers 36,000 m². Its two lines sort, categorize, group, size and wax all types of citrus, up to 50,000 tons a season.', facts: ['36,000 m²', '50,000 tons / season', 'ISO 22000 · 14001 · 9001'] },
    { name: 'Storage', title: 'Kept cold on site', text: 'The packing house is equipped with cold stores with storage of 3,000 MT and a pre-cooling unit.', facts: ['7 cold stores', '3,000 MT', 'Pre-cooling unit'] },
    { name: 'Shipping', title: 'Traced all the way out', text: 'We run the ISO 22005 traceability program, giving full transparency across the food and feed supply chain, and ship in five export carton brands.', facts: ['ISO 22005', '5 carton brands', 'Global reach, local touch'] },
  ];
  const journey = $('.journey');
  const jLayers = STAGES.map((_, i) => makeLayer($('.journey__media'), MEDIA.journey[i]));
  const track = $('.track');
  const line = $('.track__line');
  const stops = $$('.track__stop');
  const panel = $('.journey__panel');
  const jTag = $('[data-ai-tag]', journey);
  let jp = 0, jStage = -1, jDrag = false;
  viewWatch.observe(journey);
  stops.forEach((s, i) => { s.style.left = `calc(1.4rem + (100% - 2.8rem) * ${i / 4})`; });

  const renderStage = (i) => {
    if (i === jStage) return;
    jStage = i;
    const s = STAGES[i];
    stops.forEach((b, k) => { b.classList.toggle('now', k === i); b.classList.toggle('done', k <= i); });
    track.setAttribute('aria-valuenow', i + 1); track.setAttribute('aria-valuetext', s.name);
    showLayer(jLayers, i, inView.get(journey) !== false);
    const m = MEDIA.journey[i];
    jTag.hidden = !(m && m.ai);
    const fill = () => {
      $('[data-j-n]').textContent = '0' + (i + 1);
      $('[data-j-title]').textContent = s.title;
      $('[data-j-text]').textContent = s.text;
      const ul = $('[data-j-facts]'); ul.textContent = '';
      s.facts.forEach((f) => { const li = document.createElement('li'); li.textContent = f; ul.appendChild(li); });
      panel.classList.remove('swap-out');
    };
    if (reduce) fill(); else { panel.classList.add('swap-out'); setTimeout(fill, 190); }
  };
  const setP = (p, snap) => {
    jp = clamp(p, 0, 1);
    track.classList.toggle('snap', !!snap);
    track.style.setProperty('--p', jp);
    journey.style.setProperty('--px', 35 + jp * 30 + '%');
    renderStage(Math.round(jp * 4));
  };
  const pFromEvent = (e) => { const r = line.getBoundingClientRect(); return (e.clientX - r.left) / r.width; };
  track.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    jDrag = true; track.setPointerCapture(e.pointerId); setP(pFromEvent(e), false);
  });
  track.addEventListener('pointermove', (e) => { if (jDrag) setP(pFromEvent(e), false); });
  const jEnd = () => { if (!jDrag) return; jDrag = false; setP(Math.round(jp * 4) / 4, true); };
  track.addEventListener('pointerup', jEnd);
  track.addEventListener('pointercancel', jEnd);
  track.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key];
    if (e.key === 'Home') { e.preventDefault(); setP(0, true); }
    else if (e.key === 'End') { e.preventDefault(); setP(1, true); }
    else if (d) { e.preventDefault(); setP((clamp(jStage + d, 0, 4)) / 4, true); }
  });
  journey.addEventListener('viewchange', (e) => showLayer(jLayers, jStage, e.detail));
  setP(0, false);

  /* ---------- 3b · destinations map ---------- */
  (() => {
    const sec = $('.dest'); if (!sec) return;
    const REGIONS = [
      ['Europe', [['Netherlands', 'NL', 52.2, 5.3], ['United Kingdom', 'GB', 53, -1.5], ['Spain', 'ES', 40.2, -3.7], ['Sweden', 'SE', 59.3, 16], ['Russia', 'RU', 55.7, 37.6], ['Denmark', 'DK', 56, 9.5], ['Finland', 'FI', 61.9, 25.7], ['Croatia', 'HR', 45.1, 15.5], ['Germany', 'DE', 51, 10], ['Ireland', 'IE', 53.3, -7.9], ['Poland', 'PL', 52, 19.4]]],
      ['Middle East', [['Bahrain', 'BH', 26.05, 50.55], ['Kuwait', 'KW', 29.3, 47.7], ['Oman', 'OM', 21.5, 56], ['Qatar', 'QA', 25.3, 51.2], ['Saudi Arabia', 'SA', 24, 45], ['United Arab Emirates', 'AE', 24, 54]]],
      ['Far East', [['India', 'IN', 21, 78], ['Bangladesh', 'BD', 23.7, 90.3], ['Malaysia', 'MY', 3.5, 102], ['Indonesia', 'ID', -2.5, 118], ['China', 'CN', 34, 104]]],
      ['North America', [['Canada', 'CA', 45.5, -75]]],
      ['Latin America', [['Brazil', 'BR', -14, -51], ['Argentina', 'AR', -34, -64], ['Uruguay', 'UY', -32.8, -56]]],
      ['Indian Ocean islands', [['Maldives', 'MV', 3.2, 73.2], ['Mauritius', 'MU', -20.3, 57.55], ['Mayotte', 'YT', -12.8, 45.15], ['Réunion', 'RE', -21.1, 55.5]]],
    ];
    const ALL = REGIONS.flatMap(([r, cs]) => cs.map(([name, iso, lat, lng]) => ({ name, iso, lat, lng, region: r })));
    $('[data-dest-total]').textContent = ALL.length;
    // Miller-style projection matching the jsvectormap "world" map (same maths as the export desk)
    const R = 6381372, RAD = Math.PI / 180, BB = [[-20004297.151525836, -12671671.123330014], [20026572.39474939, 6930392.025135122]], MW = 900, MH = 440.70631074413296, CM = 11.5;
    const proj = (lat, lng) => { if (lng < -180 + CM) lng += 360; const x = R * (lng - CM) * RAD, y = -R * Math.log(Math.tan((45 + .4 * lat) * RAD)) / .8; return [(x - BB[0][0]) / (BB[1][0] - BB[0][0]) * MW, (y - BB[0][1]) / (BB[1][1] - BB[0][1]) * MH]; };
    const NS = 'http://www.w3.org/2000/svg';
    const mk = (tag, attrs, parent) => { const e = document.createElementNS(NS, tag); for (const k in attrs) { if (k === 'style') e.style.cssText = attrs[k]; else e.setAttribute(k, attrs[k]); } parent && parent.appendChild(e); return e; };
    const svg = $('[data-dest-svg]'), gLand = $('[data-dest-land]'), gArcs = $('[data-dest-arcs]'), gPins = $('[data-dest-pins]');
    const tip = $('[data-dest-tip]'), list = $('[data-dest-list]'), regBox = $('[data-dest-regions]');
    const home = proj(30.6, 31.6);
    const byIso = {};
    let region = '', hot = '';

    ALL.forEach((c, i) => {
      const p = proj(c.lat, c.lng), mx = (home[0] + p[0]) / 2, my = (home[1] + p[1]) / 2 - Math.hypot(p[0] - home[0], p[1] - home[1]) * 0.22;
      const d = `M${home[0].toFixed(1)} ${home[1].toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
      c.arc = mk('path', { d, class: 'dest__arc' }, gArcs);
      c.run = mk('path', { d, class: 'dest__arc dest__arc--run', style: `animation-delay:${(-i * 0.37).toFixed(2)}s` }, gArcs);
      c.pin = mk('circle', { cx: p[0].toFixed(1), cy: p[1].toFixed(1), r: 3.6, class: 'dest__pin', tabindex: 0, role: 'button', 'aria-label': `${c.name}, ${c.region}` }, gPins);
      c.xy = p; byIso[c.iso] = c;
    });
    mk('circle', { cx: home[0], cy: home[1], r: 5, class: 'dest__home' }, gPins);
    mk('text', { x: home[0] + 8, y: home[1] + 13, class: 'dest__homelab' }, gPins).textContent = 'Sharkia, Egypt';

    const showTip = (c) => {
      const r = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
      tip.innerHTML = `<b>${c.name}</b><span>${c.region}</span>`;
      tip.style.left = ((c.xy[0] - vb.x) / vb.width * r.width) + 'px';
      tip.style.top = ((c.xy[1] - vb.y) / vb.height * r.height) + 'px';
      tip.hidden = false;
    };
    const paint = () => {
      ALL.forEach((c) => {
        const on = !region || c.region === region, h = hot === c.iso;
        c.arc.classList.toggle('off', !on); c.run.classList.toggle('off', !on);
        c.pin.classList.toggle('off', !on); c.pin.classList.toggle('hot', h);
        if (c.land) { c.land.classList.toggle('on', on); c.land.classList.toggle('hot', h); }
      });
      $$('button', regBox).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.r === region)));
      $$('li', list).forEach((li) => li.classList.toggle('hot', li.dataset.iso === hot));
      const c = byIso[hot]; if (c) showTip(c); else tip.hidden = true;
    };
    const setHot = (iso) => { hot = iso; paint(); };
    const renderList = () => {
      list.innerHTML = '';
      REGIONS.filter(([r]) => !region || r === region).forEach(([r, cs]) => {
        cs.forEach(([name, iso]) => {
          const li = document.createElement('li'); li.dataset.iso = iso;
          li.innerHTML = `<button type="button">${name}</button>`;
          const b = li.firstChild;
          b.addEventListener('pointerenter', () => setHot(iso)); b.addEventListener('focus', () => setHot(iso));
          b.addEventListener('pointerleave', () => setHot('')); b.addEventListener('blur', () => setHot(''));
          list.appendChild(li);
        });
      });
    };
    const chip = (label, r, n) => {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.r = r; b.className = 'dest__chip';
      b.innerHTML = `${label} <span>${n}</span>`;
      b.addEventListener('click', () => { region = region === r ? '' : r; hot = ''; renderList(); paint(); });
      regBox.appendChild(b);
    };
    chip('All', '', ALL.length);
    REGIONS.forEach(([r, cs]) => chip(r, r, cs.length));
    ALL.forEach((c) => {
      c.pin.addEventListener('pointerenter', () => setHot(c.iso)); c.pin.addEventListener('focus', () => setHot(c.iso));
      c.pin.addEventListener('pointerleave', () => setHot('')); c.pin.addEventListener('blur', () => setHot(''));
      c.pin.addEventListener('click', () => { region = c.region; renderList(); setHot(c.iso); });
      c.pin.addEventListener('keydown', (e) => { if (e.key === 'Enter') { region = c.region; renderList(); setHot(c.iso); } });
    });
    renderList(); paint();

    // country shapes: loaded when the section comes near, from the self-hosted jsvectormap "world" file (MIT licence)
    const drawLand = () => {
      const W = window.__WORLD; if (!W || !W.paths) return;
      for (const k in W.paths) {
        if (k === 'AQ') continue;
        const c = byIso[k], el = mk('path', { d: W.paths[k].path, class: 'dest__land' + (c ? ' dest__land--to' : '') }, gLand);
        if (c) {
          c.land = el;
          el.addEventListener('pointerenter', () => setHot(k)); el.addEventListener('pointerleave', () => setHot(''));
          el.addEventListener('click', () => { region = c.region; renderList(); setHot(k); });
        }
      }
      paint();
    };
    const lazy = new IntersectionObserver((es) => {
      if (!es.some((e) => e.isIntersecting)) return;
      lazy.disconnect();
      const s = document.createElement('script');
      s.src = 'vendor/jsvectormap-world-1.5.3.js';
      s.async = true;
      s.onload = drawLand; s.onerror = () => sec.classList.add('dest--noland');
      document.head.appendChild(s);
    }, { rootMargin: '600px 0px' });
    lazy.observe(sec);
  })();

  /* ---------- 3 · harvest calendar dial ---------- */
  // Each entry is one ring on the dial. Months are 0 = January; a season may wrap past December.
  const SEASONS = [
    { crop: 'oranges', name: 'Navel oranges', from: 11, to: 0, color: '#FF8A1F' },
    { crop: 'oranges', name: 'Valencia oranges', from: 0, to: 5, color: '#F6C544' },
    { crop: 'mandarins', name: 'Mandarins', from: 10, to: 2, color: '#E8590C' },
    { crop: 'grapefruit', name: 'Grapefruit', from: 10, to: 0, color: '#F7836B' },
    { crop: 'lemons', name: 'Lemons', from: 9, to: 2, color: '#E0BD12' },
    { crop: 'grapes', name: 'Grapes', from: 4, to: 6, color: '#93B628' },
    { crop: 'strawberries', name: 'Strawberries', from: 11, to: 3, color: '#EE3B4A' },
    { crop: 'pomegranate', name: 'Pomegranates', from: 8, to: 10, color: '#A51F3A' },
    { crop: 'dates', name: 'Dates', from: 8, to: 10, color: '#9C5A2C' },
    { crop: 'garlic', name: 'Garlic', from: 1, to: 3, color: '#B3A07A' },
    { crop: 'onions', name: 'Onions', from: 3, to: 8, color: '#A3306C' },
    { crop: 'potatoes', name: 'Potatoes', from: 3, to: 8, color: '#D4A853' },
    { crop: 'sweetpotato', name: 'Sweet potato', from: 7, to: 1, color: '#E2678F' },
  ];
  const SEASON_CROPS = [
    ['all', 'All crops'], ['oranges', 'Oranges'], ['mandarins', 'Mandarins'], ['grapefruit', 'Grapefruit'], ['lemons', 'Lemons'],
    ['grapes', 'Grapes'], ['strawberries', 'Strawberries'], ['pomegranate', 'Pomegranate'], ['dates', 'Dates'],
    ['garlic', 'Garlic'], ['onions', 'Onions'], ['potatoes', 'Potatoes'], ['sweetpotato', 'Sweet potato'],
  ];
  const inSeason = (s, i) => (s.from <= s.to ? i >= s.from && i <= s.to : i >= s.from || i <= s.to);
  const range = (s) => `${MONTHS[s.from].slice(0, 3)} to ${MONTHS[s.to].slice(0, 3)}`;
  const dial = $('.dial');
  const labels = $('.dial__labels');
  const arcsG = $('.dial__arcs');
  const monthBtns = [], cropBtns = [];
  const NS = 'http://www.w3.org/2000/svg';
  const polar = (r, deg) => { const a = (deg - 90) * Math.PI / 180; return [200 + r * Math.cos(a), 200 + r * Math.sin(a)]; };
  const arc = (r, a0, a1) => { const [x0, y0] = polar(r, a0), [x1, y1] = polar(r, a1); return `M${x0.toFixed(1)} ${y0.toFixed(1)}A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`; };
  // one ring per season, outermost first
  const ringArcs = SEASONS.map((s, k) => {
    const r = 154 - k * 7;
    const to = s.to < s.from ? s.to + 12 : s.to;
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('class', 'dial__arc');
    p.setAttribute('d', arc(r, s.from * 30 - 12, to * 30 + 12));
    p.style.stroke = s.color;
    arcsG.appendChild(p);
    return p;
  });
  MONTHS.forEach((m, i) => {
    const t = document.createElementNS(NS, 'text');
    const [x, y] = polar(184, i * 30);
    t.setAttribute('x', x.toFixed(1)); t.setAttribute('y', y.toFixed(1));
    t.textContent = m.slice(0, 3).toUpperCase();
    t.addEventListener('click', () => setMonth(i));
    labels.appendChild(t);
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = m.slice(0, 3); b.setAttribute('aria-label', m);
    b.addEventListener('click', () => setMonth(i));
    $('.season__months').appendChild(b); monthBtns.push(b);
  });
  let month = -1, handA = 0, sCrop = 'all';
  SEASON_CROPS.forEach(([id, label]) => {
    const b = document.createElement('button');
    b.type = 'button';
    const first = SEASONS.find((s) => s.crop === id);
    if (first) { const dot = document.createElement('i'); dot.style.setProperty('--c', first.color); b.appendChild(dot); }
    b.appendChild(document.createTextNode(label));
    b.addEventListener('click', () => { sCrop = id; renderSeason(); });
    $('[data-s-crops]').appendChild(b); cropBtns.push([id, b]);
  });
  const renderSeason = () => {
    const i = month;
    const mine = SEASONS.filter((s) => sCrop === 'all' || s.crop === sCrop);
    cropBtns.forEach(([id, b]) => b.setAttribute('aria-pressed', id === sCrop));
    ringArcs.forEach((p, k) => {
      const s = SEASONS[k], pick = sCrop === 'all' || s.crop === sCrop;
      p.classList.toggle('dim', !pick);
      p.classList.toggle('sel', pick && sCrop !== 'all');
    });
    const ul = $('[data-s-list]');
    ul.classList.toggle('all', sCrop === 'all');
    ul.textContent = '';
    mine.forEach((s) => {
      const li = document.createElement('li');
      li.className = inSeason(s, i) ? 'on' : '';
      const dot = document.createElement('i'); dot.style.setProperty('--c', s.color);
      const span = document.createElement('span'); span.textContent = range(s);
      li.append(dot, document.createTextNode(s.name), span);
      ul.appendChild(li);
    });
    const now = mine.filter((s) => inSeason(s, i));
    const cropsNow = [...new Set(now.map((s) => s.crop))].length;
    let count, note;
    if (sCrop === 'all') {
      const total = new Set(SEASONS.map((s) => s.crop)).size;
      count = cropsNow ? `${cropsNow} ${cropsNow === 1 ? 'crop' : 'crops'}` : 'Off season';
      note = cropsNow ? `${cropsNow} of our ${total} crops are shipping in ${MONTHS[i]}.` : `Nothing is in season in ${MONTHS[i]}.`;
    } else if (sCrop === 'oranges') {
      count = now.length === 2 ? '2 varieties' : now.length ? '1 variety' : 'Off season';
      note = now.length === 2 ? 'Both varieties are shipping.' : now.length ? `${now[0].name} are shipping.` : 'Between orange seasons. Ask us about our other crops.';
    } else {
      const s = mine[0];
      count = now.length ? 'In season' : 'Off season';
      note = now.length ? `${s.name} ${s.name.endsWith('s') ? 'are' : 'is'} shipping in ${MONTHS[i]}.` : `${s.name} ${s.name.endsWith('s') ? 'ship' : 'ships'} from ${MONTHS[s.from]} to ${MONTHS[s.to]}.`;
    }
    $('[data-s-count]').textContent = count;
    $('[data-s-note]').textContent = note;
  };
  const readMonth = (i) => {
    if (i === month) return;
    month = i;
    $('[data-s-month]').textContent = MONTHS[i];
    $('[data-s-short]').textContent = MONTHS[i].slice(0, 3).toUpperCase();
    $$('text', labels).forEach((t, k) => t.classList.toggle('now', k === i));
    monthBtns.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    renderSeason();
  };
  const setMonth = (i) => {
    const target = i * 30;
    handA += ((target - (handA % 360) + 540) % 360) - 180;   // shortest way round
    dial.style.setProperty('--a', handA + 'deg');
    readMonth(i);
  };
  const dialAngle = (e) => {
    const r = dial.getBoundingClientRect();
    return (Math.atan2(e.clientX - (r.left + r.width / 2), -(e.clientY - (r.top + r.height / 2))) * 180 / Math.PI + 360) % 360;
  };
  let dDrag = false;
  dial.addEventListener('pointerdown', (e) => { dDrag = true; dial.setPointerCapture(e.pointerId); dial.classList.add('dragging'); dMove(e); });
  const dMove = (e) => {
    if (!dDrag) return;
    const a = dialAngle(e);
    handA = a; dial.style.setProperty('--a', a + 'deg');
    readMonth(Math.round(a / 30) % 12);
  };
  dial.addEventListener('pointermove', dMove);
  const dEnd = () => { if (!dDrag) return; dDrag = false; dial.classList.remove('dragging'); setMonth(month); };
  dial.addEventListener('pointerup', dEnd);
  dial.addEventListener('pointercancel', dEnd);
  setMonth(new Date().getMonth());

  /* ---------- 4 · carton carousel ---------- */
  const spin = $('.spin');
  const cards = $$('.spin__card');
  let sa = 0, sDrag = false, sx = 0, sa0 = 0, sv = 0, sLast = 0, sMoved = false;
  const front = () => ((Math.round(-sa / 72) % 5) + 5) % 5;
  const renderSpin = (snap) => {
    spin.classList.toggle('snap', !!snap);
    const pos = -sa / 72, f = front();
    cards.forEach((c, i) => {
      let d = (((i - pos) % 5) + 5) % 5; if (d > 2.5) d -= 5;   // signed distance from the front
      const ad = Math.abs(d);
      c.style.transform = `translateX(${d * 60}%) translateZ(${-ad * 260}px) rotateY(${-d * 36}deg)`;
      c.style.zIndex = 10 - Math.round(ad * 2);
      c.style.opacity = ad > 1.6 ? 0 : 1;
      c.classList.toggle('front', i === f);
    });
    $$('[data-c-name]').forEach((n) => { n.textContent = cards[f].dataset.name; });
    $('[data-c-line]').textContent = cards[f].dataset.line;
  };
  const snapSpin = (target) => { sa = Math.round(target / 72) * 72; renderSpin(true); };
  spin.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    sDrag = true; sMoved = false; sx = sLast = e.clientX; sa0 = sa; sv = 0; spin.setPointerCapture(e.pointerId);
  });
  spin.addEventListener('pointermove', (e) => {
    if (!sDrag) return;
    if (Math.abs(e.clientX - sx) > 4) sMoved = true;
    sv = e.clientX - sLast; sLast = e.clientX;
    sa = sa0 + (e.clientX - sx) * 0.32; renderSpin(false);
  });
  const sEnd = () => { if (!sDrag) return; sDrag = false; snapSpin(sa + clamp(sv, -40, 40) * 2.4); };
  spin.addEventListener('pointerup', sEnd);
  spin.addEventListener('pointercancel', sEnd);
  spin.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); snapSpin(sa - 72); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); snapSpin(sa + 72); }
  });
  $$('[data-spin]').forEach((b) => b.addEventListener('click', () => snapSpin(sa - 72 * +b.dataset.spin)));
  $('[data-c-pick]').addEventListener('click', () => { pickRadio('crop', 'Oranges'); pickRadio('brand', cards[front()].dataset.name); });
  renderSpin(false);

  /* ---------- 5 · flip cards + accordion ---------- */
  $$('.flip').forEach((f) => f.addEventListener('click', () => f.setAttribute('aria-pressed', f.getAttribute('aria-pressed') !== 'true')));
  const accs = $$('.acc');
  accs.forEach((a) => a.addEventListener('click', () => {
    const open = a.getAttribute('aria-expanded') === 'true';
    accs.forEach((o) => { o.setAttribute('aria-expanded', 'false'); o.nextElementSibling.hidden = true; });
    if (!open) { a.setAttribute('aria-expanded', 'true'); a.nextElementSibling.hidden = false; }
  }));

  /* ---------- 6 · enquiry builder ---------- */
  const form = $('.builder');
  const monthChips = $('[data-group="month"]');
  ['Flexible', ...MONTHS].forEach((m, i) => {
    const l = document.createElement('label');
    const inp = document.createElement('input'); inp.type = 'radio'; inp.name = 'month'; inp.value = m; inp.checked = i === 0;
    const s = document.createElement('span'); s.textContent = i === 0 ? m : m.slice(0, 3);
    if (i > 0) inp.setAttribute('aria-label', m);
    l.append(inp, s); monthChips.appendChild(l);
  });
  function pickRadio(name, value) {
    const r = $$(`input[name="${name}"]`, form).find((x) => x.value === value);
    if (r) { r.checked = true; writeLetter(); }
  }
  const val = (name) => { const el = form.elements[name]; return (el && el.value || '').trim(); };
  function writeLetter() {
    const crop = val('crop'), citrus = crop === 'Oranges';
    $('[data-citrus-only]').disabled = !citrus;
    const rows = [['Product', crop]];
    if (citrus) rows.push(['Carton brand', val('brand')]);
    rows.push(['Shipping month', val('month')], ['Volume', val('volume') || 'to be confirmed'], ['Destination', val('destination') || 'to be confirmed']);
    const who = val('who');
    const subject = `Enquiry: ${crop}${val('month') !== 'Flexible' ? ', ' + val('month') : ''}`;
    const body = $('[data-l-body]'); body.textContent = '';
    const add = (t) => body.appendChild(document.createTextNode(t));
    add('Hello Pyramids Agro Industries,\n\nI would like a quotation for the following:\n\n');
    rows.forEach(([k, v]) => { add(k + ': '); const m = document.createElement('mark'); m.textContent = v; body.appendChild(m); add('\n'); });
    add('\nPlease send prices, specifications and availability.\n\nThank you' + (who ? ',\n' + who : '.'));
    $('[data-l-subject]').textContent = subject;
    $('[data-l-mail]').href = `mailto:pai@mpg-eg.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body.textContent)}`;
  }
  form.addEventListener('input', writeLetter);
  form.addEventListener('submit', (e) => e.preventDefault());
  $('[data-l-copy]').addEventListener('click', async (e) => {
    const b = e.currentTarget, text = `Subject: ${$('[data-l-subject]').textContent}\n\n${$('[data-l-body]').textContent}`;
    try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; }
    catch { b.textContent = 'Select the text to copy'; }
    setTimeout(() => { b.textContent = 'Copy text'; }, 1800);
  });
  writeLetter();

  /* ---------- 8 · orange playground ---------- */
  const play = $('.play');
  const cv = $('.play__canvas');
  const ctx = cv.getContext('2d');
  const balls = [];
  let W = 0, H = 0, dpr = 1, playing = false, held = null, hx = 0, hy = 0, lastT = 0, seeded = false;
  const sprite = document.createElement('canvas'); sprite.width = sprite.height = 160;
  (() => {
    const s = sprite.getContext('2d');
    const g = s.createRadialGradient(54, 46, 4, 80, 80, 80);
    g.addColorStop(0, '#FFD896'); g.addColorStop(.3, '#FF9E33'); g.addColorStop(.8, '#E2620C'); g.addColorStop(1, '#9A3900');
    s.fillStyle = g; s.beginPath(); s.arc(80, 80, 78, 0, 7); s.fill();
    s.fillStyle = 'rgba(120,45,0,.25)';
    for (let i = 0; i < 70; i++) { const a = i * 2.4, r = 12 + (i * 37 % 60); s.beginPath(); s.arc(80 + Math.cos(a) * r, 80 + Math.sin(a) * r, 1.3, 0, 7); s.fill(); }
    s.fillStyle = '#2E5B2A'; s.beginPath(); s.ellipse(80, 14, 9, 6, 0, 0, 7); s.fill();
  })();
  const sizeCanvas = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    W = play.clientWidth; H = play.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    if (!playing) draw();
  };
  const addBalls = (n) => {
    for (let i = 0; i < n && balls.length < 44; i++) {
      const r = clamp(W * 0.035, 22, 54) * (0.75 + Math.random() * 0.6);
      balls.push({ x: r + Math.random() * (W - 2 * r), y: -r - Math.random() * H * 0.6, vx: (Math.random() - .5) * 300, vy: Math.random() * 200, r, a: Math.random() * 6, va: (Math.random() - .5) * 4 });
    }
  };
  const step = (dt) => {
    for (const b of balls) {
      if (b === held) { b.vx = (hx - b.x) / dt * 0.35; b.vy = (hy - b.y) / dt * 0.35; b.x = hx; b.y = hy; continue; }
      b.vy += 1900 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.va * dt;
      if (b.y + b.r > H) { b.y = H - b.r; b.vy *= -0.5; b.vx *= 0.985; b.va = b.vx / b.r; if (Math.abs(b.vy) < 40) b.vy = 0; }
      if (b.x - b.r < 0) { b.x = b.r; b.vx *= -0.6; }
      if (b.x + b.r > W) { b.x = W - b.r; b.vx *= -0.6; }
    }
    for (let i = 0; i < balls.length; i++) for (let j = i + 1; j < balls.length; j++) {
      const a = balls[i], b = balls[j], dx = b.x - a.x, dy = b.y - a.y, min = a.r + b.r, d2 = dx * dx + dy * dy;
      if (d2 >= min * min || d2 === 0) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, over = (min - d) / 2;
      if (a !== held) { a.x -= nx * over; a.y -= ny * over; }
      if (b !== held) { b.x += nx * over; b.y += ny * over; }
      const rel = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rel < 0) { const imp = rel * 0.8; if (a !== held) { a.vx += nx * imp; a.vy += ny * imp; } if (b !== held) { b.vx -= nx * imp; b.vy -= ny * imp; } }
    }
  };
  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (const b of balls) {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a);
      ctx.drawImage(sprite, -b.r, -b.r, b.r * 2, b.r * 2);
      ctx.restore();
    }
  }
  const loop = (t) => {
    if (!playing) return;
    const dt = Math.min((t - lastT) / 1000 || 0.016, 0.1); lastT = t;
    const n = Math.ceil(dt / 0.008);            // small fixed-ish substeps keep the pile stable at any frame rate
    for (let i = 0; i < n; i++) step(dt / n);
    draw();
    requestAnimationFrame(loop);
  };
  const pt = (e) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  cv.addEventListener('pointerdown', (e) => {
    const [x, y] = pt(e);
    held = [...balls].reverse().find((b) => (b.x - x) ** 2 + (b.y - y) ** 2 < (b.r * 1.15) ** 2) || null;
    if (held) { hx = x; hy = y; cv.setPointerCapture(e.pointerId); e.preventDefault(); }
  });
  cv.addEventListener('pointermove', (e) => { if (held) [hx, hy] = pt(e); });
  const drop = () => { held = null; };
  cv.addEventListener('pointerup', drop);
  cv.addEventListener('pointercancel', drop);
  $('[data-drop]').addEventListener('click', () => { addBalls(7); if (reduce) settle(); });
  const settle = () => { for (let i = 0; i < 400; i++) step(0.016); draw(); };
  viewWatch.observe(play);
  play.addEventListener('viewchange', (e) => {
    if (e.detail && !seeded) { seeded = true; sizeCanvas(); addBalls(14); if (reduce) settle(); }
    if (reduce) return;
    if (e.detail && !playing) { playing = true; lastT = performance.now(); requestAnimationFrame(loop); }
    if (!e.detail) playing = false;
  });
  addEventListener('resize', sizeCanvas);
  sizeCanvas();

  /* ---------- chrome: bar, dots, reveal, cursor ---------- */
  const bar = $('.bar');
  const onScroll = () => bar.classList.toggle('solid', scrollY > 30);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  const links = [...$$('.dots a'), ...$$('.bar__nav a')];
  const spy = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    links.forEach((a) => a.classList.toggle('now', a.getAttribute('href') === '#' + e.target.id));
  }), { rootMargin: '-45% 0px -45% 0px' });
  $$('main > section[id], footer[id]').forEach((s) => spy.observe(s));

  const rv = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { threshold: 0.12 });
  $$('.journey__head > *, .season__text > *, .dial, .dest__head > *, .dest__wrap, .cartons__head > *, .spin, .quality > header > *, .flips li, .iqf, .enquiry > header > *, .builder fieldset, .letter, .group__chair, .group__body > *, .play__body > *').forEach((el) => {
    const sibs = [...el.parentElement.children];
    el.style.setProperty('--d', Math.min(sibs.indexOf(el), 6) * 0.07 + 's');
    el.classList.add('rv'); rv.observe(el);
  });

  if (fine) {
    const cur = $('.cursor');
    let cx = 0, cy = 0, px = 0, py = 0;
    addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; cur.classList.add('on'); }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.remove('on'));
    document.addEventListener('pointerover', (e) => {
      const t = e.target;
      cur.classList.toggle('grab', !!t.closest('.track, .dial, .spin, .play__canvas'));
      cur.classList.toggle('hot', !!t.closest('a, button, label, .dial__labels text'));
    });
    const follow = () => { cx += (px - cx) * 0.22; cy += (py - cy) * 0.22; cur.style.transform = `translate(${cx}px, ${cy}px)`; requestAnimationFrame(follow); };
    follow();
  }

  // one loop for the stage light and the auto-advance ring
  let prev = performance.now();
  const tick = (t) => {
    const dt = t - prev; prev = t;
    lx += (tx - lx) * 0.08; ly += (ty - ly) * 0.08;
    stage.style.setProperty('--mx', lx.toFixed(2) + '%'); stage.style.setProperty('--my', ly.toFixed(2) + '%');
    if (autoOn && inView.get(stage) !== false && !document.hidden) {
      autoT += dt;
      $('i', dockBtns[cropIdx]).style.setProperty('--t', Math.min(autoT / 6500, 1) + 'turn');
      if (autoT >= 6500) setCrop(cropIdx + 1);
    } else if (!autoOn) $('i', dockBtns[cropIdx]).style.setProperty('--t', '0turn');
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();

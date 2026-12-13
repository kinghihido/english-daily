/* WORDCRAFT shared runtime: progress store, dictionary lookup, popover, TTS, reveal */
window.WC = (function () {
  const KEY = 'wordcraft.v1';

  function loadProgress() {
    try { return JSON.parse(localStorage.getItem(KEY)) || { units: {}, lastUnit: 0 }; }
    catch (e) { return { units: {}, lastUnit: 0 }; }
  }
  function saveProgress(p) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch (e) {} }
  function unitState(n) { const p = loadProgress(); return p.units[n] || {}; }
  function setUnitState(n, patch) {
    const p = loadProgress();
    p.units[n] = Object.assign({}, p.units[n], patch);
    p.lastUnit = n;
    saveProgress(p);
    return p.units[n];
  }

  /* ---- dictionary ---- */
  let dictPromise = null;
  function loadDict() {
    if (!dictPromise) {
      dictPromise = fetch('data/dict.json').then(r => r.json()).catch(() => ({}));
    }
    return dictPromise;
  }

  function candidates(raw) {
    const w = raw.toLowerCase().replace(/^[^a-z']+|[^a-z']+$/g, '');
    const c = new Set([w]);
    if (w.endsWith('ies')) c.add(w.slice(0, -3) + 'y');
    if (w.endsWith('ves')) { c.add(w.slice(0, -3) + 'f'); c.add(w.slice(0, -3) + 'fe'); }
    if (w.endsWith('es')) c.add(w.slice(0, -2));
    if (w.endsWith('s') && !w.endsWith('ss')) c.add(w.slice(0, -1));
    if (w.endsWith('ied')) c.add(w.slice(0, -3) + 'y');
    if (w.endsWith('ed')) {
      c.add(w.slice(0, -2)); c.add(w.slice(0, -1));
      if (w.length > 4 && w[w.length - 3] === w[w.length - 4]) c.add(w.slice(0, -3));
    }
    if (w.endsWith('ing')) {
      c.add(w.slice(0, -3)); c.add(w.slice(0, -3) + 'e');
      if (w.length > 5 && w[w.length - 4] === w[w.length - 5]) c.add(w.slice(0, -4));
    }
    if (w.endsWith('er')) { c.add(w.slice(0, -2)); c.add(w.slice(0, -1)); }
    if (w.endsWith('est')) { c.add(w.slice(0, -3)); c.add(w.slice(0, -2)); }
    if (w.endsWith('ly')) c.add(w.slice(0, -2));
    return c;
  }

  /* localMap: lowercase word -> entry from current unit's wordlist */
  function lookup(raw, localMap, dict) {
    for (const c of candidates(raw)) {
      if (localMap && localMap[c]) return Object.assign({ local: true }, localMap[c]);
    }
    for (const c of candidates(raw)) {
      if (dict && dict[c]) return Object.assign({ local: false }, dict[c]);
    }
    return null;
  }

  /* ---- HTML helpers ---- */
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* render docx runs -> HTML; bold words become clickable .tw, footnotes sup.fn */
  function renderRuns(runs, footnotes) {
    let html = '';
    for (const r of runs) {
      if (r.fn !== undefined) {
        const f = footnotes && footnotes[String(r.fn)];
        if (f) html += '<sup class="fn" data-fn="' + r.fn + '" tabindex="0" role="button" aria-label="注释 ' + f.num + '">' + f.num + '</sup>';
        continue;
      }
      let t = r.t;
      if (!t) continue;
      if (r.b) {
        const m = t.match(/^(\s*)([\s\S]*?)(\s*)$/);
        const lead = m[1], core = m[2], trail = m[3];
        if (core) {
          html += esc(lead) + '<b class="tw" data-w="' + esc(core) + '" tabindex="0" role="button">' + esc(core).replace(/\n/g, '<br>') + '</b>' + esc(trail);
        } else html += esc(t);
      } else {
        html += esc(t).replace(/\n/g, '<br>');
      }
    }
    return html;
  }

  /* ---- popover ---- */
  let popEl = null, popAnchor = null;
  function ensurePop() {
    if (popEl) return popEl;
    popEl = document.createElement('div');
    popEl.className = 'pop';
    popEl.setAttribute('role', 'dialog');
    document.body.appendChild(popEl);
    document.addEventListener('pointerdown', function (e) {
      if (popEl.classList.contains('show') && !popEl.contains(e.target) && !(popAnchor && popAnchor.contains(e.target))) hidePop();
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') hidePop(); });
    window.addEventListener('scroll', function () { if (popEl.classList.contains('show')) positionPop(); }, { passive: true });
    window.addEventListener('resize', hidePop);
    return popEl;
  }
  function positionPop() {
    if (!popEl || !popAnchor || !popAnchor.isConnected) { hidePop(); return; }
    const r = popAnchor.getBoundingClientRect();
    const pw = popEl.offsetWidth, ph = popEl.offsetHeight;
    let x = r.left + r.width / 2 - pw / 2;
    x = Math.max(10, Math.min(x, window.innerWidth - pw - 10));
    let y = r.bottom + 10;
    if (y + ph > window.innerHeight - 10) y = r.top - ph - 10;
    if (y < 10) y = Math.max(10, Math.min(r.bottom + 10, window.innerHeight - ph - 10));
    popEl.style.left = x + 'px';
    popEl.style.top = y + 'px';
  }
  function showPop(anchor, html, isFn) {
    const el = ensurePop();
    popAnchor = anchor;
    el.className = 'pop' + (isFn ? ' fn-pop' : '');
    el.innerHTML = html;
    el.classList.add('show');
    positionPop();
    const spk = el.querySelector('.p-spk');
    if (spk) spk.addEventListener('click', function () { speak(spk.dataset.w); });
    const closer = el.querySelector('.p-close');
    if (closer) closer.addEventListener('click', hidePop);
  }
  function hidePop() { if (popEl) { popEl.classList.remove('show'); popAnchor = null; } }

  function wordPopHTML(entry, clicked) {
    const units = (entry.units || []).filter(n => n > 0);
    const unitLinks = units.slice(0, 4).map(n => '<a href="unit-' + String(n).padStart(2, '0') + '.html">U' + n + '</a>').join(' · ');
    return '<button class="p-close" aria-label="关闭">✕</button>' +
      '<div class="p-head"><span class="p-word">' + esc(entry.w || clicked) + '</span>' +
      (entry.ph ? '<span class="p-ph">' + esc(entry.ph) + '</span>' : '') + '</div>' +
      '<div class="p-body">' + (entry.pos ? '<span class="p-pos">' + esc(entry.pos) + '</span>' : '') +
      '<div class="p-zh">' + esc(entry.zh || '（未收录）') + '</div></div>' +
      '<div class="p-foot"><button class="p-spk" data-w="' + esc(entry.w || clicked) + '">🔊 朗读</button>' +
      (unitLinks ? '<span class="p-units">见于 ' + unitLinks + '</span>' : '') + '</div>';
  }

  /* ---- TTS ---- */
  let voice = null;
  function pickVoice() {
    if (!('speechSynthesis' in window)) return null;
    const vs = speechSynthesis.getVoices();
    voice = vs.find(v => /en[-_]GB/i.test(v.lang) && /female|google|natural/i.test(v.name)) ||
            vs.find(v => /en[-_]GB/i.test(v.lang)) ||
            vs.find(v => /^en/i.test(v.lang)) || null;
    return voice;
  }
  if ('speechSynthesis' in window) {
    pickVoice();
    speechSynthesis.onvoiceschanged = pickVoice;
  }
  function speak(word) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.lang = 'en-GB'; u.rate = 0.88;
    if (voice || pickVoice()) u.voice = voice;
    speechSynthesis.speak(u);
  }

  /* ---- reveal on scroll (fail-safe: never leave content hidden) ---- */
  function reveal(root) {
    const els = Array.from((root || document).querySelectorAll('.rv:not(.in)'));
    if (!els.length) return;
    const revealAll = () => els.forEach(e => e.classList.add('in'));
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // If the page isn't actually being painted (background tab, print, headless)
    // or motion is reduced or IO is missing, show everything right away.
    if (!('IntersectionObserver' in window) || reduced || document.visibilityState === 'hidden') { revealAll(); return; }
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -6% 0px' });
    els.forEach(e => io.observe(e));
    // Safety net: if IO never fires for some element, don't leave it invisible.
    setTimeout(function () { els.forEach(e => e.classList.add('in')); io.disconnect(); }, 2500);
    // When a backgrounded page becomes visible, ensure anything still hidden shows.
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') setTimeout(revealAll, 60);
    }, { once: true });
  }

  /* ---- scrollspy ---- */
  function scrollspy(links) {
    const map = {};
    links.forEach(a => { const id = a.getAttribute('href').slice(1); const s = document.getElementById(id); if (s) map[id] = a; });
    function update() {
      const y = window.scrollY + 140;
      let cur = null;
      for (const id in map) {
        const s = document.getElementById(id);
        if (s && s.offsetTop <= y) cur = id;
      }
      links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === '#' + cur));
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
  }

  const ZH_TITLES = ['物质世界','生机之城','金钱与市场','身体与健康','心智与情绪','法律与秩序','自然世界','食物与农业','旅行与探索','战争与和平','艺术与工艺','音乐与表演','文字与故事','新闻与媒体','实验室科学','太空与宇宙','数字时代','工作与职业','教育与学习','家庭与社会','罪案与谜团','体育与竞技','天气与气候','海洋与船只','建筑与工程','时尚与外表','信仰与仪式','权力与政治','时间与变迁','人类的故事'];
  const SEC_ZH = { A: '新闻报道', B: '科普特稿', C: '经典叙事', D: '原创歌词', E: '词族图谱' };

  return { loadProgress, saveProgress, unitState, setUnitState, loadDict, candidates, lookup, esc, renderRuns, showPop, hidePop, wordPopHTML, speak, reveal, scrollspy, ZH_TITLES, SEC_ZH };
})();
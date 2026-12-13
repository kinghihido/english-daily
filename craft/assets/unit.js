/* WORDCRAFT unit page renderer */
(function () {
  const U = window.UNIT_DATA;
  const n = U.n;
  const pad = String(n).padStart(2, '0');
  const localMap = {};
  U.wordlist.forEach(e => { localMap[e.w.toLowerCase()] = e; });
  let dict = {};
  const R = (runs) => WC.renderRuns(runs, U.footnotes);

  document.title = 'Unit ' + n + ' · ' + U.title + ' — WORDCRAFT 词匠';

  /* header unit switcher */
  const sel = document.getElementById('unitSelect');
  WC.ZH_TITLES.forEach((zh, i) => {
    const o = document.createElement('option');
    o.value = i + 1;
    o.textContent = 'Unit ' + (i + 1) + ' · ' + zh;
    if (i + 1 === n) o.selected = true;
    sel.appendChild(o);
  });
  sel.addEventListener('change', () => { location.href = 'unit-' + String(sel.value).padStart(2, '0') + '.html'; });
  const prev = document.getElementById('prevUnit'), next = document.getElementById('nextUnit');
  if (n > 1) { prev.disabled = false; prev.addEventListener('click', () => location.href = 'unit-' + String(n - 1).padStart(2, '0') + '.html'); }
  if (n < 30) { next.disabled = false; next.addEventListener('click', () => location.href = 'unit-' + String(n + 1).padStart(2, '0') + '.html'); }

  /* hero */
  document.getElementById('uNum').textContent = 'UNIT ' + n;
  document.getElementById('uTitle').textContent = U.title;
  document.getElementById('uZh').textContent = WC.ZH_TITLES[n - 1];
  document.getElementById('uFocus').textContent = U.focus;
  document.getElementById('uCover').src = U.cover;
  document.getElementById('uCover').alt = U.title + ' 插图';
  document.getElementById('uStats').innerHTML =
    '<span class="ustat"><b>' + U.stats.words + '</b> 目标词</span>' +
    '<span class="ustat"><b>' + U.stats.texts + '</b> 篇课文</span>' +
    '<span class="ustat"><b>' + U.stats.families + '</b> 组词族</span>' +
    '<span class="ustat"><b>' + U.stats.questions + '</b> 道自测</span>';
  document.getElementById('uIntro').innerHTML = U.intro.map(p => R(p.runs)).join('<br>');

  /* section nav */
  const navLinks = [];
  const navWrap = document.getElementById('secNav');
  function addNav(id, k, label) {
    const a = document.createElement('a');
    a.href = '#' + id;
    a.innerHTML = (k ? '<span class="k">' + k + '</span>' : '') + label;
    navWrap.appendChild(a);
    navLinks.push(a);
  }
  U.sections.forEach(s => addNav('sec-' + s.key, s.key, WC.SEC_ZH[s.key]));
  addNav('sec-E', 'E', '词族图谱');
  addNav('sec-rc', '↻', '复习角');
  addNav('sec-wl', '≡', '词汇总表');
  addNav('sec-quiz', '✓', '单元自测');

  const main = document.getElementById('reading');
  function blockHead(key, kind, title, style) {
    return '<div class="block-head"><div class="badge">' + key + '</div><div class="tt">' +
      '<div class="kind">' + WC.esc(kind) + ' · ' + WC.SEC_ZH[key] + '</div>' +
      '<h2>' + WC.esc(title) + '</h2>' +
      (style ? '<div class="style">' + WC.esc(style) + '</div>' : '') + '</div></div>';
  }
  function fnListFor(runsList) {
    const ids = [];
    runsList.forEach(p => (p.runs || []).forEach(r => { if (r.fn !== undefined && !ids.includes(r.fn)) ids.push(r.fn); }));
    if (!ids.length) return '';
    return '<div class="fn-list"><h5>页脚注释 · FOOTNOTES</h5><ul>' + ids.map(id => {
      const f = U.footnotes[String(id)];
      return f ? '<li><span class="n">' + f.num + '</span><span>' + WC.esc(f.text) + '</span></li>' : '';
    }).join('') + '</ul></div>';
  }

  /* sections A–D */
  U.sections.forEach(s => {
    const el = document.createElement('section');
    el.className = 'block rv';
    el.id = 'sec-' + s.key;
    let body = '';
    if (s.image) body += '<div class="illus"><img src="' + s.image + '" alt="' + WC.esc(s.title) + ' 插图" loading="lazy"></div>';
    const paras = s.paras.map(p => p.blank ? '<p class="blank"></p>' : '<p>' + R(p.runs) + '</p>').join('');
    body += '<div class="prose' + (s.song ? ' song' : '') + '">' + paras + '</div>';
    if (s.note) body += '<div class="note-callout"><b>词作者手记 · </b>' + WC.esc(s.note.replace(/^Songwriter's note:\s*/, '')) + '</div>';
    body += fnListFor(s.paras);
    el.innerHTML = blockHead(s.key, s.kind, s.title, s.style) + '<div class="block-body">' + body + '</div>';
    main.appendChild(el);
  });

  /* section E — families */
  const eSec = document.createElement('section');
  eSec.className = 'block rv';
  eSec.id = 'sec-E';
  let eBody = '';
  if (U.familiesIntro && U.familiesIntro.length) {
    eBody += '<div class="prose" style="margin-bottom:22px">' + U.familiesIntro.map(p => '<p>' + R(p.runs) + '</p>').join('') + '</div>';
  }
  U.families.forEach((f, i) => {
    const chips = f.words.map(w => '<button class="chip tw-chip" data-w="' + WC.esc(w) + '">' + WC.esc(w) + '</button>').join('');
    const story = f.story.map(p => '<p>' + R(p.runs) + '</p>').join('');
    const tips = f.tips.map(t => '<div class="tip"><span>' + R(t.runs) + '</span></div>').join('');
    const img = f.image ? '<div class="illus"><img src="' + f.image + '" alt="' + WC.esc(f.name) + ' 词族插图" loading="lazy"></div>' : '';
    eBody += '<div class="fam"><h3><span class="fn-no">' + (i + 1) + '</span>Family ' + (i + 1) + ' · ' + WC.esc(f.name) + '</h3>' +
      '<div class="chain">' + chips + '</div>' +
      '<div class="fam-grid' + (f.image ? '' : ' noimg') + '">' + img +
      '<div><div class="prose">' + story + '</div>' + (tips ? '<div class="tips">' + tips + '</div>' : '') + '</div></div></div>';
  });
  eSec.innerHTML = blockHead('E', 'Word Families', U.familiesTitle || 'Words That Travel Together', '一个词族就是一幅画、一个故事——记住它，七八个词一起跟你走') +
    '<div class="block-body">' + eBody + '</div>';
  main.appendChild(eSec);

  /* review corner */
  const rc = U.reviewCorner;
  const rcSec = document.createElement('section');
  rcSec.className = 'block rv';
  rcSec.id = 'sec-rc';
  let rcBody = '';
  if (rc.intro) rcBody += '<div class="prose" style="margin-bottom:14px">' + rc.intro.map(p => '<p>' + R(p.runs) + '</p>').join('') + '</div>';
  rc.items.forEach(it => {
    const m = it.rest.match(/^([\s\S]*?)\s*(\([^)]*\))\s*$/);
    const sent = m ? m[1] : it.rest;
    const gl = m ? m[2] : '';
    rcBody += '<div class="rc-item"><span class="w tw" data-w="' + WC.esc(it.word) + '" tabindex="0" role="button">' + WC.esc(it.word) + '</span>' +
      '<span class="s">' + WC.esc(sent) + (gl ? ' <span class="gl">' + WC.esc(gl) + '</span>' : '') + '</span></div>';
  });
  if (rc.trap) rcBody += '<div class="rc-trap"><b>易混提醒 · </b>' + WC.esc(rc.trap.replace(/^Trap reminder:\s*/, '')) + '</div>';
  rcSec.innerHTML = blockHead('↻', 'Spaced Repetition', 'Review Corner · Old Friends Return', '学过的词故意回来找你——间隔重复，词才真正属于你') +
    '<div class="block-body">' + rcBody + '</div>';
  main.appendChild(rcSec);

  /* word list */
  const wlSec = document.createElement('section');
  wlSec.className = 'block rv';
  wlSec.id = 'sec-wl';
  wlSec.innerHTML = blockHead('≡', 'Word List', 'Word List · Unit ' + n, '遮住中文列自测，再遮住英文列反向自测') +
    '<div class="wl-toolbar">' +
    '<div class="wl-search"><span class="ic">⌕</span><input id="wlSearch" type="search" placeholder="搜索本单元单词或中文释义…" aria-label="搜索词表"></div>' +
    '<button class="toggle" id="wlHide" aria-pressed="false"><span class="tk"></span>遮盖中文 · 自测模式</button>' +
    '<span class="wl-count" id="wlCount"></span></div>' +
    '<div class="wl-table-wrap"><table class="wl" id="wlTable"><thead><tr>' +
    '<th>WORD</th><th class="ph-h">音标</th><th>词性</th><th>中文释义</th><th>出处</th><th></th>' +
    '</tr></thead><tbody id="wlBody"></tbody></table></div>' +
    '<div class="wl-empty" id="wlEmpty" hidden>没有匹配的单词。</div>';
  main.appendChild(wlSec);

  const wlBody = document.getElementById('wlBody');
  const wlTable = document.getElementById('wlTable');
  const wlCount = document.getElementById('wlCount');
  const wlEmpty = document.getElementById('wlEmpty');
  function renderWL(filter) {
    const q = (filter || '').trim().toLowerCase();
    let html = '', lastGroup = null, shown = 0;
    U.wordlist.forEach(e => {
      if (q && !(e.w.toLowerCase().includes(q) || e.zh.toLowerCase().includes(q))) return;
      if (e.group !== lastGroup) {
        html += '<tr class="grp"><td colspan="6">' + WC.esc(e.group) + '</td></tr>';
        lastGroup = e.group;
      }
      html += '<tr class="word-row"><td><span class="w tw" data-w="' + WC.esc(e.w) + '" tabindex="0" role="button">' + WC.esc(e.w) + '</span></td>' +
        '<td class="ph">' + WC.esc(e.ph) + '</td><td class="pos">' + WC.esc(e.pos) + '</td>' +
        '<td class="zh"><span>' + WC.esc(e.zh) + '</span></td><td class="sec">' + WC.esc(e.sec) + '</td>' +
        '<td><button class="spk" data-w="' + WC.esc(e.w) + '" aria-label="朗读 ' + WC.esc(e.w) + '">🔊</button></td></tr>';
      shown++;
    });
    wlBody.innerHTML = html;
    wlCount.textContent = shown + ' / ' + U.wordlist.length + ' 词';
    wlEmpty.hidden = shown > 0;
    wlTable.style.display = shown ? '' : 'none';
  }
  renderWL('');
  document.getElementById('wlSearch').addEventListener('input', e => renderWL(e.target.value));
  const wlHide = document.getElementById('wlHide');
  wlHide.addEventListener('click', () => {
    const on = wlTable.classList.toggle('hide-zh');
    wlHide.classList.toggle('on', on);
    wlHide.setAttribute('aria-pressed', on);
    wlBody.querySelectorAll('tr.revealed').forEach(tr => tr.classList.remove('revealed'));
  });
  wlBody.addEventListener('click', e => {
    const zh = e.target.closest('td.zh');
    if (zh && wlTable.classList.contains('hide-zh')) zh.parentElement.classList.toggle('revealed');
    const spk = e.target.closest('.spk');
    if (spk) { WC.speak(spk.dataset.w); e.stopPropagation(); }
  });

  /* quiz */
  const qz = U.quiz;
  const quizSec = document.createElement('section');
  quizSec.className = 'block rv';
  quizSec.id = 'sec-quiz';
  let qBody = '<p class="quiz-progress" style="margin-bottom:18px">' + WC.esc(qz.intro || '为每个空格选出最合适的词。答案提交后揭晓——先别偷看。') + '</p>';
  qz.questions.forEach((q, i) => {
    const qt = WC.esc(q.q).replace(/___+/g, '<span class="gap"></span>');
    qBody += '<div class="quiz-q" data-q="' + i + '"><div class="qt"><span class="qno">' + (i + 1) + '.</span>' + qt + '</div><div class="opts">' +
      q.opts.map((o, j) => '<button class="opt" data-q="' + i + '" data-o="' + j + '"><span class="L">' + 'ABCD'[j] + '</span><span>' + WC.esc(o) + '</span></button>').join('') +
      '</div></div>';
  });
  qBody += '<div class="quiz-bar"><button class="btn btn-verm" id="quizSubmit">提交答案</button>' +
    '<button class="btn btn-ink btn-sm" id="quizRetry" hidden>再试一次</button>' +
    '<span class="quiz-progress" id="quizProgress">已答 0 / ' + qz.questions.length + '</span></div>' +
    '<div class="quiz-result" id="quizResult"></div>';
  quizSec.innerHTML = blockHead('✓', 'Unit Review', 'Unit Review · 10 Questions', '答对 8 题以上，这个单元就属于你了') +
    '<div class="block-body">' + qBody + '</div>';
  main.appendChild(quizSec);

  const picks = {};
  let graded = false;
  const qProgress = document.getElementById('quizProgress');
  quizSec.addEventListener('click', e => {
    const opt = e.target.closest('.opt');
    if (!opt || graded) return;
    const qi = opt.dataset.q;
    picks[qi] = +opt.dataset.o;
    quizSec.querySelectorAll('.opt[data-q="' + qi + '"]').forEach(b => b.classList.toggle('sel', b === opt));
    qProgress.textContent = '已答 ' + Object.keys(picks).length + ' / ' + qz.questions.length;
  });
  const result = document.getElementById('quizResult');
  const submitBtn = document.getElementById('quizSubmit');
  const retryBtn = document.getElementById('quizRetry');
  submitBtn.addEventListener('click', () => {
    if (Object.keys(picks).length < qz.questions.length) {
      qProgress.textContent = '还有 ' + (qz.questions.length - Object.keys(picks).length) + ' 题未作答';
      qProgress.style.color = 'var(--verm)';
      return;
    }
    graded = true;
    let score = 0;
    qz.questions.forEach((q, i) => {
      const correct = 'ABCD'.indexOf(qz.answers[i]);
      const chosen = picks[i];
      if (chosen === correct) score++;
      quizSec.querySelectorAll('.opt[data-q="' + i + '"]').forEach(b => {
        b.disabled = true;
        const j = +b.dataset.o;
        b.classList.remove('sel');
        if (j === correct) b.classList.add('right');
        else if (j === chosen) b.classList.add('wrong');
      });
    });
    const cls = score >= 8 ? 'hi' : score >= 5 ? 'mid' : 'lo';
    const msg = score >= 8 ? '这个单元属于你了——继续前进！' :
      score >= 5 ? '回到错题对应的小节再读一遍，明天重试。' :
      '把本单元慢慢再读一遍，词会自己沉淀下来。';
    result.className = 'quiz-result show ' + cls;
    result.innerHTML = '<span class="big">' + score + ' / ' + qz.questions.length + '</span>' + msg +
      '<br><small>错过的词会在后面的单元里再次出现——重复已写进这套书的节奏。</small>';
    submitBtn.hidden = true;
    retryBtn.hidden = false;
    const st = WC.unitState(n);
    WC.setUnitState(n, { best: Math.max(st.best || 0, score), done: score >= 8 ? true : !!st.done });
    syncDoneBtn();
    result.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  retryBtn.addEventListener('click', () => {
    graded = false;
    for (const k in picks) delete picks[k];
    quizSec.querySelectorAll('.opt').forEach(b => { b.disabled = false; b.classList.remove('sel', 'right', 'wrong'); });
    result.className = 'quiz-result';
    submitBtn.hidden = false;
    retryBtn.hidden = true;
    qProgress.style.color = '';
    qProgress.textContent = '已答 0 / ' + qz.questions.length;
  });

  /* footer nav + done toggle */
  const foot = document.getElementById('unitFoot');
  let footHTML = '<div class="uf-nav">';
  if (n > 1) footHTML += '<a class="uf-card" href="unit-' + String(n - 1).padStart(2, '0') + '.html"><div class="dir">← 上一单元</div><div class="t">Unit ' + (n - 1) + ' · ' + WC.ZH_TITLES[n - 2] + '</div></a>';
  if (n < 30) footHTML += '<a class="uf-card" href="unit-' + String(n + 1).padStart(2, '0') + '.html"><div class="dir">下一单元 →</div><div class="t">Unit ' + (n + 1) + ' · ' + WC.ZH_TITLES[n] + '</div></a>';
  footHTML += '</div><button class="done-btn" id="doneBtn"></button>';
  foot.innerHTML = footHTML;
  const doneBtn = document.getElementById('doneBtn');
  function syncDoneBtn() {
    const st = WC.unitState(n);
    doneBtn.classList.toggle('on', !!st.done);
    doneBtn.textContent = st.done ? '✓ 本单元已完成' : '标记本单元完成';
  }
  doneBtn.addEventListener('click', () => {
    const st = WC.unitState(n);
    WC.setUnitState(n, { done: !st.done });
    syncDoneBtn();
  });
  syncDoneBtn();
  WC.setUnitState(n, {});

  /* word / footnote click delegation */
  function openWord(anchor) {
    const raw = anchor.dataset.w;
    const entry = WC.lookup(raw, localMap, dict);
    if (entry) WC.showPop(anchor, WC.wordPopHTML(entry, raw), false);
  }
  document.addEventListener('click', e => {
    const tw = e.target.closest('.tw, .tw-chip');
    if (tw) { openWord(tw); return; }
    const fn = e.target.closest('sup.fn');
    if (fn) {
      const f = U.footnotes[fn.dataset.fn];
      if (f) WC.showPop(fn, '<button class="p-close" aria-label="关闭">✕</button><div class="p-head"><span class="p-word">注释 ' + f.num + ' · 非目标词</span></div><div class="p-body"><div class="p-zh">' + WC.esc(f.text) + '</div></div>', true);
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    const t = e.target;
    if (t.classList && (t.classList.contains('tw') || t.classList.contains('fn'))) { e.preventDefault(); t.click(); }
  });

  /* mark non-resolvable bold words as plain after dict loads */
  WC.loadDict().then(d => {
    dict = d;
    document.querySelectorAll('.tw').forEach(el => {
      if (!WC.lookup(el.dataset.w, localMap, dict)) el.classList.add('plain');
    });
  });

  WC.reveal();
  WC.scrollspy(navLinks);
})();
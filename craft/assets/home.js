/* WORDCRAFT home page */
(function () {
  const HOWTO_ZH = [
    ['先读故事，再读词', '每篇课文读两遍：第一遍追情节，第二遍盯加粗词。所有目标词都收在单元末尾的词汇总表里。'],
    ['上标数字是脚注', '脚注解释的是超纲词和短语——不是目标词，不用背，让它们替你扫清阅读障碍就好。'],
    ['词族靠画和故事记', 'E 节把词按词根和意思分成词族，配插图和小故事。记忆粘在画面和故事上，远比粘在列表上牢。'],
    ['词表双向自测', '开"遮盖中文"模式，看英文想中文；再反过来，看中文想英文。词表搜索框随时定位。'],
    ['做完十题自测再走', '答对 8 题以上就进入下一单元。错过的词会在后面的单元再次出现——重复已写进这套书。']
  ];

  /* drifting vocabulary embers in hero */
  const WORDS = ['deteriorate', 'alleviate', 'feasible', 'luminous', 'metropolitan', 'adhere', 'ignite', 'serene', 'criteria', 'testimony', 'harvest', 'voyage', 'melody', 'orbit', 'compile', 'advocate', 'bloom', 'ember', 'quench', 'weave'];
  const COLORS = ['#d9a441', '#e05a35', '#4fa396', '#7d9bd6'];
  const emb = document.getElementById('embers');
  WORDS.forEach((w, i) => {
    const s = document.createElement('span');
    s.className = 'ember';
    s.textContent = w;
    const dur = 26 + (i * 7) % 22;
    s.style.left = ((i * 37 + 11) % 96) + '%';
    s.style.bottom = '-40px';
    s.style.fontSize = (14 + (i * 5) % 16) + 'px';
    s.style.color = COLORS[i % COLORS.length];
    s.style.setProperty('--o', (0.10 + (i % 4) * 0.04).toFixed(2));
    s.style.animationDuration = dur + 's';
    s.style.animationDelay = (-((i * 5.3) % dur)) + 's';
    emb.appendChild(s);
  });

  /* hero search -> glossary */
  document.getElementById('heroSearch').addEventListener('submit', e => {
    e.preventDefault();
    const q = document.getElementById('heroQ').value.trim();
    location.href = 'glossary.html' + (q ? '?q=' + encodeURIComponent(q) : '');
  });

  const HOW_ZH_GRID = document.getElementById('howtoGrid');
  HOWTO_ZH.forEach((h, i) => {
    const d = document.createElement('div');
    d.className = 'how-card rv';
    d.innerHTML = '<div class="step">' + (i + 1) + '</div><h4>' + h[0] + '</h4><p>' + h[1] + '</p>';
    HOW_ZH_GRID.appendChild(d);
  });

  fetch('data/summary.json').then(r => r.json()).then(S => {
    const totalWords = S.units.reduce((a, u) => a + u.words, 0);
    const stats = [
      [S.units.length, '主题单元'],
      [totalWords, '词条总量'],
      [S.units.length * 4, '篇课文'],
      [S.units.length * 3, '组词族'],
      [S.units.length * 10, '道自测题']
    ];
    document.getElementById('heroStats').innerHTML = stats.map(s =>
      '<div class="hstat"><div class="num">' + s[0] + '</div><div class="lab">' + s[1] + '</div></div>').join('');

    const prog = WC.loadProgress();
    const doneCount = S.units.filter(u => (prog.units[u.n] || {}).done).length;
    document.getElementById('progressMeta').textContent = doneCount ? '已完成 ' + doneCount + ' / 30 单元' : '点击卡片进入单元 · 进度自动保存在本机';
    if (prog.lastUnit) {
      const cb = document.getElementById('continueBtn');
      cb.hidden = false;
      cb.href = 'unit-' + String(prog.lastUnit).padStart(2, '0') + '.html';
      cb.textContent = '继续上次学习 · Unit ' + prog.lastUnit + ' ' + WC.ZH_TITLES[prog.lastUnit - 1];
    }

    const grid = document.getElementById('unitGrid');
    S.units.forEach(u => {
      const st = prog.units[u.n] || {};
      const card = document.createElement('article');
      card.className = 'ucard rv';
      const score = st.best !== undefined
        ? '<span class="score ' + (st.best >= 8 ? 'hi' : st.best >= 5 ? 'mid' : 'lo') + '">自测 ' + st.best + '/10</span>' : '';
      card.innerHTML =
        '<div class="thumb"><img src="' + u.cover + '" alt="' + WC.esc(u.title) + ' 封面" loading="lazy">' +
        '<span class="stamp">' + u.n + '</span>' + (st.done ? '<span class="done-flag">✓ 已完成</span>' : '') + '</div>' +
        '<div class="body"><h3>' + WC.esc(u.title) + '</h3>' +
        '<div class="zh">' + WC.ZH_TITLES[u.n - 1] + '</div>' +
        '<div class="focus">' + WC.esc(u.focus) + '</div>' +
        '<div class="foot"><span class="wc">' + u.words + ' 词</span><span>4 课文 · 3 词族</span>' + score + '</div></div>' +
        '<a class="cover-link" href="unit-' + String(u.n).padStart(2, '0') + '.html" aria-label="进入 Unit ' + u.n + ' ' + WC.esc(u.title) + '"></a>';
      grid.appendChild(card);
    });
    WC.reveal();
  }).catch(() => {
    document.getElementById('unitGrid').innerHTML = '<p style="color:var(--tx2)">单元数据加载失败，请刷新重试。</p>';
  });

  /* header nav state on scroll */
  const links = document.querySelectorAll('.hdr nav a.nl');
  function spy() {
    const y = window.scrollY + 160;
    const how = document.getElementById('howto');
    const onHow = how && how.offsetTop <= y;
    links.forEach(a => a.classList.toggle('on', a.getAttribute('href') === (onHow ? '#howto' : '#units')));
  }
  window.addEventListener('scroll', spy, { passive: true });
  spy();
})();
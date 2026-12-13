/* WORDCRAFT glossary page */
(function () {
  const PAGE = 250;
  let entries = [], filtered = [], shown = 0, dictRef = {};
  const body = document.getElementById('glBody');
  const table = document.getElementById('glTable');
  const empty = document.getElementById('glEmpty');
  const more = document.getElementById('glMore');
  const count = document.getElementById('glCount');
  const qInput = document.getElementById('glQ');
  const unitSel = document.getElementById('glUnit');
  const hideBtn = document.getElementById('glHide');

  const params = new URLSearchParams(location.search);
  if (params.get('q')) qInput.value = params.get('q');
  if (params.get('u')) unitSel.dataset.pending = params.get('u');

  Promise.all([WC.loadDict(), fetch('data/summary.json').then(r => r.json())]).then(([dict, S]) => {
    entries = Object.keys(dict).sort().map(k => dict[k]);
    dictRef = dict;
    S.units.forEach(u => {
      const o = document.createElement('option');
      o.value = u.n;
      o.textContent = 'Unit ' + u.n + ' · ' + WC.ZH_TITLES[u.n - 1];
      unitSel.appendChild(o);
    });
    if (unitSel.dataset.pending) unitSel.value = unitSel.dataset.pending;
    apply();
  });

  function apply() {
    const q = qInput.value.trim().toLowerCase();
    const un = unitSel.value ? +unitSel.value : 0;
    filtered = entries.filter(e => {
      if (un && !(e.units || []).includes(un)) return false;
      if (q && !(e.w.toLowerCase().includes(q) || (e.zh || '').toLowerCase().includes(q))) return false;
      return true;
    });
    shown = 0;
    body.innerHTML = '';
    renderMore();
  }

  function renderMore() {
    const slice = filtered.slice(shown, shown + PAGE);
    let html = '';
    slice.forEach(e => {
      const units = (e.units || []).map(n => '<a href="unit-' + String(n).padStart(2, '0') + '.html">U' + n + '</a>').join(' ');
      html += '<tr class="word-row"><td><span class="w tw" data-w="' + WC.esc(e.w) + '" tabindex="0" role="button">' + WC.esc(e.w) + '</span></td>' +
        '<td class="ph">' + WC.esc(e.ph || '') + '</td><td class="pos">' + WC.esc(e.pos || '') + '</td>' +
        '<td class="zh"><span>' + WC.esc(e.zh || '') + '</span></td>' +
        '<td class="sec">' + (units || '—') + '</td>' +
        '<td><button class="spk" data-w="' + WC.esc(e.w) + '" aria-label="朗读 ' + WC.esc(e.w) + '">🔊</button></td></tr>';
    });
    body.insertAdjacentHTML('beforeend', html);
    shown += slice.length;
    count.textContent = filtered.length + ' 词条' + (shown < filtered.length ? ' · 已显示 ' + shown : '');
    empty.hidden = filtered.length > 0;
    table.style.display = filtered.length ? '' : 'none';
    more.hidden = shown >= filtered.length;
    more.textContent = '显示更多（还有 ' + (filtered.length - shown) + ' 条）';
  }

  qInput.addEventListener('input', apply);
  unitSel.addEventListener('change', apply);
  more.addEventListener('click', renderMore);
  hideBtn.addEventListener('click', () => {
    const on = table.classList.toggle('hide-zh');
    hideBtn.classList.toggle('on', on);
    hideBtn.setAttribute('aria-pressed', on);
    body.querySelectorAll('tr.revealed').forEach(tr => tr.classList.remove('revealed'));
  });
  body.addEventListener('click', e => {
    const zh = e.target.closest('td.zh');
    if (zh && table.classList.contains('hide-zh')) zh.parentElement.classList.toggle('revealed');
    const spk = e.target.closest('.spk');
    if (spk) { WC.speak(spk.dataset.w); e.stopPropagation(); return; }
    const tw = e.target.closest('.tw');
    if (tw) {
      const entry = WC.lookup(tw.dataset.w, null, dictRef);
      if (entry) WC.showPop(tw, WC.wordPopHTML(entry, tw.dataset.w), false);
    }
  });
  document.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList && e.target.classList.contains('tw')) {
      e.preventDefault(); e.target.click();
    }
  });
})();
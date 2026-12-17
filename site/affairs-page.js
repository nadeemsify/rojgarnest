(() => {
  'use strict';
  const root = document.getElementById('studyRoot');
  const endpoint = 'https://rojgarnest-payments.nadeemsify.workers.dev/api/affairs';
  const labels = {
    national_polity: ['National & Polity', 'राष्ट्रीय व राजव्यवस्था'],
    schemes_policies: ['Schemes & Policies', 'योजनाएँ व नीतियाँ'],
    economy_banking: ['Economy & Banking', 'अर्थव्यवस्था व बैंकिंग'],
    international: ['International', 'अंतरराष्ट्रीय'],
    appointments_awards: ['Appointments & Awards', 'नियुक्तियाँ व पुरस्कार'],
    sports: ['Sports', 'खेल'],
    defence_science_space: ['Defence, Science & Space', 'रक्षा, विज्ञान व अंतरिक्ष'],
    environment_indices: ['Environment & Indices', 'पर्यावरण व सूचकांक'],
    important_days: ['Important Days', 'महत्वपूर्ण दिवस']
  };
  const language = () => document.documentElement.lang === 'en' ? 0 : 1;
  const tr = (en, hi) => language() ? hi : en;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const state = { data: null, category: '', query: '' };
  const dateFormat = value => new Intl.DateTimeFormat(language() ? 'hi-IN' : 'en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
  const cards = () => state.data?.cards || [];
  const filtered = () => cards().filter(card => (!state.category || card.category === state.category) && (!state.query || [card.headline_en, card.headline_hi, card.summary_en, card.summary_hi].some(s => s.toLowerCase().includes(state.query.toLowerCase()))));
  const categoryName = id => labels[id]?.[language()] || id;
  const heading = (text, count) => `<div class="group-head"><span class="bar" style="background:var(--brand)"></span><h2>${esc(text)}</h2>${count == null ? '' : `<span class="n">${count}</span>`}</div>`;
  const safeUrl = value => { try { const url = new URL(value); return url.protocol === 'https:' ? url.href : '#'; } catch { return '#'; } };
  const cardHtml = c => `<article class="ca-card in"><div class="tags"><span class="tag">${esc(categoryName(c.category))}</span>${c.exam_level.map(level => `<span class="tag">${esc(level)}</span>`).join('')}</div><h3>${esc(language() ? c.headline_hi : c.headline_en)}</h3><p>${esc(language() ? c.summary_hi : c.summary_en)}</p><div class="ca-src">${esc(c.source_name)} · <a href="${esc(safeUrl(c.source_url))}" target="_blank" rel="noopener noreferrer">${tr('Read source', 'मूल स्रोत पढ़ें')}</a></div></article>`;

  function render() {
    if (!state.data) { root.innerHTML = '<div class="grid"><div class="skel"></div><div class="skel"></div></div>'; return; }
    const data = state.data, items = filtered();
    const stale = !data.updatedAt || Date.now() - Date.parse(data.updatedAt) > 24 * 3600000;
    const national = items.filter(card => card.category !== 'international');
    const international = items.filter(card => card.category === 'international');
    root.innerHTML = `<section class="group"><p class="fl-note"><b>${tr('Last updated', 'अंतिम अपडेट')}:</b> ${data.updatedAt ? esc(dateFormat(data.updatedAt)) + ' IST' : tr('No verified updates available yet', 'अभी सत्यापित अपडेट उपलब्ध नहीं हैं')} · <b>${cards().length} ${tr('exam updates', 'परीक्षा अपडेट')}</b></p>
      ${stale ? `<p class="pdf-note" role="status">${tr('Today’s sourced updates are delayed. Showing the last available update date; please check the original sources.', 'आज के स्रोत सहित अपडेट विलंबित हैं। अंतिम उपलब्ध तारीख दिखाई गई है; कृपया मूल स्रोत देखें।')}</p>` : ''}
      <div class="select" style="max-width:520px"><label for="affairsQuery">${tr('Search updates', 'अपडेट खोजें')}</label><input id="affairsQuery" type="search" value="${esc(state.query)}" placeholder="RBI, ISRO, G20"></div>
      <div class="chip-wrap" style="margin-top:14px"><button type="button" class="chip ${!state.category ? 'active' : ''}" data-ca-category="">${tr('All', 'सभी')}</button>${Object.keys(labels).filter(k => cards().some(c => c.category === k)).map(k => `<button type="button" class="chip ${state.category === k ? 'active' : ''}" data-ca-category="${k}">${esc(categoryName(k))}</button>`).join('')}</div></section>
      ${items.length ? `${national.length ? `<section class="group">${heading(tr('National current affairs', 'राष्ट्रीय करेंट अफेयर्स'), national.length)}<div class="ca-grid">${national.map(cardHtml).join('')}</div></section>` : ''}${international.length ? `<section class="group">${heading(tr('International current affairs', 'अंतरराष्ट्रीय करेंट अफेयर्स'), international.length)}<div class="ca-grid">${international.map(cardHtml).join('')}</div></section>` : ''}` : `<div class="empty">${tr('No sourced update matches this filter.', 'इस फ़िल्टर में कोई स्रोत सहित अपडेट नहीं है।')}</div>`}`;
  }

  async function load() {
    state.data = null; render();
    try {
      const response = await fetch(endpoint, { cache: 'no-store' });
      if (!response.ok) throw new Error('HTTP ' + response.status);
      const data = await response.json();
      if (!Array.isArray(data.cards)) throw new Error('Invalid update');
      state.data = data;
    } catch {
      state.data = { date: null, updatedAt: null, cards: [] };
    }
    state.category = ''; state.query = ''; render();
  }

  root.addEventListener('click', event => {
    const filter = event.target.closest('[data-ca-category]');
    if (filter) { state.category = filter.dataset.caCategory; render(); return; }
  });
  root.addEventListener('input', event => { if (event.target.id === 'affairsQuery') { const position = event.target.selectionStart; state.query = event.target.value; render(); const input = document.getElementById('affairsQuery'); input?.focus(); input?.setSelectionRange(position, position); } });
  new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  load();
})();

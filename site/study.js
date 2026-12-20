/* ================= RojgarNest — Current Affairs & Mock Test pages =================
   <body data-page="affairs"> ya data-page="mock". Bhasha page.js badalta hai (html lang). */
(() => {
'use strict';
const T = {
  hi: {
    all: 'सभी', india: '📍 भारत', state: 'राज्य / केंद्र शासित प्रदेश', source: 'स्रोत', open: 'खोलें →', updated: d => `अपडेट: ${d}`, none: 'इस फ़िल्टर के लिए अभी कोई खबर नहीं है।',
    credit: 'स्रोत: <a href="https://en.wikipedia.org/wiki/Portal:Current_events" target="_blank" rel="noopener noreferrer">Wikipedia — Current events</a> (CC BY-SA 4.0)। ख़बरें अंग्रेज़ी में हैं; हर ख़बर के साथ मूल समाचार का लिंक है।',
    hlHead: '🗞️ RojgarNest करेंट अफेयर्स डेस्क', hlIndia: '🇮🇳 भारत', hlWorld: '🌐 अंतरराष्ट्रीय', hlWiki: '🗓️ दिन-वार घटनाएँ (Wikipedia)',
    hlNote: 'RojgarNest डेस्क देश के प्रमुख अख़बारों की ताज़ा ख़बरों में से परीक्षा के काम की ख़बरें छाँटकर विषय-वार सजाती है — दिन में कई बार अपडेट। पूरी ख़बर अख़बार की वेबसाइट पर खुलेगी।', more: 'और दिखाएँ',
    imp: '📌 परीक्षा के लिए अहम', impOnly: '📌 सिर्फ़ परीक्षा के लिए अहम',
    topics: { polity: '🏛️ राजव्यवस्था', economy: '💹 अर्थव्यवस्था', intl: '🌐 अंतरराष्ट्रीय संबंध', defence: '🛡️ रक्षा व सुरक्षा', space: '🚀 विज्ञान व अंतरिक्ष', env: '🌿 पर्यावरण', sports: '🏅 खेल', appoint: '🎖️ नियुक्ति व पुरस्कार', scheme: '📋 योजनाएँ व नीतियाँ', general: '📰 अन्य' },
    affairsNote: 'हर दिन की मुख्य देश-दुनिया की घटनाएँ — प्रतियोगी परीक्षाओं (SSC, बैंक, UPSC, राज्य PSC) के करेंट अफेयर्स के लिए।',
    mockHead: '📝 प्रैक्टिस टेस्ट चुनें', mockNote: 'हर टेस्ट में 10 सवाल, 10 मिनट। हर जवाब के बाद सही उत्तर और व्याख्या दिखेगी।', start: 'टेस्ट शुरू करें →', best: n => `आपका सबसे अच्छा स्कोर: ${n}/10`, qOf: (i, n) => `सवाल ${i} / ${n}`,
    next: 'अगला सवाल →', finish: 'नतीजा देखें', correct: '✅ सही!', wrong: '❌ गलत। सही उत्तर:', timeUp: '⏰ समय समाप्त!', result: (s, n) => `आपका स्कोर: ${s} / ${n}`,
    great: 'शानदार! 🎉', good: 'अच्छा है, और अभ्यास करें 💪', low: 'घबराइए नहीं, दोबारा कोशिश करें 📚', retry: '🔁 दोबारा करें', back: '← सभी टेस्ट', officialHead: '🏛️ आधिकारिक मुफ़्त अभ्यास प्लेटफ़ॉर्म',
    disclaimer: 'ये अभ्यास प्रश्न केवल तैयारी के लिए हैं — किसी आधिकारिक परीक्षा के प्रश्न नहीं हैं। सही उत्तर +1, गलत उत्तर −0.25।', downloadPdf: 'आज का CA PDF डाउनलोड करें',
  },
  en: {
    all: 'All', india: '📍 India', state: 'State / Union Territory', source: 'Source', open: 'Open →', updated: d => `Updated: ${d}`, none: 'No current item is available for this filter.',
    credit: 'Source: <a href="https://en.wikipedia.org/wiki/Portal:Current_events" target="_blank" rel="noopener noreferrer">Wikipedia — Current events</a> (CC BY-SA 4.0). Each item links to the original news report.',
    hlHead: '🗞️ RojgarNest Current Affairs Desk', hlIndia: '🇮🇳 India', hlWorld: '🌐 International', hlWiki: '🗓️ Day-wise events (Wikipedia)',
    hlNote: "Our desk picks exam-relevant stories from India's leading newspapers and sorts them by subject — refreshed several times a day. The full story opens on the newspaper's website.", more: 'Show more',
    imp: '📌 Important for exams', impOnly: '📌 Exam-important only',
    topics: { polity: '🏛️ Polity', economy: '💹 Economy', intl: '🌐 International relations', defence: '🛡️ Defence & security', space: '🚀 Science & space', env: '🌿 Environment', sports: '🏅 Sports', appoint: '🎖️ Appointments & awards', scheme: '📋 Schemes & policies', general: '📰 Other' },
    affairsNote: 'Key national and world events of each day — for current-affairs preparation for SSC, banking, UPSC and state PSC exams.',
    mockHead: '📝 Choose a practice test', mockNote: '10 questions, 10 minutes each. You see the correct answer and explanation after every question.', start: 'Start test →', best: n => `Your best score: ${n}/10`, qOf: (i, n) => `Question ${i} of ${n}`,
    next: 'Next question →', finish: 'See result', correct: '✅ Correct!', wrong: '❌ Wrong. Correct answer:', timeUp: '⏰ Time is up!', result: (s, n) => `Your score: ${s} / ${n}`,
    great: 'Excellent! 🎉', good: 'Good — keep practising 💪', low: "Don't worry, try again 📚", retry: '🔁 Try again', back: '← All tests', officialHead: '🏛️ Official free practice platforms',
    disclaimer: 'These practice questions are for preparation only — they are not questions from any official exam. Correct +1, wrong −0.25.', downloadPdf: "Download today's CA PDF",
  },
};
const PAGE = document.body.dataset.page;
const root = document.getElementById('studyRoot');
const lang = () => document.documentElement.lang === 'en' ? 'en' : 'hi';
const t = k => T[lang()][k];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = u => /^https?:\/\//i.test(u || '') ? u : '#';
const head = (title, n) => `<div class="group-head"><span class="bar" style="background:var(--brand)"></span><h2>${esc(title)}</h2>${n != null ? `<span class="n">${n}</span>` : ''}</div>`;
const fmtDay = iso => new Date(iso + 'T00:00:00').toLocaleDateString(lang() === 'hi' ? 'hi-IN' : 'en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

// ---------------- Current affairs ----------------
let AFF = null; const A = { cat: '', state: '', more: {}, topic: '', imp: false };
const TOPIC_ORDER = ['polity', 'economy', 'intl', 'defence', 'space', 'env', 'scheme', 'appoint', 'sports', 'general'];
const HL_SHOW = 15;
const ago = iso => {
  const m = Math.max(1, Math.round((Date.now() - Date.parse(iso)) / 6e4));
  const hi = lang() === 'hi';
  if (m < 60) return hi ? `${m} मिनट पहले` : `${m} min ago`;
  const h = Math.round(m / 60);
  return h < 24 ? (hi ? `${h} घंटे पहले` : `${h} h ago`) : (hi ? `${Math.round(h / 24)} दिन पहले` : `${Math.round(h / 24)} d ago`);
};
function renderHeadlines() {
  const allHl = AFF.headlines || [];
  if (!allHl.length) return '';
  const tp = h => h.topic || 'general';
  const hl = allHl.filter(h => (!A.topic || tp(h) === A.topic) && (!A.imp || h.imp));
  const tchip = (v, label, n) => `<button class="chip ${A.topic === v ? 'active' : ''}" data-hl-topic="${esc(v)}">${esc(label)} <small>${n}</small></button>`;
  const chips = `<div class="chip-wrap">${tchip('', t('all'), allHl.length)}${TOPIC_ORDER.filter(k => allHl.some(h => tp(h) === k)).map(k => tchip(k, t('topics')[k], allHl.filter(h => tp(h) === k).length)).join('')}<button class="chip ${A.imp ? 'active' : ''}" data-hl-imp>${esc(t('impOnly'))} <small>${allHl.filter(h => h.imp).length}</small></button></div>`;
  // Hindi page par Hindi akhbaar pehle, English page par English
  const byLang = (a, b) => (b.imp ? 1 : 0) - (a.imp ? 1 : 0) || (a.lang === lang() ? 0 : 1) - (b.lang === lang() ? 0 : 1) || (b.at || '').localeCompare(a.at || '');
  const col = (region, title) => {
    const list = hl.filter(h => h.region === region).sort(byLang);
    if (!list.length) return '';
    const shown = A.more[region] ? list : list.slice(0, HL_SHOW);
    return `<div class="hl-col"><h3>${esc(title)} <small>${list.length}</small></h3><ul class="hl-list">${shown.map(h => `<li lang="${esc(h.lang)}"${h.imp ? ' class="imp"' : ''}>${h.img ? `<img class="hl-img" src="${esc(h.img)}" alt="" loading="lazy">` : ''}<div class="hl-body"><span class="hl-tags"><span class="tag">${esc(t('topics')[tp(h)])}</span>${h.imp ? `<span class="tag k-job">${esc(t('imp'))}</span>` : ''}</span><a href="${esc(safeUrl(h.u))}" target="_blank" rel="noopener noreferrer nofollow">${esc(h.t)}</a><small>${h.at ? esc(ago(h.at)) + ' · ' : ''}${esc(h.src)}</small></div></li>`).join('')}</ul>${list.length > shown.length ? `<button class="btn" data-hl-more="${region}">${esc(t('more'))} (${list.length - shown.length})</button>` : ''}</div>`;
  };
  return `<section class="group hl-desk">${head(t('hlHead'), hl.length)}<p class="fl-note">${esc(t('hlNote'))}</p>${chips}<div class="hl-grid">${col('india', t('hlIndia'))}${col('world', t('hlWorld'))}</div>${hl.length ? '' : `<div class="empty">${t('none')}</div>`}</section>`;
}
const CAT_ICON = { 'Armed conflicts and attacks': '⚔️', 'Arts and culture': '🎭', 'Business and economy': '💹', 'Disasters and accidents': '🌪️', 'Health and environment': '🌿', 'International relations': '🌐', 'Law and crime': '⚖️', 'Politics and elections': '🗳️', 'Science and technology': '🔬', 'Sports': '🏅' };
function renderAffairs() {
  if (!AFF) { root.innerHTML = '<div class="grid">' + '<div class="skel"></div>'.repeat(6) + '</div>'; return; }
  const all = AFF.days.flatMap(d => d.events);
  const cats = [...new Set(all.map(e => e.cat).filter(Boolean))];
  const pass = e => (!A.cat || (A.cat === 'india' ? e.india : e.cat === A.cat)) && (!A.state || (e.states || []).includes(A.state));
  const catName = e => (lang() === 'hi' && e.catHi) ? e.catHi : e.cat;
  const chip = (v, label, n) => `<button class="chip ${A.cat === v ? 'active' : ''}" data-cat="${esc(v)}">${label} <small>${n}</small></button>`;
  root.innerHTML = `
    <p class="fl-note">${esc(t('affairsNote'))} <b>${esc(t('updated')(new Date(AFF.updatedAt).toLocaleString(lang() === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })))}</b></p><button class="btn primary" data-download-ca>⬇ ${esc(t('downloadPdf'))}</button>
    ${renderHeadlines()}
    ${AFF.days.length ? head(t('hlWiki')) : ''}
    <div class="select" style="max-width:420px;margin:14px 0"><select id="affairsState" aria-label="${esc(t('state'))}"><option value="">${esc(t('state'))} — ${esc(t('all'))}</option>${(AFF.states || []).map(state => `<option value="${esc(state)}" ${A.state === state ? 'selected' : ''}>${esc(state)} (${all.filter(e => (e.states || []).includes(state)).length})</option>`).join('')}</select></div>
    <div class="chip-wrap">${chip('', t('all'), all.filter(e => !A.state || (e.states || []).includes(A.state)).length)}${chip('india', t('india'), all.filter(e => e.india && (!A.state || (e.states || []).includes(A.state))).length)}${cats.map(c => { const s = all.find(e => e.cat === c); return chip(c, `${CAT_ICON[c] || '📰'} ${esc(catName(s))}`, all.filter(e => e.cat === c && (!A.state || (e.states || []).includes(A.state))).length); }).join('')}</div>
    ${AFF.days.map(d => { const ev = d.events.filter(pass); return ev.length ? `<section class="group">${head('🗓️ ' + fmtDay(d.date), ev.length)}
      <div class="ca-grid">${ev.map(e => `<article class="ca-card${e.india ? ' in' : ''}">
        <div class="tags"><span class="tag">${CAT_ICON[e.cat] || '📰'} ${esc(catName(e))}</span>${e.india ? '<span class="tag k-job">📍 India</span>' : ''}${(e.states || []).map(state => `<span class="tag">${esc(state)}</span>`).join('')}</div>
        ${e.topic ? `<h3>${esc(e.topic)}</h3>` : ''}<p>${esc(e.text)}</p>
        ${e.src && e.src.length ? `<div class="ca-src">${t('source')}: ${e.src.map(s => `<a href="${esc(safeUrl(s.u))}" target="_blank" rel="noopener noreferrer nofollow">${esc(s.t || 'link')}</a>`).join(' · ')}</div>` : ''}
      </article>`).join('')}</div></section>` : ''; }).join('') || `<div class="empty">${t('none')}</div>`}
    <p class="credit">${t('credit')}</p>`;
}
function pdfEsc(s) { return String(s).normalize('NFKD').replace(/[^\x20-\x7e]/g, ' ').replace(/([\\()])/g, '\\$1'); }
function downloadAffairsPdf() {
  if (!AFF?.days?.length) return;
  window.rnTrack?.('study_material_download', { format: 'pdf', material: 'current_affairs' });
  const lines = ['RojgarNest - Daily Current Affairs', `Updated: ${new Date(AFF.updatedAt).toLocaleString('en-IN')}`, 'Source: Wikipedia Current Events (CC BY-SA 4.0)', ''];
  AFF.days.forEach(d => { lines.push(fmtDay(d.date)); d.events.forEach(e => lines.push(`${e.topic ? `${e.topic}: ` : ''}${e.text}`)); lines.push(''); });
  const wrapped = []; lines.forEach(line => { const words = pdfEsc(line).split(/\s+/); let out = ''; words.forEach(w => { if ((out + ' ' + w).length > 92) { wrapped.push(out); out = w; } else out += (out ? ' ' : '') + w; }); wrapped.push(out); });
  const pages = []; for (let i = 0; i < wrapped.length; i += 48) pages.push(wrapped.slice(i, i + 48));
  const objects = ['<< /Type /Catalog /Pages 2 0 R >>', '', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'];
  const kids = []; pages.forEach((page, i) => { const pageObj = 4 + i * 2; const contentObj = pageObj + 1; kids.push(`${pageObj} 0 R`); const stream = `BT /F1 10 Tf 42 800 Td 13 TL ${page.map((l, n) => `${n ? 'T* ' : ''}(${l}) Tj`).join(' ')} ET`; objects[pageObj - 1] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R >> >> /Contents ${contentObj} 0 R >>`; objects[contentObj - 1] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`; });
  objects[1] = `<< /Type /Pages /Kids [${kids.join(' ')}] /Count ${pages.length} >>`;
  let pdf = '%PDF-1.4\n'; const offsets = [0]; objects.forEach((o, i) => { offsets[i + 1] = pdf.length; pdf += `${i + 1} 0 obj\n${o}\nendobj\n`; }); const xref = pdf.length; pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.slice(1).map(n => String(n).padStart(10, '0') + ' 00000 n ').join('\n')}\ntrailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([pdf], { type: 'application/pdf' })); a.download = `rojgarnest-current-affairs-${AFF.days[0].date}.pdf`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
root.addEventListener('click', e => { const c = e.target.closest('[data-cat]'); if (c) { A.cat = c.dataset.cat; renderAffairs(); } if (e.target.closest('[data-download-ca]')) downloadAffairsPdf(); const m = e.target.closest('[data-hl-more]'); if (m) { A.more[m.dataset.hlMore] = true; renderAffairs(); } const tc = e.target.closest('[data-hl-topic]'); if (tc) { A.topic = tc.dataset.hlTopic; A.more = {}; renderAffairs(); } if (e.target.closest('[data-hl-imp]')) { A.imp = !A.imp; A.more = {}; renderAffairs(); } });
root.addEventListener('change', e => { if (e.target.id === 'affairsState') { A.state = e.target.value; renderAffairs(); } });

// ---------------- Mock tests ----------------
const Q = { set: null, i: 0, score: 0, answered: false, endAt: 0, timer: null, order: [], answers: [] };
const bestKey = id => 'nn-best-' + id;
function renderMockHome() {
  clearInterval(Q.timer); Q.set = null;
  root.innerHTML = `${head(t('mockHead'))}<p class="fl-note">${esc(t('mockNote'))}</p>
    <div class="mock-grid">${MOCK_SETS.map(s => { const b = localStorage.getItem(bestKey(s.id)); return `<button class="mock-card" data-set="${s.id}">
      <span class="mock-icon">${s.icon}</span><b>${esc(s.name[lang()])}</b><small>${esc(s.d[lang()])}</small>
      ${b != null ? `<span class="mock-best">🏆 ${esc(t('best')(b))}</span>` : ''}<span class="mock-go">${t('start')}</span></button>`; }).join('')}</div>
    <p class="pdf-note">ℹ️ ${t('disclaimer')}</p>
    <section class="group" style="margin-top:28px">${head(t('officialHead'), MOCK_LINKS.length)}<div class="grid links">${MOCK_LINKS.map(l => `<article class="sn-card"><div class="sn-header">${l.icon} ${esc(l.name[lang()])}</div><table class="sn-table"><tr><td>${esc(l.d[lang()])}</td></tr></table><div class="sn-btn-wrap"><a href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener noreferrer" class="sn-btn">${lang() === 'hi' ? 'खोलें' : 'Open'}</a></div></article>`).join('')}</div></section>`;
}
function startSet(id) {
  Q.set = MOCK_SETS.find(s => s.id === id); Q.i = 0; Q.score = 0; Q.answered = false; Q.answers = [];
  window.rnTrack?.('mock_test_start', { test: id });
  Q.order = Q.set.qs.map((_, k) => k).sort(() => Math.random() - 0.5); // har baar naya kram
  Q.endAt = Date.now() + 10 * 60 * 1000;
  clearInterval(Q.timer); Q.timer = setInterval(tick, 1000);
  renderQuestion();
}
function tick() {
  const left = Math.max(0, Q.endAt - Date.now()); const el = document.getElementById('qTimer');
  if (el) el.textContent = `⏱ ${String(Math.floor(left / 60000)).padStart(2, '0')}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}`;
  if (!left) { clearInterval(Q.timer); renderResult(true); }
}
function renderQuestion() {
  const q = Q.set.qs[Q.order[Q.i]]; const L = lang(); const n = Q.set.qs.length;
  root.innerHTML = `<div class="quiz">
    <div class="quiz-top"><button class="chip" data-back>${t('back')}</button><b>${Q.set.icon} ${esc(Q.set.name[L])}</b><span id="qTimer" class="quiz-timer"></span></div>
    <div class="quiz-progress"><span style="width:${((Q.i + 1) / n) * 100}%"></span></div>
    <div class="quiz-palette" aria-label="Question status">${Q.set.qs.map((_, k) => `<button data-q="${k}" class="${k === Q.i ? 'current' : ''} ${Q.answers[k] != null ? 'answered' : ''}" aria-label="Question ${k + 1}">${k + 1}</button>`).join('')}</div>
    <p class="quiz-count">${t('qOf')(Q.i + 1, n)}</p>
    <h2 class="quiz-q">${esc(q.q[L])}</h2>
    <div class="quiz-opts">${q.o.map((o, k) => `<button class="quiz-opt" data-opt="${k}"><span>${'ABCD'[k]}</span>${esc(o[L])}</button>`).join('')}</div>
    <div id="qFeedback"></div></div>`;
  tick(); if (Q.answers[Q.i] != null) showAnswered(Q.answers[Q.i]);
}
function showAnswered(k) {
  Q.answered = true;
  const q = Q.set.qs[Q.order[Q.i]]; const L = lang(); const ok = k === q.a;
  document.querySelectorAll('.quiz-opt').forEach((b, idx) => { b.disabled = true; if (idx === q.a) b.classList.add('right'); else if (idx === k) b.classList.add('wrong'); });
  const last = Q.i === Q.set.qs.length - 1;
  document.getElementById('qFeedback').innerHTML = `<div class="quiz-fb ${ok ? 'ok' : 'no'}"><b>${ok ? t('correct') : `${t('wrong')} ${esc(q.o[q.a][L])}`}</b><p>${esc(q.e[L])}</p></div>
    <button class="btn primary" data-next>${last ? t('finish') : t('next')}</button>`;
}
function answer(k) {
  if (Q.answers[Q.i] != null) return;
  Q.answers[Q.i] = k; showAnswered(k);
  document.querySelectorAll('[data-q]')[Q.i]?.classList.add('answered');
}
function renderResult(timeUp) {
  clearInterval(Q.timer); const n = Q.set.qs.length;
  Q.score = Q.answers.reduce((score, answer, i) => answer == null ? score : answer === Q.set.qs[Q.order[i]].a ? score + 1 : score - 0.25, 0);
  const pct = Math.max(0, Math.round(Q.score / n * 100));
  window.rnTrack?.('mock_test_complete', { test: Q.set.id, score_band: pct >= 80 ? '80_plus' : pct >= 50 ? '50_79' : 'under_50', timed_out: timeUp ? 'yes' : 'no' });
  const prev = +localStorage.getItem(bestKey(Q.set.id)) || 0; if (Q.score > prev || localStorage.getItem(bestKey(Q.set.id)) == null) localStorage.setItem(bestKey(Q.set.id), Q.score);
  root.innerHTML = `<div class="quiz quiz-result">
    ${timeUp ? `<p class="quiz-count">${t('timeUp')}</p>` : ''}
    <div class="score-ring" style="--p:${pct}"><span>${pct}%</span></div>
    <h2>${esc(t('result')(Q.score, n))}</h2><p>${pct >= 80 ? t('great') : pct >= 50 ? t('good') : t('low')}</p>
    <div class="actions" style="max-width:360px;margin:16px auto 0"><button class="btn primary" data-retry>${t('retry')}</button><button class="btn" data-back>${t('back')}</button></div></div>`;
}
root.addEventListener('click', e => {
  if (PAGE !== 'mock') return;
  const s = e.target.closest('[data-set]'); if (s) return startSet(s.dataset.set);
  const o = e.target.closest('[data-opt]'); if (o) return answer(+o.dataset.opt);
  const q = e.target.closest('[data-q]'); if (q) { Q.i = +q.dataset.q; Q.answered = Q.answers[Q.i] != null; return renderQuestion(); }
  if (e.target.closest('[data-next]')) { if (Q.i === Q.set.qs.length - 1) return renderResult(false); Q.i++; Q.answered = false; return renderQuestion(); }
  if (e.target.closest('[data-retry]')) return startSet(Q.set.id);
  if (e.target.closest('[data-back]')) return renderMockHome();
});

// ---------------- Start ----------------
const render = () => {
  if (PAGE === 'affairs') return renderAffairs();
  if (Q.set) return Q.answered ? null : renderQuestion(); // bhasha badalne par sawal dobara dikhao
  renderMockHome();
};
new MutationObserver(() => render()).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
render();
if (PAGE === 'affairs') fetch(`data/affairs.json?fresh=${Date.now()}`, { cache: 'no-store' }).then(r => r.json()).then(j => { AFF = j; renderAffairs(); }).catch(() => { AFF = { days: [], updatedAt: new Date().toISOString() }; renderAffairs(); });
})();

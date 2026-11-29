/* ================= JobSamaachaar — Current Affairs & Mock Test pages =================
   <body data-page="affairs"> ya data-page="mock". Bhasha page.js badalta hai (html lang). */
(() => {
'use strict';
const T = {
  hi: {
    all: 'सभी', india: '📍 भारत', source: 'स्रोत', open: 'खोलें →', updated: d => `अपडेट: ${d}`, none: 'अभी कोई खबर नहीं — कुछ देर बाद देखें।',
    credit: 'स्रोत: <a href="https://en.wikipedia.org/wiki/Portal:Current_events" target="_blank" rel="noopener noreferrer">Wikipedia — Current events</a> (CC BY-SA 4.0)। ख़बरें अंग्रेज़ी में हैं; हर ख़बर के साथ मूल समाचार का लिंक है।',
    affairsNote: 'हर दिन की मुख्य देश-दुनिया की घटनाएँ — प्रतियोगी परीक्षाओं (SSC, बैंक, UPSC, राज्य PSC) के करेंट अफेयर्स के लिए।',
    mockHead: '📝 प्रैक्टिस टेस्ट चुनें', mockNote: 'हर टेस्ट में 10 सवाल, 10 मिनट। हर जवाब के बाद सही उत्तर और व्याख्या दिखेगी।', start: 'टेस्ट शुरू करें →', best: n => `आपका सबसे अच्छा स्कोर: ${n}/10`, qOf: (i, n) => `सवाल ${i} / ${n}`,
    next: 'अगला सवाल →', finish: 'नतीजा देखें', correct: '✅ सही!', wrong: '❌ गलत। सही उत्तर:', timeUp: '⏰ समय समाप्त!', result: (s, n) => `आपका स्कोर: ${s} / ${n}`,
    great: 'शानदार! 🎉', good: 'अच्छा है, और अभ्यास करें 💪', low: 'घबराइए नहीं, दोबारा कोशिश करें 📚', retry: '🔁 दोबारा करें', back: '← सभी टेस्ट', officialHead: '🏛️ आधिकारिक मुफ़्त अभ्यास प्लेटफ़ॉर्म',
    disclaimer: 'ये अभ्यास प्रश्न केवल तैयारी के लिए हैं — किसी आधिकारिक परीक्षा के प्रश्न नहीं हैं।',
  },
  en: {
    all: 'All', india: '📍 India', source: 'Source', open: 'Open →', updated: d => `Updated: ${d}`, none: 'No news right now — please check back later.',
    credit: 'Source: <a href="https://en.wikipedia.org/wiki/Portal:Current_events" target="_blank" rel="noopener noreferrer">Wikipedia — Current events</a> (CC BY-SA 4.0). Each item links to the original news report.',
    affairsNote: 'Key national and world events of each day — for current-affairs preparation for SSC, banking, UPSC and state PSC exams.',
    mockHead: '📝 Choose a practice test', mockNote: '10 questions, 10 minutes each. You see the correct answer and explanation after every question.', start: 'Start test →', best: n => `Your best score: ${n}/10`, qOf: (i, n) => `Question ${i} of ${n}`,
    next: 'Next question →', finish: 'See result', correct: '✅ Correct!', wrong: '❌ Wrong. Correct answer:', timeUp: '⏰ Time is up!', result: (s, n) => `Your score: ${s} / ${n}`,
    great: 'Excellent! 🎉', good: 'Good — keep practising 💪', low: "Don't worry, try again 📚", retry: '🔁 Try again', back: '← All tests', officialHead: '🏛️ Official free practice platforms',
    disclaimer: 'These practice questions are for preparation only — they are not questions from any official exam.',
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
let AFF = null; const A = { cat: '' };
const CAT_ICON = { 'Armed conflicts and attacks': '⚔️', 'Arts and culture': '🎭', 'Business and economy': '💹', 'Disasters and accidents': '🌪️', 'Health and environment': '🌿', 'International relations': '🌐', 'Law and crime': '⚖️', 'Politics and elections': '🗳️', 'Science and technology': '🔬', 'Sports': '🏅' };
function renderAffairs() {
  if (!AFF) { root.innerHTML = '<div class="grid">' + '<div class="skel"></div>'.repeat(6) + '</div>'; return; }
  const all = AFF.days.flatMap(d => d.events);
  const cats = [...new Set(all.map(e => e.cat).filter(Boolean))];
  const pass = e => !A.cat || (A.cat === 'india' ? e.india : e.cat === A.cat);
  const catName = e => (lang() === 'hi' && e.catHi) ? e.catHi : e.cat;
  const chip = (v, label, n) => `<button class="chip ${A.cat === v ? 'active' : ''}" data-cat="${esc(v)}">${label} <small>${n}</small></button>`;
  root.innerHTML = `
    <p class="fl-note">${esc(t('affairsNote'))} <b>${esc(t('updated')(new Date(AFF.updatedAt).toLocaleString(lang() === 'hi' ? 'hi-IN' : 'en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })))}</b></p>
    <div class="chip-wrap">${chip('', t('all'), all.length)}${chip('india', t('india'), all.filter(e => e.india).length)}${cats.map(c => { const s = all.find(e => e.cat === c); return chip(c, `${CAT_ICON[c] || '📰'} ${esc(catName(s))}`, all.filter(e => e.cat === c).length); }).join('')}</div>
    ${AFF.days.map(d => { const ev = d.events.filter(pass); return ev.length ? `<section class="group">${head('🗓️ ' + fmtDay(d.date), ev.length)}
      <div class="ca-grid">${ev.map(e => `<article class="ca-card${e.india ? ' in' : ''}">
        <div class="tags"><span class="tag">${CAT_ICON[e.cat] || '📰'} ${esc(catName(e))}</span>${e.india ? '<span class="tag k-job">📍 India</span>' : ''}</div>
        ${e.topic ? `<h3>${esc(e.topic)}</h3>` : ''}<p>${esc(e.text)}</p>
        ${e.src && e.src.length ? `<div class="ca-src">${t('source')}: ${e.src.map(s => `<a href="${esc(safeUrl(s.u))}" target="_blank" rel="noopener noreferrer nofollow">${esc(s.t || 'link')}</a>`).join(' · ')}</div>` : ''}
      </article>`).join('')}</div></section>` : ''; }).join('') || `<div class="empty">${t('none')}</div>`}
    <p class="credit">${t('credit')}</p>`;
}
root.addEventListener('click', e => { const c = e.target.closest('[data-cat]'); if (c) { A.cat = c.dataset.cat; renderAffairs(); } });

// ---------------- Mock tests ----------------
const Q = { set: null, i: 0, score: 0, answered: false, endAt: 0, timer: null, order: [] };
const bestKey = id => 'nn-best-' + id;
function renderMockHome() {
  clearInterval(Q.timer); Q.set = null;
  root.innerHTML = `${head(t('mockHead'))}<p class="fl-note">${esc(t('mockNote'))}</p>
    <div class="mock-grid">${MOCK_SETS.map(s => { const b = localStorage.getItem(bestKey(s.id)); return `<button class="mock-card" data-set="${s.id}">
      <span class="mock-icon">${s.icon}</span><b>${esc(s.name[lang()])}</b><small>${esc(s.d[lang()])}</small>
      ${b != null ? `<span class="mock-best">🏆 ${esc(t('best')(b))}</span>` : ''}<span class="mock-go">${t('start')}</span></button>`; }).join('')}</div>
    <p class="pdf-note">ℹ️ ${t('disclaimer')}</p>
    <section class="group" style="margin-top:28px">${head(t('officialHead'), MOCK_LINKS.length)}<div class="grid links">${MOCK_LINKS.map(l => `<a class="card link-card in" href="${esc(safeUrl(l.url))}" target="_blank" rel="noopener noreferrer">
      <span class="lc-icon">${l.icon}</span><div><h3>${esc(l.name[lang()])}</h3><p>${esc(l.d[lang()])}</p></div><span class="cta">${t('open')}</span></a>`).join('')}</div></section>`;
}
function startSet(id) {
  Q.set = MOCK_SETS.find(s => s.id === id); Q.i = 0; Q.score = 0; Q.answered = false;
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
    <div class="quiz-progress"><span style="width:${(Q.i / n) * 100}%"></span></div>
    <p class="quiz-count">${t('qOf')(Q.i + 1, n)}</p>
    <h2 class="quiz-q">${esc(q.q[L])}</h2>
    <div class="quiz-opts">${q.o.map((o, k) => `<button class="quiz-opt" data-opt="${k}"><span>${'ABCD'[k]}</span>${esc(o[L])}</button>`).join('')}</div>
    <div id="qFeedback"></div></div>`;
  tick();
}
function answer(k) {
  if (Q.answered) return; Q.answered = true;
  const q = Q.set.qs[Q.order[Q.i]]; const L = lang(); const ok = k === q.a; if (ok) Q.score++;
  document.querySelectorAll('.quiz-opt').forEach((b, idx) => { b.disabled = true; if (idx === q.a) b.classList.add('right'); else if (idx === k) b.classList.add('wrong'); });
  const last = Q.i === Q.set.qs.length - 1;
  document.getElementById('qFeedback').innerHTML = `<div class="quiz-fb ${ok ? 'ok' : 'no'}"><b>${ok ? t('correct') : `${t('wrong')} ${esc(q.o[q.a][L])}`}</b><p>${esc(q.e[L])}</p></div>
    <button class="btn primary" data-next>${last ? t('finish') : t('next')}</button>`;
}
function renderResult(timeUp) {
  clearInterval(Q.timer); const n = Q.set.qs.length; const pct = Math.round(Q.score / n * 100);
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
if (PAGE === 'affairs') fetch('data/affairs.json', { cache: 'no-cache' }).then(r => r.json()).then(j => { AFF = j; renderAffairs(); }).catch(() => { AFF = { days: [], updatedAt: new Date().toISOString() }; renderAffairs(); });
})();

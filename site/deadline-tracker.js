import { ageOnCutoff } from './age-check.js';

export function upcomingDeadlines(items, today, state = '') {
  return items.filter(item => item.kind === 'job'
    && typeof item.id === 'string' && /^[a-f0-9]{12}$/i.test(item.id)
    && typeof item.title === 'string' && item.title.trim()
    && typeof item.lastDate === 'string'
    && ageOnCutoff(today, item.lastDate) !== null
    && (!state || item.state === state || item.states?.includes(state)))
    .sort((a, b) => a.lastDate.localeCompare(b.lastDate) || a.title.localeCompare(b.title));
}

const section = typeof document === 'undefined' ? null : document.querySelector('#job-deadlines');
if (section) {
  const filter = section.querySelector('select');
  const status = section.querySelector('[role="status"]');
  const list = section.querySelector('ul');
  const more = section.querySelector('[data-more]');
  const retry = section.querySelector('[data-retry]');
  let items = [];
  let limit = 20;
  const render = () => {
    const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata' }).format(new Date());
    const matches = upcomingDeadlines(items, today, filter.value);
    list.replaceChildren(...matches.slice(0, limit).map(item => {
      const li = document.createElement('li');
      const link = document.createElement('a');
      link.href = `/jobs/${item.id}.html`;
      link.textContent = item.title;
      const date = document.createElement('time');
      date.dateTime = item.lastDate;
      date.textContent = item.lastDate;
      li.append(date, ' · ', link);
      return li;
    }));
    status.textContent = matches.length
      ? `Showing ${list.children.length} of ${matches.length} deadlines / अंतिम तिथियाँ`
      : 'No upcoming deadlines for this filter. / इस फ़िल्टर में कोई आगामी अंतिम तिथि नहीं मिली।';
    more.hidden = matches.length <= limit;
  };
  const load = async () => {
    retry.hidden = true;
    status.textContent = 'Loading deadlines… / अंतिम तिथियाँ लोड हो रही हैं…';
    try {
      const response = await fetch('/data/jobs.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('Vacancy feed unavailable');
      const feed = await response.json();
      if (!Array.isArray(feed.items)) throw new Error('Invalid vacancy feed');
      items = feed.items;
      const states = new Set(items.flatMap(item => [item.state, ...(Array.isArray(item.states) ? item.states : [])]).filter(Boolean));
      filter.replaceChildren(new Option('All states / सभी राज्य', ''),
        ...[...states].sort().map(state => new Option(state, state)));
      filter.disabled = false;
      render();
    } catch {
      status.textContent = 'Could not load deadlines. / अंतिम तिथियाँ लोड नहीं हो सकीं।';
      retry.hidden = false;
    }
  };
  filter.addEventListener('change', () => { limit = 20; render(); });
  more.addEventListener('click', () => { limit += 20; render(); });
  retry.addEventListener('click', load);
  section.addEventListener('toggle', () => { if (section.open) load(); }, { once: true });
}

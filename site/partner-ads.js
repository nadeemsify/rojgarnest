// Home-page partner ads: ribbon ads plus a dismissible DaniyalTech video ad.
// Har ad user band kar sakta hai — band karne par us session mein dobara nahi dikhti.
// Har link par RojgarNest ka tag (utm_source / ref), taaki partner ko pata chale traffic hamare through aaya.
(function () {
  const TAG = 'utm_source=rojgarnest&utm_medium=referral&ref=rojgarnest';
  const ADS = [
    {
      id: 'eizytrips', cls: 'eizy',
      logo: 'https://www.eizytrips.com/uploads/logo/1789989780_1789989782_c22c6d70b16c773ffd71.png',
      url: `https://www.eizytrips.com/?${TAG}&utm_campaign=rojgarnest_ribbon`,
      hi: ['सस्ती फ़्लाइट, होटल, बस और वीज़ा', 'एक ही जगह — EizyTrips पर अभी बुक करें', 'अभी बुक करें'],
      en: ['Cheap flights, hotels, buses & visas', 'All in one place — book now on EizyTrips', 'Book now'],
    },
    {
      id: 'drive-india', cls: 'drive',
      logo: 'https://drive-india.com/icons/drive-india-logo.png',
      url: `https://drive-india.com/?${TAG}&utm_campaign=rojgarnest_ribbon`,
      hi: ['बाइक, ऑटो और कार राइड', 'किराना, दुकानें और लोकल सेवाएँ भी — Drive India पर', 'राइड बुक करें'],
      en: ['Bike, auto & car rides', 'Plus groceries, shops and local services — on Drive India', 'Book a ride'],
    },
  ];
  const VIDEO_AD = {
    id: 'daniyaltech-video',
    src: 'assets/ads/DaniyalTech-RojgarNest-Preview.mp4',
    url: 'https://daniyaltech.com/',
  };
  const KEY = id => `rn_ad_closed_${id}`;
  const closed = id => { try { return sessionStorage.getItem(KEY(id)) === '1'; } catch (e) { return false; } };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const both = (hi, en) => `<span class="only-hi">${esc(hi)}</span><span class="only-en">${esc(en)}</span>`;

  function render() {
    const anchor = document.getElementById('ticker');
    if (!anchor) return;
    const list = ADS.filter(a => !closed(a.id));
    if (!list.length) return;
    const box = document.createElement('div');
    box.className = 'partner-ribbons';
    box.innerHTML = list.map(a => `
      <div class="pr-ribbon ${a.cls}" data-ad="${a.id}">
        <a class="pr-link" href="${esc(a.url)}" target="_blank" rel="noopener sponsored">
          <span class="pr-logo"><img src="${esc(a.logo)}" alt="" width="44" height="44" loading="lazy" referrerpolicy="no-referrer"></span>
          <span class="pr-text"><b>${both(a.hi[0], a.en[0])}</b><small>${both(a.hi[1], a.en[1])}</small></span>
          <span class="pr-cta">${both(a.hi[2], a.en[2])} →</span>
        </a>
        <span class="pr-tag">${both('विज्ञापन', 'Ad')}</span>
        <button class="pr-close" type="button" aria-label="Close advertisement">✕</button>
      </div>`).join('');
    anchor.insertAdjacentElement('afterend', box);
    box.addEventListener('click', e => {
      const btn = e.target.closest('.pr-close'); if (!btn) return;
      const ribbon = btn.closest('.pr-ribbon');
      try { sessionStorage.setItem(KEY(ribbon.dataset.ad), '1'); } catch (err) { /* private mode */ }
      ribbon.classList.add('pr-hide');
      setTimeout(() => { ribbon.remove(); if (!box.children.length) box.remove(); }, 350);
    });
  }

  function renderVideoAd() {
    if (closed(VIDEO_AD.id) || document.querySelector('[data-video-ad]')) return;
    const card = document.createElement('aside');
    card.className = 'video-ad';
    card.dataset.videoAd = VIDEO_AD.id;
    card.setAttribute('aria-label', 'Advertisement: DaniyalTech Home Solutions');
    card.innerHTML = `
      <div class="video-ad-head">
        <span>${both('विज्ञापन', 'Advertisement')}</span>
        <button class="video-ad-close" type="button" aria-label="Close advertisement">✕</button>
      </div>
      <video class="video-ad-media" controls autoplay muted loop playsinline preload="metadata" aria-label="DaniyalTech Home Solutions advertisement">
        <source src="${esc(VIDEO_AD.src)}" type="video/mp4">
      </video>
      <a class="video-ad-link" href="${esc(VIDEO_AD.url)}" target="_blank" rel="noopener sponsored">
        <span><b>DaniyalTech Home Solutions</b><small>${both('सेवा देखें', 'View services')}</small></span>
        <strong>${both('वेबसाइट खोलें', 'Visit website')} →</strong>
      </a>`;
    document.body.appendChild(card);
    const video = card.querySelector('video');
    video.play().catch(() => { /* browser may require the user to press play */ });
    const dismiss = () => {
      try { sessionStorage.setItem(KEY(VIDEO_AD.id), '1'); } catch (err) { /* private mode */ }
      video.pause();
      card.classList.add('video-ad-hide');
      setTimeout(() => card.remove(), 300);
    };
    card.querySelector('.video-ad-close').addEventListener('click', dismiss);
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && card.isConnected) dismiss();
    }, { once: true });
  }

  function init() {
    render();
    setTimeout(renderVideoAd, 700);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

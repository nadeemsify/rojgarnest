// Shared by the browser and the static job page generator.
globalThis.RnVacancy = (() => {
  const fallback = 'As per official notification';
  function feeRows(it) {
    const p = it.pdfInfo || {};
    const note = [p.feeNote,it.feeNote].filter(Boolean).join(' ');
    const extra = /(?:gst|tax)/i.test(note) && !/(?:gst|tax) included/i.test(note);
    const groups = new Map();
    const entries = Object.entries({...p.fees,...it.fees});
    if (!entries.length) entries.push(['Application fee',it.fee ?? p.fee]);
    for (const [category,v] of entries) {
      const raw = String(v ?? '').trim();
      const amount = /^(?:exempt(?: \/ nil)?|nil|free|no fee)$/i.test(raw) ? '₹0'
        : extra || !/^(?:₹|rs\.?|inr)?\s*\d[\d,]*(?:\.\d{1,2})?(?:\/-)?$/i.test(raw) ? fallback
        : '₹' + raw.replace(/^(?:₹|rs\.?|inr)?\s*|\/-$/gi,'');
      if (!groups.has(amount)) groups.set(amount,[]);
      groups.get(amount).push(category);
    }
    return Array.from(groups,([amount,names])=>[names.join(' / '),amount]);
  }

  // Editorial details scoped to the specific official notices, never to an employer.
  const reviewed = {
    'https://www.nhpcindia.com/assests/pzi_public/job/details_1795520940_9576.pdf': {
      org:'NHPC Limited & NHDC Limited', ref:'NH/Talent Acquisition/07/2026', site:'https://www.nhpcindia.com/welcome/job',
      role:'Trainee Engineer (E2)', posts:[['Civil · NHPC',64],['Electrical · NHPC 76, NHDC 12',88],['Mechanical · NHPC 48, NHDC 5',53]],
      qual:'Full-time BE / BTech / BSc Engineering in the relevant discipline with 60% or equivalent, or eligible AMIE qualification. See notice for relaxations.',
      pay:'₹50,000 – ₹1,60,000 (IDA)', selection:'GATE 2025/2026 (75%) · Group discussion (5%) · Interview (20%)',
      start:'10:00 AM IST', end:'5:00 PM IST',
      how:'Select advertisement 07/2026, register with your GATE details, upload documents and save the submitted form.'
    },
    'https://ippbonline.bank.in/documents/20133/133019/1796453898725.pdf': {
      org:'India Post Payments Bank',ref:'IPPB/CO/HR/RECT/2026-27/02',site:'https://ippbonline.bank.in/web/ippb/current-openings',
      role:'Cyber Security Expert (Contract)',qual:'Full-time regular BSc / MSc or BE / BTech / ME / MTech in the disciplines specified in the notice, or MCA.',
      selection:'Personal interview. The bank may shortlist or conduct a test.',start:'10:00 AM IST',end:'11:59 PM IST',
      how:'Check the experience requirements, register on the IPPB application portal, submit your documents and save the receipt.'
    }
  };

  function buttons(it,apply,hi=false) {
    const p=it.pdfInfo||{}, tr=(en,hindi)=>hi?hindi:en;
    const notice=[it.pdf || it.url, it.isPdf||it.pdf?tr('Notification PDF','सूचना PDF'):tr('Official listing','आधिकारिक विवरण')];
    if (p.mode==='email') return [notice];
    if (p.mode==='offline' && it.isPdf && Number.isInteger(p.formPage) && p.formPage>0)
      return [notice,[it.url.split('#')[0]+'#page='+p.formPage,tr('Application form','आवेदन फॉर्म')]];
    if (apply && apply.startsWith('https://')) return [notice,[apply,tr('Apply','आवेदन करें')]];
    return [notice];
  }
  function render(it,{org,site,where,apply,esc,fmt,hi=false,page=false}) {
    const p=it.pdfInfo || {}, r=reviewed[it.url] || {};
    const tr=(en,hindi)=>hi?hindi:en;
    const val=v=>v===0?'0':String(v??'').replace(/\s+/g,' ').trim()||'-';
    const txt=v=>esc(val(v));
    const url=v=>{try{const u=new URL(v);return /^https?:$/.test(u.protocol)&&!u.username&&!u.password?u.href:''}catch{return ''}};
    const link=(href,label)=>'<a target="_blank" rel="noopener noreferrer nofollow" href="'+esc(href)+'">'+esc(label)+'</a>';
    const source=url(it.url), pdf=url(it.pdf), dest=url(apply), website=url(it.employerSite||r.site||(it.source==='hrex'?'':site||source));
    const row=(name,value,href)=>'<tr><th scope="row">'+esc(name)+'</th><td>'+(href?link(href,value):txt(value))+'</td></tr>';
    const table=rows=>'<table class="sn-table"><tbody>'+rows.map(a=>row(...a)).join('')+'</tbody></table>';
    const heading=name=>'<div class="sn-header">'+name+'</div>';
    const date=(d,time)=>d && /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d)) ? [fmt(d),time].filter(Boolean).join(' · '):'-';
    const post=r.role||it.postName||it.title, count=it.vacancies??p.posts;
    const posts=it.postCounts || r.posts || [[post,count]];
    const cats=Object.entries({...p.categories,...it.categories}).map(([k,v])=>k+' '+val(v)).join(' · ');
    const age=p.age||[it.minAge!=null?'Min '+it.minAge:'',it.maxAge!=null?'Max '+it.maxAge:''].filter(Boolean).join(', ');
    const mode=({email:tr('Email','ईमेल'),online:tr('Online','ऑनलाइन'),offline:tr('Offline / By post','डाक द्वारा'),walkin:tr('Walk-in','वॉक-इन')})[p.mode] || (dest?tr('Online','ऑनलाइन'):'-');
    const sector=it.dept==='psu'?'PSU':({private:tr('Private','निजी'),central:tr('Central government','केंद्र सरकार'),state:tr('State government','राज्य सरकार')})[it.level];
    const location=[it.district&&!String(where).toLowerCase().includes(it.district.toLowerCase())?it.district:'',where==='-'?'':where].filter(Boolean).join(', ');
    const facts=[[tr('Category-wise vacancies','श्रेणीवार पद'),cats],[tr('Pay scale','वेतन'),it.salary||r.pay||p.pay],[tr('Age limit','आयु सीमा'),age],
      [tr('Experience','अनुभव'),it.exp],[tr('Selection process','चयन प्रक्रिया'),r.selection||it.selection||p.selection]];
    if(it.checkedAt && Number.isFinite(Date.parse(it.checkedAt))) {
      const day=new Date(Date.parse(it.checkedAt)+19800000).toISOString().slice(0,10);
      facts.push([tr('Last link check (IST)','लिंक की अंतिम जाँच (IST)'),date(day)]);
    }
    if(url(site)||source) facts.push([tr('Listing source','सूची का स्रोत'),new URL(url(site)||source).hostname]);
    if(it.agePreference) facts.push([tr('Age preference','आयु वरीयता'),it.agePreference]);
    if(it.venue) facts.push([tr('Venue','स्थान'),it.venue]);
    if(it.desc) facts.push([tr('Description','विवरण'),it.desc]);
    const how=it.howToApply||p.howToApply||(!hi&&r.how)||
      (it.source==='punjab'&&it.company?tr('Search Punjab Rozgar for ','पंजाब रोज़गार में खोजें ')+post+' · '+it.company:
       p.mode==='offline'?tr('Use the form and postal address in the notification. Check the receipt deadline.','सूचना में दिया फॉर्म, पता और प्राप्ति की अंतिम तिथि देखें।'):
       p.mode==='walkin'?tr('Check the venue, reporting time and document list in the notice.','सूचना में स्थान, समय और दस्तावेज़ देखें।'):
       dest?tr('Open the official application, confirm the post and eligibility, submit your documents and save the receipt.','आधिकारिक आवेदन खोलें, पद और योग्यता जाँचें, दस्तावेज़ जमा करें और रसीद सुरक्षित रखें।'):'-');
    if(url(it.corrigendum)) facts.push([tr('Official correction','आधिकारिक संशोधन'),tr('Read correction','संशोधन पढ़ें'),url(it.corrigendum)]);
    const actions=buttons({...it,url:source,pdf},dest,hi).map(([href,label])=>link(href,label));
    const instructions=how;
    const email=p.mode==='email' && p.applyEmail ? '<p><strong>'+tr('Application email','आवेदन ईमेल')+'</strong> · <span dir="ltr" style="overflow-wrap:anywhere;user-select:text">'+txt(p.applyEmail)+'</span></p>' : '';
    return '<section class="rn-vacancy"><div class="rn-location">'+tr('Job location','नौकरी का स्थान')+' · '+txt(location)+'</div><div class="rn-ref">'+tr('Advertisement No.','विज्ञापन संख्या')+' '+txt(r.ref||p.ref||it.advtNo)+'</div>'+
      '<div class="sn-card">'+(page?heading('Overview &amp; Sector Details'):heading(tr('Organization','संस्था')))+
      table([[tr('Organization name','संस्था'),r.org||org],[tr('Sector','क्षेत्र'),sector],[tr('Post name','पद'),post],[tr('Total vacancies','कुल पद'),count],
        [tr('Educational qualification','शैक्षणिक योग्यता'),r.qual||it.qual||p.qual],[tr('Official website','आधिकारिक वेबसाइट'),website?new URL(website).hostname:'-',website],[tr('Application mode','आवेदन का तरीका'),mode]])+'</div>'+
      '<div class="sn-card">'+heading(tr('Post Details','पद विवरण'))+posts.map(([name,n])=>'<div class="rn-post"><strong>'+txt(name)+'</strong><b>'+txt(n)+(n!=null?tr(' posts',' पद'):'')+'</b></div>').join('')+
      '<ul>'+facts.map(([k,v,href])=>'<li><strong>'+esc(k)+'</strong> · '+(href?link(href,v):txt(v))+'</li>').join('')+'</ul></div>'+
      '<div class="sn-card">'+heading(tr('Application Fees','आवेदन शुल्क'))+table(feeRows(it).map(([k,v])=>[hi&&k==='Application fee'?'आवेदन शुल्क':k,v===fallback&&hi?'आधिकारिक सूचना के अनुसार':v]))+'</div>'+
      '<div class="sn-card" id="how-to-apply" tabindex="-1">'+heading(tr('How to Apply','आवेदन कैसे करें'))+email+'<p style="padding:10px 14px">'+txt(instructions)+'</p></div>'+
      '<div class="sn-card">'+heading(tr('Important Dates','महत्वपूर्ण तिथियाँ'))+table([[tr('Notification date','सूचना तिथि'),date(it.date||p.date)],[tr('Applications open','आवेदन शुरू'),date(it.startDate||p.startDate,r.start)],
      [tr('Fee deadline','शुल्क की अंतिम तिथि'),date(p.feeLastDate)],[tr('Exam / interview','परीक्षा / साक्षात्कार'),date(p.examDate)],[tr('Last date','अंतिम तिथि'),date(it.lastDate||p.lastDate,r.end)]])+'</div>'+
      '<div class="sn-card">'+heading(tr('Official Action Links','आधिकारिक लिंक'))+'<div class="rn-links" style="padding:10px 14px">'+(actions.join('')||'-')+'</div></div></section>';
  }
  return {render,feeRows,buttons};
})();

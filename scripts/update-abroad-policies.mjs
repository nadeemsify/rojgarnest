import fs from 'node:fs';
import path from 'node:path';
const dir = path.resolve('site/abroad-jobs/pages');
const ext = (url, label) => `<a href="${url}" target="_blank" rel="noopener noreferrer">${label}</a>`;
const contact = '<a href="https://www.rojgarnest.in/contact.html">RojgarNest contact page</a>';
const content = {
  'privacy-policy.html': `
      <h2>Your personal details</h2>
      <p>Jobs browse karne ke liye hum aapka naam, mobile number, email, resume ya application details nahi maangte.</p>
      <p>Contact form se aap apni marzi se jo naam, email aur message bhejte hain, unka use aapki enquiry ka jawab dene ke liye hota hai. Sandesh hamari existing email form service, <a href="https://web3forms.com/privacy">Web3Forms</a>, ke through bheja jata hai. Sensitive documents ya job applications is form par na bhejein.</p>
      <p>Job application sambandhit employer ki website par hoti hai. Wahan personal information dene se pehle us employer ki privacy policy padhein.</p>
      <p>Advertisements aur analytics ke liye Google aur uske partners cookies ya technical usage data process kar sakte hain. Jahan consent zaroori hai, aapko apni choices dene ka option milna chahiye. Details: <a href="https://policies.google.com/technologies/partner-sites">Google ki data-use information</a>.</p>
      <p><a href="https://www.rojgarnest.in/privacy.html">RojgarNest Privacy Policy</a> · ${contact}</p>`,
  'disclaimer.html': `
      <h2>Job information and verification</h2>
      <p>Globaly Approach is the international jobs information section of RojgarNest. We are not the hiring employer or a recruiting agent. This section does not collect recruitment or application fees.</p>
      <p>Published vacancy records are checked against an employer listing and the matching individual vacancy record. Each card links to that employer posting. A check establishes the source and observed vacancy status; it does not confirm a job offer, visa sponsorship, nationality eligibility or future availability.</p>
      <h2>Details that employers do not publish</h2>
      <p>Salary, work authorisation and other conditions are not guessed. Where the employer feed does not disclose a field, the card says so and directs you to the full employer requirements. Confirm all essential conditions directly with the employer before applying or travelling.</p>
      <h2>Corrections and safety</h2>
      <p>Report incorrect or expired information using the ${contact}, with the vacancy reference and official evidence. Check overseas recruitment requirements with ${ext('https://emigrate.gov.in', 'eMigrate')} or the relevant Indian mission. This page is general information, not personal legal or immigration advice.</p>`,
  'terms.html': `
      <h2>Service</h2>
      <p>This section provides free access to international vacancy information and official employer application links. RojgarNest is not a party to any employment agreement and does not select applicants or promise employment, earnings, immigration permission or sponsorship.</p>
      <h2>Using listings</h2>
      <p>Check the complete official vacancy and the employer's eligibility, nationality, experience, work-authorisation and application requirements. The employer controls application decisions and may close or change a vacancy after our last check.</p>
      <h2>Applications and payments</h2>
      <p>Submit applications only on the linked employer website after checking its identity and terms. No payment is required to browse this section. Employer or government processes may have their own requirements, which must be checked at the relevant official source.</p>
      <h2>Feedback</h2>
      <p>Report misleading content, broken links or suspected impersonation using the ${contact}. Do not send sensitive documents through public issues.</p>`,
  'takedown.html': `
      <h2>Report incorrect, expired or unauthorised content</h2>
      <p>Use the ${contact}. Include the page URL, vacancy reference, the issue and a supporting official source. For a copyright concern, identify the work and the material you believe is affected. Send only the information needed to review the request.</p>
      <h2>Review</h2>
      <p>Reported content will be reviewed against the source. Confirmed incorrect or unsupported listings should be withheld or corrected. We do not promise a response within an unstaffed fixed number of hours.</p>
      <h2>Personal information</h2>
      <p>Do not submit passports, identity numbers, banking information or other sensitive documents in a public GitHub issue. This section publishes vacancy metadata and links to employers; candidate applications are handled on employer websites.</p>`,
  'scam-alert-guide.html': `
      <h2>Check the employer and vacancy</h2>
      <p>Open the employer's official careers website independently. Match the vacancy reference, role, location and application destination. A message, logo, HTTPS address or search result alone does not prove that an offer is genuine.</p>
      <h2>Recruiting agents and fees</h2>
      <p>Check an agent's active registration and address on ${ext('https://emigrate.gov.in', 'eMigrate')}. MEA guidance describes recruitment through registered agents and permitted direct employer channels; the applicable requirements depend on the recruitment route and worker.</p>
      <p>The ${ext('https://www.pib.gov.in/PressReleasePage.aspx?PRID=1985025', 'MEA advisory published by PIB')} states a recruiting-agent service-charge limit of ₹30,000 plus GST and requires a receipt. Consult current official guidance for the scope and applicable charges. This is not a promise that every total cost above that amount proves fraud.</p>
      <p>For direct recruitment guidance, see ${ext('https://www.mea.gov.in/Images/attach/11_Foreign_Employer.pdf', 'MEA information for foreign employers')}.</p>
      <h2>Warning signs</h2>
      <ul><li>Pressure to pay before independent verification.</li><li>Payment to an unrelated person or an account that cannot be matched to the verified organisation.</li><li>Claims of guaranteed selection or visa approval.</li><li>Requests for passwords, OTPs or unnecessary identity documents.</li><li>Salary, contract terms or employer details that differ from the official vacancy.</li></ul>
      <p>Unsolicited WhatsApp or Telegram messages deserve independent checks; the communication channel by itself does not establish fraud.</p>
      <h2>Before accepting an offer</h2>
      <p>Obtain written employer and contract details, including salary, hours, work location, deductions and accommodation where applicable. Check visa, emigration-clearance and attestation requirements with eMigrate or the relevant Indian mission; do not assume one rule applies to every applicant.</p>
      <h2>Report concerns</h2>
      <ul><li>${ext('https://www.madad.gov.in/madad/', 'MADAD — Ministry of External Affairs')} for consular grievances.</li><li>${ext('https://cybercrime.gov.in', 'National Cybercrime Reporting Portal')} for cybercrime complaints. For financial cyber fraud, the portal gives helpline 1930.</li><li>Contact the appropriate police authority for advice on a police complaint. A portal submission is not automatically an FIR.</li></ul>
      <p>Official resources checked on ${new Date().toISOString().slice(0, 10)}. Follow current instructions on those official websites.</p>`,
};
for (const [name, body] of Object.entries(content)) {
  const file = path.join(dir, name);
  let html = fs.readFileSync(file, 'utf8');
  const start = html.indexOf('<div class="legal-content">');
  const footer = html.indexOf('<footer class="footer">', start);
  if (start < 0 || footer < 0) throw new Error(`Policy structure changed: ${name}`);
  html = html.slice(0, start) + '<div class="legal-content">' + body + '\n    </div>\n  </div>\n\n  ' + html.slice(footer);
  fs.writeFileSync(file, html);
}
console.log('Updated five policy pages to actual operation and linked official guidance');

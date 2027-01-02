import fs from 'node:fs';
import path from 'node:path';
import { load } from 'cheerio';
const section = path.resolve('site/abroad-jobs');
const existing = load(fs.readFileSync('site/contact.html', 'utf8'));
const email = existing('a[href^="mailto:"]').first().attr('href')?.slice(7);
const publicFormKey = existing('#contactForm input[name="access_key"]').attr('value');
if (email !== 'contact@rojgarnest.in' || !publicFormKey) throw new Error('Existing RojgarNest contact configuration is missing or changed');
let html = fs.readFileSync(path.join(section, 'pages/disclaimer.html'), 'utf8');
html = html.replace(/<title>[^<]+<\/title>/, '<title>Contact Globally Approach | RojgarNest</title>')
  .replace(/<h1>[^<]+<\/h1>/, '<h1>Contact Us</h1>')
  .replace(/(<section class="page-header">[\s\S]*?<p>)[\s\S]*?(<\/p>)/, '$1Report an incorrect vacancy, broken link or send feedback.$2')
  .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Contact Globally Approach by RojgarNest about overseas job corrections, broken links and feedback. Email contact@rojgarnest.in or use the contact form.">')
  .replace(/<link rel="canonical" href="[^"]*">/, '<link rel="canonical" href="https://www.rojgarnest.in/abroad-jobs/pages/contact.html">');
const start = html.indexOf('<div class="legal-content">');
const footer = html.indexOf('<footer class="footer">', start);
if (start < 0 || footer < 0) throw new Error('Contact page layout could not be derived');
const body = `<div class="legal-content">
      <p><strong>Email:</strong> <a href="mailto:${email}">${email}</a></p>
      <p>Use this form for corrections, expired vacancies, broken links, suspected impersonation or feedback about the international section. Apply for jobs only on the linked employer websites.</p>
      <form class="contact-form" id="contactForm" action="https://api.web3forms.com/submit" method="POST">
        <input type="hidden" name="access_key" value="${publicFormKey}">
        <input type="hidden" name="from_name" value="Globally Approach — RojgarNest International Jobs">
        <input type="text" name="_honey" class="hp-field" tabindex="-1" autocomplete="off" aria-hidden="true">
        <div class="contact-form-grid">
          <label>Name<input name="name" required maxlength="80" autocomplete="name"></label>
          <label>Your email<input type="email" name="email" required maxlength="160" autocomplete="email"></label>
          <label>Reason<select name="purpose" required><option value="">Select a reason</option><option>Incorrect or expired international vacancy</option><option>Broken official link</option><option>Suspected fraud or impersonation</option><option>Privacy or content removal</option><option>Technical issue or feedback</option><option>Advertisement or partnership</option><option>Other</option></select></label>
          <label>Subject<input name="subject" required maxlength="160"></label>
        </div>
        <label>Vacancy or page URL (optional)<input type="url" name="vacancy_url" maxlength="1500" placeholder="https://..."></label>
        <label>Message<textarea name="message" required minlength="10" maxlength="4000" rows="6"></textarea></label>
        <p class="contact-note">Submitting sends your name, email and message through our existing form email service to handle your enquiry. Please do not send passports, bank details, passwords, OTPs or job applications. <a href="privacy-policy.html">Privacy policy</a>.</p>
        <button class="btn btn-primary" type="submit">Send message</button>
        <p id="contactStatus" role="status" aria-live="polite"></p>
      </form>
    </div>\n  </div>\n\n  `;
html = html.slice(0, start) + body + html.slice(footer);
html = html.replace('</head>', '<meta http-equiv="Content-Security-Policy" content="object-src \'none\'; base-uri \'self\'; form-action \'self\' https://api.web3forms.com; upgrade-insecure-requests">\n</head>');
html = html.replace('</body>', '<script src="../js/contact.js"></script>\n</body>');
fs.writeFileSync(path.join(section, 'pages/contact.html'), html);
function linkPages(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) { linkPages(file); continue; }
    if (!file.endsWith('.html')) continue;
    const relative = path.relative(path.dirname(file), path.join(section, 'pages/contact.html')).replaceAll('\\', '/');
    let text = fs.readFileSync(file, 'utf8');
    text = text.replaceAll('href="https://www.rojgarnest.in/contact.html"', `href="${relative}"`);
    if (!text.includes('>Contact</a>')) text = text.replace(/(<nav class="nav">)/, `$1\n        <a href="${relative}">Contact</a>`);
    if (!text.includes('>Contact Us</a>')) text = text.replace(/(<div class="legal-links">)/, `$1\n        <a href="${relative}">Contact Us</a>`);
    fs.writeFileSync(file + '.contact-tmp', text); fs.renameSync(file + '.contact-tmp', file);
  }
}
linkPages(section);
console.log('International contact page uses the existing RojgarNest email destination and form configuration; no test email was sent');

import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve('site/abroad-jobs');
let html = fs.readFileSync(path.join(root, 'pages/disclaimer.html'), 'utf8');
html = html.replace(/<title>[^<]*<\/title>/, '<title>Advertise With Us | National &amp; International Campaigns | RojgarNest</title>')
  .replace(/<h1>[^<]*<\/h1>/, '<h1>Advertise With Us</h1>')
  .replace(/(<section class="page-header">[\s\S]*?<p>)[\s\S]*?(<\/p>)/, '$1National and international advertising enquiries.$2')
  .replace(/<meta name="description" content="[^"]*">/, '<meta name="description" content="Enquire about national and international advertising on Globally Approach by RojgarNest. Contact contact@rojgarnest.in for reviewed campaigns and rates on request.">')
  .replace(/<link rel="canonical" href="[^"]*">/, '<link rel="canonical" href="https://www.rojgarnest.in/abroad-jobs/pages/advertise.html">');
const start = html.indexOf('<div class="legal-content">');
const footer = html.indexOf('<footer class="footer">', start);
if (start < 0 || footer < 0) throw new Error('Advertising page layout changed');
const content = `<div class="legal-content">
      <h2>National and international advertisers welcome</h2>
      <p>Businesses in India and overseas can enquire about campaigns on the international jobs section of RojgarNest. This is an advertising enquiry, not a job application or a recruiting service.</p>
      <h2>Campaign enquiries</h2>
      <p>Tell us your company name, website, target countries, campaign objective, preferred format, dates and proposed budget. Enquiries can cover India, international markets or both. Placement, format and duration are agreed only after review.</p>
      <p><strong>Rates on request.</strong> We do not publish assumed traffic numbers, guaranteed leads or invented campaign results. A quote or enquiry does not guarantee acceptance or performance.</p>
      <p><a class="btn btn-primary" href="contact.html?purpose=Advertisement%20or%20partnership&amp;subject=National%20or%20international%20advertising%20enquiry">Send an advertising enquiry</a></p>
      <p><strong>Email:</strong> <a href="mailto:contact@rojgarnest.in?subject=Globally%20Approach%20advertising%20enquiry">contact@rojgarnest.in</a></p>
      <h2>Clear advertising labels</h2>
      <p>Paid placements must be labelled <strong>Advertisement</strong> or <strong>Sponsored</strong>. Advertisements are separate from vacancy records and do not change our vacancy-verification rules. Advertising enquiries from Indian businesses do not add Indian jobs to this international section.</p>
      <h2>Campaign standards</h2>
      <p>We review the advertiser, destination URL and campaign content before accepting a placement. We do not accept fraudulent recruitment, guaranteed job or visa claims, misleading earnings claims, unlawful products, betting, gambling, lottery or real-money gaming advertisements.</p>
      <p>No payment is collected through the enquiry form. Do not send payment credentials or identity documents in an enquiry. See our <a href="privacy-policy.html">privacy policy</a> and <a href="terms.html">terms</a>.</p>
    </div>\n  </div>\n\n  `;
html = html.slice(0, start) + content + html.slice(footer);
fs.writeFileSync(path.join(root, 'pages/advertise.html'), html);
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) { walk(file); continue; }
    if (!file.endsWith('.html')) continue;
    const relative = path.relative(path.dirname(file), path.join(root, 'pages/advertise.html')).replaceAll('\\', '/');
    let text = fs.readFileSync(file, 'utf8');
    if (!text.includes('>Advertise</a>')) text = text.replace(/(<nav class="nav">)/, `$1\n        <a href="${relative}">Advertise</a>`);
    if (!text.includes('>Advertise With Us</a>')) text = text.replace(/(<div class="legal-links">)/, `$1\n        <a href="${relative}">Advertise With Us</a>`);
    fs.writeFileSync(file + '.advertise-tmp', text); fs.renameSync(file + '.advertise-tmp', file);
  }
}
walk(root);
console.log('National and international advertising enquiry page built with no invented rates or audience claims');

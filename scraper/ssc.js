import { load } from 'cheerio';

// SSC notice-board attachments often announce a result or answer key without
// containing the actual result list or key. Keep those in Notices.
export function sscAttachmentKind(title, path) {
  const name = String(path || '').split('/').at(-1)?.toLowerCase() || '';
  if (/notice|write.?up|press.?release|corrigendum|instruction/.test(name)) return 'notice';
  if (/answer.?key|response.?sheet/.test(name) && /answer.?key|response.?sheet/i.test(title)) return 'answerkey';
  if (/result|merit|selection|selected|marks|roll.?no/.test(name) && /result|selection|merit|marks/i.test(title)) return 'result';
  return 'notice';
}

export function sscHeadline(value) {
  return load('<div>' + String(value || '') + '</div>')('div').first().text().replace(/\s+/g, ' ').trim();
}

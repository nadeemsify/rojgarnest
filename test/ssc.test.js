import test from 'node:test';
import assert from 'node:assert/strict';
import { sscAttachmentKind, sscHeadline } from '../scraper/ssc.js';

test('SSC announcement PDFs are notices, not claimed direct results or keys', () => {
  assert.equal(sscAttachmentKind('Uploading of Tentative Answer Keys', 'NoticeBoards/notice_english_17122026.pdf'), 'notice');
  assert.equal(sscAttachmentKind('Declaration of result', 'NoticeBoards/result_writeup_18122026.pdf'), 'notice');
  assert.equal(sscAttachmentKind('Declaration of final result', 'NoticeBoards/Final Result_Write-Up.pdf'), 'notice');
});

test('SSC direct key and result files retain the corresponding type', () => {
  assert.equal(sscAttachmentKind('Final answer key', 'NoticeBoards/final_answer_key.pdf'), 'answerkey');
  assert.equal(sscAttachmentKind('Final result', 'NoticeBoards/selected_roll_numbers.pdf'), 'result');
  assert.equal(sscAttachmentKind('Exam schedule', 'NoticeBoards/exam_schedule.pdf'), 'notice');
});

test('SSC headline decodes HTML entities before publication', () => {
  assert.equal(sscHeadline('Sub Inspector in Delhi Police &amp; CAPFs&nbsp; Examination'), 'Sub Inspector in Delhi Police & CAPFs Examination');
});

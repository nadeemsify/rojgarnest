export function applyPdfDeadline(item, pdfInfo) {
  if (!item.lastDate && pdfInfo.lastDate) item.lastDate = pdfInfo.lastDate;
}

export function hasExpired(item, today) {
  return Boolean(item.lastDate && item.lastDate < today);
}

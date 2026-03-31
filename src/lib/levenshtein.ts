import leven from 'leven';

export function isAddressMatch(submitted: string, hmrc: string): boolean {
  // Normalize whitespace and case
  const norm1 = submitted.toLowerCase().replace(/\s+/g, ' ').trim();
  const norm2 = hmrc.toLowerCase().replace(/\s+/g, ' ').trim();
  
  // Levenshtein distance <= 2
  return leven(norm1, norm2) <= 2;
}

export function isPostcodeMatch(submitted: string, hmrc: string): boolean {
  // Exact match after normalization
  const norm1 = submitted.toLowerCase().replace(/\s+/g, '');
  const norm2 = hmrc.toLowerCase().replace(/\s+/g, '');
  return norm1 === norm2;
}

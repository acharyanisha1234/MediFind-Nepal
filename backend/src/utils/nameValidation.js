const normalizePersonName = (value) => {
  if (typeof value !== 'string') return '';

  return value
    .normalize('NFKC')
    .trim()
    .replace(/\s+/g, ' ');
};

const isValidPersonName = (value) => {
  const name = normalizePersonName(value);

  if (name.length < 2 || name.length > 60) {
    return false;
  }

  // Allow English and Nepali Unicode letters, spaces,
  // apostrophes, hyphens and periods.
  const namePattern =
    /^[\p{L}\p{M}]+(?:[ .'-][\p{L}\p{M}]+)*\.?$/u;

  if (!namePattern.test(name)) {
    return false;
  }

  const compactName = name
    .replace(/[\s.'-]/g, '')
    .toLowerCase();

  // Reject repeated characters: aaaaa, xxxxxx, etc.
  if (/^(.)\1{2,}$/u.test(compactName)) {
    return false;
  }

  // Reject common placeholder names.
  const blockedNames = new Set([
    'test', 'testtest', 'demo', 'user', 'admin',
    'abc', 'abcd', 'xyz', 'qwerty', 'asdf',
    'unknown', 'sample', 'none', 'null',
    'asdfgh', 'asdfghjkl', 'zxcv', 'zxcvb',
    'qwert', 'qwertyuiop', 'password'
  ]);

  if (blockedNames.has(compactName)) {
    return false;
  }

  // Reject common keyboard sequences even when attached to other letters.
  const keyboardPatterns = [
    /qwerty/i,
    /asdfgh/i,
    /zxcvbn/i,
    /qwert/i,
    /asdf/i,
    /zxcv/i
  ];

  if (keyboardPatterns.some((pattern) => pattern.test(compactName))) {
    return false;
  }

  // Check each Latin word for a vowel.
  // This rejects names such as "vbnkjjjj" but keeps Nepali Unicode names.
  const words = name
    .replace(/[.'-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);

  for (const word of words) {
    const hasLatinLetters = /\p{Script=Latin}/u.test(word);

    if (hasLatinLetters) {
      const latinLetters = word.match(/\p{Script=Latin}/gu) || [];
      const hasVowel = /[aeiouy]/i.test(word);

      if (latinLetters.length >= 3 && !hasVowel) {
        return false;
      }
    }
  }

  return true;
};

module.exports = {
  normalizePersonName,
  isValidPersonName
};
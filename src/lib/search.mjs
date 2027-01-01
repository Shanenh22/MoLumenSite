const STOPWORDS = new Set([
  'a', 'an', 'and', 'are', 'for', 'from', 'how', 'i', 'in', 'is', 'it', 'me', 'my', 'of', 'on',
  'or', 'the', 'to', 'what', 'with', 'you', 'your', 'do', 'does', 'did', 'can', 'could', 'should',
  'would', 'get', 'have', 'has', 'be', 'by', 'at', 'when', 'where', 'which', 'who', 'dont', 'im',
  'next', 'this', 'that', 'there', 'about', 'much',
]);

export function normalizeSearchText(value = '') {
  return value
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function stem(token) {
  if (token.length > 5 && token.endsWith('ies')) return `${token.slice(0, -3)}y`;
  if (token.length > 5 && /(s|x|z|ch|sh)es$/.test(token)) return token.slice(0, -2);
  if (token.length > 4 && token.endsWith('s') && !token.endsWith('ss')) return token.slice(0, -1);
  return token;
}

/** Everyday words for things the pages call something else. */
const SYNONYMS = {
  cost: ['price'],
  fee: ['price'],
  pricing: ['price'],
  rate: ['price'],
  love: ['relationship'],
  marriage: ['relationship'],
  partner: ['relationship'],
  session: ['reading'],
  appointment: ['session', 'booking'],
  ascendant: ['rising'],
};

/** Whole questions people type, rewritten before the words are split up. */
const PHRASES = [
  [/\bhow much\b/g, 'price'],
  [/\bgift (card|certificate|voucher)s?\b/g, 'gift reading'],
  [/\bphone number\b|\bemail address\b/g, 'contact'],
  [/\b(cancel|reschedule|change|move)( my| an?| the)? (appointment|booking|session|reading)\b/g, 'cancel reschedule'],
];

function rewrite(query) {
  return PHRASES.reduce((text, [from, to]) => text.replace(from, to), normalizeSearchText(query));
}

function queryTokens(query) {
  const raw = rewrite(query).split(/\s+/).filter(Boolean);
  const useful = raw.filter((token) => !STOPWORDS.has(token));
  return [...new Set((useful.length ? useful : raw).map(stem))];
}

/** Edit distance, counting two swapped letters as one slip. */
function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(
        d[i - 1][j] + 1,
        d[i][j - 1] + 1,
        d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length];
}

/**
 * Fix a misspelled search, but only words the site does not use at all.
 * Returns the corrected search, or '' when there is nothing to correct.
 */
export function correctQuery(documents, rawQuery) {
  const words = new Map();
  const everything = new Set();
  for (const doc of documents) {
    for (const text of [doc.title, doc.headings]) {
      for (const word of normalizeSearchText(text).split(/\s+/)) {
        if (word.length > 3) words.set(word, (words.get(word) ?? 0) + 1);
      }
    }
    for (const text of [doc.title, doc.headings, doc.description, doc.body]) {
      for (const word of tokenSet(text)) everything.add(word);
    }
  }
  let changed = false;
  const fixed = rewrite(rawQuery).split(/\s+/).map((word) => {
    const token = stem(word);
    if (word.length < 5 || STOPWORDS.has(word) || SYNONYMS[token] || containsToken(everything, token)) return word;
    const reach = word.length >= 8 ? 2 : 1;
    let best = null;
    for (const [candidate, count] of words) {
      if (Math.abs(candidate.length - word.length) > reach) continue;
      const gap = distance(word, candidate);
      if (gap > reach) continue;
      if (!best || gap < best.gap || (gap === best.gap && count > best.count)) best = { candidate, gap, count };
    }
    if (!best) return word;
    changed = true;
    return best.candidate;
  });
  return changed ? fixed.join(' ') : '';
}

/** Dated sky notes: the nearest one ahead first, finished ones last. */
function dateScore(doc, now) {
  if (!doc.date) return 0;
  const days = (Date.parse(`${doc.date} 23:59:59`) - now) / 86400000;
  if (Number.isNaN(days)) return 0;
  return days >= 0 ? Math.max(0, 40 - days / 10) : -60;
}

function tokenSet(text) {
  return new Set(normalizeSearchText(text).split(/\s+/).filter(Boolean).map(stem));
}

function containsToken(tokens, token) {
  if (tokens.has(token)) return true;
  for (const candidate of tokens) {
    if (token.length >= 5 && candidate.startsWith(token)) return true;
  }
  return false;
}

export function searchDocuments(documents, rawQuery, limit = 20, now = Date.now()) {
  const phrase = rewrite(rawQuery);
  const tokens = queryTokens(rawQuery);
  if (!phrase || tokens.length === 0) return [];

  const results = [];
  for (const doc of documents) {
    const title = normalizeSearchText(doc.title);
    const description = normalizeSearchText(doc.description);
    const headings = normalizeSearchText(doc.headings);
    const body = normalizeSearchText(doc.body);
    const category = normalizeSearchText(doc.category);

    const fields = {
      title: tokenSet(title),
      description: tokenSet(description),
      headings: tokenSet(headings),
      body: tokenSet(body),
      category: tokenSet(category),
    };

    let score = 0;
    if (title === phrase) score += 220;
    else if (title.startsWith(`${phrase} `) || title.endsWith(` ${phrase}`)) score += 150;
    else if (title.includes(phrase)) score += 120;
    if (headings.includes(phrase)) score += 70;
    if (description.includes(phrase)) score += 45;
    if (body.includes(phrase)) score += 16;
    if (category.includes(phrase)) score += 10;

    let matchedTokens = 0;
    for (const token of tokens) {
      let matched = false;
      const has = (field) => [token, ...(SYNONYMS[token] ?? [])].some((t) => containsToken(field, t));
      if (has(fields.title)) { score += 30; matched = true; }
      if (has(fields.headings)) { score += 14; matched = true; }
      if (has(fields.description)) { score += 9; matched = true; }
      if (has(fields.body)) { score += 3; matched = true; }
      if (has(fields.category)) { score += 5; matched = true; }
      if (matched) matchedTokens += 1;
    }

    // A result must cover the whole meaningful query. This intentionally rejects
    // noisy pages that happen to mention just one word from a multi-word search.
    if (matchedTokens !== tokens.length) continue;
    score += tokens.length * 12;

    // Prefer canonical educational/service pages over generic hubs when the
    // textual evidence is otherwise effectively tied.
    score += Number(doc.priority || 0) + dateScore(doc, now);
    results.push({ ...doc, score });
  }

  return results
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title))
    .slice(0, limit);
}

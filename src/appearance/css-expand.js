// Expands rightmost universal-bucket `:is(...)` selectors into standard
// comma-separated selectors so Blink's RuleSet hashes every rule into an O(1)
// class/ID/tag bucket instead of testing it against every element on the page.

function findMatching(src, start, openCh, closeCh) {
  let depth = 0;
  let quote = '';
  for (let i = start; i < src.length; i++) {
    const ch = src[i];
    if (quote) {
      if (ch === '\\') {
        i++;
      } else if (ch === quote) {
        quote = '';
      }
      continue;
    }
    if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === '/' && src[i + 1] === '*') {
      const end = src.indexOf('*/', i + 2);
      if (end < 0) return src.length;
      i = end + 1;
    } else if (ch === openCh) {
      depth++;
    } else if (ch === closeCh) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

function splitTopLevel(src, sep) {
  const parts = [];
  let start = 0;
  let paren = 0;
  let bracket = 0;
  let quote = '';
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(') paren++;
    else if (ch === ')') paren--;
    else if (ch === '[') bracket++;
    else if (ch === ']') bracket--;
    else if (ch === sep && paren === 0 && bracket === 0) {
      parts.push(src.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(src.slice(start));
  return parts;
}

function splitRightmostCompound(selector) {
  const s = selector.trim();
  let paren = 0;
  let bracket = 0;
  let quote = '';
  let splitIdx = -1;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(') paren++;
    else if (ch === ')') paren--;
    else if (ch === '[') bracket++;
    else if (ch === ']') bracket--;
    else if (paren === 0 && bracket === 0 && (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r' || ch === '>' || ch === '+' || ch === '~')) {
      splitIdx = i;
    }
  }
  if (splitIdx < 0) return ['', s];
  return [s.slice(0, splitIdx + 1), s.slice(splitIdx + 1)];
}

function hasDirectBucketKey(compound) {
  let paren = 0;
  let bracket = 0;
  let quote = '';
  let inPseudo = false;
  for (let i = 0; i < compound.length; i++) {
    const ch = compound[i];
    if (quote) {
      if (ch === '\\') i++;
      else if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(') paren++;
    else if (ch === ')') {
      paren--;
      if (paren === 0) inPseudo = false;
    } else if (ch === '[') {
      bracket++;
      inPseudo = false;
    } else if (ch === ']') {
      bracket--;
    } else if (paren === 0 && bracket === 0) {
      if (ch === ':') {
        inPseudo = true;
      } else if (ch === '.' || ch === '#') {
        return true;
      } else if (!inPseudo && /[a-zA-Z]/.test(ch)) {
        return true;
      }
    }
  }
  return false;
}

function expandSelectorOnce(selector) {
  const [prefix, compound] = splitRightmostCompound(selector);
  if (!compound.startsWith(':is(') || hasDirectBucketKey(compound)) {
    return null;
  }
  const closeIdx = findMatching(compound, 3, '(', ')');
  if (closeIdx < 0) return null;
  const inner = compound.slice(4, closeIdx);
  const tail = compound.slice(closeIdx + 1);
  const branches = splitTopLevel(inner, ',').map((b) => b.trim()).filter(Boolean);
  if (branches.length === 0) return null;
  return branches.map((b) => `${prefix}${b}${tail}`);
}

function expandPrelude(prelude) {
  let list = splitTopLevel(prelude, ',').map((s) => s.trim()).filter(Boolean);
  for (let pass = 0; pass < 3; pass++) {
    let changed = false;
    const next = [];
    for (const sel of list) {
      const expanded = expandSelectorOnce(sel);
      if (expanded) {
        next.push(...expanded);
        changed = true;
      } else {
        next.push(sel);
      }
    }
    list = next;
    if (!changed) break;
  }
  return list.join(', ');
}

const NESTED_AT_RULES = /^@(?:media|supports|layer|container|scope|document)\b/i;

export function expandRightmostIs(css) {
  let out = '';
  let i = 0;
  const len = css.length;
  while (i < len) {
    // Preserve leading whitespace and comments verbatim
    if (css[i] === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      if (end < 0) {
        out += css.slice(i);
        break;
      }
      out += css.slice(i, end + 2);
      i = end + 2;
      continue;
    }
    if (css[i] === ' ' || css[i] === '\t' || css[i] === '\n' || css[i] === '\r') {
      out += css[i++];
      continue;
    }
    // Scan prelude until top-level '{' or ';'
    const start = i;
    let quote = '';
    let paren = 0;
    let bracket = 0;
    let term = '';
    while (i < len) {
      const ch = css[i];
      if (quote) {
        if (ch === '\\') i += 2;
        else {
          if (ch === quote) quote = '';
          i++;
        }
        continue;
      }
      if (ch === '"' || ch === "'") {
        quote = ch;
        i++;
      } else if (ch === '/' && css[i + 1] === '*') {
        const end = css.indexOf('*/', i + 2);
        i = end < 0 ? len : end + 2;
      } else if (ch === '(') {
        paren++;
        i++;
      } else if (ch === ')') {
        paren--;
        i++;
      } else if (ch === '[') {
        bracket++;
        i++;
      } else if (ch === ']') {
        bracket--;
        i++;
      } else if (paren === 0 && bracket === 0 && (ch === '{' || ch === ';')) {
        term = ch;
        break;
      } else {
        i++;
      }
    }
    const prelude = css.slice(start, i);
    if (!term) {
      out += prelude;
      break;
    }
    if (term === ';') {
      out += prelude + ';';
      i++;
      continue;
    }
    const closeBrace = findMatching(css, i, '{', '}');
    if (closeBrace < 0) {
      out += css.slice(start);
      break;
    }
    const body = css.slice(i + 1, closeBrace);
    const trimmed = prelude.trim();
    if (trimmed.startsWith('@')) {
      if (NESTED_AT_RULES.test(trimmed)) {
        out += prelude + '{' + expandRightmostIs(body) + '}';
      } else {
        out += prelude + '{' + body + '}';
      }
    } else if (trimmed.includes(':is(')) {
      out += expandPrelude(trimmed) + ' {' + body + '}';
    } else {
      out += prelude + '{' + body + '}';
    }
    i = closeBrace + 1;
  }
  return out;
}

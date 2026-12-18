const { createHash } = require('node:crypto');
const prettier = require('prettier');
const { parsers } = require('prettier/plugins/babel');

const cache = new Map();

const MAJOR_DECLS = new Set([
  'FunctionDeclaration',
  'ClassDeclaration',
  'ClassMethod',
  'ClassPrivateMethod',
]);

const CONTROL_BLOCKS = new Set([
  'IfStatement',
  'ForStatement',
  'ForInStatement',
  'ForOfStatement',
  'WhileStatement',
  'DoWhileStatement',
  'TryStatement',
  'SwitchStatement',
  'LabeledStatement',
]);

function isMultiLine(node) {
  return Boolean(node?.loc && node.loc.end.line > node.loc.start.line);
}

function lineSpan(node) {
  return node?.loc ? node.loc.end.line - node.loc.start.line + 1 : 1;
}

function statementStartOffset(code, node) {
  let pos = node.start;
  while (pos > 0 && (code[pos - 1] === ' ' || code[pos - 1] === '\t')) {
    pos--;
  }
  return pos;
}

function findLeadingCommentStart(code, prevEnd, nodeStart) {
  const between = code.slice(prevEnd, nodeStart);
  const firstNewline = between.indexOf('\n');
  if (firstNewline === -1) return null;

  const rest = between.slice(firstNewline + 1);
  if (/^\s*\n/.test(rest)) return null;

  const trimmed = rest.trimStart();
  if (trimmed.startsWith('//') || trimmed.startsWith('/*')) {
    return prevEnd + firstNewline + 1;
  }

  return statementStartOffset(code, { start: nodeStart });
}

function shouldSeparate(prev, curr, list, index) {
  if (!prev || !curr) return false;

  if (MAJOR_DECLS.has(prev.type) || MAJOR_DECLS.has(curr.type)) {
    return true;
  }

  if (prev.type === 'ObjectMethod' || curr.type === 'ObjectMethod') {
    return isMultiLine(prev) || isMultiLine(curr);
  }

  if (
    (CONTROL_BLOCKS.has(prev.type) && isMultiLine(prev)) ||
    (CONTROL_BLOCKS.has(curr.type) && isMultiLine(curr))
  ) {
    return true;
  }

  if (
    (prev.type === 'VariableDeclaration' && lineSpan(prev) >= 4) ||
    (curr.type === 'VariableDeclaration' && lineSpan(curr) >= 4)
  ) {
    return true;
  }

  if (
    (prev.type === 'ExpressionStatement' && lineSpan(prev) >= 5) ||
    (curr.type === 'ExpressionStatement' && lineSpan(curr) >= 5)
  ) {
    return true;
  }

  if (list.length >= 5) {
    if (
      curr.type === 'VariableDeclaration' &&
      prev.type !== 'VariableDeclaration'
    ) {
      return true;
    }

    if (
      (curr.type === 'ReturnStatement' || curr.type === 'ThrowStatement') &&
      index >= 3
    ) {
      return true;
    }

    if (
      prev.type === 'VariableDeclaration' &&
      curr.type !== 'VariableDeclaration' &&
      index >= 2 &&
      list[index - 2]?.type === 'VariableDeclaration'
    ) {
      return true;
    }
  }

  return false;
}

function insertHumanSpacing(code) {
  const ast = parsers.babel.parse(code);
  const offsets = new Set();

  function inspectList(list) {
    if (!Array.isArray(list) || list.length < 2) return;
    for (let i = 1; i < list.length; i++) {
      const prev = list[i - 1];
      const curr = list[i];
      if (!prev || !curr || typeof prev.end !== 'number' || typeof curr.start !== 'number') {
        continue;
      }

      const gap = code.slice(prev.end, curr.start);
      if (/\n[ \t]*\n/.test(gap)) continue;

      const hasModuleBanner = /\/\/ (?:src|node_modules|vendor)\//.test(gap);
      if (!hasModuleBanner && !shouldSeparate(prev, curr, list, i)) continue;

      const offset = findLeadingCommentStart(code, prev.end, curr.start);
      if (offset !== null && offset > 0) {
        offsets.add(offset);
      }
    }
  }

  function walk(node) {
    if (!node || typeof node !== 'object') return;

    if (node.type === 'Program' || node.type === 'BlockStatement') {
      inspectList(node.body);
    } else if (node.type === 'ClassBody') {
      inspectList(node.body);
    } else if (node.type === 'SwitchCase') {
      inspectList(node.consequent);
    } else if (node.type === 'ObjectExpression') {
      inspectList(node.properties);
    }

    for (const key of Object.keys(node)) {
      if (key === 'loc' || key === 'start' || key === 'end' || key === 'tokens' || key === 'comments' || key === 'extra') {
        continue;
      }
      const value = node[key];
      if (Array.isArray(value)) {
        for (const item of value) walk(item);
      } else if (value && typeof value === 'object' && value.type) {
        walk(value);
      }
    }
  }

  walk(ast.program);

  if (!offsets.size) return code;

  const sorted = [...offsets].sort((a, b) => a - b);
  const parts = [];
  let cursor = 0;

  for (const offset of sorted) {
    parts.push(code.slice(cursor, offset), '\n');
    cursor = offset;
  }
  parts.push(code.slice(cursor));

  return parts.join('');
}

async function formatBundle(rawCode) {
  const key = createHash('sha256').update(rawCode).digest('hex');
  const cached = cache.get(key);
  if (cached) return cached;

  const spaced = insertHumanSpacing(rawCode);
  const formatted = await prettier.format(spaced, {
    parser: 'babel',
    singleQuote: true,
    printWidth: 80,
    trailingComma: 'all',
  });

  cache.set(key, formatted);
  return formatted;
}

module.exports = { formatBundle, insertHumanSpacing };

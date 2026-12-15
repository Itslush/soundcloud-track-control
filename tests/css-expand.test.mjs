import test from 'node:test';
import assert from 'node:assert/strict';
import { expandRightmostIs } from '../src/appearance/css-expand.js';
import { buildRevampCss } from '../src/appearance/soundcloud-revamp.js';

test('expandRightmostIs splits rightmost universal :is() rules into class/tag buckets', () => {
  const input = `
    html[data-tempo-ui="modern"] :is(.a, .b)::after { content: ""; }
    html[data-tempo-ui="modern"] :is(a, button).sc-button-play { color: red; }
    @media (hover: hover) {
      html[data-tempo-ui="modern"] .parent > :is(.x, .y):hover { opacity: 1; }
    }
    @keyframes fade { from { opacity: 0; } to { opacity: 1; } }
  `;
  const out = expandRightmostIs(input);
  assert.match(
    out,
    /html\[data-tempo-ui="modern"\] \.a::after,\s*html\[data-tempo-ui="modern"\] \.b::after \{/,
  );
  assert.match(
    out,
    /html\[data-tempo-ui="modern"\] :is\(a, button\)\.sc-button-play \{/,
  );
  assert.match(
    out,
    /html\[data-tempo-ui="modern"\] \.parent > \.x:hover,\s*html\[data-tempo-ui="modern"\] \.parent > \.y:hover \{/,
  );
  assert.match(
    out,
    /@keyframes fade \{ from \{ opacity: 0; \} to \{ opacity: 1; \} \}/,
  );
});

test('buildRevampCss emits zero :has(svg) rules and zero unbucketed rightmost :is() selectors', () => {
  const css = buildRevampCss();
  assert.doesNotMatch(css, /:has\(\s*svg\s*\)/);
  assert.doesNotMatch(css, /html\[data-tempo-ui="modern"\]\s+::selection\b/);
  assert.doesNotMatch(css, /:not\(body\)::-webkit-scrollbar/);
  assert.doesNotMatch(css, /\s:is\([^)]+\)\s*\{/);
  assert.doesNotMatch(
    css,
    /\.playControls\.m-visible\s*\{[^}]*\b(?:both|forwards)\b/,
  );
  assert.match(
    css,
    /html\[data-tempo-light-theme="true"\]\[data-tempo-ui="modern"\]/,
  );
});

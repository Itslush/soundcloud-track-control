const QUICK_THEMES = [
  ['native', 'Native', '#141416', '#202024', '#ff5500'],
  ['charcoal', 'Charcoal', '#111111', '#202020', '#ff5500'],
  ['oled', 'OLED', '#000000', '#0b0b0b', '#ff5500'],
  ['obsidian', 'Obsidian', '#09090b', '#131317', '#ff6b2b'],
  ['paper', 'Parchment', '#f5eedf', '#fdfaf2', '#a63e0d'],
];

const QUICK_GLASS = [
  ['crystal', 'Crystal'],
  ['prism', 'Prism'],
  ['dome', 'Dome'],
  ['frost', 'Frost'],
];

const QUICK_PITCH = [
  ['auto', 'Auto'],
  ['punch', 'Punch'],
  ['smooth', 'Smooth'],
  ['split-bass', 'Split bass'],
];

export function onboardingMarkup() {
  const themeChips = QUICK_THEMES.map(
    ([id, label, ground, surface, accent]) =>
      `<button class="onboard-chip onboard-theme-chip" type="button" data-onboard-theme="${id}" aria-pressed="false">` +
      `<span class="onboard-swatch" aria-hidden="true" style="--og:${ground};--os:${surface};--oa:${accent}"><i></i><i></i></span>` +
      `<span>${label}</span></button>`,
  ).join('');

  const glassChips = QUICK_GLASS.map(
    ([id, label]) =>
      `<button class="onboard-chip" type="button" data-onboard-glass="${id}" aria-pressed="false">${label}</button>`,
  ).join('');

  const pitchChips = QUICK_PITCH.map(
    ([id, label]) =>
      `<button class="onboard-chip" type="button" data-onboard-pitch="${id}" aria-pressed="false">${label}</button>`,
  ).join('');

  return `
    <div class="onboarding-guide" aria-label="Quick setup options">
      <div class="onboard-card">
        <div class="onboard-card-head">
          <strong>Interface &amp; theme</strong>
          <span>Try the studio redesign and pick a starting palette</span>
        </div>
        <label class="check-label onboard-toggle">
          <input type="checkbox" data-onboard-revamp />
          <span>Experimental UI <small>(sidebar, full-width player &amp; glass)</small></span>
        </label>
        <div class="onboard-chip-row" role="group" aria-label="Quick theme presets">
          ${themeChips}
        </div>
        <div class="onboard-subrow" data-onboard-glass-row>
          <span class="onboard-sublabel">Glass style</span>
          <div class="onboard-chip-row" role="group" aria-label="Quick glass style">
            ${glassChips}
          </div>
        </div>
      </div>
      <div class="onboard-card">
        <div class="onboard-card-head">
          <strong>Audio &amp; playback</strong>
          <span>Tune key-shift character and transitions</span>
        </div>
        <div class="onboard-subrow">
          <span class="onboard-sublabel">Pitch engine</span>
          <div class="onboard-chip-row" role="group" aria-label="Quick pitch engine">
            ${pitchChips}
          </div>
        </div>
        <label class="check-label onboard-toggle">
          <input type="checkbox" data-onboard-crossfade />
          <span>Crossfade between tracks</span>
        </label>
      </div>
      <div class="onboard-highlights" aria-label="Included tools">
        <div class="onboard-tip">
          <strong>Share &amp; Discord embeds</strong>
          <span>Copy clean or tempo-adjusted links, or render playable MP4 embeds from the player bar.</span>
        </div>
        <div class="onboard-tip">
          <strong>Two-deck DJ mixer &amp; FX</strong>
          <span>Mix tracks with EQ, crossfader, reverb, and master audio shaping under FX &amp; DJ.</span>
        </div>
        <div class="onboard-tip">
          <strong>Themes &amp; visualizers</strong>
          <span>Explore 60+ themes, custom palettes, artwork tinting, and shader layers in Settings.</span>
        </div>
      </div>
    </div>
  `;
}

export const onboardingStyle = `
.onboarding-guide {
  display: none;
  flex-direction: column;
  gap: 10px;
  margin-top: 12px;
}
.settings[data-choosing-style] .onboarding-guide {
  display: flex;
}
.settings[data-choosing-style] [data-motion-options] {
  display: none;
}
.onboard-card {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding: 11px 12px;
  border-radius: 12px;
  border: 1px solid color-mix(in srgb, var(--tempo-fg) 13%, transparent);
  background: color-mix(in srgb, var(--tempo-fg) 3.5%, transparent);
}
.onboard-card-head {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.onboard-card-head strong {
  font-size: 12.5px;
  font-weight: 700;
}
.onboard-card-head span {
  font-size: 11.5px;
  opacity: 0.72;
}
.onboard-toggle {
  margin: 0 !important;
  font-size: 12px;
}
.onboard-toggle small {
  opacity: 0.68;
  font-weight: 500;
}
.onboard-subrow {
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.onboard-sublabel {
  font-size: 11px;
  font-weight: 650;
  opacity: 0.74;
}
.onboard-chip-row {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.settings .onboard-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 28px;
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 11.5px;
  font-weight: 600;
  border: 1px solid color-mix(in srgb, var(--tempo-fg) 14%, transparent);
  background: color-mix(in srgb, var(--tempo-fg) 4%, transparent);
  color: var(--tempo-fg);
}
.settings .onboard-chip[aria-pressed='true'] {
  border-color: var(--tempo-accent);
  background: color-mix(in srgb, var(--tempo-accent) 18%, transparent);
  color: var(--tempo-accent-ink, var(--tempo-accent));
}
.onboard-swatch {
  display: inline-flex;
  align-items: center;
  width: 18px;
  height: 11px;
  border-radius: 999px;
  overflow: hidden;
  border: 1px solid color-mix(in srgb, var(--tempo-fg) 22%, transparent);
  background: var(--og);
}
.onboard-swatch i {
  display: block;
  height: 100%;
  flex: 1 1 0;
}
.onboard-swatch i:first-child {
  background: var(--os);
}
.onboard-swatch i:last-child {
  background: var(--oa);
}
.onboard-highlights {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.onboard-tip {
  display: flex;
  flex-direction: column;
  gap: 3px;
  padding: 9px 10px;
  border-radius: 10px;
  border: 1px solid color-mix(in srgb, var(--tempo-fg) 11%, transparent);
  background: color-mix(in srgb, var(--tempo-fg) 2.5%, transparent);
}
.onboard-tip strong {
  font-size: 11.5px;
  font-weight: 700;
}
.onboard-tip span {
  font-size: 11px;
  line-height: 1.38;
  opacity: 0.72;
}
@media (max-width: 520px) {
  .onboard-highlights {
    grid-template-columns: 1fr;
  }
}
`;

export function initOnboarding({ root, appearance }) {
  const revampMirror = root.querySelector('[data-onboard-revamp]');
  const crossfadeMirror = root.querySelector('[data-onboard-crossfade]');
  const themeBtns = [...root.querySelectorAll('[data-onboard-theme]')];
  const glassBtns = [...root.querySelectorAll('[data-onboard-glass]')];
  const pitchBtns = [...root.querySelectorAll('[data-onboard-pitch]')];
  const uiRevampEl = root.querySelector('#ui-revamp');
  const crossfadeEl = root.querySelector('#crossfade-enabled');
  const pitchEl = root.querySelector('#pitch-engine');

  const dispatchChange = (el) => {
    if (!el) return;
    el.dispatchEvent(new Event('change', { bubbles: true }));
  };

  function sync() {
    const mode = appearance?.mode?.() ?? 'native';
    const glass = appearance?.glassStyle?.() ?? 'crystal';
    const pitch = pitchEl?.value || 'auto';
    if (revampMirror && uiRevampEl) revampMirror.checked = uiRevampEl.checked;
    if (crossfadeMirror && crossfadeEl)
      crossfadeMirror.checked = crossfadeEl.checked;
    for (const btn of themeBtns) {
      btn.setAttribute(
        'aria-pressed',
        String(btn.dataset.onboardTheme === mode),
      );
    }
    for (const btn of glassBtns) {
      btn.setAttribute(
        'aria-pressed',
        String(btn.dataset.onboardGlass === glass),
      );
    }
    for (const btn of pitchBtns) {
      btn.setAttribute(
        'aria-pressed',
        String(btn.dataset.onboardPitch === pitch),
      );
    }
  }

  revampMirror?.addEventListener('change', () => {
    if (!uiRevampEl) return;
    uiRevampEl.checked = revampMirror.checked;
    dispatchChange(uiRevampEl);
    sync();
  });

  crossfadeMirror?.addEventListener('change', () => {
    if (!crossfadeEl) return;
    crossfadeEl.checked = crossfadeMirror.checked;
    dispatchChange(crossfadeEl);
    sync();
  });

  for (const btn of themeBtns) {
    btn.addEventListener('click', () => {
      const id = btn.dataset.onboardTheme;
      const radio = root.querySelector(`input[name="appearance"][value="${id}"]`);
      if (radio) {
        radio.checked = true;
        dispatchChange(radio);
      } else {
        appearance?.setMode?.(id);
      }
      sync();
    });
  }

  for (const btn of glassBtns) {
    btn.addEventListener('click', () => {
      const id = btn.dataset.onboardGlass;
      const radio = root.querySelector(`input[name="glass-style"][value="${id}"]`);
      if (radio) {
        radio.checked = true;
        dispatchChange(radio);
      } else {
        appearance?.setGlassStyle?.(id);
      }
      sync();
    });
  }

  for (const btn of pitchBtns) {
    btn.addEventListener('click', () => {
      if (!pitchEl) return;
      pitchEl.value = btn.dataset.onboardPitch || 'auto';
      dispatchChange(pitchEl);
      sync();
    });
  }

  sync();
  return { sync };
}

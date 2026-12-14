import os
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SUITES = [
    'verify-release.py', 'verify-palette.py', 'verify-inline.py', 'verify-mobile-player.py', 'verify-phone-layout.py', 'verify-ux.py', 'verify-library.py', 'verify-compact-library.py', 'verify-control-styles.py',
    'verify-control-affordances.py', 'verify-editor-session.py', 'verify-timeline.py', 'verify-pitch-automation.py', 'verify-pitch-mode.py', 'verify-wasm.py', 'verify-wasm-boundaries.py', 'verify-kick-pitch.py',
    'verify-account-layout.py', 'verify-messages-layout.py', 'verify-rail-glass.py', 'verify-story-player.py', 'verify-track-views.py', 'verify-track-clearance.py', 'verify-waveforms.py', 'verify-clock-styles.py', 'verify-play-buttons.py', 'verify-player-link.py',
    'verify-smooth-scroll.py', 'verify-community-presets.py', 'verify-oil-continuity.py', 'verify-shader-cadence.py', 'verify-spectrum-tap.py', 'verify-player-spectrum.py',
    'verify-appearance.py', 'verify-color-picker.py', 'verify-tooltips.py', 'verify-star-paint.py', 'verify-share-links.py', 'verify-native-copy.py', 'verify-embedded-track.py', 'verify-embedded-loading.py', 'verify-display-duration.py', 'verify-editor-zoom.py',
    'verify-timeline-pan.py', 'verify-timeline-pan-style.py', 'verify-fade-start.py', 'verify-output.py', 'verify-crossfade.py', 'verify-crossfade-clicks.py', 'verify-seek-route.py', 'verify-track-visuals.py', 'verify-overhead.py', 'verify-artwork-overhead.py', 'verify-updates.py',
]

failed = []
for suite in SUITES:
    print(f'Running {suite}', flush=True)
    result = subprocess.run([sys.executable, str(ROOT/suite)], cwd=ROOT.parent,
                            env={**os.environ, 'PYTHONUNBUFFERED': '1'})
    if result.returncode:
        failed.append(suite)
if failed:
    print('Failed suites: ' + ', '.join(failed), flush=True)
    sys.exit(1)
print(f'Passed {len(SUITES)} muted browser suites.', flush=True)

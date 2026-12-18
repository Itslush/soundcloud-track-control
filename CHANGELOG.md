# Changelog

## 1.4.6

- **Grid & Compact view fixes:** Fixed play button left-edge clipping, restored click-to-play on cover artwork, hid duplicate visual banners (`.visuals`) and dark scrim overlays on `.visualSound` tracks, and normalized their headers.
- **Player dock polish:** Expanded the bottom dock across the full main viewport width with balanced side padding, removed the extra visualizer bottom padding so controls stay vertically centered, fixed the double-rendered queue icon, and fixed the orange cap dot artifact at 1× on the tempo dial.
- **Prism Warp & glass:** Rebuilt Prism Warp displacement maps and RGB dispersion to match `charles-liquid-glass`, removed post-refraction blur smear, and restored crisp optical edges across wide docks and panels.
- **Search bar & focus cleanup:** Removed harsh orange focus outlines and focus-within borders across the page and controls, shortened the truncated rail placeholder to `Search`, matched the search bar radius to the rail (`8px`), and centered the leading search icon.
- **Themes, private pages & onboarding:** Extended Experimental UI theme styling (including private track embeds `/n/.../s-...`), redesigned the Themes tab with search, categories, and accurate mini-UI previews, and expanded first-time setup to introduce recent features and customization options.
- **Discord embed card & compression:** Redesigned the embed card with the official Track Control logo, cleaner single-accent waveform, theme/glass/artwork style syncing, crisp `-t500x500` Lanczos rendering, flush drop shadows, and multi-stage >48 MiB compression (`480p -> 360p -> 240p` + adaptive AAC rate/channels + overshoot retry).
- **Performance & readability:** Reduced infinite-scroll hitching on Likes and Home (incremental artwork grading, decoupled mutation refreshes, `content-visibility: auto`, root-scoped DJ decoration), embedded the Track Control logo as the userscript `@icon`, split `tempo-controls-render.js`, and added AST-aware blank-line spacing + Prettier formatting to both unminified builds.
- Updated the `soundcloud-rpc` desktop plugin (`soundcloud_tempo_control.js`) to v1.4.6.

## 1.4.5

- Added pitch engine quality options under Audio: quality, tonality limit, formant shift and base, peak mode and WAV bit depth.
- Wider pitch range for Punch mode (-12 to +4 st) and a split-bass mode that keeps lows clean.
- Fixed Experimental UI features (rail shortcuts, track views, waveforms, site links) not starting when SoundCloud loads directly.
- Fixed DJ click-to-deck mode inside embedded track pages.
- Discord share server no longer stalls on corrupt files or failed render launches, and the 1 embed per 5 minutes limit holds under simultaneous requests.
- Readable, unminified userscript build.
- Updated the `soundcloud-rpc` desktop plugin (`soundcloud_tempo_control.js`) to v1.4.5.

## 1.4.4

- Clicking Copy song link in the player opens a menu to copy the plain SoundCloud URL, copy a link with your active tempo and pitch, or render a theme-synced Discord MP4 embed right inside the player without leaving SoundCloud.
- Discord embeds keep audio fidelity intact while compressing video to stay under Discord's 48 MB limit, with a 1-embed-per-5-minutes rate limit and live cooldown countdown.
- Fixed Experimental UI dock and popover entrance animations (`backwards` fill-mode) so Clear Crystal, Prism Warp, Deep Dome and Frost Veil glass presets render behind the floating player dock instead of losing blur after entrance.
- Fixed Theme artwork grading when a track thumbnail reuses an artist avatar URL, and clamped SVG grade filter bounds to reduce GPU work.
- Cut SoundCloud hover and scroll hitches by removing `:has(svg)` icon rules, bucketing universal `:is()` revamp selectors, dropping per-tile hover scale and paint transitions, adding layout containment on track lists, and switching WebGL `powerPreference` to default.
- Updated the `soundcloud-rpc` desktop plugin (`soundcloud_tempo_control.js`) to v1.4.4.

## 1.4.3.5

- Choose Use SoundCloud colors under Appearance on the website to import your saved background, surface and two accent colors. Choose another theme to switch back.
- New Discord renders carry the website colors. Single tracks have a wide cover, waveform, duration and tempo and pitch readouts. Improved long-track processing and overlapping segment downloads.
- Moved website star motion to browser animations. Updated the feature guide with player controls, custom themes, Latest previews and community presets.

## 1.4.3.4

- Restored Copy song link in the player, including the small-screen layout and Latest previews. Play and pause buttons across SoundCloud now use the player's icons.
- Matched the song waveform to the artist page. Track stats share one themed panel, and the theme recovers when SoundCloud replaces its page styles. If the track controls are still loading after 15 seconds, Retry track details reloads the song view and keeps the player running.
- Adjust Texture quality in Appearance from 25% to 100% of display resolution with WebGL, up to 4096 pixels per side. The default is 50%. Backgrounds ease to 30 FPS while scrolling and return to your chosen limit afterward.
- Kept precision scrolling native and cut the work needed to load new covers in long lists. Simplified the Latest heading and kept Show all visible at smaller widths.
- Reduced stutter during playback and scrolling. Updating the player clock used to make Edge recalculate styles across the page every second. The track, playlist and Messages layouts now limit that work to a smaller part of the page.

## 1.4.3.3

- Scroll comments behind the floating player and bring the final reply fully above it. Artist cards in comments now follow your theme. Site & language sits just above the sidebar divider.
- Hover or focus a control to see its hint in the experimental UI. Edit theme and prism colors with live previews, hue and shade controls, or a hex value. Escape cancels the color change.
- Show all artists in Latest or switch back to one row. The row stays visible. Preview details expand from the player without losing its glass effect. Aligned the repost icon with its label.
- Browse community presets by contributor and votes. You can show your SoundCloud name and picture when publishing, or add or remove a profile on an existing preset without losing votes. Credits are optional and supplied by contributors.
- Updated the Messages header and composer, themed private playlists and matched track waveforms to artist pages. Comment controls no longer shift covers when you hover.
- Ribbon and Bars span the player behind its controls and follow its rounded corners. Bars respond better to quieter mids and highs. Fixed audio reaction when a track loads late or takes over during a crossfade.
- Drag, scroll or use the arrow keys on the redesigned tempo dial to adjust speed by your selected increment. Hold Shift for finer steps or double-click to return to 1×.
- Moved motion switches to the top of Appearance. Reduced shader startup work, shared one animated background with embedded track pages and moved star drift to browser animations.

## 1.4.3.2

- Latest grows out of the player in one continuous shape. Switch between previews, then close to return to your original position and settings. Fixed previews closing while another track was playing.
- In Appearance, toggle smooth scrolling and animated shaders independently when your system requests reduced motion. Fixed the visualizer disappearing after SoundCloud replaces its player background.
- Try pitch and tempo suggestions from the player, with an undo option. Community timelines, voting and publishing remain opt-in.
- On wide screens, playlists now place cover art and playback beside the track list. Track pages put artwork next to a larger waveform and group details, comments and related music.
- Kept messages from showing through the conversation header and composer. Updated conversation selection, thumbnail highlights and scrollbars. Site & language now sits above Artist Studio.

## 1.4.3.1

- Browse a smaller Latest row on Home. Preview posts with the usual player controls, then close the attached title bubble to return to your track, position, tempo and pitch.
- Split Messages into an inbox and conversation. Grouped profile links, moved site links and language into the sidebar, and aligned artist and music tiles.
- Redesigned playlist covers and rows. Search loaded tracks and switch between List, Grid and Compact on public playlists and personal mixes.
- Fixed audio reaction after switching sources, applied the selected frame limit to the player visualizer, and fixed scrolling in nested views. Removed settings pinning and fixed overlapping menus.

## 1.4.3

- Added Bars and Ribbon to the player. Set gain, height and decay in Appearance. The visualizer uses the existing audio path and stays off until you choose a mode.
- Kept shader motion continuous on seeks, track changes and speed adjustments. Added Aurora, adjustable resolution and audio response, a second layer of stars, and a faster lighting pass for Oil spill.
- Returned the artists you follow to Home. Select someone to play their latest posts and reposts in a preview that opens from the player.
- Added optional community presets in the experimental player. Try and undo edits, upvote favorites and publish a pitch, tempo or timeline edit with confirmation.
- Fixed overlapping message panes, off-center play icons, and double selection in the sidebar. Updated glass styling on track, playlist and artist pages and extended smooth scrolling to nested lists.

## 1.4.2.1

- Fixed stretched timestamps and comment pictures when a waveform changes width in the experimental interface.
- Softened the waveform reflection so comments stand out. Hover over a commenter and click their picture or name to visit their profile. Click the comment text to reply.

## 1.4.2

- Moved Latest from people you follow into a scrollable strip attached to the experimental player. Favorites come first. Pick a person to preview posts and reposts, pause or seek in the second controller, and close it to return to your track.
- Added Default, Grid and Compact views to artist tracks and Likes. Your layout follows you between pages. Filter loaded tracks on artist pages or use the existing Likes search.
- Aligned playlist covers and titles, cleaned up track row hover actions and refreshed artist and track headers. The themed waveform keeps SoundCloud’s timing, seeking and comments.
- Removed the strip of blur that appeared before the player opened.

## 1.4.1.1

- Restored the experimental layout’s 1,680 px page width and aligned the floating player and mixer with the wider content.
- Added play, pause and seeking to the short previews in Latest from people you follow. Scroll through people, switch posts and reposts, and see each person’s latest previewed track. Viewed labels and Home checkmarks follow SoundCloud’s read status.
- Kept account controls visible in short windows and made the library links scroll separately. Added room above the player for keyboard navigation.
- Fixed the double inbox offset in Messages. Conversations fit the available width, the composer wraps, and narrow windows stack the inbox above the thread.
- Synced the experimental player and mixer glass filters, restored preset tint differences on light themes, and removed the remaining effects at zero intensity.

## 1.4.1

- Expanded the Theme Gallery to 85 WCAG-AA verified palettes across Neutral, Studio, Dark, Light, Neon, Dynamic, and a live Custom Theme builder in its own dedicated Themes settings tab, plus a compact two-column Appearance menu and glass-styled sliders.
- Added a unified single-draw-call 300fps-capable WebGL multi-shader background engine (Oil Spill, Prism Distortion, Liquid Ripples, Iridescent Silk, and Warp Depth) with per-shader intensity, size, and speed controls, live Theme Color Sync, scroll-uninterrupted rendering, and an adjustable FPS cap.
- Added customizable Prism Warp tinting (`RGB`, `Theme`, or `Custom` dual pickers), Glassmorphism Intensity scaling across all glass surfaces, Solid Player mode, opt-in Glassy themed artwork, and zero-overhead Theme artwork and Theme PFPs palette grading that overrides pitch hue-shift when active.
- Reworked responsive layout and symmetry across the floating player dock (0px centered transport, unclipped artwork across all 4 tiers, dedicated compact Mini-Player), Home shelves, Artist Profile banners and glass toolbar, Messages and Notifications popovers, `/messages` messenger, Two-Deck Mixer, and New Tracks story overlay.
- Expanded Master FX & Space with richer drive, warmth, width, and reverb controls, aligned DJ mode with revamped play icons, and fixed Pin settings behavior.

## 1.4.0

- Added the opt-in Experimental SoundCloud UI redesign across Home, Discover, Library, Search, Track, Artist, System Playlist, Messages, Notifications, and Settings pages with a Studio Navigation Rail, top-of-home New Tracks bar (auto-loading all artists with an expand-all grid toggle and starred-artist priority pinning), 1:1 circular artist avatars, borderless transport controls, and smooth scrolling.
- Rebuilt the floating player dock across four responsive breakpoints with a centered layout on wide screens, always-visible track titles, snug track actions, and collision-free room for all tempo and semitone control styles.
- Expanded Appearance settings with 12 themes (`SoundCloud`, `Light`, `Charcoal`, `OLED`, `Frost`, `Paper`, `Matcha`, `Adaptive`, `Midnight`, `Tape`, `Abyss`, `Velvet`), 4 Optical Liquid Glass presets (`Clear Crystal`, `Prism Warp`, `Deep Dome`, `Frost Veil`), 7 accent colors, ambient artwork glow, Go+/Pro promo hiding, and Focus feed, all preserved in settings backups.
- Added composite-only UI animations with `prefers-reduced-motion` fallbacks and transition-free theme swaps, plus glitch-free Master FX graph routing and cleaner downward pitch-shift waveform splicing.

## 1.3.0

- Split Tempo settings into five tabs (`Tracks`, `FX & DJ`, `Audio`, `Appearance`, `Shortcuts`) with collapsible loop, cue, and BPM controls, keyboard shortcut categories, and docked-mixer protection.
- Grouped the website showcase into five tabs (`Speed & Pitch`, `Timelines & Sets`, `Mixer & DJ`, `Audio & FX`, `Customize & Library`) with updated 3-theme screenshots and an `Advanced` drawer for inline timeline controls.
- Cleaned up control sizing, contrast, and Liquid Glass surfaces across both the plugin and website using Lucide icons, Radix switches, Floating UI menus, and balanced spacing.
- Appended the track or set title to masked Discord share links and updated MP4 video renders with a cleaner layout and contrast.

## 1.2.9

- Added DJ click-to-deck mode (toggle with `Alt+Shift+D` by default or the docked `DJ` button) with inline `+A`/`+B` pills beside track play buttons and automatic Deck A/B routing when clicking play on SoundCloud tracks.
- Added customizable Shortcuts settings with chord recording, conflict clearing, unbinding and default resets across tempo shortcuts, mixer deck loading, DJ mode, A-B loop, Tap BPM, Hot Cues 1-4 and WAV export.
- Added an editable Volume cap setting (`outputMaxDb` in Advanced audio) on SoundCloud alongside per-deck Gain and editable Volume cap controls on the two-deck mixer.
- Added Master FX & Space (75 Hz sub/bass shelf, bipolar DJ filter, Room/Hall/Cavern impulse reverb, master soft clipper), Pitch Engine selector (Auto/Punch/Smooth), Bass-swap and Cue 1 crossfade options, per-track saved pitch/mode and 4 hot cues, A-B loop, Tap/Target BPM lock and mixer BPM Sync, presets, local WAV export and a live DSP peak meter HUD.

## 1.2.8

- Moved the two-deck mixer out of the footer button into a full-width console docked above SoundCloud's player. Toggle "Show two-deck mixer" under Appearance in settings, or press Alt+Shift+1 for deck A or Alt+Shift+2 for deck B while hovering or focusing a track.
- Added per-deck 3-band EQ (Low, Mid, High) and a bipolar low-pass/high-pass DJ filter under More A and More B and on `/mixer/`, plus mobile A/B deck tabs and contrast-safe active-mixer footer dimming.
- Eliminated next-track transition hitches and dry-flash artifacts with silent background rate-pull synchronization, muted dry warmup on track start/seek, and manual Next crossfade support.
- Reworked downward pitch-shift waveform splicing to strictly forward-only lag triggers with a high-pass transient guard and anti-flam kick protection.

## 1.2.7.7

- Crossfade can identify a playing track from SoundCloud's selected stream when its playlist was missed. The player prepares audio around the playhead for direct clicks on the footer timeline and Play buttons. Crossfade diagnostics show which track SoundCloud queued next.
- On a supported SoundCloud player, the outgoing fade stays audible while SoundCloud briefly mutes its native stream during a seek or a switch to a selected track.
- The footer's Mix button opens two compact decks. Hover or focus a track, then press Alt+Shift+1 for deck A or Alt+Shift+2 for deck B. Loading a track leaves it paused.
- Downward pitch shifts now align waveform splices to detected bass attacks to reduce kick timing drift against the melody.

## 1.2.7.6

- Changing semitones keeps playback audible as the pitch shifter warms up. Returning to zero during playback keeps the shifter ready for the next adjustment.
- Crossfade preloads the next verified SoundCloud queue item as playback starts. Play buttons and waveform seeks respond immediately and use a prepared outgoing fade when available.
- Open the two-deck mixer in Advanced audio or on the website. Load two public SoundCloud tracks or audio files, adjust each deck independently, and blend them with the crossfader.
- Cover color follows audible pitch on the player and website. Returning to the original pitch restores the original artwork.

## 1.2.7.5

- Lowering pitch by 1 to 4 semitones now keeps more of a distorted kick's original waveform, including in shared tracks and crossfades.

## 1.2.7.4

- Added a peak protection switch to Advanced audio and the website player. Turn it off to hear the pitch shifter's full output. Each player remembers your choice.

## 1.2.7.3

- Shortened the pitch shifter's analysis window to reduce the sound that bleeds ahead of kick attacks. A soft ceiling catches peaks introduced by pitch shifting.
- Crossfade starts preparing the next queued track when playback starts. Selecting another supported track also prepares a fade while the current track keeps playing.
- Added an option under Advanced audio -> Semitone controls to reverse the player's pitch arrows.
- Text fields use an underline while editing. The footer keeps the pitch value and its unit on one line, even beside a long track title.

## 1.2.7.2

- Reduced playback work while tempo and pitch adjustments are active, without lowering audio-quality settings. Testing on Firefox Android is still needed.
- Kept the stars moving while reducing background repainting.
- Removed unnecessary phone-player refreshes during playback.

## 1.2.7.1

- Removed the optional waveform view. Tempo and pitch timelines are still available.
- Fixed missing track thumbnails in the phone player, including artwork that loads after the controls appear.

## 1.2.7

- Larger footer links, account icons and secondary controls on phones, including Firefox's desktop-site view.
- Update notices have their own space above the phone player, with reachable links and a Dismiss button.

## 1.2.6

- The phone player stays above SoundCloud's footer, with Settings available without expanding Controls.
- Mobile library cards have room for their titles, and Discover's sidebar sits below the main content.
- The website's timeline scroll slider has its visible track back in every theme.

## 1.2.5

- Phone-layout candidate for Firefox Android in desktop-site mode. The library uses larger tiles and readable titles, navigation and search fit the phone, and playback controls stay within reach. Testing on a physical phone is still pending.
- Shorter feature descriptions on the download page. Detailed ranges and limits remain under More details.
- The waveform stays optional. Loading and error messages remain, without an explanation repeated during normal playback.

## 1.2.4

- Android touch controls stay readable when the browser uses SoundCloud's desktop site. Open Controls for tempo, semitones, volume, saved tempo and settings. This requires a userscript-capable browser, not the native SoundCloud app.
- Open Waveform for a scrolling view with a fixed playhead, exact seeking and an incoming-track lane during supported crossfades. It uses SoundCloud's amplitude envelope, not an analyzed beat grid.
- Crossfade artwork has a wider feather and eased start and finish. Desktop and touch players interpolate the existing progress updates; reduced motion uses opacity. Newly rendered set videos use the same easing curve at their existing frame rate.
- Saved-speed artwork updates touch the affected covers instead of rescanning every cover after each ordinary tempo adjustment.
- The source is grouped by feature, and website deployment now waits for a successful test run of the same commit.

## 1.2.1

- Crossfades keep the current artwork on the left and blend in the next artwork from the right, following the audio overlap. Reduced-motion users get a simple opacity blend in the plugin.
- The plugin and shared players show a pitch-change notice for nonzero semitone adjustments. Timeline changes update the live notice; rendered videos show the configured pitch range.
- Website link previews include the existing orange Tempo Control icon.

## 1.2.0

- Build a shared set from 2 to 10 public tracks, with separate tempo, pitch and crossfade settings. Existing shared links retain both automation lanes.
- Render the set as one playable Discord video. Artwork fades with the audio, and track titles and creators stay visible during each overlap.
- Duration limits apply to the whole set: 15 minutes of original audio and 30 minutes after adjustment. Public copies expire after seven days.
- Shared-track playback shows artwork after loading. Discord preview titles include tempo and semitone adjustments.
- The landing page shows current controls with focused screenshots that follow the selected website theme. Technical details have a visible summary and expandable controls.

## 1.1.0

### Playback and controls

- Adjust speed from 0.25× to 4×. The horizontal slider stops at 2×; the number field, dial and vertical slider reach 4×.
- Choose a control style on first install or in Appearance. Set the default tempo increment and show or hide semitone adjustment.
- Shift pitch by semitones, with your own range and increment. Preserve key separates pitch from speed when audio processing is available.
- Save speeds for individual tracks. The bookmark and artwork show which tracks have saved settings.
- Draw tempo and pitch changes on a timeline, with gradual fades or instant changes. Preview once or save for later.
- Share settings in a link. The preview lets you apply them once or save them without replacing anything automatically.
- Search saved tracks, undo removals and export a backup for another browser.
- Choose SoundCloud, Charcoal or OLED styling. Toggle star motion or change its speed.
- Set output gain in decibels. Optional crossfade preloads the next track when its stream is available; unsupported streams play normally.

### Website

- Preview a track with fixed speed or a timeline. Compare with the original, edit points and undo changes.
- The default demo is Drown (Sewerslvt Remix). It loads after you press Play.
- Setup, sharing and troubleshooting instructions are in the guide.
- Optional crypto donations list the address and network for each currency.

### Development details

- Audio processing uses bundled Signalsmith and Mediabunny libraries. Browser pitch correction remains available as a fallback.
- Audio processing handles pauses, seeks and track changes without recreating a worklet for every action.
- Copied-link settings and artwork indicators also work in supported embedded SoundCloud track views.
- The website's optional track resolver uses pinned yt-dlp with request caching, job limits and cancellation.
- Shared previews include track metadata. Stream requests can retry, and the server returns HTML error pages and compressed static files.
- Userscript updates show a dismissible notice when the installed version changes.

See docs/TESTING.md for coverage and remaining checks.

export function buildMessagesCss(host) {
  const panes = `${host} :is(:has(> .l-messages-left):has(> .l-messages-main), .l-container:has(> * > .l-messages-left):has(> * > .l-messages-main):not(:has(> * > .l-messages-left ~ .l-messages-main)))`;
  // The host can wrap each column separately. Keep the two wrapper tests
  // independent of the grid selector so a clock tick doesn't restyle the app.
  const left = `${panes} > .l-messages-left, ${host} .l-container > :has(> .l-messages-left):not(:has(> .l-messages-main))`;
  const right = `${panes} > .l-messages-main, ${host} .l-container > :has(> .l-messages-main):not(:has(> .l-messages-left))`;
  const header = `${host} .conversation .conversationActions`;
  const composer = `${host} .conversation .conversation__form .composeMessage`;
  const icon = (path) =>
    `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`)}") center / contain no-repeat`;
  return `

    ${host} .l-container:has(.l-messages-left) { max-width: 1680px !important; }
    ${panes} {
      --chat-floor: calc(var(--tempo-dock-clearance, 100px) + 10px);
      display: grid !important;
      grid-template-columns: clamp(240px, 22vw, 320px) minmax(0, 1fr) !important;
      grid-template-rows: auto 1fr !important;
      align-items: start !important;
      gap: 0 12px !important;
      margin-inline: auto !important;
      width: 100% !important;
      min-width: 0 !important;
      max-width: 1680px !important;
      box-sizing: border-box !important;
    }
    ${panes}::before, ${panes}::after { display:none !important; }
    ${left} { grid-area:1 / 1 / 3 !important; min-width:0; }
    ${right} { grid-area:2 / 2 !important; min-width:0; }
    ${panes} > .l-messages-top { grid-area:1 / 2 !important; }
    ${host} :is(.l-messages-left,.l-messages-main,.conversation,.conversation__messages,.conversation__form,.conversation__actions) {
      position:relative !important; inset:auto !important; float:none !important;
      box-sizing:border-box !important; width:100% !important; min-width:0 !important; max-width:100% !important;
      margin:0 !important; padding:0 !important; height:auto !important;
    }
    ${host} :is(.l-messages-left,.conversation,.noConversations) {
      border:1px solid var(--tempo-revamp-hairline-strong) !important;
      background:var(--tempo-revamp-glass-panel, var(--tempo-card-bg)) !important;
      backdrop-filter:var(--tempo-revamp-filter-panel-css) !important;
      border-radius:var(--tempo-r-lg) !important;
      color:var(--tempo-revamp-ink);
    }
    ${host} .l-messages-left.l-messages-left {
      position:sticky !important; top:16px !important; overflow:hidden !important;
      height:max(220px, calc(100dvh - var(--chat-floor) - 36px)) !important;
    }
    ${host} .inbox {
      display:flex !important; flex-direction:column !important; height:100% !important;
      position:relative !important; border:0 !important;
    }
    ${host} .inbox .send-message-button-container {
      display:grid !important; grid-template-columns:minmax(0,1fr) auto; gap:0 6px;
      align-items:center; padding:0 10px !important; min-height:58px;
    }
    ${host} .send-message-button-container:has(.inbox__listWrapper) {
      flex:1; min-height:0; grid-template-rows:58px minmax(0,1fr);
    }
    ${host} .inbox :is(h1,h2) { margin:0 !important; padding-left:6px; font-size:17px !important; font-weight:750; }
    ${host} .inbox__listWrapper {
      grid-column:1 / -1; flex:1; position:relative !important; inset:auto !important;
      width:auto !important; min-height:0; height:100%; overflow-y:auto !important;
      padding:8px 0 !important; border-top:1px solid var(--tempo-revamp-hairline);
      scrollbar-width:thin; overscroll-behavior:contain;
    }
    ${host} .inboxItem {
      position:relative; border-radius:12px; margin:4px 0; border:1px solid transparent !important;
      transition:background-color .15s, border-color .15s;
    }
    ${host} .inboxItem:is(:hover,:focus-within), ${host} .conversationMessage:hover {
      background:color-mix(in srgb,var(--tempo-revamp-ink) 5%,transparent) !important;
    }
    ${host} .inbox .inboxItem.active {
      background:linear-gradient(105deg,color-mix(in srgb,var(--tempo-revamp-accent) 14%,transparent),
        color-mix(in srgb,var(--tempo-revamp-ink) 6%,transparent)) !important;
      border-color:color-mix(in srgb,var(--tempo-revamp-accent) 30%,transparent) !important;
      box-shadow:inset 0 1px var(--tempo-revamp-hairline);
    }
    ${host} .inboxItem.active .conversationBadge__image {
      border-radius:50%; box-shadow:0 0 0 1px color-mix(in srgb,var(--tempo-revamp-ink) 22%,transparent);
    }
    ${host} .inboxItem.active .conversationBadge__senderName { font-weight:750; }
    ${host} .inbox .inboxItem .conversationBadge { background:transparent !important; }
    ${host} .inbox .conversationBadge {
      display:flex !important; align-items:center; width:100%; min-height:58px;
      gap:10px; padding:8px 10px !important; box-sizing:border-box;
    }
    ${host} :is(.conversationBadge__image,.conversationMessage__img) { flex:0 0 38px; margin:0 !important; }
    ${host} :is(.conversationBadge__image,.conversationMessage__img) :is(.image,img,.sc-artwork) {
      width:38px !important; height:38px !important; border-radius:50% !important;
    }
    ${host} .conversationBadge__content { flex:1; min-width:0; }
    ${host} .conversationBadge__top { display:flex; align-items:baseline; gap:6px; justify-content:space-between; }
    ${host} :is(.conversationBadge__senderName,.conversationBadge__body) { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
    ${host} :is(.conversationBadge__time,.conversationMessage__time) { font-size:11px; color:var(--tempo-revamp-muted); white-space:nowrap; }
    ${host} .conversationBadge__body { color:var(--tempo-revamp-muted); }
    ${host} .conversationBadge__dot { border-radius:50%; background:var(--tempo-revamp-accent); }

    /* SoundCloud loads older messages from the document scroll position. */
    ${host} .l-messages-main .conversation {
      display:flex !important; flex-direction:column; overflow:clip !important;
      --message-bar:color-mix(in srgb,var(--tempo-revamp-surface) 76%,var(--tempo-revamp-ground));
      --message-tint:color-mix(in srgb,var(--tempo-revamp-accent) 9%,transparent);
      min-height:calc(100dvh - var(--chat-floor) - 36px) !important;
    }
    ${host} .conversation__stickyHeader {
      position:sticky !important; top:0 !important; z-index:5 !important;
      padding:11px 16px !important; min-height:56px; box-sizing:border-box;
      border-radius:0 !important;
      border-bottom:1px solid var(--tempo-revamp-hairline);
      background:linear-gradient(110deg,var(--message-tint),transparent 58%),var(--message-bar) !important;
      box-shadow:inset 0 1px var(--tempo-revamp-hairline), 0 4px 16px rgb(0 0 0 / 6%) !important;
    }
    ${host} .conversation__actions { background:transparent !important; }
    ${header}, ${header} :is(.conversationActions__user,.conversationActions__userActions,.conversationActions__buttons) {
      display:flex !important; flex-wrap:wrap; align-items:center; gap:6px; min-width:0;
      margin:0 !important; height:auto !important;
    }
    ${header} { justify-content:space-between; }
    ${header} .conversationActions__user { flex:1 1 232px; gap:12px; overflow:visible; }
    ${header} :is(.conversationParticipant,.conversationActions__missingUser) {
      display:flex; align-items:center; gap:8px; min-width:0; max-width:100%;
      padding:0 !important; font-size:16px !important; font-weight:750;
    }
    ${header} .conversationParticipant a { overflow:hidden; text-overflow:ellipsis; color:var(--tempo-revamp-ink) !important; }
    ${header} .conversationParticipant::before {
      content:""; flex:none; width:20px; height:20px; background:var(--tempo-revamp-accent);
      mask:${icon('M21 11.5a9 9 0 0 1-9 9 10 10 0 0 1-4-.8L3 21l1.3-5A9 9 0 1 1 21 11.5ZM8 10h8m-8 4h5')};
    }
    ${header} .conversationActions__userActions {
      padding-inline-start:10px; border-inline-start:1px solid var(--tempo-revamp-hairline-strong); gap:2px;
    }
    ${header} .sc-button-group :is(button,.sc-button), ${header} button,
    ${composer} .composeMessage__toolbar :is(.composeMessage__addSoundButton,.composeMessage__sendButton) {
      float:none !important; margin:0 !important; min-height:32px; height:auto !important;
      padding:6px 10px !important; box-sizing:border-box; border-radius:10px !important;
      border:1px solid transparent !important; background:transparent !important; box-shadow:none !important;
      color:var(--tempo-revamp-muted) !important; font-size:12px !important; font-weight:600;
      line-height:18px !important; cursor:pointer;
    }
    ${header} .conversationActions__buttons :is(button,.sc-button) {
      background:var(--tempo-btn-bg) !important; color:var(--tempo-revamp-ink) !important;
      border-color:var(--tempo-revamp-hairline) !important;
    }
    ${header} .conversationActions__buttons .sc-button-delete {
      display:grid; place-items:center; padding:6px !important; width:32px !important; min-width:32px !important;
    }
    ${header} :is(button,.sc-button):is(:hover,:focus-visible):not(:disabled),
    ${composer} .composeMessage__toolbar .composeMessage__addSoundButton:is(:hover,:focus-visible) {
      background:var(--tempo-btn-bg-hover) !important; color:var(--tempo-revamp-ink) !important;
    }
    ${header} .conversationActions__buttons .sc-button-delete:is(:hover,:focus-visible) {
      background:color-mix(in srgb,#ed5261 16%,transparent) !important;
    }
    ${host} .conversation .conversation__messages { flex:1 0 auto; padding:14px 8px !important; }
    ${host} .conversationMessages__item { padding:0 !important; margin:0 !important; }
    ${host} .conversationMessage {
      display:flex; gap:12px; position:relative !important; padding:10px 12px !important;
      border:0 !important; border-radius:10px; background:transparent !important;
    }
    ${host} .conversationMessage__time { position:absolute !important; top:11px; right:12px; }
    ${host} .conversationMessage__from { font-weight:700; padding-right:98px; }
    ${host} .conversationMessage__body { overflow-wrap:anywhere; line-height:1.55; color:var(--tempo-revamp-ink); }
    ${host} .conversationMessage :is(.sc-media-content,.sound,.playlist,.sound__content,.sound__waveform,.waveform) {
      max-width:100% !important; min-width:0 !important; overflow:hidden !important;
    }
    ${host} .conversationMessage .sc-media-content { flex:1; }
    ${host} .conversationMessage .sound { padding:12px; background:var(--tempo-btn-bg); border-radius:12px; }
    ${host} .conversation .conversation__form {
      position:sticky !important; bottom:var(--chat-floor) !important; z-index:3;
      padding:10px 12px 14px !important; border-radius:0 !important;
      border:0 !important; background:var(--message-bar) !important;
      box-shadow:0 -1px var(--tempo-revamp-hairline) !important;
    }
    ${host} .conversation .conversation__form::after {
      content:"" !important; display:block !important; position:absolute !important;
      inset:100% 0 auto !important; width:100% !important; height:var(--chat-floor) !important;
      background:var(--message-bar) !important; pointer-events:auto;
    }
    ${host} .conversation .conversation__messages {
      scroll-margin-block:72px calc(var(--chat-floor) + 154px);
    }
    ${composer} {
      margin:0 !important; padding:10px 10px 8px !important;
      border:1px solid var(--tempo-revamp-hairline-strong) !important; border-radius:15px;
      background:linear-gradient(125deg,var(--tempo-btn-bg),transparent),var(--tempo-revamp-glass-card) !important;
      box-shadow:inset 0 1px var(--tempo-revamp-hairline);
      transition:border-color .15s;
    }
    ${composer}:focus-within { border-color:color-mix(in srgb,var(--tempo-revamp-ink) 26%,transparent) !important; }
    ${composer} :is(.textfield,.textfield__inputWrapper,label,.textfield__label,.sc-form-field-label) {
      margin:0 !important; padding:0 !important; background:none !important;
      border:0 !important; box-shadow:none !important; min-width:0;
    }
    ${composer} :is(label,.textfield__label,.sc-form-field-label) {
      font-size:12px !important; font-weight:550; color:var(--tempo-revamp-muted) !important;
      line-height:16px !important;
    }
    ${composer} .textfield label { display:block; padding-inline:4px !important; }
    ${composer} textarea {
      display:block; width:100% !important; min-width:0 !important;
      min-height:38px !important; height:auto !important; max-height:20dvh; field-sizing:content;
      padding:6px 4px !important; margin:0 !important; border:0 !important; resize:none;
      background:transparent !important; color:var(--tempo-revamp-ink) !important;
      caret-color:var(--tempo-revamp-accent); font:inherit !important; font-size:14px !important;
      line-height:1.45 !important; box-sizing:border-box; box-shadow:none !important; outline:none;
    }
    ${composer} .composeMessage__bottomWrapper > .sc-pt-2x:empty,
    ${composer} .composeMessage__toolbar::before, ${composer} .composeMessage__toolbar::after { display:none !important; }
    ${composer} .composeMessage__toolbar {
      display:flex !important; align-items:center; gap:6px; flex-wrap:wrap;
      padding:0 !important; margin:0 !important;
    }
    ${composer} .composeMessage__toolbar .composeMessage__sendButton {
      margin-inline-start:auto !important; padding-inline:14px !important;
      background:var(--tempo-revamp-accent) !important; color:var(--tempo-revamp-accent-fg) !important;
    }
    ${composer} .composeMessage__sendButton:not(:disabled):hover { filter:brightness(1.09); }
    ${composer} .composeMessage__sendButton:disabled { opacity:.55; cursor:default; }
    ${composer} :is(.composeMessage__addSoundButton,.composeMessage__sendButton)::before {
      content:""; display:inline-block; width:16px; height:16px; margin-right:6px;
      vertical-align:-3px; background:currentColor;
      mask:${icon('M12 5v14M5 12h14')};
    }
    ${composer} .composeMessage__sendButton::before {
      mask:${icon('M21 3 3 10l8 3 3 8 7-18ZM11 13 21 3')};
    }
    @media (max-width:400px) {
      ${composer} .composeMessage__toolbar :is(.composeMessage__addSoundButton,.composeMessage__sendButton) {
        padding-inline:6px !important;
      }
    }
    @media (max-width:949px) {
      ${panes} { grid-template-columns:minmax(0,1fr) !important; grid-template-rows:auto auto 1fr !important; gap:8px !important; }
      ${left} { grid-area:1 / 1 !important; }
      ${right} { grid-area:3 / 1 !important; }
      ${panes} > .l-messages-top { grid-area:2 / 1 !important; }
      ${host} .l-messages-left.l-messages-left { position:relative !important; top:auto !important; height:176px !important; }
      ${host} .conversationMessage .sound__artwork { width:64px !important; height:64px !important; margin-right:8px !important; }
    }
  `;
}

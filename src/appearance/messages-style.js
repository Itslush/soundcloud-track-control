export function buildMessagesCss(host) {
  const panes = `${host} :is(:has(> .l-messages-left):has(> .l-messages-main), .l-container:has(> * > .l-messages-left):has(> * > .l-messages-main):not(:has(> * > .l-messages-left ~ .l-messages-main)))`;
  return `

    ${host} .l-container:has(.l-messages-left) { max-width: 1680px !important; }
    ${panes} {
      --chat-floor: var(--tempo-dock-clearance, 158px);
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
    ${panes} > :is(.l-messages-left, :has(.l-messages-left)) { grid-area:1 / 1 / 3 !important; min-width:0; }
    ${panes} > :is(.l-messages-main, :has(.l-messages-main)) { grid-area:2 / 2 !important; min-width:0; }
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
      border-radius:50%; outline:2px solid var(--tempo-revamp-accent); outline-offset:2px;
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
      --message-bar:color-mix(in srgb,var(--tempo-revamp-surface) 96%,var(--tempo-revamp-ink));
      min-height:calc(100dvh - var(--chat-floor) - 36px) !important;
    }
    ${host} .conversation__stickyHeader {
      position:sticky !important; top:0 !important; z-index:5 !important;
      padding:12px 18px !important; min-height:58px; box-sizing:border-box;
      border-radius:0 !important;
      border-bottom:1px solid var(--tempo-revamp-hairline);
      background:var(--message-bar) !important;
      backdrop-filter:var(--tempo-revamp-filter-bar,blur(16px)) !important;
      box-shadow:none !important;
    }
    ${host} .conversation__actions { background:transparent !important; }
    ${host} :is(.conversationActions,.conversationActions__userActions,.conversationActions__buttons) {
      display:flex !important; flex-wrap:wrap; align-items:center; gap:8px; min-width:0; height:auto !important;
    }
    ${host} .conversationActions { justify-content:space-between; }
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
      padding:12px 16px !important; border-radius:0 !important;
      border-top:1px solid var(--tempo-revamp-hairline) !important;
      background:var(--message-bar) !important;
      box-shadow:none !important;
    }
    ${host} .conversation .conversation__form::after {
      content:"" !important; display:block !important; position:absolute !important;
      inset:100% 0 auto !important; width:100% !important; height:var(--chat-floor) !important;
      background:var(--message-bar) !important; pointer-events:auto;
    }
    ${host} .conversation .conversation__messages {
      scroll-margin-block:72px calc(var(--chat-floor) + 154px);
    }
    ${host} .conversation__form .composeMessage :is(label,.sc-form-field-label) {
      font-size:12px !important; color:var(--tempo-revamp-muted) !important; border:0 !important;
    }
    ${host} .conversation__form .composeMessage .composeMessage__toolbar {
      display:flex !important; align-items:center; justify-content:space-between; padding:0 !important; margin:0 !important;
    }
    ${host} .conversation__form .composeMessage__toolbar::before,
    ${host} .conversation__form .composeMessage__toolbar::after { display:none !important;
    }
    ${host} .conversation__form .composeMessage { margin:0 !important; padding:0 !important; border:none !important; background:transparent !important; }
    ${host} .conversation__form textarea {
      width:100% !important; min-height:48px !important; max-height:22vh; box-sizing:border-box;
      padding:12px !important; margin:6px 0 !important; font:inherit !important; line-height:1.45 !important; border:1px solid var(--tempo-revamp-hairline-strong) !important;
      background:var(--tempo-input-bg) !important; color:var(--tempo-revamp-ink); border-radius:12px !important;
    }
    ${host} .conversation__form .composeMessage__toolbar { display:flex !important; flex-wrap:wrap; gap:6px; justify-content:space-between; }
    ${host} .composeMessage__sendButton { background:var(--tempo-revamp-accent) !important; color:var(--tempo-revamp-accent-fg) !important; }
    @media (max-width:949px) {
      ${panes} { grid-template-columns:minmax(0,1fr) !important; grid-template-rows:auto auto 1fr !important; gap:8px !important; }
      ${panes} > :is(.l-messages-left, :has(.l-messages-left)) { grid-area:1 / 1 !important; }
      ${panes} > :is(.l-messages-main, :has(.l-messages-main)) { grid-area:3 / 1 !important; }
      ${panes} > .l-messages-top { grid-area:2 / 1 !important; }
      ${host} .l-messages-left.l-messages-left { position:relative !important; top:auto !important; height:176px !important; }
      ${host} .conversationMessage .sound__artwork { width:64px !important; height:64px !important; margin-right:8px !important; }
    }
  `;
}

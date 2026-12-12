export const communityStyle = `
.tempo-community-control{color:var(--tempo-revamp-ink,#fff);display:flex;align-items:center;flex:0 0 28px;min-width:28px;position:relative}
    .tempo-community-control button,.tempo-community-panel button,.tempo-community-chip{font:inherit;color:inherit;cursor:pointer}
    .tempo-community-control .tempo-community-icon{display:grid;place-items:center;width:28px;height:28px;padding:4px;border:0;border-radius:7px;background:transparent}
    .tempo-community-icon:hover{background:var(--tempo-btn-bg,#444)}
    .tempo-community-chip{position:fixed;z-index:10000;max-width:min(260px,calc(100vw - 24px));overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:12px system-ui,sans-serif;color:var(--tempo-revamp-ink,#fff);background:var(--tempo-revamp-glass-bar,var(--tempo-revamp-surface,#222));backdrop-filter:var(--tempo-revamp-filter-panel,blur(16px));border:1px solid var(--tempo-revamp-hairline-strong,#666);border-radius:8px;padding:7px 10px;cursor:pointer}
.tempo-community-panel{
  --ink:var(--tempo-revamp-ink,#f6f6f8);
  --dim:color-mix(in srgb,var(--ink) 76%,transparent);
  --edge:color-mix(in srgb,var(--ink) 13%,transparent);
  --surface:var(--tempo-revamp-surface,#17161d);
  --accent:var(--tempo-revamp-accent,#ff6818);
  --hover:color-mix(in srgb,var(--ink) 10%,transparent);
  position:fixed; z-index:10001; width:min(418px,calc(100vw - 24px));
  max-height:580px; overflow:auto; overscroll-behavior:contain;
  scrollbar-color:var(--edge) transparent; scrollbar-width:thin;
  padding:0 18px 14px; color:var(--ink);
  font-family:"Söhne",system-ui,"Segoe UI",sans-serif; font-size:13px; line-height:1.45;
  background:radial-gradient(ellipse 96% 164px at 6% 0%,color-mix(in srgb,var(--accent) 15%,transparent),transparent),
    color-mix(in srgb,var(--surface) 87%,transparent);
  backdrop-filter:var(--tempo-revamp-filter-panel-css,blur(20px) saturate(140%));
  border:1px solid color-mix(in srgb,var(--ink) 19%,transparent); border-radius:18px;
  box-shadow:inset 0 1px 0 #ffffff0d,0 16px 50px #0005,0 2px 6px #0002;
}
html:is([data-tempo-glass-off],[data-tempo-solid-player]) .tempo-community-panel{
  background:var(--surface);backdrop-filter:none;
}
.tempo-community-panel, .tempo-community-panel *{box-sizing:border-box}
.tempo-community-panel[hidden],.tempo-community-panel [hidden],.tempo-community-chip[hidden]{display:none!important}
.tempo-community-panel :is(h2,h3,p,ul,li){margin:0;padding:0;list-style:none;color:inherit}
.tempo-community-panel h2{font-size:17px;line-height:1.3;font-weight:700;letter-spacing:-.02em}
.tempo-community-panel .tc-handle{display:block;color:var(--dim);font-size:12px;overflow-wrap:anywhere}
.tempo-community-panel h3{font-size:14px;font-weight:650;line-height:20px}
.tempo-community-panel p{font-size:12px;line-height:1.5;color:var(--dim);margin-top:5px}
.tempo-community-panel .tc-title{display:flex;align-items:center;gap:12px;padding:16px 0;border-bottom:1px solid var(--edge);margin-bottom:14px}
.tempo-community-panel .tc-label{flex:1;min-width:0}
.tempo-community-panel .tc-label>span:not(.tc-author){display:block;font-size:12px;color:var(--dim);margin-top:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tempo-community-panel .tc-cover,.tempo-community-panel .tc-face{
  flex:none;display:grid;place-items:center;position:relative;overflow:hidden;width:42px;height:42px;
  background:color-mix(in srgb,var(--accent) 14%,transparent) center/cover;
  color:var(--ink);font-weight:650;border-radius:10px;box-shadow:inset 0 0 0 1px var(--edge)
}
.tempo-community-panel button{
  display:inline-flex;align-items:center;justify-content:center;gap:5px;line-height:1.2;font-family:inherit;
  font-size:12px;font-weight:600;height:34px;padding:0 11px;background:color-mix(in srgb,var(--ink) 6%,transparent);
  border:1px solid var(--edge);border-radius:10px;
}
.tempo-community-panel button:enabled:hover{background:var(--hover);border-color:color-mix(in srgb,var(--ink) 24%,transparent)}
.tempo-community-panel button:disabled{opacity:.55;cursor:default}
.tempo-community-panel .tempo-community-close{width:32px;height:32px;flex:none;border:0;background:transparent;padding:0;color:var(--dim);border-radius:50%}
.tempo-community-panel .tempo-community-primary{
  width:100%;margin-top:13px;height:37px;font-size:13px;color:var(--tempo-revamp-accent-fg,#121212);
  background:var(--accent);border:0;font-weight:700;
}
.tempo-community-panel .tempo-community-primary:enabled:hover{background:color-mix(in srgb,var(--accent) 90%,white)}
.tempo-community-panel .tc-quick{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:9px 0 16px}
.tempo-community-panel .tc-quick button{height:62px;padding:0 4px;flex-direction:column;gap:3px;font-weight:400;border-radius:11px}
.tempo-community-panel .tc-quick strong{font-size:17px;font-weight:650;letter-spacing:-.02em}
.tempo-community-panel .tc-quick span{color:var(--dim);font-size:12px}
.tempo-community-panel .tc-intro{border-top:1px solid var(--edge);padding-top:14px}
.tempo-community-panel .tc-privacy{margin:11px 0 0;color:var(--dim);font-size:12px}
.tempo-community-panel .tc-privacy summary{cursor:pointer}
.tempo-community-panel .tc-trial,.tempo-community-panel .tc-tools,.tempo-community-panel .tc-owner{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.tempo-community-panel .tc-trial{margin-bottom:14px;justify-content:space-between;font-weight:600}
.tempo-community-panel .tc-edit{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center}
.tempo-community-panel .tc-edit + .tc-edit{padding-top:14px;margin-top:14px;border-top:1px solid var(--edge)}
.tempo-community-panel .tc-edit .tc-label{flex:1 1 190px}
.tempo-community-panel .tc-author{display:flex;align-items:center;gap:10px;color:var(--dim);font-size:12px;line-height:20px;text-decoration:none}
.tempo-community-panel .tc-author strong{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--ink);font-size:14px;font-weight:650}
.tempo-community-panel a.tc-author:hover strong{text-decoration:underline}
.tempo-community-panel .tc-face{height:36px;width:36px;border-radius:50%;background:var(--hover)}
.tempo-community-panel .tc-face img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.tempo-community-panel .tc-edit .tc-face{margin-bottom:-22px}
.tempo-community-panel .tc-values{display:flex;gap:6px 10px;flex-wrap:wrap;align-items:center;color:var(--dim);font-variant-numeric:tabular-nums;font-size:12px;margin-top:4px}
.tempo-community-panel .tc-edit .tc-values{margin-left:46px}
.tempo-community-panel .tc-values strong{color:var(--ink);font-weight:550}
.tempo-community-panel .tc-values strong+strong{border-left:1px solid var(--edge);padding-left:10px}
.tempo-community-panel .tc-tools{margin-left:auto}
.tempo-community-panel .tempo-community-vote{min-width:52px;padding:0 9px 0 6px;font-variant-numeric:tabular-nums;gap:2px}
.tempo-community-panel .tempo-community-vote[aria-pressed=true]{color:var(--ink);background:color-mix(in srgb,var(--accent) 22%,transparent);border-color:var(--accent)}
.tempo-community-panel .tc-owner{padding-left:46px;flex-basis:100%}
.tempo-community-panel .tc-owner button,.tempo-community-panel .tempo-community-disable{height:26px;background:transparent;border:0;margin:0 0 0 -5px;padding:0 5px;color:var(--dim);font-weight:500}
.tempo-community-panel .tc-options{margin-top:14px;border-top:1px solid var(--edge);padding-top:10px}
.tempo-community-panel .tc-switch{display:flex;justify-content:space-between;align-items:center;gap:10px;font-size:12px;min-height:32px;cursor:pointer;color:var(--ink)}
.tempo-community-panel .tc-switch input{
  flex:none;appearance:none;width:32px;height:19px;border-radius:12px;background:color-mix(in srgb,var(--ink) 29%,transparent);
  border:0;padding:3px;margin:0;cursor:pointer;box-shadow:none;
}
.tempo-community-panel .tc-switch input::before{content:"";display:block;width:13px;height:13px;border-radius:50%;background:var(--surface)}
.tempo-community-panel .tc-switch input:checked{background:var(--accent)}
.tempo-community-panel .tc-switch input:checked::before{transform:translateX(13px);background:var(--tempo-revamp-accent-fg,#111)}
.tempo-community-panel .tc-review .tc-switch{margin-top:12px}
.tempo-community-panel .tc-credit{padding:10px 0 0}
.tempo-community-panel .tc-credit p{margin-top:10px}
.tempo-community-panel .tc-review .tc-tools{margin-top:16px;justify-content:flex-end}
.tempo-community-panel .tc-review button{margin:0;width:auto;height:36px}
.tempo-community-panel .tempo-community-status:empty{display:none}
.tempo-community-panel :is(button,input,a,summary):focus-visible,.tempo-community-control button:focus-visible,.tempo-community-chip:focus-visible{outline:2px solid var(--tempo-revamp-accent,#f50);outline-offset:2px}
@media (forced-colors:active){.tempo-community-panel .tc-switch input{appearance:auto}.tempo-community-panel .tc-switch input::before{display:none}}
@media(max-width:390px){.tempo-community-panel{padding-inline:13px}.tempo-community-panel .tc-tools{margin-left:46px}.tempo-community-panel .tc-review .tc-tools{margin-left:0}}
`;

import { createIconElement, LUCIDE } from '../controls/tempo-ui-icons.js';
import { readTrackArtwork } from '../soundcloud/tempo-track-visuals.js';
import { byline } from './community-author.js';

export function presetBoard(doc, panel, button) {
  const icon = (shape, size = 15) => createIconElement(doc, shape, { size });
  function el(tag, name, text) {
    const node = doc.createElement(tag);
    node.className = name;
    if (text) node.textContent = text;
    return node;
  }
  function toggle(label, checked, onChange) {
    const row = el('label', 'tc-switch');
    const input = doc.createElement('input');
    input.type = 'checkbox';
    input.checked = checked;
    input.addEventListener('change', () => onChange(input.checked));
    row.append(label, input);
    return row;
  }
  function header(badge, close) {
    const head = el('header', 'tc-title');
    const art = el('span', 'tc-cover');
    const avatar = badge.querySelector('.playbackSoundBadge__avatar');
    const bg = readTrackArtwork(
      avatar?.querySelector('.image__full') || avatar,
    );
    if (bg && bg !== 'none') art.style.backgroundImage = bg;
    else art.append(icon(LUCIDE.SlidersVertical, 20));
    const text = el('div', 'tc-label');
    text.append(el('h2', '', 'Community presets'));
    const link = badge
      .querySelector('.playbackSoundBadge__titleLink, .track')
      ?.cloneNode(true);
    link
      ?.querySelectorAll('.sc-visuallyhidden')
      .forEach((node) => node.remove());
    const title = link?.textContent?.trim();
    if (title) text.append(el('span', '', title));
    const dismiss = button('', close, {
      'aria-label': 'Close community presets',
    });
    dismiss.className = 'tempo-community-close';
    dismiss.append(icon(LUCIDE.X, 17));
    head.append(art, text, dismiss);
    panel.append(head);
  }
  function summary(profile) {
    const row = el('div', 'tc-values');
    const rate = profile.points[0].r;
    const shift = profile.keyShift ?? 0;
    const values = [
      profile.points.length > 1
        ? profile.points.length + ' tempo points'
        : rate + '×',
      profile.pitchPoints?.length
        ? profile.pitchPoints.length + ' pitch points'
        : (shift > 0 ? '+' : '') + String(shift).replace('-', '−') + ' st',
    ];
    for (const value of values) row.append(el('strong', '', value));
    row.append(
      el('span', '', profile.pitch === 'preserve' ? 'Key locked' : 'Natural'),
    );
    return row;
  }
  function rows(
    items,
    { tryItem, write, confirm, supportsCredit, account, loading },
  ) {
    const list = el('ul', 'tc-edits');
    for (const item of items) {
      const row = el('li', 'tc-edit');
      const info = el('div', 'tc-label');
      const identity = byline(doc, item.author, item.mine);
      info.append(identity, summary(item.profile));
      const actions = el('div', 'tc-tools');
      const play = button('Try', () => tryItem(item));
      play.prepend(icon(LUCIDE.Play, 13));
      const vote = button(
        '',
        () => write({ action: 'vote', id: item.id, up: !item.voted }),
        {
          'aria-pressed': String(item.voted),
          'aria-label':
            (item.voted ? 'Remove vote' : 'Vote') +
            ', ' +
            item.votes +
            (item.votes === 1 ? ' vote' : ' votes'),
        },
      );
      vote.className = 'tempo-community-vote';
      vote.append(icon(LUCIDE.ChevronUp), String(item.votes));
      vote.disabled = loading;
      actions.append(play, vote);
      row.append(info, actions);
      if (item.mine) {
        const owner = el('div', 'tc-owner');
        if (supportsCredit && (account || item.author))
          owner.append(
            button(item.author ? 'Unlink profile' : 'Add profile', () =>
              confirm('credit', item),
            ),
          );
        owner.append(button('Remove', () => confirm('remove', item)));
        row.append(owner);
      }
      list.append(row);
    }
    panel.append(list);
  }
  function review({ account, profile, kind, removeCredit, confirm, cancel }) {
    const section = el('div', 'tc-review');
    const publishing = kind === 'publish';
    const removing = kind === 'remove';
    const title = publishing
      ? 'Publish this preset?'
      : removing
        ? 'Remove your preset?'
        : removeCredit
          ? 'Unlink your profile?'
          : 'Add your profile?';
    section.append(el('h3', '', title), summary(profile));
    let attach = !publishing && !removeCredit;
    if (removing || removeCredit)
      section.append(
        el(
          'p',
          '',
          removing
            ? 'This also removes its votes.'
            : 'Your preset and votes stay on the board.',
        ),
      );
    else if (account) {
      if (publishing)
        section.append(
          toggle('Show my SoundCloud profile', false, (v) => {
            attach = v;
            details.hidden = !v;
          }),
        );
      const details = el('div', 'tc-credit');
      details.hidden = !attach;
      details.append(
        byline(doc, account),
        el('span', 'tc-handle', '@' + account.handle),
        el(
          'p',
          '',
          'Your name, profile link' +
            (account.avatar ? ' and picture' : '') +
            ' will be public with this preset.',
        ),
      );
      section.append(details);
    } else section.append(el('p', '', 'This preset will appear anonymously.'));
    const actions = el('div', 'tc-tools');
    const submit = button(
      publishing
        ? 'Confirm publish'
        : removing
          ? 'Confirm remove'
          : removeCredit
            ? 'Unlink'
            : 'Confirm profile',
      () => confirm(attach ? account : null),
    );
    submit.className = 'tempo-community-primary';
    actions.append(button('Cancel', cancel), submit);
    section.append(actions);
    panel.append(section);
  }
  return { header, el, rows, review, toggle, icon };
}

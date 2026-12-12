// Public bylines are self-attributed. Never use a display name to authorize an edit.
export function cleanAuthor(value) {
  const { handle, name, avatar } = value || {};
  if (
    typeof handle !== 'string' ||
    !/^[a-z0-9_-]{1,64}$/i.test(handle) ||
    typeof name !== 'string' ||
    name.length > 80 ||
    !name.trim() ||
    /[<>\p{Cc}\p{Cs}\p{Bidi_Control}]/u.test(name)
  )
    return null;
  const author = { handle, name: name.trim() };
  if (
    typeof avatar === 'string' &&
    avatar.length <= 300 &&
    /^https:\/\/i[0-9]+\.sndcdn\.com\/avatars-[a-zA-Z0-9_-]+\.(?:jpe?g|png|webp)$/.test(
      avatar,
    )
  )
    author.avatar = avatar;
  return author;
}

export function headerProfile(doc) {
  const link = doc.querySelector(
    '.header__userNav a.header__userNavUsernameButton[href]',
  );
  if (!link) return null;
  let url;
  try {
    url = new URL(link.getAttribute('href'), 'https://soundcloud.com');
  } catch {
    return null;
  }
  if (url.origin !== 'https://soundcloud.com') return null;
  const handle = url.pathname.replace(/^\/|\/$/g, '');
  const picture = link.querySelector('.header__userNavAvatar');
  const image =
    picture?.querySelector('img, .image__full, [style*="background-image"]') ||
    picture;
  const background =
    image && doc.defaultView.getComputedStyle(image).backgroundImage;
  const avatar =
    image?.currentSrc ||
    image?.getAttribute('src') ||
    background?.match(/^url\(["']?([^"')]+)["']?\)$/)?.[1];
  const name =
    link.querySelector('.header__userNavUsername')?.textContent?.trim() ||
    image?.getAttribute('aria-label') ||
    image?.getAttribute('alt') ||
    handle;
  return (
    cleanAuthor({ handle, name, avatar }) ||
    cleanAuthor({ handle, name: handle, avatar })
  );
}

export function byline(doc, author, mine = false) {
  const row = doc.createElement(author ? 'a' : 'span');
  row.className = 'tc-author';
  if (author) {
    row.href = 'https://soundcloud.com/' + author.handle;
    row.title = '@' + author.handle + ' · Profile supplied by the contributor';
    row.rel = 'noreferrer';
  }
  const face = doc.createElement('span');
  face.className = 'tc-face';
  face.textContent = author
    ? Array.from(author.name)[0].toUpperCase()
    : mine
      ? 'Y'
      : '?';
  if (author?.avatar) {
    const img = doc.createElement('img');
    img.alt = '';
    img.referrerPolicy = 'no-referrer';
    img.addEventListener('error', () => img.remove(), { once: true });
    img.src = author.avatar;
    face.append(img);
  }
  face.setAttribute('aria-hidden', 'true');
  const name = doc.createElement('strong');
  name.textContent = author?.name ?? (mine ? 'You' : 'Anonymous');
  row.append(face, name);
  if (author && mine) row.append(' You');
  return row;
}

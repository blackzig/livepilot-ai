export function extractVideoId(input) {
  try {
    const url = new URL(input);
    if (url.protocol !== 'https:') return null;
    let id = null;
    if (url.hostname === 'youtu.be') {
      id = url.pathname.split('/')[1];
    } else if (['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(url.hostname)) {
      if (url.pathname === '/watch') id = url.searchParams.get('v');
      else if (url.pathname.startsWith('/live/')) id = url.pathname.split('/')[2];
    }
    return /^[A-Za-z0-9_-]{11}$/.test(id ?? '') ? id : null;
  } catch {
    return null;
  }
}

export function detectsMention(message, alias) {
  const normalize = s => String(s ?? '').normalize('NFKC').toLocaleLowerCase('pt-BR').trim();
  const raw = normalize(alias);
  const name = raw.replace(/^@/, '').trim();
  if (!name || name.length > 80) return false;
  const escaped = name.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g, '\\$&');
  const prefix = raw.startsWith('@') ? '@' : '@?';
  return new RegExp('(?:^|[^\\p{L}\\p{N}_.@-])' + prefix + escaped + '(?![\\p{L}\\p{N}_.@-])', 'u').test(normalize(message));
}

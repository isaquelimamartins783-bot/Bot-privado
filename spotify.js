// Spotify nao deixa baixar o audio: lemos nome/artista do link e buscamos no YouTube.
const SPOTIFY = /^https?:\/\/open\.spotify\.com\/(?:intl-[a-z]+\/)?(track|album|playlist|episode|artist|show)\/([A-Za-z0-9]+)/i;

export function lerLinkSpotify(url) {
  const m = String(url).match(SPOTIFY);
  return m ? { tipo: m[1].toLowerCase(), id: m[2] } : null;
}

const decodificar = (s) => String(s || '')
  .replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'")
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>');

export function montarBusca(titulo, descricao) {
  const t = decodificar(titulo).replace(/\s*[-|]\s*(song|música|musica).*$/i, '').trim();
  const partes = decodificar(descricao).split(/\s*[·•]\s*/).map((p) => p.trim()).filter(Boolean);
  const artista = partes.find((p) => p.toLowerCase() !== t.toLowerCase() && !/^\d{4}$/.test(p) && !/^(song|música|musica|single|faixa)$/i.test(p));
  return artista ? `${artista} ${t} audio` : `${t} audio`;
}

function meta(html, prop) {
  const a = html.match(new RegExp(`<meta[^>]+property="og:${prop}"[^>]+content="([^"]*)"`, 'i'));
  const b = html.match(new RegExp(`<meta[^>]+content="([^"]*)"[^>]+property="og:${prop}"`, 'i'));
  return (a || b || [])[1] || '';
}

export async function buscaDoSpotify(url) {
  const info = lerLinkSpotify(url);
  if (!info || info.tipo !== 'track') return null;
  try {
    const r = await fetch(`https://open.spotify.com/track/${info.id}`, {
      headers: { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120 Safari/537.36', 'accept-language': 'pt-BR,pt;q=0.9' },
      signal: AbortSignal.timeout(15000),
    });
    const html = await r.text();
    const titulo = meta(html, 'title');
    if (titulo) return montarBusca(titulo, meta(html, 'description'));
  } catch { /* tenta oembed */ }
  try {
    const r = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(`https://open.spotify.com/track/${info.id}`)}`, { signal: AbortSignal.timeout(15000) });
    const j = await r.json();
    if (j?.title) return `${decodificar(j.title)} audio`;
  } catch { /* sem sorte */ }
  return null;
}

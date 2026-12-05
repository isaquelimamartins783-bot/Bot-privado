// Baixa audio ou video (yt-dlp), envia no chat e guarda na fila do computador.
import { spawn } from 'child_process';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { DATA_DIR, garantirPasta } from './dados.js';
import { adicionar, filaCheia, listar } from './fila.js';
import { buscaDoSpotify, lerLinkSpotify } from './spotify.js';
import { prepararBinarios, getYtDlp, getFfmpeg } from './binarios.js';

export const FORMATOS_AUDIO = {
  mp3: { ext: 'mp3', mime: 'audio/mpeg', yt: 'mp3' },
  m4a: { ext: 'm4a', mime: 'audio/mp4', yt: 'm4a' },
  aac: { ext: 'aac', mime: 'audio/aac', yt: 'aac' },
  opus: { ext: 'opus', mime: 'audio/ogg; codecs=opus', yt: 'opus' },
  ogg: { ext: 'ogg', mime: 'audio/ogg', yt: 'vorbis' },
  wav: { ext: 'wav', mime: 'audio/wav', yt: 'wav', semQualidade: true },
  flac: { ext: 'flac', mime: 'audio/flac', yt: 'flac', semQualidade: true },
};
export const QUALIDADES_AUDIO = [64, 96, 128, 160, 192, 256, 320];
export const QUALIDADES_VIDEO = [144, 240, 360, 480, 720, 1080];
export const PADRAO = { audio: { formato: 'mp3', qualidade: 192 }, video: { qualidade: 720 } };

const TMP = path.join(DATA_DIR, 'tmp');
const MAX_VIDEO_MB = Number(process.env.MAX_VIDEO_MB) || 120;
const ativos = { n: 0 };
const ultimoUso = new Map();

// limpa sobras antigas de downloads interrompidos
try {
  garantirPasta(TMP);
  for (const f of fs.readdirSync(TMP)) {
    const p = path.join(TMP, f);
    if (Date.now() - fs.statSync(p).mtimeMs > 3600 * 1000) fs.rmSync(p, { force: true });
  }
} catch { /* ignora */ }

// Le "nome ou link [formato] [qualidade]" a partir do FIM do texto.
export function lerOpcoes(texto, tipo) {
  const t = String(texto || '').trim().split(/\s+/).filter(Boolean);
  let formato = null, qualidade = null;
  while (t.length > 1) {
    const x = t[t.length - 1].toLowerCase();
    const num = x.match(/^(\d{2,4})(?:p|k|kbps)?$/);
    if (tipo === 'audio' && FORMATOS_AUDIO[x] && !formato) { formato = x; t.pop(); continue; }
    if (num && !qualidade) {
      const n = Number(num[1]);
      const lista = tipo === 'audio' ? QUALIDADES_AUDIO : QUALIDADES_VIDEO;
      if (lista.includes(n)) { qualidade = n; t.pop(); continue; }
    }
    break;
  }
  return { alvo: t.join(' ').trim(), formato, qualidade };
}

function cookies() {
  let txt = process.env.YT_COOKIES || '';
  if (!txt && process.env.YT_COOKIES_B64) txt = Buffer.from(process.env.YT_COOKIES_B64, 'base64').toString('utf8');
  if (!txt.trim()) return null;
  const f = path.join(DATA_DIR, 'cookies.txt');
  garantirPasta(DATA_DIR);
  if (!fs.existsSync(f) || fs.readFileSync(f, 'utf8') !== txt) fs.writeFileSync(f, txt, { mode: 0o600 });
  return f;
}

function rodar(args, timeoutMs = 600000) {
  return new Promise((resolve) => {
    const p = spawn(getYtDlp(), args, { stdio: ['ignore', 'pipe', 'pipe'] });
    let out = '', err = '';
    p.stdout.on('data', (d) => { if (out.length < 20000) out += d; });
    p.stderr.on('data', (d) => { if (err.length < 20000) err += d; });
    const t = setTimeout(() => p.kill('SIGKILL'), timeoutMs);
    p.on('error', (e) => { clearTimeout(t); resolve({ code: -1, out, err: String(e.message) }); });
    p.on('close', (code) => { clearTimeout(t); resolve({ code, out, err }); });
  });
}

const rotulo = (tipo, formato, qualidade) =>
  tipo === 'video' ? `vídeo ${qualidade}p` : `${formato.toUpperCase()}${FORMATOS_AUDIO[formato].semQualidade ? '' : ` ${qualidade}k`}`;

/**
 * ctx: { columbina, from, info, sender, pushname, isGroup, groupName, reply, reagir }
 * tipo: 'audio' | 'video'
 */
export async function baixar(ctx, { tipo, entrada, formato, qualidade }) {
  const { columbina, from, info, sender, pushname, isGroup, groupName, reply, reagir } = ctx;
  if (tipo === 'audio') { formato = formato || PADRAO.audio.formato; qualidade = qualidade || PADRAO.audio.qualidade; }
  else { qualidade = qualidade || PADRAO.video.qualidade; }

  const agora = Date.now();
  if (agora - (ultimoUso.get(sender) || 0) < 20000) return reply('⏳ Espere uns segundos antes de pedir outro download.');
  if (ativos.n >= 2) return reply('⏳ Já estou baixando outros arquivos. Tente de novo em instantes.');
  ultimoUso.set(sender, agora);

  let alvo;
  if (/^https?:\/\//i.test(entrada)) {
    const sp = lerLinkSpotify(entrada);
    if (sp) {
      if (tipo === 'video') { ultimoUso.delete(sender); return reply('O Spotify não tem vídeo. Use !musica para o áudio.'); }
      if (sp.tipo !== 'track') { ultimoUso.delete(sender); return reply('Por enquanto só links de *uma música* do Spotify (open.spotify.com/track/...). Álbum e playlist ainda não.'); }
      const busca = await buscaDoSpotify(entrada);
      if (!busca) { ultimoUso.delete(sender); return reply('❌ Não consegui ler esse link do Spotify. Tente mandar o nome da música.'); }
      alvo = `ytsearch1:${busca}`;
    } else {
      alvo = entrada.split(/\s+/)[0];
    }
  } else {
    alvo = `ytsearch1:${entrada.slice(0, 200)}`;
  }

  await reagir('⏳');
  await prepararBinarios();
  if (!getYtDlp()) { ultimoUso.delete(sender); return reply('❌ O baixador (yt-dlp) não ficou disponível no servidor. Veja o console para o motivo.'); }

  ativos.n++;
  const id = crypto.randomBytes(6).toString('hex');
  const saida = path.join(TMP, `${id}.%(ext)s`);
  try {
    garantirPasta(TMP);
    const comuns = [
      '--no-playlist', '--no-warnings', '--quiet', '--no-simulate', '--print', '%(title)s',
      '--socket-timeout', '20', '-o', saida,
      ...(getFfmpeg() !== 'ffmpeg' ? ['--ffmpeg-location', getFfmpeg()] : []),
      ...(cookies() ? ['--cookies', cookies()] : []),
    ];
    let especificos;
    if (tipo === 'audio') {
      const f = FORMATOS_AUDIO[formato];
      especificos = [
        '-x', '--audio-format', f.yt, ...(f.semQualidade ? [] : ['--audio-quality', `${qualidade}K`]),
        '--max-filesize', '80M', '--match-filter', 'duration<=1500',
      ];
    } else {
      const h = qualidade;
      especificos = [
        '-f', `bv*[height<=${h}][vcodec^=avc]+ba[ext=m4a]/b[height<=${h}][ext=mp4]/bv*[height<=${h}]+ba/b[height<=${h}]/b`,
        '--merge-output-format', 'mp4', '--max-filesize', `${MAX_VIDEO_MB}M`, '--match-filter', 'duration<=1800',
      ];
    }
    const args = [...comuns, ...especificos, alvo];
    let r = await rodar(['--js-runtimes', `node:${process.execPath}`, ...args]);
    if (r.code !== 0 && /no such option|unrecognized arguments|js-runtimes/i.test(r.err)) r = await rodar(args);

    const extOk = tipo === 'audio' ? [FORMATOS_AUDIO[formato].ext] : ['mp4'];
    const achado = fs.readdirSync(TMP).find((f) => f.startsWith(id + '.') && extOk.includes(f.split('.').pop()));
    if (!achado) {
      console.log('yt-dlp falhou:', r.err.split('\n').slice(-3).join(' | '));
      if (/sign in to confirm|not a bot|cookies/i.test(r.err)) {
        return reply('❌ O YouTube bloqueou o servidor (pediu confirmação de que não sou robô). O dono precisa configurar os cookies (YT_COOKIES_B64) ou usar o modo computador.');
      }
      if (r.code === -1) return reply('❌ O baixador (yt-dlp) não está funcionando no servidor.');
      return reply(`❌ Não consegui baixar. Pode ser ${tipo === 'video' ? 'vídeo longo (limite 30 min) ou grande demais' : 'música longa (limite 25 min)'}, conteúdo privado/bloqueado ou link inválido.`);
    }
    const arquivo = path.join(TMP, achado);
    const ext = achado.split('.').pop();
    const titulo = (r.out.trim().split('\n')[0] || (tipo === 'video' ? 'video' : 'musica')).replace(/[\\/:*?"<>|]/g, '_').slice(0, 110);
    const nomeFinal = tipo === 'video' ? `${titulo} [${qualidade}p].${ext}` : `${titulo}.${ext}`;
    const tamanho = fs.statSync(arquivo).size;
    const mb = (tamanho / 1048576).toFixed(1);

    let noChat = '';
    if (tamanho <= 64 * 1048576) {
      if (tipo === 'audio') await columbina.sendMessage(from, { audio: { url: arquivo }, mimetype: FORMATOS_AUDIO[formato].mime, fileName: nomeFinal }, { quoted: info });
      else await columbina.sendMessage(from, { video: { url: arquivo }, mimetype: 'video/mp4', caption: titulo }, { quoted: info });
    } else {
      noChat = '\n📎 Grande demais para mandar no WhatsApp: só foi para a fila do computador.';
    }

    let noPC;
    if (filaCheia(tamanho)) {
      noPC = '\n⚠️ A fila do computador está cheia, este arquivo não foi guardado lá. Ligue o PC para esvaziar.';
    } else {
      adicionar({ caminhoOrigem: arquivo, nome: nomeFinal, tipo, chatId: from, chatNome: isGroup ? groupName : 'Conversa privada', remetente: pushname });
      noPC = `\n📦 Guardado na fila do computador (${listar().length} esperando).`;
    }
    await reply(`✅ ${titulo}\n${rotulo(tipo, formato, qualidade)} • ${mb} MB${noChat}${noPC}`);
    await reagir('✅');
  } catch (e) {
    console.log('Erro baixador:', e.message);
    await reply('❌ Deu erro ao baixar.');
  } finally {
    ativos.n--;
    try { for (const f of fs.readdirSync(TMP)) if (f.startsWith(id)) fs.rmSync(path.join(TMP, f), { force: true }); } catch { /* ignora */ }
  }
}

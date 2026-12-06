// Prepara FFmpeg e yt-dlp sozinho (hospedagem sem apt/root, ex.: Katabump).
import { spawnSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import { pipeline } from 'stream/promises';
import { Readable } from 'stream';
import { DATA_DIR, garantirPasta } from './dados.js';

const WIN = process.platform === 'win32';
let ffmpegCaminho = 'ffmpeg';
let ytdlpCaminho = null;
let promessa = null;

const funciona = (cmd, args) => {
  try { return spawnSync(cmd, args, { timeout: 30000, stdio: 'ignore' }).status === 0; } catch { return false; }
};

async function baixarArquivo(url, destino) {
  const r = await fetch(url, { redirect: 'follow' });
  if (!r.ok || !r.body) throw new Error(`download falhou (${r.status})`);
  const tmp = destino + '.baixando';
  await pipeline(Readable.fromWeb(r.body), fs.createWriteStream(tmp));
  fs.renameSync(tmp, destino);
  if (!WIN) fs.chmodSync(destino, 0o755);
}

async function acharFfmpeg() {
  if (funciona('ffmpeg', ['-version'])) return 'ffmpeg';
  try {
    const m = await import('ffmpeg-static');
    const p = m.default;
    if (p && fs.existsSync(p)) {
      if (!WIN) { try { fs.chmodSync(p, 0o755); } catch { /* ignora */ } }
      if (funciona(p, ['-version'])) return p;
    }
  } catch { /* pacote ausente */ }
  return null;
}

async function acharYtDlp() {
  if (funciona('yt-dlp', ['--version'])) return 'yt-dlp';
  const pasta = garantirPasta(path.join(DATA_DIR, 'bin'));
  const bin = path.join(pasta, WIN ? 'yt-dlp.exe' : 'yt-dlp');
  if (!funciona(bin, ['--version'])) {
    const nome = WIN ? 'yt-dlp.exe' : process.arch === 'arm64' ? 'yt-dlp_linux_aarch64' : 'yt-dlp_linux';
    console.log(`⬇️ Baixando ${nome} (primeira vez, pode levar um minuto)...`);
    await baixarArquivo(`https://github.com/yt-dlp/yt-dlp/releases/latest/download/${nome}`, bin);
  } else {
    // mantem atualizado (o YouTube muda toda hora); ignora falha
    try { spawnSync(bin, ['-U'], { timeout: 90000, stdio: 'ignore' }); } catch { /* ignora */ }
  }
  return funciona(bin, ['--version']) ? bin : null;
}

export function prepararBinarios() {
  if (!promessa) {
    promessa = (async () => {
      try {
        const f = await acharFfmpeg();
        if (f) { ffmpegCaminho = f; if (f !== 'ffmpeg') process.env.FFMPEG_PATH = f; console.log(`🎞️ FFmpeg pronto: ${f}`); }
        else console.log('⚠️ FFmpeg não encontrado (figurinhas/áudio podem falhar).');
      } catch (e) { console.log('FFmpeg:', e.message); }
      try {
        ytdlpCaminho = await acharYtDlp();
        console.log(ytdlpCaminho ? `🎵 yt-dlp pronto: ${ytdlpCaminho}` : '⚠️ yt-dlp indisponível (!musica não vai funcionar).');
      } catch (e) { console.log('yt-dlp:', e.message); }
    })();
  }
  return promessa;
}

export const getFfmpeg = () => ffmpegCaminho;
export const getYtDlp = () => ytdlpCaminho;

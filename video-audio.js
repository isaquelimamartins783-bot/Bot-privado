// Junta audio + imagem (ou onda sonora) num video MP4 com som.
import { spawn } from 'child_process';
import { getFfmpeg } from './binarios.js';

function ffmpeg(args, timeoutMs = 180000) {
  return new Promise((resolve, reject) => {
    const p = spawn(getFfmpeg(), ['-y', '-hide_banner', '-loglevel', 'error', ...args], { stdio: ['ignore', 'ignore', 'pipe'] });
    let err = '';
    p.stderr.on('data', (d) => { if (err.length < 4000) err += d; });
    const t = setTimeout(() => { p.kill('SIGKILL'); reject(new Error('ffmpeg demorou demais')); }, timeoutMs);
    p.on('error', (e) => { clearTimeout(t); reject(e); });
    p.on('close', (code) => { clearTimeout(t); code === 0 ? resolve() : reject(new Error(err.trim().split('\n').pop() || `ffmpeg codigo ${code}`)); });
  });
}

export async function criarVideoComAudio({ audio, imagem, saida, maxSegundos = 120 }) {
  const aud = ['-c:a', 'aac', '-b:a', '128k', '-shortest', '-t', String(maxSegundos), '-movflags', '+faststart', saida];
  if (imagem) {
    await ffmpeg([
      '-loop', '1', '-i', imagem, '-i', audio,
      '-vf', 'scale=720:720:force_original_aspect_ratio=decrease,pad=720:720:(ow-iw)/2:(oh-ih)/2:color=black,format=yuv420p',
      '-c:v', 'libx264', '-tune', 'stillimage', '-preset', 'veryfast', '-r', '10', ...aud,
    ]);
  } else {
    await ffmpeg([
      '-i', audio,
      '-filter_complex', '[0:a]showwaves=s=720x720:mode=cline:colors=0x25D366:rate=25,format=yuv420p[v]',
      '-map', '[v]', '-map', '0:a', '-c:v', 'libx264', '-preset', 'veryfast', ...aud,
    ]);
  }
}

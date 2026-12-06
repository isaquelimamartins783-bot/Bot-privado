// Audios falados do bot (menu e comando inexistente): padrao, personalizado ou desligado.
import fs from 'fs';
import path from 'path';
import { DATA_DIR, garantirPasta, lerJSON, salvarJSON } from './dados.js';

const PADRAO = { menu: './arquivos/audio/menu.mp3', erro: './arquivos/audio/cmdinexistente.mp3' };
const pastaCustom = () => path.join(DATA_DIR, 'audio');
const arquivoCustom = (qual) => path.join(pastaCustom(), `${qual}.bin`);

export const NOMES = { menu: 'ao mandar !menu', erro: 'quando o comando não existe' };

export function modoAtual(qual) {
  const modo = lerJSON('audios.json', {})[qual] || 'padrao';
  return modo === 'custom' && !fs.existsSync(arquivoCustom(qual)) ? 'padrao' : modo;
}

// Caminho do audio a tocar, ou null se estiver desligado
export function caminhoAudio(qual) {
  const modo = modoAtual(qual);
  if (modo === 'off') return null;
  if (modo === 'custom') return arquivoCustom(qual);
  return PADRAO[qual];
}

export function definirAudio(qual, modo, buffer) {
  const cfg = lerJSON('audios.json', {});
  if (modo === 'custom') {
    garantirPasta(pastaCustom());
    fs.writeFileSync(arquivoCustom(qual), buffer);
  }
  cfg[qual] = modo;
  salvarJSON('audios.json', cfg);
}

// Armazenamento simples em JSON (guarda no DATA_DIR; na nuvem use um Volume em /data)
import fs from 'fs';
import path from 'path';

export const DATA_DIR = process.env.DATA_DIR || './database';

export function garantirPasta(dir) {
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}

export function lerJSON(nome, padrao) {
  try {
    const arq = path.join(DATA_DIR, nome);
    if (!fs.existsSync(arq)) return padrao;
    return JSON.parse(fs.readFileSync(arq, 'utf8'));
  } catch {
    return padrao;
  }
}

export function salvarJSON(nome, dados) {
  garantirPasta(DATA_DIR);
  const arq = path.join(DATA_DIR, nome);
  const tmp = arq + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(dados, null, 2));
  fs.renameSync(tmp, arq);
}

export function semAcento(s) {
  return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

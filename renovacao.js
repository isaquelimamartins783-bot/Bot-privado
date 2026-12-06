// Lembrete (no privado do dono) para renovar o servidor gratis da Katabump.
// O bot NAO renova sozinho: so avisa. A renovacao e um botao com captcha no site.
import fs from 'fs';
import { lerJSON, salvarJSON } from './dados.js';
import { hojeSP } from './escala-lib.js';

const ARQ = 'renovacao.json';
const ABRE_DEPOIS = Number(process.env.RENOVACAO_ABRE_DIAS) || 3;  // painel libera a renovacao 3 dias depois
const VENCE_DEPOIS = Number(process.env.RENOVACAO_VENCE_DIAS) || 4; // prazo do plano gratis: 4 dias
export const LINK = 'https://dashboard.katabump.com';

export function somarDias(iso, n) {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(a, m - 1, d + n)).toISOString().slice(0, 10);
}
export const fmt = (iso) => `${iso.slice(8)}/${iso.slice(5, 7)}`;

export function ler() { return lerJSON(ARQ, {}); }
export function marcarRenovado(dataISO, donoChat) {
  const e = ler();
  e.ultima = dataISO;
  e.enviados = {};
  if (donoChat) e.donoChat = donoChat;
  salvarJSON(ARQ, e);
  return e;
}
export function guardarChatDono(donoChat) {
  const e = ler();
  if (e.donoChat !== donoChat) { e.donoChat = donoChat; salvarJSON(ARQ, e); }
}

export function prazos(base) {
  return { abre: somarDias(base, ABRE_DEPOIS), vence: somarDias(base, VENCE_DEPOIS) };
}

export function situacao(hojeISO) {
  const e = ler();
  const base = e.ultima || process.env.RENOVACAO_ULTIMA || null;
  if (!base) return null;
  const { abre, vence } = prazos(base);
  let estado;
  if (hojeISO < abre) estado = 'aguardando';
  else if (hojeISO <= vence) estado = 'aberta';
  else estado = 'atrasada';
  return { base, abre, vence, estado };
}

// Horarios do dia em que lembramos (hora de Brasilia)
function horarios(hojeISO, abre, vence) {
  if (hojeISO === abre && abre < vence) return [['abre', 10], ['abre-noite', 19]];
  if (hojeISO === vence) return [['vence', 8], ['vence-tarde', 15], ['vence-noite', 20]];
  if (hojeISO > vence && hojeISO <= somarDias(vence, 3)) return [['atrasado', 8], ['atrasado-tarde', 18]];
  return [];
}

export function texto(slot, { base, abre, vence }) {
  const aviso = `Pelo plano gratuito, sem renovar os dados do servidor são apagados.`;
  const como = `\n\n1) Abra ${LINK}\n2) Entre no seu servidor e aperte o botão de renovar\n3) Volte aqui e mande *!renovei*\n\n💾 Se quiser, mande *!backup* antes.`;
  switch (slot) {
    case 'abre': return `🔔 *Hora de renovar o servidor do bot!*\nA renovação abriu hoje (última: ${fmt(base)}). Confira o prazo no painel, mas o limite é por volta de ${fmt(vence)}.\n${aviso}${como}`;
    case 'abre-noite': return `⏰ Ainda não renovou o servidor do bot? A renovação está aberta desde hoje de manhã.${como}`;
    case 'vence': return `⚠️ *Último dia para renovar o servidor!* (prazo: ${fmt(vence)})\n${aviso}${como}`;
    case 'vence-tarde': return `⚠️ O prazo do servidor vence hoje e eu ainda não vi o *!renovei*. Renove agora!${como}`;
    case 'vence-noite': return `🚨 *Última chance hoje!* Renove o servidor do bot antes que acabe o prazo.${como}`;
    default: return `🚨 O prazo do servidor (${fmt(vence)}) pode ter passado. Se o painel ainda deixar, renove já; se o bot cair, é só ligar de novo, mandar !restaurar com o arquivo do backup e conectar o WhatsApp.${como}`;
  }
}

// Decide se deve enviar algo agora. Devolve { slot, chave, marcar[] } ou null.
export function decidir(estado, hoje, base) {
  const { abre, vence } = prazos(base);
  const todos = horarios(hoje.iso, abre, vence);
  if (!todos.length || hoje.hora >= 23) return null;
  const enviados = estado.enviados || {};
  const pendentes = todos.filter(([slot, h]) => hoje.hora >= h && !enviados[`${base}|${hoje.iso}|${slot}`]);
  if (!pendentes.length) return null;
  const ultimo = pendentes[pendentes.length - 1][0];
  return { slot: ultimo, marcar: pendentes.map(([s]) => `${base}|${hoje.iso}|${s}`), abre, vence };
}

function lerConfigDono() {
  try { return JSON.parse(fs.readFileSync('./database/config.json', 'utf8')).NumeroDoDono; } catch { return null; }
}

async function verificar(sock) {
  if (!sock) return;
  const hoje = hojeSP();
  let estado = ler();
  const base = estado.ultima || process.env.RENOVACAO_ULTIMA;
  if (!base) { estado.ultima = hoje.iso; salvarJSON(ARQ, estado); return; } // sem data: conta a partir de hoje
  const d = decidir(estado, hoje, base);
  if (!d) return;
  let destino = estado.donoChat;
  if (!destino) {
    const numero = lerConfigDono();
    if (!numero) return;
    try { destino = (await sock.onWhatsApp(numero))?.[0]?.jid; } catch { /* usa o padrao */ }
    destino = destino || `${numero}@s.whatsapp.net`;
  }
  estado.enviados = estado.enviados || {};
  for (const k of d.marcar) estado.enviados[k] = true;
  salvarJSON(ARQ, estado);
  try {
    await sock.sendMessage(destino, { text: texto(d.slot, { base, abre: d.abre, vence: d.vence }) });
  } catch (e) {
    console.log('Falha ao avisar renovação:', e.message);
    estado = ler();
    for (const k of d.marcar) delete estado.enviados[k];
    salvarJSON(ARQ, estado);
  }
}

export function iniciarRenovacao(obterSock) {
  const rodar = () => verificar(obterSock()).catch((e) => console.log('Renovação:', e.message));
  setTimeout(rodar, 45000);
  setInterval(rodar, 60000);
}

// Mini API protegida por token: o computador usa isso para buscar os arquivos.
import http from 'http';
import fs from 'fs';
import crypto from 'crypto';
import { listar, obter, remover } from './fila.js';

const hash = (s) => crypto.createHash('sha256').update(String(s)).digest();

function autorizado(req, token) {
  const h = String(req.headers['authorization'] || '');
  const dado = h.startsWith('Bearer ') ? h.slice(7) : '';
  return crypto.timingSafeEqual(hash(dado), hash(token));
}

function json(res, status, obj) {
  const corpo = JSON.stringify(obj);
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(corpo) });
  res.end(corpo);
}

function lerCorpo(req, limite = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let total = 0;
    const partes = [];
    req.on('data', (c) => {
      total += c.length;
      if (total > limite) { reject(new Error('corpo grande demais')); req.destroy(); return; }
      partes.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(partes).toString('utf8')));
    req.on('error', reject);
  });
}

async function avisarChats(removidos) {
  const sock = globalThis.sockAtual;
  if (!sock) return;
  const porChat = new Map();
  for (const m of removidos) {
    if (!m.chatId) continue;
    if (!porChat.has(m.chatId)) porChat.set(m.chatId, []);
    porChat.get(m.chatId).push(m);
  }
  for (const [chatId, itens] of porChat) {
    const nomes = itens.slice(0, 10).map((m) => `• ${m.nome}`).join('\n');
    const mais = itens.length > 10 ? `\n… e mais ${itens.length - 10}` : '';
    const plural = itens.length > 1;
    const texto = `📥 ${itens.length} arquivo${plural ? 's' : ''} ${plural ? 'foram enviados' : 'foi enviado'} para o computador:\n${nomes}${mais}`;
    try { await sock.sendMessage(chatId, { text: texto }); } catch (e) { console.log('Falha ao avisar chat:', e.message); }
  }
}

export function iniciarAPI() {
  const token = process.env.API_TOKEN;
  if (!token || token.length < 16) {
    console.log('⚠️ API do computador desativada: defina API_TOKEN (minimo 16 caracteres).');
    return null;
  }
  const porta = Number(process.env.PORT) || Number(process.env.SERVER_PORT) || 3000;

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');
      if (req.method === 'GET' && url.pathname === '/') {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end('ok');
      }
      if (!autorizado(req, token)) {
        console.log('API: acesso negado');
        return json(res, 401, { erro: 'nao autorizado' });
      }
      if (req.method === 'GET' && url.pathname === '/pendentes') {
        const arquivos = listar().map(({ id, nome, tipo, tamanho, chatNome, data }) => ({ id, nome, tipo, tamanho, grupo: chatNome, data }));
        return json(res, 200, { arquivos });
      }
      const m = url.pathname.match(/^\/arquivo\/([a-f0-9]{16})$/);
      if (req.method === 'GET' && m) {
        const item = obter(m[1]);
        if (!item) return json(res, 404, { erro: 'nao encontrado' });
        res.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Length': item.meta.tamanho });
        return fs.createReadStream(item.caminho).pipe(res);
      }
      if (req.method === 'POST' && url.pathname === '/confirmar') {
        const dados = JSON.parse((await lerCorpo(req)) || '{}');
        const ids = Array.isArray(dados.ids) ? dados.ids : dados.ids ? [dados.ids] : [];
        const removidos = remover(ids);
        avisarChats(removidos).catch(() => {});
        return json(res, 200, { removidos: removidos.length });
      }
      return json(res, 404, { erro: 'rota inexistente' });
    } catch (e) {
      console.log('API erro:', e.message);
      if (!res.headersSent) json(res, 400, { erro: 'requisicao invalida' });
    }
  });

  server.listen(porta, '0.0.0.0', () => console.log(`🌐 API do computador ouvindo na porta ${porta}`));
  return server;
}

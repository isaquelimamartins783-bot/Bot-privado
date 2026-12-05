// Gerador de escalas por grupo: departamentos, apelidos, escala por dia ou mensal,
// marcacoes manuais (com local) e configuracao dos lembretes.
import { lerJSON, salvarJSON, semAcento } from './dados.js';

const ARQ = 'escalas.json';
export const DIAS_ABREV = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
const FREQ_PADRAO = { 0: 1, 3: 1, 6: 1 }; // domingo, quarta e sabado: 1 pessoa

const MAPA_DIAS = {
  dom: 0, domingo: 0, seg: 1, segunda: 1, ter: 2, terca: 2, qua: 3, quarta: 3,
  qui: 4, quinta: 4, sex: 5, sexta: 5, sab: 6, sabado: 6,
};

// Modelos: ao criar um departamento com um desses nomes (ou sinonimos), ja vem configurado.
export const MODELOS = {
  sonoplastia: { nome: 'Sonoplastia', atividade: 'operar o som e a mídia', modo: 'dias', sinonimos: ['midia', 'som', 'audio', 'tecnica', 'tecnico', 'tecnicos', 'sonoplasta', 'sonoplastas', 'comunicacao'] },
  louvor: { nome: 'Louvor', atividade: 'cantar no louvor', modo: 'dias', sinonimos: ['musica', 'cantores', 'canto', 'ministeriodelouvor', 'louvores'] },
  pregacao: { nome: 'Pregadores', atividade: 'pregar', modo: 'dias', sinonimos: ['pregador', 'pregadores', 'pregar', 'pastor', 'pastores', 'pastordigital', 'pastoresdigitais', 'pastoresdistritais'] },
  anciao: { nome: 'Anciãos', atividade: 'ancião do mês', modo: 'mensal', sinonimos: ['anciaos', 'anciaodomes', 'anciaodoMes'.toLowerCase()] },
  recepcao: { nome: 'Recepção', atividade: 'recepcionar os irmãos', modo: 'dias', sinonimos: ['recepcionistas', 'recepcionista'] },
  diaconos: { nome: 'Diáconos', atividade: 'servir como diácono', modo: 'dias', sinonimos: ['diacono', 'diaconisas', 'diaconisa'] },
  escolasabatina: { nome: 'Escola Sabatina', atividade: 'conduzir a Escola Sabatina', modo: 'dias', sinonimos: ['es', 'sabatina'] },
  infantil: { nome: 'Ministério Infantil', atividade: 'cuidar do ministério infantil', modo: 'dias', sinonimos: ['criancas', 'ministerioinfantil'] },
  limpeza: { nome: 'Limpeza', atividade: 'cuidar da limpeza', modo: 'dias', sinonimos: ['limpar'] },
};

export const normalizar = (s) => semAcento(s).toLowerCase().trim();
// chave de departamento: so letras/numeros ("Escola-Sabatina" -> "escolasabatina")
const chaveBruta = (s) => normalizar(s).replace(/[^a-z0-9]/g, '');

function modeloPorChave(chave) {
  for (const [k, m] of Object.entries(MODELOS)) {
    if (k === chave || m.sinonimos.includes(chave)) return [k, m];
  }
  return null;
}

export function diaDaSemana(token) {
  const t = normalizar(token).replace(/[^a-z]/g, '').replace(/feira$/, '');
  return Object.prototype.hasOwnProperty.call(MAPA_DIAS, t) ? MAPA_DIAS[t] : null;
}

export function listaDeDias(tokens) {
  const dias = new Set();
  for (const t of tokens) {
    const n = normalizar(t);
    if (n === 'todos' || n === 'todo' || n === 'sempre') [0, 1, 2, 3, 4, 5, 6].forEach((d) => dias.add(d));
    else { const d = diaDaSemana(t); if (d !== null) dias.add(d); }
  }
  return [...dias].sort();
}

// ---------- armazenamento ----------
function carregar() { return lerJSON(ARQ, {}); }
function gravar(dados) { salvarJSON(ARQ, dados); }

function grupo(dados, grupoId) {
  let g = dados[grupoId];
  if (!g) g = dados[grupoId] = { deptos: {}, apelidos: {}, lembretes: { ligado: false, hora: 7, ia: false } };
  if (!g.deptos) g.deptos = {};
  if (!g.apelidos) g.apelidos = {};
  if (!g.lembretes) g.lembretes = { ligado: false, hora: 7, ia: false };
  return g;
}

// resolve apelido do grupo -> modelo/sinonimo -> o proprio nome
function resolverChave(g, nomeDepto) {
  const bruta = chaveBruta(nomeDepto);
  if (!bruta) return '';
  if (g.apelidos[bruta]) return g.apelidos[bruta];
  if (g.deptos[bruta]) return bruta;
  const m = modeloPorChave(bruta);
  return m ? m[0] : bruta;
}

function pegarDepto(dados, grupoId, nomeDepto, criar) {
  const g = grupo(dados, grupoId);
  const chave = resolverChave(g, nomeDepto);
  if (!chave) return null;
  if (!g.deptos[chave]) {
    if (!criar) return null;
    const m = MODELOS[chave];
    g.deptos[chave] = {
      nome: m ? m.nome : String(nomeDepto).trim(),
      atividade: m ? m.atividade : 'servir na escala',
      modo: m ? m.modo : 'dias',
      pessoas: {}, freq: { ...FREQ_PADRAO }, escalas: {}, manuais: [], historicoMensal: {},
    };
  }
  const d = g.deptos[chave];
  d.escalas = d.escalas || {}; d.manuais = d.manuais || []; d.historicoMensal = d.historicoMensal || {};
  d.atividade = d.atividade || 'servir na escala'; d.modo = d.modo || 'dias';
  return d;
}

export function listarDeptos(grupoId) {
  return Object.values(grupo(carregar(), grupoId).deptos).map((d) => d.nome);
}
export function obterDepto(grupoId, nomeDepto) {
  return pegarDepto(carregar(), grupoId, nomeDepto, false);
}

// ---------- apelidos ----------
export function criarApelido(grupoId, apelido, nomeDepto) {
  const dados = carregar();
  const g = grupo(dados, grupoId);
  const destino = resolverChave(g, nomeDepto);
  const a = chaveBruta(apelido);
  if (!a || !destino || a === destino) return null;
  g.apelidos[a] = destino;
  if (!g.deptos[destino]) pegarDepto(dados, grupoId, nomeDepto, true); // cria o depto de destino se preciso
  gravar(dados);
  return { apelido: a, destino: g.deptos[destino]?.nome || destino };
}
export function removerApelido(grupoId, apelido) {
  const dados = carregar();
  const g = grupo(dados, grupoId);
  const a = chaveBruta(apelido);
  if (!g.apelidos[a]) return false;
  delete g.apelidos[a];
  gravar(dados);
  return true;
}
export function listarApelidos(grupoId) {
  const g = grupo(carregar(), grupoId);
  return Object.entries(g.apelidos).map(([a, d]) => [a, g.deptos[d]?.nome || d]);
}

// ---------- pessoas ----------
export const chavePessoa = (p) => (p.jid ? p.jid : `nome:${normalizar(p.nome)}`);

export function definirDisponibilidade(grupoId, nomeDepto, pessoa, dias) {
  const dados = carregar();
  const depto = pegarDepto(dados, grupoId, nomeDepto, true);
  const k = chavePessoa(pessoa);
  const atual = depto.pessoas[k] || { jid: pessoa.jid || null, nome: pessoa.nome || '', folgas: [] };
  atual.dias = dias;
  if (pessoa.nome) atual.nome = pessoa.nome;
  depto.pessoas[k] = atual;
  gravar(dados);
  return atual;
}

export function removerPessoa(grupoId, nomeDepto, pessoa) {
  const dados = carregar();
  const depto = pegarDepto(dados, grupoId, nomeDepto, false);
  if (!depto) return false;
  const k = chavePessoa(pessoa);
  if (!depto.pessoas[k]) return false;
  delete depto.pessoas[k];
  gravar(dados);
  return true;
}

export function definirFrequencia(grupoId, nomeDepto, freq) {
  const dados = carregar();
  const depto = pegarDepto(dados, grupoId, nomeDepto, true);
  depto.freq = freq;
  gravar(dados);
  return depto;
}

export function definirAtividade(grupoId, nomeDepto, texto) {
  const dados = carregar();
  const depto = pegarDepto(dados, grupoId, nomeDepto, true);
  depto.atividade = String(texto).trim().slice(0, 80);
  gravar(dados);
  return depto;
}

export function definirModo(grupoId, nomeDepto, modo) {
  if (!['dias', 'mensal'].includes(modo)) return null;
  const dados = carregar();
  const depto = pegarDepto(dados, grupoId, nomeDepto, true);
  depto.modo = modo;
  gravar(dados);
  return depto;
}

export function ajustarFolgas(grupoId, nomeDepto, pessoa, datasISO, limpar) {
  const dados = carregar();
  const depto = pegarDepto(dados, grupoId, nomeDepto, false);
  if (!depto) return null;
  const p = depto.pessoas[chavePessoa(pessoa)];
  if (!p) return null;
  p.folgas = limpar ? [] : [...new Set([...(p.folgas || []), ...datasISO])].sort();
  gravar(dados);
  return p;
}

// ---------- datas ----------
const pad = (n) => String(n).padStart(2, '0');

// "15/12" ou "15/12/2026" -> "2026-12-15" (ou null)
export function dataParaISO(texto, anoPadrao) {
  const m = String(texto).match(/^(\d{1,2})[\/\-.](\d{1,2})(?:[\/\-.](\d{2,4}))?$/);
  if (!m) return null;
  let [, d, mes, a] = m;
  d = Number(d); mes = Number(mes);
  a = a ? (a.length === 2 ? 2000 + Number(a) : Number(a)) : anoPadrao;
  if (mes < 1 || mes > 12 || d < 1 || d > 31) return null;
  const teste = new Date(Date.UTC(a, mes - 1, d));
  if (teste.getUTCMonth() !== mes - 1) return null;
  return `${a}-${pad(mes)}-${pad(d)}`;
}

// "12/2026" -> { ano: 2026, mes: 12 } (ou null)
export function mesAnoDoTexto(texto) {
  const m = String(texto).match(/^(\d{1,2})[\/\-](\d{4})$/);
  if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) return null;
  return { ano: Number(m[2]), mes: Number(m[1]) };
}

export function hojeSP() {
  const p = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false,
  }).formatToParts(new Date()).reduce((o, x) => ((o[x.type] = x.value), o), {});
  return { ano: Number(p.year), mes: Number(p.month), dia: Number(p.day), hora: Number(p.hour) % 24, minuto: Number(p.minute), iso: `${p.year}-${p.month}-${p.day}` };
}
export function mesAtualSP() { const h = hojeSP(); return { ano: h.ano, mes: h.mes }; }
export function somarMes({ ano, mes }, n) {
  const idx = ano * 12 + (mes - 1) + n;
  return { ano: Math.floor(idx / 12), mes: (idx % 12) + 1 };
}
const mesChave = (ano, mes) => `${ano}-${pad(mes)}`;

// ---------- marcacoes manuais (com local) ----------
// data: "YYYY-MM-DD" (dia) ou "YYYY-MM-01" com mensal=true
export function marcarManual(grupoId, nomeDepto, pessoas, dataISO, local, mensal = false) {
  const dados = carregar();
  const depto = pegarDepto(dados, grupoId, nomeDepto, true);
  const chaves = pessoas.map((p) => {
    const k = chavePessoa(p);
    if (!depto.pessoas[k]) depto.pessoas[k] = { jid: p.jid || null, nome: p.nome || '', dias: [0, 1, 2, 3, 4, 5, 6], folgas: [] };
    return k;
  });
  const existente = depto.manuais.find((m) => m.data === dataISO && Boolean(m.mensal) === mensal);
  if (existente) {
    existente.pessoas = [...new Set([...existente.pessoas, ...chaves])];
    if (local) existente.local = local;
  } else {
    depto.manuais.push({ data: dataISO, pessoas: chaves, local: local || '', mensal });
  }
  depto.manuais.sort((a, b) => a.data.localeCompare(b.data));
  gravar(dados);
  return depto;
}

export function desmarcarManual(grupoId, nomeDepto, pessoas, dataISO) {
  const dados = carregar();
  const depto = pegarDepto(dados, grupoId, nomeDepto, false);
  if (!depto) return 0;
  const chaves = new Set(pessoas.map(chavePessoa));
  let n = 0;
  for (const m of depto.manuais) {
    if (m.data !== dataISO) continue;
    const antes = m.pessoas.length;
    m.pessoas = m.pessoas.filter((k) => !chaves.has(k));
    n += antes - m.pessoas.length;
  }
  depto.manuais = depto.manuais.filter((m) => m.pessoas.length);
  gravar(dados);
  return n;
}

// Junta a escala gerada do mes com as marcacoes manuais.
export function itensDoMes(depto, ano, mes) {
  const chave = mesChave(ano, mes);
  const base = (depto.escalas[chave] || []).map((i) => ({ ...i, pessoas: [...i.pessoas] }));
  for (const m of depto.manuais) {
    if (!m.data.startsWith(chave)) continue;
    const alvo = base.find((i) => i.data === m.data && Boolean(i.mensal) === Boolean(m.mensal));
    if (alvo) {
      alvo.pessoas = [...new Set([...alvo.pessoas, ...m.pessoas])];
      if (m.local) alvo.local = m.local;
      alvo.faltam = 0;
    } else {
      const dow = new Date(Date.UTC(ano, mes - 1, Number(m.data.slice(8)))).getUTCDay();
      base.push({ data: m.data, dow, pessoas: [...m.pessoas], faltam: 0, local: m.local || '', mensal: Boolean(m.mensal) });
    }
  }
  return base.sort((a, b) => a.data.localeCompare(b.data));
}

// ---------- geracao ----------
function ultimoMesAntes(depto, alvoChave) {
  const meses = Object.keys(depto.escalas).filter((m) => m < alvoChave).sort();
  return meses.length ? meses[meses.length - 1] : null;
}

function podarMeses(depto, atualChave) {
  const ordenados = Object.keys(depto.escalas).sort();
  while (ordenados.length > 6) delete depto.escalas[ordenados.shift()];
}

// Justica: quem serviu menos neste mes entra primeiro; empate: quem serviu ha mais tempo
// (inclui o mes anterior); empate final: ordem alfabetica.
export function gerar(grupoId, nomeDepto, ano, mes) {
  const dados = carregar();
  const depto = pegarDepto(dados, grupoId, nomeDepto, false);
  if (!depto) return { erro: 'depto' };
  const pessoas = Object.entries(depto.pessoas);
  if (!pessoas.length) return { erro: 'sem-pessoas' };
  const chave = mesChave(ano, mes);
  const nomeDe = ([k, p]) => normalizar(p.nome || k);

  if (depto.modo === 'mensal') {
    const ultimo = {};
    for (const [m, k] of Object.entries(depto.historicoMensal)) if (m < chave) ultimo[k] = m;
    const primeiro = `${chave}-01`;
    const candidatos = pessoas
      .filter(([, p]) => !(p.folgas || []).includes(primeiro))
      .sort((a, b) => String(ultimo[a[0]] || '0000').localeCompare(String(ultimo[b[0]] || '0000')) || nomeDe(a).localeCompare(nomeDe(b)));
    const escolhidos = candidatos.slice(0, Number(depto.freq.mensal) || 1).map(([k]) => k);
    depto.escalas[chave] = [{ data: primeiro, dow: new Date(Date.UTC(ano, mes - 1, 1)).getUTCDay(), pessoas: escolhidos, faltam: escolhidos.length ? 0 : 1, mensal: true }];
    depto.historicoMensal[chave] = escolhidos[0] || null;
    podarMeses(depto, chave);
    gravar(dados);
    return { depto, itens: itensDoMes(depto, ano, mes), ano, mes };
  }

  const ultimoServico = {};
  const anterior = ultimoMesAntes(depto, chave);
  if (anterior) for (const item of depto.escalas[anterior]) for (const k of item.pessoas) ultimoServico[k] = item.data;
  const contagem = {};
  const itens = [];
  const diasNoMes = new Date(Date.UTC(ano, mes, 0)).getUTCDate();

  for (let d = 1; d <= diasNoMes; d++) {
    const dow = new Date(Date.UTC(ano, mes - 1, d)).getUTCDay();
    const quantas = Number(depto.freq[dow] || 0);
    if (!quantas) continue;
    const iso = `${chave}-${pad(d)}`;
    const candidatos = pessoas
      .filter(([, p]) => (p.dias || []).includes(dow) && !(p.folgas || []).includes(iso))
      .sort((a, b) =>
        (contagem[a[0]] || 0) - (contagem[b[0]] || 0) ||
        String(ultimoServico[a[0]] || '0000').localeCompare(String(ultimoServico[b[0]] || '0000')) ||
        nomeDe(a).localeCompare(nomeDe(b)));
    const escolhidos = candidatos.slice(0, quantas).map(([k]) => k);
    for (const k of escolhidos) { contagem[k] = (contagem[k] || 0) + 1; ultimoServico[k] = iso; }
    itens.push({ data: iso, dow, pessoas: escolhidos, faltam: Math.max(0, quantas - escolhidos.length) });
  }
  depto.escalas[chave] = itens;
  podarMeses(depto, chave);
  gravar(dados);
  return { depto, itens: itensDoMes(depto, ano, mes), ano, mes };
}

export function ultimaEscala(grupoId, nomeDepto) {
  const depto = obterDepto(grupoId, nomeDepto);
  if (!depto) return null;
  const meses = new Set([...Object.keys(depto.escalas), ...depto.manuais.map((m) => m.data.slice(0, 7))]);
  const ultimo = [...meses].sort().pop();
  if (!ultimo) return null;
  const [a, m] = ultimo.split('-').map(Number);
  return { depto, itens: itensDoMes(depto, a, m), ano: a, mes: m };
}

// ---------- textos ----------
export function pessoaTexto(depto, chave, mencoes) {
  const p = depto.pessoas[chave];
  if (!p) return '(removido)';
  if (p.jid) {
    mencoes.push(p.jid);
    return `@${p.jid.split('@')[0].split(':')[0]}`;
  }
  return p.nome;
}

export function formatar(depto, itens, ano, mes) {
  const mencoes = [];
  const linhas = itens.map((it) => {
    const nomes = it.pessoas.map((k) => pessoaTexto(depto, k, mencoes));
    let fim = nomes.length ? nomes.join(', ') : '⚠️ ninguém disponível';
    if (nomes.length && it.faltam) fim += ` ⚠️ falta ${it.faltam}`;
    if (it.local) fim += ` 📍${it.local}`;
    if (it.mensal) return `*${MESES[mes - 1]}/${ano}* – ${fim} (${depto.atividade})`;
    const [, m, d] = it.data.split('-');
    return `*${DIAS_ABREV[it.dow]} ${d}/${m}* – ${fim}`;
  });
  const texto = `📅 *Escala ${depto.nome} – ${MESES[mes - 1]}/${ano}*\n_${depto.atividade}_\n\n${linhas.join('\n') || 'Nada marcado neste mês.'}`;
  return { texto, mencoes: [...new Set(mencoes)] };
}

export function descreverEquipe(depto) {
  const mencoes = [];
  const freq = depto.modo === 'mensal'
    ? `mensal (${Number(depto.freq.mensal) || 1} por mês)`
    : Object.entries(depto.freq).filter(([, n]) => Number(n) > 0).sort(([a], [b]) => Number(a) - Number(b))
      .map(([d, n]) => `${DIAS_ABREV[d]}:${n}`).join(' ');
  const pessoas = Object.keys(depto.pessoas).map((k) => {
    const p = depto.pessoas[k];
    const dias = depto.modo === 'mensal' ? '' : ` – ${(p.dias || []).map((d) => DIAS_ABREV[d]).join(' ') || 'nenhum dia'}`;
    const folgas = (p.folgas || []).length ? ` (folgas: ${p.folgas.map((f) => f.slice(8) + '/' + f.slice(5, 7)).join(', ')})` : '';
    return `• ${pessoaTexto(depto, k, mencoes)}${dias}${folgas}`;
  });
  const texto = `👥 *${depto.nome}*\n🎯 Atividade: ${depto.atividade}\n📌 Dias e vagas: ${freq || 'nenhum'}\n\n${pessoas.join('\n') || 'Ninguém cadastrado ainda.'}`;
  return { texto, mencoes: [...new Set(mencoes)] };
}

// ---------- lembretes ----------
export function getLembretes(grupoId) {
  return { ...grupo(carregar(), grupoId).lembretes };
}
export function setLembretes(grupoId, mudancas) {
  const dados = carregar();
  const g = grupo(dados, grupoId);
  g.lembretes = { ...g.lembretes, ...mudancas };
  gravar(dados);
  return { ...g.lembretes };
}
export function gruposComLembretes() {
  const dados = carregar();
  return Object.keys(dados).filter((id) => dados[id]?.lembretes?.ligado);
}

// O que esta marcado para hoje (ou, em deptos mensais, para este mes ate hoje)
export function escalaDoDia(grupoId, hoje) {
  const g = grupo(carregar(), grupoId);
  const saida = [];
  for (const depto of Object.values(g.deptos)) {
    for (const it of itensDoMes(depto, hoje.ano, hoje.mes)) {
      if (!it.pessoas.length) continue;
      const vale = it.mensal ? it.data <= hoje.iso : it.data === hoje.iso;
      if (vale) saida.push({ depto, item: it });
    }
  }
  return saida;
}

// ---------- argumentos dos comandos ----------
export function mencionados(info) {
  const m = info?.message || {};
  const ctx = m.extendedTextMessage?.contextInfo || m.imageMessage?.contextInfo || m.videoMessage?.contextInfo || {};
  return Array.isArray(ctx.mentionedJid) ? ctx.mentionedJid : [];
}

export function separarDepto(qOriginal) {
  const t = String(qOriginal || '').trim().split(/\s+/).filter(Boolean);
  return { depto: t[0] || '', resto: t.slice(1) };
}

const ehData = (t) => /^\d{1,2}[\/\-.]\d{1,2}([\/\-.]\d{2,4})?$/.test(t) || /^\d{1,2}[\/\-]\d{4}$/.test(t);

export function pessoasDoComando(info, tokens) {
  const jids = mencionados(info);
  if (jids.length) return jids.map((jid) => ({ jid }));
  const nome = tokens.filter((t) => !t.startsWith('@') && diaDaSemana(t) === null && !['todos', 'todo', 'sempre', 'limpar'].includes(normalizar(t)) && !ehData(t) && !t.includes(':')).join(' ').trim();
  return nome ? [{ nome }] : [];
}

// Texto livre depois das datas (ex.: o local da pregacao), ignorando @ e dias
export function textoLivre(tokens) {
  return tokens.filter((t) => !t.startsWith('@') && !ehData(t) && !/^\d{5,}$/.test(t)).join(' ').trim();
}

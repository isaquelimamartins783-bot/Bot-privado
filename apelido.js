import * as E from '../../arquivos/js/escala-lib.js';

export default {
    name: 'apelido',
    aliases: ['sinonimo'],
    description: 'Faz dois nomes valerem pelo mesmo departamento (ex.: midia = sonoplastia)',
    category: 'admin',
    recurso: 'escala',
    async execute({ from, qOriginal, prefix, reply }) {
        const t = String(qOriginal || '').trim().split(/\s+/).filter(Boolean);
        if (!t.length) {
            const lista = E.listarApelidos(from);
            return reply(`Uso: ${prefix}apelido <novo-nome> <departamento>\nEx: ${prefix}apelido midia sonoplastia\nRemover: ${prefix}apelido remover <novo-nome>\n\n💡 Já vêm prontos: midia, som, tecnica = sonoplastia; musica = louvor; pastor = pregacao; anciaos = anciao...\n\n${lista.length ? 'Apelidos deste grupo:\n' + lista.map(([a, d]) => `• ${a} → ${d}`).join('\n') : 'Este grupo ainda não tem apelidos próprios.'}`);
        }
        if (E.normalizar(t[0]) === 'remover') {
            return reply(E.removerApelido(from, t[1] || '') ? '🗑️ Apelido removido.' : 'Não achei esse apelido.');
        }
        if (t.length < 2) return reply(`Faltou o departamento. Ex: ${prefix}apelido midia sonoplastia`);
        const r = E.criarApelido(from, t[0], t[1]);
        return reply(r ? `✅ Agora *${r.apelido}* vale pelo mesmo que *${r.destino}*.` : 'Não consegui criar esse apelido (os dois nomes são iguais ou inválidos).');
    }
};

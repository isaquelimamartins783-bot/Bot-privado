import * as E from '../../arquivos/js/escala-lib.js';

export default {
    name: 'adicionar',
    aliases: ['addpessoa'],
    description: 'Coloca pessoas num departamento (todos os dias, ou só os dias que você disser)',
    category: 'admin',
    recurso: 'escala',
    async execute({ columbina, from, info, qOriginal, prefix, reply }) {
        const { depto, resto } = E.separarDepto(qOriginal);
        const dias = E.listaDeDias(resto);
        // com @ marcados: usa as marcações; sem @: nomes separados por vírgula
        const marcados = E.mencionados(info);
        const nomesTxt = resto.filter((t) => !t.startsWith('@') && E.diaDaSemana(t) === null && !['todos', 'todo', 'sempre'].includes(E.normalizar(t))).join(' ');
        const pessoas = marcados.length ? marcados.map((jid) => ({ jid })) : nomesTxt.split(',').map((n) => n.trim()).filter(Boolean).map((nome) => ({ nome }));
        if (!depto || !pessoas.length) {
            return reply(`Uso: ${prefix}adicionar <departamento> @pessoa @outra [dias]\n\nEx: ${prefix}adicionar anciaos @Joao @Pedro @Paulo\nEx: ${prefix}adicionar anciaos Joao, Pedro, Paulo   (sem @, separe por vírgula)\nEx: ${prefix}adicionar sonoplastia @Maria sab dom\n\nSem dias = todos os dias.`);
        }
        const diasFinal = dias.length ? dias : [0, 1, 2, 3, 4, 5, 6];
        const mencoes = [];
        const nomes = pessoas.map((p) => {
            E.definirDisponibilidade(from, depto, p, diasFinal);
            if (p.jid) { mencoes.push(p.jid); return '@' + p.jid.split('@')[0].split(':')[0]; }
            return p.nome;
        });
        const d = E.obterDepto(from, depto);
        await columbina.sendMessage(from, { text: `✅ ${nomes.join(', ')} em *${d.nome}* (${diasFinal.length === 7 ? 'todos os dias' : diasFinal.map((x) => E.DIAS_ABREV[x]).join(' ')})`, mentions: mencoes }, { quoted: info });
    }
};

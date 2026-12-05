import * as E from '../../arquivos/js/escala-lib.js';

export default {
    name: 'disponivel',
    aliases: ['disp'],
    description: 'Define os dias disponiveis de alguem na escala',
    category: 'admin',
    recurso: 'escala',
    async execute({ columbina, from, info, qOriginal, prefix, reply }) {
        const { depto, resto } = E.separarDepto(qOriginal);
        const dias = E.listaDeDias(resto);
        const pessoas = E.pessoasDoComando(info, resto);
        if (!depto || !dias.length || !pessoas.length) {
            return reply(`Uso: ${prefix}disponivel <departamento> @pessoa dias\n\nEx: ${prefix}disponivel sonoplastia @fulano qua sab dom\nEx: ${prefix}disponivel louvor Maria todos\n\nDias: dom seg ter qua qui sex sab (ou "todos").`);
        }
        const mencoes = [];
        const linhas = pessoas.map((p) => {
            E.definirDisponibilidade(from, depto, p, dias);
            if (p.jid) { mencoes.push(p.jid); return '@' + p.jid.split('@')[0].split(':')[0]; }
            return p.nome;
        });
        const nomesDias = dias.map((d) => E.DIAS_ABREV[d]).join(' ');
        await columbina.sendMessage(from, { text: `✅ ${linhas.join(', ')} → disponível em: ${nomesDias}\n📌 Departamento: ${depto}`, mentions: mencoes }, { quoted: info });
    }
};

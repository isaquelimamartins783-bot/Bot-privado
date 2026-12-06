import * as E from '../../arquivos/js/escala-lib.js';

export default {
    name: 'equipe',
    aliases: ['verequipe'],
    description: 'Mostra quem esta em cada departamento da escala',
    category: 'admin',
    recurso: 'escala',
    async execute({ columbina, from, info, qOriginal, prefix, reply }) {
        const { depto } = E.separarDepto(qOriginal);
        if (!depto) {
            const lista = E.listarDeptos(from);
            return reply(lista.length ? `📋 Departamentos deste grupo:\n${lista.map((d) => '• ' + d).join('\n')}\n\nVeja um: ${prefix}equipe <departamento>` : `Nenhum departamento ainda. Comece com:\n${prefix}disponivel sonoplastia @fulano qua sab dom`);
        }
        const d = E.obterDepto(from, depto);
        if (!d) return reply('Departamento não encontrado. Use ' + prefix + 'equipe para ver a lista.');
        const { texto, mencoes } = E.descreverEquipe(d);
        await columbina.sendMessage(from, { text: texto, mentions: mencoes }, { quoted: info });
    }
};

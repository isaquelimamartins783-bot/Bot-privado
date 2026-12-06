import * as E from '../../arquivos/js/escala-lib.js';

export default {
    name: 'remover',
    aliases: ['removerpessoa'],
    description: 'Tira alguem de um departamento da escala',
    category: 'admin',
    recurso: 'escala',
    async execute({ columbina, from, info, qOriginal, prefix, reply }) {
        const { depto, resto } = E.separarDepto(qOriginal);
        const pessoas = E.pessoasDoComando(info, resto);
        if (!depto || !pessoas.length) return reply(`Uso: ${prefix}remover <departamento> @pessoa`);
        let tirou = 0;
        for (const p of pessoas) if (E.removerPessoa(from, depto, p)) tirou++;
        return reply(tirou ? `🗑️ ${tirou} pessoa(s) removida(s) de ${depto}.` : 'Ninguém encontrado nesse departamento.');
    }
};

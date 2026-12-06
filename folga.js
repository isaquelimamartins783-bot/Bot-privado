import * as E from '../../arquivos/js/escala-lib.js';

export default {
    name: 'folga',
    aliases: ['indisponivel'],
    description: 'Marca datas em que alguem nao pode (ou limpa as folgas)',
    category: 'admin',
    recurso: 'escala',
    async execute({ columbina, from, info, qOriginal, prefix, reply }) {
        const { depto, resto } = E.separarDepto(qOriginal);
        const pessoas = E.pessoasDoComando(info, resto);
        const limpar = resto.some((t) => E.normalizar(t) === 'limpar');
        const ano = E.mesAtualSP().ano;
        const datas = resto.map((t) => E.dataParaISO(t, ano)).filter(Boolean);
        if (!depto || !pessoas.length || (!datas.length && !limpar)) {
            return reply(`Uso: ${prefix}folga <departamento> @pessoa 15/12 22/12\nPara apagar: ${prefix}folga <departamento> @pessoa limpar`);
        }
        let ok = 0;
        for (const p of pessoas) if (E.ajustarFolgas(from, depto, p, datas, limpar)) ok++;
        return reply(ok ? (limpar ? '🧹 Folgas apagadas.' : `✅ Folga registrada: ${datas.map((d) => d.slice(8) + '/' + d.slice(5, 7)).join(', ')}`) : 'Pessoa não encontrada nesse departamento. Cadastre antes com ' + prefix + 'disponivel.');
    }
};

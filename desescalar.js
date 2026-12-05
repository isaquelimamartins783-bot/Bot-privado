import * as E from '../../arquivos/js/escala-lib.js';

export default {
    name: 'desescalar',
    aliases: ['desmarcar'],
    description: 'Tira uma marcação feita com !escalar',
    category: 'admin',
    recurso: 'escala',
    async execute({ from, info, qOriginal, prefix, reply }) {
        const { depto, resto } = E.separarDepto(qOriginal);
        const dataTxt = resto.find((t) => /^\d{1,2}[\/\-.]\d{1,2}([\/\-.]\d{2,4})?$/.test(t) || E.mesAnoDoTexto(t));
        const pessoas = E.pessoasDoComando(info, resto);
        if (!depto || !dataTxt || !pessoas.length) return reply(`Uso: ${prefix}desescalar <departamento> @pessoa <data>\nEx: ${prefix}desescalar pregacao @pastor 20/12`);
        const m = E.mesAnoDoTexto(dataTxt);
        const iso = m ? `${m.ano}-${String(m.mes).padStart(2, '0')}-01` : E.dataParaISO(dataTxt, E.hojeSP().ano);
        if (!iso) return reply('Data inválida.');
        const n = E.desmarcarManual(from, depto, pessoas, iso);
        return reply(n ? `🗑️ ${n} marcação(ões) removida(s).` : 'Não achei essa marcação. (Só remove o que foi feito com !escalar.)');
    }
};

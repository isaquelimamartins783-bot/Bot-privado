import * as E from '../../arquivos/js/escala-lib.js';

export default {
    name: 'frequencia',
    aliases: ['freq'],
    description: 'Define os dias de culto e quantas pessoas por dia na escala',
    category: 'admin',
    recurso: 'escala',
    async execute({ from, qOriginal, prefix, reply }) {
        const { depto, resto } = E.separarDepto(qOriginal);
        if (!depto) return reply(`Uso: ${prefix}frequencia <departamento> qua:1 sab:2 dom:2\n(dia:quantidade de pessoas)\nDepartamento mensal: ${prefix}frequencia anciaos mensal:1`);
        if (!resto.length) {
            const d = E.obterDepto(from, depto);
            if (!d) return reply('Departamento ainda não existe. Cadastre alguém com ' + prefix + 'disponivel.');
            return reply(E.descreverEquipe(d).texto.split('\n')[2]);
        }
        const freq = {};
        for (const t of resto) {
            const [dia, qtd] = t.split(/[:=]/);
            const n = Number(qtd);
            if (E.normalizar(dia) === 'mensal' && Number.isInteger(n) && n > 0 && n <= 20) { freq.mensal = n; continue; }
            const dow = E.diaDaSemana(dia);
            if (dow === null || !Number.isInteger(n) || n < 0 || n > 20) return reply(`Não entendi "${t}". Use assim: qua:1 sab:2 dom:2`);
            if (n > 0) freq[dow] = n;
        }
        if (!Object.keys(freq).length) return reply('Informe pelo menos um dia com 1 pessoa ou mais.');
        const d = E.definirFrequencia(from, depto, freq);
        return reply('✅ ' + E.descreverEquipe(d).texto.split('\n')[2]);
    }
};

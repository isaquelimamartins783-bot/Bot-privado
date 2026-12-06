import * as E from '../../arquivos/js/escala-lib.js';

export default {
    name: 'modo',
    description: 'Escala por dias de culto (dias) ou uma pessoa por mês (mensal, ex.: ancião do mês)',
    category: 'admin',
    recurso: 'escala',
    async execute({ from, qOriginal, prefix, reply }) {
        const t = String(qOriginal || '').trim().split(/\s+/).filter(Boolean);
        const modo = E.normalizar(t[1] || '');
        if (!t[0] || !['dias', 'mensal'].includes(modo)) {
            return reply(`Uso: ${prefix}modo <departamento> dias|mensal\n\n• dias = escala por dia de culto (padrão)\n• mensal = uma pessoa por mês, em rodízio (ex.: ancião do mês)\n\nEx: ${prefix}modo anciaos mensal`);
        }
        const d = E.definirModo(from, t[0], modo);
        return reply(`✅ *${d.nome}* agora é ${modo === 'mensal' ? 'MENSAL (uma pessoa por mês, em rodízio)' : 'por DIAS de culto'}.`);
    }
};

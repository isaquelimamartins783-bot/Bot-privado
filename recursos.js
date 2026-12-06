import { RECURSOS, estadoRecursos, definirRecurso } from '../../arquivos/js/recursos.js';

export default {
    name: 'recursos',
    aliases: ['funcoes', 'modulos'],
    description: 'Liga/desliga partes do bot só neste grupo (ex.: sem música no grupo dos anciãos)',
    category: 'admin',
    async execute({ from, qOriginal, prefix, reply }) {
        const t = String(qOriginal || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
        const acao = t[0];
        if ((acao === 'ligar' || acao === 'desligar') && RECURSOS[t[1]]) {
            definirRecurso(from, t[1], acao === 'ligar');
            return reply(`${acao === 'ligar' ? '✅ Ligado' : '⛔ Desligado'}: ${t[1]} (só neste grupo).`);
        }
        const linhas = estadoRecursos(from).map(([r, desc, on]) => `${on ? '✅' : '⛔'} *${r}* – ${desc}`);
        return reply(`⚙️ *Recursos deste grupo*\n\n${linhas.join('\n')}\n\nUso:\n${prefix}recursos desligar downloads\n${prefix}recursos ligar downloads\n\nCada grupo tem o seu próprio ajuste.`);
    }
};

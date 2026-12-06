import { lerJSON } from '../../arquivos/js/dados.js';

export default {
    name: 'regras',
    description: 'Mostra as regras do grupo',
    category: 'cmds-aleatorios',
    async execute({ from, prefix, reply, isGroup }) {
        if (!isGroup) return reply('Esse comando funciona só em grupo.');
        const texto = lerJSON('regras.json', {})[from];
        return reply(texto ? `📜 *Regras do grupo*\n\n${texto}` : `Este grupo ainda não tem regras. Um admin pode definir com ${prefix}setregras.`);
    }
};

import { lerJSON, salvarJSON } from '../../arquivos/js/dados.js';

export default {
    name: 'setregras',
    aliases: ['definirregras'],
    description: 'Define as regras do grupo (use depois !regras)',
    category: 'admin',
    async execute({ from, qOriginal, prefix, reply }) {
        const texto = String(qOriginal || '').trim();
        const dados = lerJSON('regras.json', {});
        if (!texto) return reply(`Uso: ${prefix}setregras <texto das regras>\nPara apagar: ${prefix}setregras apagar`);
        if (texto.toLowerCase() === 'apagar') { delete dados[from]; salvarJSON('regras.json', dados); return reply('🗑️ Regras apagadas.'); }
        dados[from] = texto.slice(0, 3000);
        salvarJSON('regras.json', dados);
        return reply(`✅ Regras salvas. Use ${prefix}regras para mostrar.`);
    }
};

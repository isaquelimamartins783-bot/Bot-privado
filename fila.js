import { listar, tamanhoFila } from '../../arquivos/js/fila.js';

export default {
    name: 'fila',
    description: 'Mostra quantos arquivos esperam o computador ligar',
    category: 'admin',
    recurso: 'arquivos',
    async execute({ reply }) {
        const itens = listar();
        if (!itens.length) return reply('📭 Nenhum arquivo esperando. Tudo já foi para o computador.');
        const mb = (tamanhoFila() / 1048576).toFixed(1);
        const nomes = itens.slice(0, 8).map((m) => `• ${m.nome}`).join('\n');
        return reply(`📦 ${itens.length} arquivo(s) esperando o computador (${mb} MB):\n${nomes}${itens.length > 8 ? '\n…' : ''}`);
    }
};

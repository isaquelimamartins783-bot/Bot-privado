import { salvarJSON } from '../../arquivos/js/dados.js';
import { ARQUIVOS_BACKUP } from './backup.js';

export default {
    name: 'restaurar',
    description: 'Responda a um arquivo de backup com !restaurar para recuperar escalas, regras e ajustes',
    category: 'dono',
    async execute({ info, isGroup, getFileBuffer, reply, prefix }) {
        if (isGroup) return reply('🔒 Use no privado comigo.');
        const m = info.message || {};
        const ctx = m.extendedTextMessage?.contextInfo || {};
        const q = ctx.quotedMessage || {};
        const doc = q.documentMessage || q.documentWithCaptionMessage?.message?.documentMessage;
        if (!doc) return reply(`Envie o arquivo de backup aqui e responda a ele com ${prefix}restaurar.`);
        if (Number(doc.fileLength) > 5 * 1024 * 1024) return reply('Esse arquivo é grande demais para ser um backup.');
        try {
            const dados = JSON.parse((await getFileBuffer(doc, 'document')).toString('utf8'));
            if (!dados || dados.versao !== 1 || typeof dados.arquivos !== 'object') return reply('❌ Esse arquivo não parece um backup deste bot.');
            const feitos = [];
            for (const nome of ARQUIVOS_BACKUP) {
                if (dados.arquivos[nome] !== undefined) { salvarJSON(nome, dados.arquivos[nome]); feitos.push(nome.replace('.json', '')); }
            }
            return reply(feitos.length ? `✅ Restaurado: ${feitos.join(', ')}.` : 'O arquivo não tinha nada para restaurar.');
        } catch {
            return reply('❌ Não consegui ler esse arquivo.');
        }
    }
};

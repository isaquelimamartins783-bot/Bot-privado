import { lerJSON } from '../../arquivos/js/dados.js';

// Arquivos de dados que valem a pena guardar (o login do WhatsApp NAO entra aqui)
export const ARQUIVOS_BACKUP = ['escalas.json', 'regras.json', 'recursos.json', 'autolink.json', 'receber.json'];

export default {
    name: 'backup',
    description: 'Manda para você um arquivo com as escalas, regras e ajustes dos grupos (use no privado)',
    category: 'dono',
    async execute({ columbina, from, info, isGroup, reply }) {
        if (isGroup) return reply('🔒 Use o !backup no privado comigo (o arquivo tem os números das pessoas).');
        const arquivos = {};
        for (const nome of ARQUIVOS_BACKUP) { const d = lerJSON(nome, null); if (d !== null) arquivos[nome] = d; }
        if (!Object.keys(arquivos).length) return reply('Ainda não há nada para guardar (nenhuma escala, regra ou ajuste).');
        const hoje = new Date().toISOString().slice(0, 10);
        const conteudo = Buffer.from(JSON.stringify({ versao: 1, criadoEm: new Date().toISOString(), arquivos }, null, 2));
        await columbina.sendMessage(from, { document: conteudo, mimetype: 'application/json', fileName: `backup-bot-${hoje}.json` }, { quoted: info });
        await reply('💾 Guarde esse arquivo. Se o servidor for apagado, mande-o de volta aqui e responda a ele com !restaurar.\n\n⚠️ O login do WhatsApp não vai no backup: o bot precisa ser conectado de novo.');
    }
};

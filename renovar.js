import { LINK, situacao, fmt, guardarChatDono } from '../../arquivos/js/renovacao.js';
import { hojeSP } from '../../arquivos/js/escala-lib.js';

export default {
    name: 'renovar',
    aliases: ['renovacao'],
    description: 'Mostra o link e o prazo para renovar o servidor gratuito (o bot só lembra, quem renova é você)',
    category: 'dono',
    async execute({ from, isGroup, reply, prefix }) {
        if (isGroup) return reply('🔒 Use no privado comigo.');
        guardarChatDono(from);
        const s = situacao(hojeSP().iso);
        const link = `🔗 ${LINK}\n(entre no seu servidor e aperte o botão de renovar)`;
        if (!s) return reply(`Ainda não sei quando você renovou pela última vez. Depois de renovar, mande ${prefix}renovei.\n\n${link}`);
        const estado = { aguardando: `⏳ Ainda não abriu. Abre em *${fmt(s.abre)}*.`, aberta: `✅ A renovação está *aberta* desde ${fmt(s.abre)}. Prazo por volta de *${fmt(s.vence)}*. Renove agora!`, atrasada: `🚨 O prazo (${fmt(s.vence)}) pode ter passado. Tente renovar já.` }[s.estado];
        return reply(`🔄 *Renovação do servidor*\nÚltima renovação: ${fmt(s.base)}\n${estado}\n\n${link}\n\nDepois de renovar, mande ${prefix}renovei.\n_Confira sempre o prazo no painel; ele manda._`);
    }
};

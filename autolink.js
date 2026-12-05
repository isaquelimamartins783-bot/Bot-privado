import { autoAtivo, definirAuto } from '../../arquivos/js/autolink.js';

export default {
    name: 'autolink',
    aliases: ['automusica', 'autobaixar'],
    description: 'Liga/desliga: link colado no grupo vira menu de áudio/vídeo com qualidade',
    category: 'admin',
    recurso: 'downloads',
    async execute({ from, qOriginal, prefix, reply }) {
        const a = String(qOriginal || '').trim().toLowerCase();
        if (a === 'on' || a === 'ligar') { definirAuto(from, true); return reply('✅ Ligado. Quando alguém colar um link (YouTube, TikTok, Instagram, SoundCloud, Spotify...) eu pergunto áudio ou vídeo e a qualidade.'); }
        if (a === 'off' || a === 'desligar') { definirAuto(from, false); return reply('⛔ Desligado neste grupo. Os comandos !musica e !video continuam funcionando.'); }
        return reply(`Modo automático de links: ${autoAtivo(from) ? 'LIGADO ✅' : 'desligado ⛔'}\n\nUse ${prefix}autolink on ou ${prefix}autolink off`);
    }
};

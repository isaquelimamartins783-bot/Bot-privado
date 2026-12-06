import { definirAudio, modoAtual, NOMES } from '../../arquivos/js/audios.js';

const ROTULO = { padrao: 'áudio original', custom: 'seu áudio', off: 'desligado' };

export default {
    name: 'audiomenu',
    aliases: ['audiobot', 'vozbot'],
    description: 'Troca a voz do bot no !menu (e no comando inexistente): responda a um áudio com !audiomenu',
    category: 'dono',
    async execute({ info, qOriginal, getFileBuffer, reply, prefix }) {
        const t = String(qOriginal || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
        const qual = t[0] === 'erro' ? 'erro' : 'menu';
        const acao = (t[0] === 'erro' || t[0] === 'menu' ? t[1] : t[0]) || '';
        const m = info.message || {};
        const ctx = m.extendedTextMessage?.contextInfo || {};
        const audio = (ctx.quotedMessage || {}).audioMessage;

        if (acao === 'off' || acao === 'desligar') { definirAudio(qual, 'off'); return reply(`🔇 Áudio ${NOMES[qual]}: desligado.`); }
        if (acao === 'padrao' || acao === 'original') { definirAudio(qual, 'padrao'); return reply(`↩️ Áudio ${NOMES[qual]}: voltou ao original.`); }

        if (audio) {
            if (Number(audio.seconds) > 60) return reply('❌ Áudio muito longo. Use um de até 1 minuto.');
            if (Number(audio.fileLength) > 3 * 1024 * 1024) return reply('❌ Arquivo de áudio grande demais (máximo 3 MB).');
            definirAudio(qual, 'custom', await getFileBuffer(audio, 'audio'));
            return reply(`✅ Pronto! Agora o bot toca o seu áudio ${NOMES[qual]}.\nTeste mandando ${qual === 'menu' ? prefix + 'menu' : 'um comando que não existe'}.`);
        }

        return reply(`🎙️ *Voz do bot*\n• ${NOMES.menu}: ${ROTULO[modoAtual('menu')]}\n• ${NOMES.erro}: ${ROTULO[modoAtual('erro')]}\n\n*Trocar:* grave ou escolha um áudio e responda a ele com:\n${prefix}audiomenu          → voz do menu\n${prefix}audiomenu erro     → voz de comando inexistente\n\n*Desligar:* ${prefix}audiomenu off  /  ${prefix}audiomenu erro off\n*Voltar ao original:* ${prefix}audiomenu padrao`);
    }
};

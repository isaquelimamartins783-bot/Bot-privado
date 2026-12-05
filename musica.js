import { baixar, lerOpcoes, FORMATOS_AUDIO, QUALIDADES_AUDIO } from '../../arquivos/js/baixador.js';

export default {
    name: 'musica',
    aliases: ['play', 'mp3', 'm'],
    description: 'Baixa ÁUDIO por link ou nome. Ex: !musica <link> mp3 320  (veja !formatos)',
    category: 'downloads',
    recurso: 'downloads',
    async execute(ctx) {
        const { qOriginal, prefix, reply } = ctx;
        const o = lerOpcoes(qOriginal, 'audio');
        if (!o.alvo) {
            return reply(`🎵 *Baixar áudio*\n${prefix}musica <link ou nome> [formato] [qualidade]\n\nEx: ${prefix}musica https://youtu.be/xxxx\nEx: ${prefix}musica https://youtu.be/xxxx mp3 320\nEx: ${prefix}musica ave maria m4a\nEx: ${prefix}musica https://open.spotify.com/track/xxxx\n\nFormatos: ${Object.keys(FORMATOS_AUDIO).join(', ')}\nQualidade (kbps): ${QUALIDADES_AUDIO.join(', ')}\nPadrão: mp3 192\n\nMais detalhes: ${prefix}formatos`);
        }
        return baixar(ctx, { tipo: 'audio', entrada: o.alvo, formato: o.formato, qualidade: o.qualidade });
    }
};

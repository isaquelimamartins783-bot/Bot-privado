export default {
    name: 'formatos',
    aliases: ['qualidades', 'qualidade'],
    description: 'Mostra os formatos e qualidades de áudio e vídeo',
    category: 'downloads',
    recurso: 'downloads',
    async execute({ prefix, reply }) {
        return reply(`📥 *Formatos e qualidades*

🎵 *Áudio* – ${prefix}musica <link ou nome> [formato] [kbps]
• mp3 (padrão, toca em tudo)
• m4a / aac (boa qualidade, arquivo menor)
• opus / ogg (bem leve)
• wav / flac (sem perda, arquivo GRANDE)
• kbps: 64, 96, 128, 160, 192 (padrão), 256, 320
Ex: ${prefix}musica https://youtu.be/xxxx mp3 320

🎬 *Vídeo* – ${prefix}video <link ou nome> [qualidade]
• 144p, 240p, 360p, 480p, 720p (padrão), 1080p
Ex: ${prefix}video https://youtu.be/xxxx 1080

💡 O YouTube só guarda áudio de ~128–160 kbps. Escolher 320 não melhora o som, só deixa o arquivo maior. Para o culto, mp3 192 ou 128 resolve.
💡 Link do Spotify (só de uma música) vira áudio. Vídeo maior = arquivo maior (e mais espera).

Tudo que baixar vai para o chat e também para a fila do computador.`);
    }
};

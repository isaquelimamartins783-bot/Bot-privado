import { receberAtivo, definirReceber } from '../../arquivos/js/fila.js';

export default {
    name: 'receber',
    description: 'Liga/desliga o envio automatico de fotos, videos, audios e arquivos deste grupo para o computador',
    category: 'admin',
    recurso: 'arquivos',
    async execute({ from, qOriginal, prefix, reply }) {
        const a = String(qOriginal || '').trim().toLowerCase();
        if (a === 'on' || a === 'ligar') { definirReceber(from, true); return reply('✅ Ligado: tudo que for enviado neste grupo (foto, vídeo, áudio, arquivo) vai para a fila do computador.'); }
        if (a === 'off' || a === 'desligar') { definirReceber(from, false); return reply('⛔ Desligado para este grupo.'); }
        return reply(`Recebimento neste grupo: ${receberAtivo(from) ? 'LIGADO ✅' : 'desligado ⛔'}\n\nUse ${prefix}receber on ou ${prefix}receber off`);
    }
};

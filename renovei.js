import { marcarRenovado, prazos, fmt } from '../../arquivos/js/renovacao.js';
import { hojeSP, dataParaISO } from '../../arquivos/js/escala-lib.js';

export default {
    name: 'renovei',
    description: 'Avisa o bot que você renovou o servidor (ele reinicia a contagem dos lembretes)',
    category: 'dono',
    async execute({ from, isGroup, qOriginal, reply }) {
        if (isGroup) return reply('🔒 Use no privado comigo.');
        const hoje = hojeSP();
        const texto = String(qOriginal || '').trim();
        let iso = hoje.iso;
        if (texto) {
            iso = dataParaISO(texto.split(/\s+/)[0], hoje.ano);
            if (!iso || iso > hoje.iso) return reply('Data inválida. Use sem data (vale hoje) ou assim: !renovei 05/12');
        }
        marcarRenovado(iso, from);
        const { abre, vence } = prazos(iso);
        return reply(`✅ Anotado! Renovado em *${fmt(iso)}*.\n🔔 Vou te lembrar de novo em *${fmt(abre)}* (quando abre), e o prazo vai até cerca de *${fmt(vence)}*.\n\n💾 Dica: mande !backup de vez em quando.`);
    }
};

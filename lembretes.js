import * as E from '../../arquivos/js/escala-lib.js';
import { iaConfigurada } from '../../arquivos/js/ia-lib.js';
import { montarMensagem } from '../../arquivos/js/lembretes.js';

export default {
    name: 'lembretes',
    aliases: ['lembrete'],
    description: 'Liga/desliga o aviso automático "hoje é o seu dia" na escala',
    category: 'admin',
    recurso: 'escala',
    async execute({ columbina, from, info, qOriginal, prefix, reply }) {
        const t = String(qOriginal || '').trim().split(/\s+/).filter(Boolean);
        const a = E.normalizar(t[0] || '');
        const cfg = E.getLembretes(from);
        const resumo = (c) => `🔔 Lembretes: ${c.ligado ? 'LIGADOS ✅' : 'desligados ⛔'}\n🕖 Hora do aviso: ${String(c.hora).padStart(2, '0')}:00 (horário de Brasília)\n🤖 Fala com IA: ${c.ia ? 'sim' : 'não (fala pronta do bot)'}`;
        if (a === 'on' || a === 'ligar') return reply(resumo(E.setLembretes(from, { ligado: true })) + '\n\nNo dia de cada pessoa na escala, o bot avisa aqui no grupo marcando ela.');
        if (a === 'off' || a === 'desligar') return reply(resumo(E.setLembretes(from, { ligado: false })));
        if (a === 'hora') {
            const h = Number(t[1]);
            if (!Number.isInteger(h) || h < 0 || h > 21) return reply(`Use uma hora de 0 a 21. Ex: ${prefix}lembretes hora 7`);
            return reply(resumo(E.setLembretes(from, { hora: h })));
        }
        if (a === 'ia') {
            if (!iaConfigurada()) return reply('A IA ainda não foi configurada no servidor (ANTHROPIC_API_KEY ou GEMINI_API_KEY no .env).');
            return reply(resumo(E.setLembretes(from, { ia: true })));
        }
        if (a === 'semia') return reply(resumo(E.setLembretes(from, { ia: false })));
        if (a === 'testar') {
            const d = t[1] ? E.obterDepto(from, t[1]) : null;
            if (!d) return reply(`Uso: ${prefix}lembretes testar <departamento>\n(manda agora um exemplo do aviso, com a primeira pessoa do departamento)`);
            const k = Object.keys(d.pessoas)[0];
            if (!k) return reply('Esse departamento está sem ninguém cadastrado.');
            const hoje = E.hojeSP();
            const { texto, mencoes } = await montarMensagem({ depto: d, item: { data: hoje.iso, pessoas: [k], mensal: d.modo === 'mensal' }, hoje, usarIA: cfg.ia });
            return columbina.sendMessage(from, { text: `🧪 *Exemplo de lembrete:*\n\n${texto}`, mentions: mencoes }, { quoted: info });
        }
        return reply(`${resumo(cfg)}\n\nComandos:\n• ${prefix}lembretes on / off\n• ${prefix}lembretes hora 7  (de 0 a 21)\n• ${prefix}lembretes ia / semia\n• ${prefix}lembretes testar <departamento>`);
    }
};

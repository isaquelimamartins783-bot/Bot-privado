import * as E from '../../arquivos/js/escala-lib.js';

export default {
    name: 'escala',
    aliases: ['gerarescala'],
    description: 'Gera a escala do mes (so lista de texto)',
    category: 'admin',
    recurso: 'escala',
    async execute({ columbina, from, info, qOriginal, prefix, reply }) {
        const { depto, resto } = E.separarDepto(qOriginal);
        if (!depto) {
            return reply(`Uso: ${prefix}escala <departamento> [proximo | MM/AAAA | ver]\n\nEx: ${prefix}escala sonoplastia\nEx: ${prefix}escala sonoplastia proximo\n\nAntes: cadastre a equipe com ${prefix}disponivel e ajuste os dias com ${prefix}frequencia.`);
        }
        const arg = E.normalizar(resto[0] || '');
        if (arg === 'ver') {
            const u = E.ultimaEscala(from, depto);
            if (!u) return reply('Ainda não há escala gerada para esse departamento.');
            const { texto, mencoes } = E.formatar(u.depto, u.itens, u.ano, u.mes);
            return columbina.sendMessage(from, { text: texto, mentions: mencoes }, { quoted: info });
        }
        let alvo = E.mesAtualSP();
        if (arg === 'proximo' || arg === 'proxima') alvo = E.somarMes(alvo, 1);
        else if (arg) {
            const m = arg.match(/^(\d{1,2})(?:[\/\-](\d{4}))?$/);
            if (!m || Number(m[1]) < 1 || Number(m[1]) > 12) return reply('Mês inválido. Use: proximo, 12 ou 12/2026.');
            alvo = { ano: m[2] ? Number(m[2]) : alvo.ano, mes: Number(m[1]) };
        }
        const r = E.gerar(from, depto, alvo.ano, alvo.mes);
        if (r.erro === 'depto') return reply('Departamento não encontrado. Veja com ' + prefix + 'equipe ou cadastre com ' + prefix + 'disponivel.');
        if (r.erro === 'sem-pessoas') return reply('Esse departamento está sem ninguém cadastrado.');
        if (!r.itens.length) return reply('Nenhum dia de culto configurado. Use ' + prefix + 'frequencia.');
        const { texto, mencoes } = E.formatar(r.depto, r.itens, r.ano, r.mes);
        await columbina.sendMessage(from, { text: texto, mentions: mencoes }, { quoted: info });
        if (r.depto.modo !== 'mensal') {
            const semGente = Object.keys(r.depto.freq).filter((k) => Number(r.depto.freq[k]) > 0 && !Object.values(r.depto.pessoas).some((p) => (p.dias || []).includes(Number(k))));
            if (semGente.length) await reply(`💡 Ninguém está disponível em ${semGente.map((d) => E.DIAS_ABREV[d]).join(', ')}. Ajuste os dias de culto com ${prefix}frequencia ou os dias de cada pessoa com ${prefix}disponivel.`);
        }
        if (!E.getLembretes(from).ligado) await reply(`🔔 Quer que o bot avise cada pessoa no dia dela? Use ${prefix}lembretes on`);
    }
};

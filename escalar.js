import * as E from '../../arquivos/js/escala-lib.js';

function achar(resto) {
    for (let i = 0; i < resto.length; i++) {
        const mensal = E.mesAnoDoTexto(resto[i]);
        if (mensal) return { i, mensal: true, ano: mensal.ano, mes: mensal.mes };
        if (/^\d{1,2}[\/\-.]\d{1,2}([\/\-.]\d{2,4})?$/.test(resto[i])) return { i, mensal: false, texto: resto[i] };
    }
    return null;
}

export default {
    name: 'escalar',
    aliases: ['marcardia'],
    description: 'Marca uma pessoa num dia (ou mês) com local opcional. Ex: !escalar pregacao @pr 20/12 Igreja Central',
    category: 'admin',
    recurso: 'escala',
    async execute({ columbina, from, info, qOriginal, prefix, reply }) {
        const { depto, resto } = E.separarDepto(qOriginal);
        const data = achar(resto);
        const antes = data ? resto.slice(0, data.i) : resto;
        const pessoas = E.mencionados(info).length ? E.mencionados(info).map((jid) => ({ jid })) : (E.textoLivre(antes) ? [{ nome: E.textoLivre(antes) }] : []);
        if (!depto || !data || !pessoas.length) {
            return reply(`Uso: ${prefix}escalar <departamento> @pessoa <data> [local]\n\nEx: ${prefix}escalar pregacao @pastor 20/12 Igreja Central\nEx: ${prefix}escalar sonoplastia @Maria 25/12\nEx: ${prefix}escalar anciaos @Joao 01/2027   (mês inteiro, para "ancião do mês")\n\nPara tirar: ${prefix}desescalar <departamento> @pessoa <data>`);
        }
        const hoje = E.hojeSP();
        let iso, mensal = false;
        if (data.mensal) { mensal = true; iso = `${data.ano}-${String(data.mes).padStart(2, '0')}-01`; }
        else {
            iso = E.dataParaISO(data.texto, hoje.ano);
            if (!iso) return reply('Data inválida. Use dia/mês, ex: 20/12 ou 20/12/2026.');
            const temAno = /^\d{1,2}[\/\-.]\d{1,2}[\/\-.]\d{2,4}$/.test(data.texto);
            if (!temAno && (Date.parse(hoje.iso) - Date.parse(iso)) / 86400000 > 60) iso = E.dataParaISO(data.texto, hoje.ano + 1);
        }
        const local = E.textoLivre(resto.slice(data.i + 1));
        const depois = E.marcarManual(from, depto, pessoas, iso, local, mensal);
        const mencoes = [];
        const nomes = pessoas.map((p) => (p.jid ? (mencoes.push(p.jid), '@' + p.jid.split('@')[0].split(':')[0]) : p.nome));
        const quando = mensal ? `${iso.slice(5, 7)}/${iso.slice(0, 4)} (mês inteiro)` : `${iso.slice(8)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;
        await columbina.sendMessage(from, { text: `✅ ${nomes.join(', ')} → *${depois.nome}*, ${quando}${local ? `\n📍 ${local}` : ''}\n🎯 ${depois.atividade}`, mentions: mencoes }, { quoted: info });
    }
};

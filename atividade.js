import * as E from '../../arquivos/js/escala-lib.js';

export default {
    name: 'atividade',
    aliases: ['funcao'],
    description: 'Define o que a pessoa faz no departamento (aparece nos lembretes)',
    category: 'admin',
    recurso: 'escala',
    async execute({ from, qOriginal, prefix, reply }) {
        const t = String(qOriginal || '').trim().split(/\s+/).filter(Boolean);
        if (!t.length) return reply(`Uso: ${prefix}atividade <departamento> <o que a pessoa faz>\nEx: ${prefix}atividade sonoplastia operar a mesa de som\nEx: ${prefix}atividade pregacao pregar a mensagem\nEx: ${prefix}atividade anciaos ancião do mês\n\nO lembrete diz: "hoje é o seu dia de <atividade>".`);
        const depto = t.shift();
        const texto = t.join(' ');
        if (!texto) {
            const d = E.obterDepto(from, depto);
            return reply(d ? `🎯 ${d.nome}: ${d.atividade}` : 'Departamento não encontrado.');
        }
        const d = E.definirAtividade(from, depto, texto);
        return reply(`✅ *${d.nome}* → ${d.atividade}`);
    }
};

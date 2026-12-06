# Bot da Igreja

Bot de WhatsApp para a comunicação da igreja: figurinhas, download de música e vídeo (com escolha de formato e qualidade), envio automático de arquivos para o computador, gerador de escalas e IA.

Base: **HIYUKI-BASE-V1** por MisheruModz (licença MIT, mantida em `LICENSE`).
Prefixo dos comandos: `!`

---

## 1. Como tudo funciona (resumo)

```
 WhatsApp (grupo)  ──►  Bot na nuvem (Katabump, 24h)  ──►  fila de arquivos (na nuvem)
                                                              │
                      PC liga ──► ícone na bandeja ──► busca a fila ──► salva na Área de Trabalho
                                                              │
                      Bot escreve no grupo: "📥 arquivo(s) enviado(s) para o computador"
```

1. O bot fica ligado 24h na nuvem.
2. Música, vídeo, foto, áudio e arquivos ficam **guardados numa fila** na nuvem enquanto o PC está desligado.
3. Quando o PC liga, o programa da bandeja abre sozinho, confere a fila (20 segundos depois de ligar e depois de 5 em 5 minutos), baixa tudo **direto na Área de Trabalho**, mostra uma notificação do Windows e confirma ao bot.
4. Ao confirmar, o bot avisa no mesmo grupo: *"📥 N arquivo(s) foram enviados para o computador"* com os nomes.
5. Depois de baixado, o arquivo é apagado da nuvem (não enche o espaço).

---

## 2. Baixar música e vídeo

### 2.1 Pelo comando

| Comando | O que faz |
|---|---|
| `!musica <link ou nome> [formato] [kbps]` | Baixa **áudio** |
| `!video <link ou nome> [qualidade]` | Baixa **vídeo** (MP4) |
| `!formatos` | Mostra esta lista dentro do WhatsApp |

Exemplos:
```
!musica https://youtu.be/xxxx                 → mp3 192k (padrão)
!musica https://youtu.be/xxxx mp3 320         → mp3 320k
!musica ave maria m4a                         → busca pelo nome, formato m4a
!musica https://open.spotify.com/track/xxxx   → link de UMA música do Spotify
!video https://youtu.be/xxxx                  → 720p (padrão)
!video https://youtu.be/xxxx 1080             → 1080p
!video https://www.tiktok.com/@x/video/123 480
```
Atalhos: `!play`, `!mp3`, `!m` (áudio) e `!mp4`, `!vid` (vídeo).

### 2.2 Formatos e qualidades

**Áudio**

| Formato | Para que serve |
|---|---|
| `mp3` (padrão) | Toca em qualquer aparelho |
| `m4a` / `aac` | Boa qualidade, arquivo menor |
| `opus` / `ogg` | Bem leve |
| `wav` / `flac` | Sem compressão, arquivo **muito grande** (qualidade em kbps não se aplica) |

Qualidade (kbps): `64`, `96`, `128`, `160`, `192` (padrão), `256`, `320`.

> O YouTube guarda o áudio em ~128–160 kbps. Escolher 320 **não deixa o som melhor**, só deixa o arquivo maior. Para o culto, `mp3 192` ou `128` resolve.

**Vídeo:** `144p`, `240p`, `360p`, `480p`, `720p` (padrão), `1080p`.
Quanto maior a qualidade, maior o arquivo e mais demora. O bot prefere vídeo H.264/MP4 (toca no WhatsApp e no Windows).

### 2.3 Link colado no grupo (modo automático)

Um admin liga uma vez no grupo: `!autolink on` (desliga com `!autolink off`).

Depois disso, quando **alguém colar um link** (YouTube, TikTok, Instagram, Facebook, SoundCloud, Vimeo, Spotify), o bot responde com um menu. A pessoa **responde a essa mensagem** com um número:

| Nº | Resultado |
|---|---|
| 1 | Áudio MP3 192k (padrão) |
| 2 | Áudio MP3 128k (menor) |
| 3 | Áudio MP3 320k |
| 4 | Áudio M4A (AAC) |
| 5 | Vídeo 360p |
| 6 | Vídeo 480p |
| 7 | Vídeo 720p |
| 8 | Vídeo 1080p |
| 0 | Cancelar |

- Só quem colou o link pode escolher. O menu vale 5 minutos.
- Link de **uma música do Spotify** é baixado direto como áudio (MP3 192k), sem perguntar.
- Outros formatos (wav, flac, opus...) só pelo comando `!musica`.

### 2.4 Spotify

O Spotify não deixa baixar o áudio (é protegido). O bot lê o **nome e o artista** do link e procura a mesma música no YouTube. A versão pode ser diferente da original. Só funciona com link de **uma música** (`open.spotify.com/track/...`), não álbum nem playlist.

### 2.5 Limites

- Áudio: até 25 minutos. Vídeo: até 30 minutos e `MAX_VIDEO_MB` (padrão 120 MB).
- Arquivo maior que 64 MB não é mandado no chat (vai só para a fila do computador).
- No máximo 2 downloads ao mesmo tempo; cada pessoa espera 20 segundos entre pedidos.
- Direitos autorais: baixe só o que a igreja pode usar (músicas próprias, liberadas ou da própria igreja). A hospedagem também tem regras (veja o item 8).

---

## 3. Enviar fotos, vídeos, áudios e arquivos para o computador

| Comando | Quem usa | O que faz |
|---|---|---|
| `!receber on` / `!receber off` | admin do grupo | Tudo que for enviado **neste grupo** (foto, vídeo, áudio, arquivo) entra na fila sozinho |
| `!salvar` | dono | Responda a uma mídia com `!salvar` (ou envie com `!salvar` na legenda) |
| `!fila` | admin | Mostra o que está esperando o computador |

Arquivos de até `MAX_ARQUIVO_MB` (padrão 100 MB). A fila tem limite (`MAX_FILA_MB`, padrão 150 MB); cheia, o bot avisa.

---

## 4. Figurinhas

| Comando | O que faz |
|---|---|
| `!s` (ou `!fig`) | Foto ou vídeo (até 13 s) vira figurinha. Envie com `!s` na legenda ou responda a uma mídia |
| `!figaudio` | Responda a um **áudio** com `!figaudio`: vira um **vídeo com som** (onda sonora verde). Para usar uma foto, envie a foto com a legenda `!figaudio` respondendo ao áudio |
| `!toimg`, `!togif` | Converte figurinha em imagem / GIF |

> Figurinha do WhatsApp **não tem som**. Por isso o `!figaudio` entrega um vídeo com áudio (até 2 minutos).

---

## 5. Escalas, equipes e lembretes (só admins do grupo)

Cada grupo tem **as suas próprias escalas** (o que você configura num grupo não aparece em outro). O departamento é **uma palavra**: `sonoplastia`, `louvor`, `pregacao`, `anciaos`, `recepcao`, `distrital`, `associacao`... qualquer nome serve.

### 5.1 Modelos prontos e apelidos

Ao criar um departamento com um destes nomes, ele já vem com a atividade e o modo certos:

| Departamento | Também vale como | Atividade (aparece no lembrete) | Modo |
|---|---|---|---|
| `sonoplastia` | midia, som, audio, tecnica, comunicacao | operar o som e a mídia | por dias |
| `louvor` | musica, cantores, canto | cantar no louvor | por dias |
| `pregacao` (ou `pregadores`) | pregadores, pregador, pastor, pastores, pastordigital | pregar | por dias |
| `anciao` | anciaos | ancião do mês | **mensal** |
| `recepcao` | recepcionistas | recepcionar os irmãos | por dias |
| `diaconos` | diacono | servir como diácono | por dias |
| `escolasabatina` | es, sabatina | conduzir a Escola Sabatina | por dias |
| `infantil` | criancas | cuidar do ministério infantil | por dias |
| `limpeza` | — | cuidar da limpeza | por dias |

**Mídia e sonoplastia já são a mesma coisa** (e `tecnica`, `som`...). Qualquer outro nome (distrital, associação, pastores digitais...) vira um departamento comum, e você ajusta com `!atividade` e `!modo`.

| Comando | O que faz |
|---|---|
| `!apelido <novo> <depto>` | Faz dois nomes valerem pelo mesmo departamento. Ex.: `!apelido pastoresdigitais pregacao`. Sem nada: lista. `!apelido remover <novo>` |
| `!atividade <depto> <texto>` | O que a pessoa faz. Ex.: `!atividade sonoplastia operar a mesa de som` |
| `!modo <depto> dias\|mensal` | **dias** = por dia de culto. **mensal** = uma pessoa por mês em rodízio (ex.: ancião do mês) |

### 5.2 Montar a equipe

| Comando | O que faz |
|---|---|
| `!adicionar <depto> @a @b [dias]` | Coloca pessoas no departamento (sem dias = todos os dias). Sem @, separe por vírgula: `!adicionar anciaos Joao, Pedro, Paulo` |
| `!disponivel <depto> @pessoa dias` | Define os dias em que a pessoa pode. Dias: `dom seg ter qua qui sex sab` ou `todos` |
| `!frequencia <depto> qua:1 sab:2 dom:2` | Dias de culto e quantas pessoas por dia (mensal: `!frequencia anciaos mensal:1`) |
| `!folga <depto> @pessoa 15/12 22/12` | Datas em que a pessoa não pode (`limpar` apaga) |
| `!equipe [depto]` | Mostra os departamentos / quem está em cada um |
| `!remover <depto> @pessoa` | Tira alguém do departamento |

### 5.3 Gerar a escala

| Comando | O que faz |
|---|---|
| `!escala <depto>` | Gera o mês atual (lista em texto, marcando as pessoas) |
| `!escala <depto> proximo` | Mês que vem (ou `12/2026`) |
| `!escala <depto> ver` | Mostra de novo a última escala |

Como reparte: respeita os dias e as folgas de cada um e **divide igual** (quem serviu menos neste mês entra primeiro; empate: quem serviu há mais tempo, inclusive no mês anterior). Se faltar gente num dia, aparece `⚠️ falta 1`. Sem `!frequencia`, o padrão é domingo, quarta e sábado, 1 pessoa em cada.
No modo **mensal**, uma pessoa por mês, em rodízio: quem ainda não foi (ou foi há mais tempo) é o próximo.

### 5.4 Marcar pessoa em um dia específico (com local)

Para casos que não são rodízio, como "o pastor X prega na igreja Y no dia 20":

| Comando | O que faz |
|---|---|
| `!escalar <depto> @pessoa <data> [local]` | Marca a pessoa num dia. Ex.: `!escalar pregacao @pastor 20/12 Igreja Central` |
| `!escalar <depto> @pessoa mm/aaaa` | Marca o **mês inteiro** (ex.: ancião do mês): `!escalar anciaos @Joao 01/2027` |
| `!desescalar <depto> @pessoa <data>` | Tira a marcação |

As marcações aparecem junto da escala gerada (`📍 Igreja Central`) e **valem para os lembretes**. Elas não somem quando você gera a escala de novo.

### 5.5 Lembretes automáticos ("hoje é o seu dia")

No dia da escala, o bot escreve **no grupo**, marcando a pessoa, com uma fala amigável. Exemplo:

> 🌅 Bom dia! Hoje é o seu dia, @Maria, de *operar o som e a mídia* (Sonoplastia). Que Deus abençoe o seu serviço! 🙏
> 📍 Local: Salão

No modo mensal, o aviso vem uma vez no começo do mês ("neste mês você está como *ancião do mês*..."). Várias pessoas no mesmo dia viram uma mensagem só ("Hoje é o dia de vocês, @a e @b...").

| Comando | O que faz |
|---|---|
| `!lembretes on` / `off` | Liga/desliga neste grupo (começa **desligado**) |
| `!lembretes hora 7` | Hora do aviso, de 0 a 21, horário de Brasília (padrão 7h) |
| `!lembretes ia` / `semia` | Com `ia`, a fala é escrita pela IA (precisa de `ANTHROPIC_API_KEY` ou `GEMINI_API_KEY`). Sem, usa falas prontas variadas |
| `!lembretes testar <depto>` | Manda agora um exemplo do aviso |

O bot precisa estar ligado na hora; se ficou fora do ar, ele avisa assim que voltar (até as 22h) e nunca repete o mesmo aviso no mesmo dia.

### 5.6 Exemplo completo

```
!adicionar sonoplastia @Joao @Maria sab dom
!frequencia sonoplastia sab:2 dom:2
!folga sonoplastia @Joao 06/12
!escala sonoplastia
!lembretes on

!adicionar anciaos Joao, Pedro, Paulo
!escala anciaos            (um por mês, em rodízio)

!escalar pregacao @pastor 20/12 Igreja Central
```

---

## 5.7 Cada grupo do seu jeito (recursos por grupo)

O bot pode estar em vários grupos (anciãos, pastores, distritais, associação, mídia...). Cada grupo liga só o que precisa:

| Comando | O que faz |
|---|---|
| `!recursos` | Mostra o que está ligado/desligado **neste grupo** |
| `!recursos desligar downloads` | Ex.: no grupo dos anciãos, sem música/vídeo |
| `!recursos ligar downloads` | Liga de novo |

Recursos: `downloads` (música/vídeo/!autolink), `arquivos` (enviar para o PC), `escala` (escalas e lembretes), `ia`, `figurinhas`. Desligado, o comando responde "recurso desligado neste grupo" e o modo automático de links também para. As escalas, regras, `!receber` e `!autolink` já são separados por grupo.

---

## 5.8 Backup (protege contra perder tudo)

No plano grátis da Katabump, **se você esquecer de renovar a cada 4 dias, todos os dados são apagados** (login do WhatsApp, escalas, regras, fila de arquivos).

| Comando | Quem | O que faz |
|---|---|---|
| `!backup` | dono, **no privado** com o bot | Manda um arquivo `backup-bot-AAAA-MM-DD.json` com escalas, equipes, apelidos, regras e ajustes de todos os grupos |
| `!restaurar` | dono, no privado | Responda ao arquivo de backup com `!restaurar` para recuperar tudo |

Faça um `!backup` de vez em quando (por exemplo, toda vez que mudar as escalas) e guarde o arquivo. O **login do WhatsApp não entra no backup**: se o servidor for apagado, é só ligar de novo e conectar com o código de pareamento.

---

## 5.9 Lembrete para renovar o servidor (no seu privado)

O bot **não renova o servidor sozinho** (o botão do site tem verificação anti-robô e a renovação é manual). O que ele faz é **te avisar no privado** e deixar o caminho curto. Só o dono usa, e só no privado.

| Comando | O que faz |
|---|---|
| `!renovar` | Mostra o link do painel, a data da última renovação, quando abre a próxima e o prazo |
| `!renovei` | Você manda **depois de apertar o botão no site**. O bot anota a data (ou `!renovei 05/12`) e reinicia a contagem |

Os avisos chegam sozinhos, no horário de Brasília:
- no dia em que a renovação abre (3 dias depois da última): **10h** e **19h**, se você ainda não mandou `!renovei`;
- no dia do prazo (4 dias): **8h, 15h e 20h**;
- se passar do prazo: mais 2 dias, às **8h** e **18h** (com o aviso de como recuperar pelo backup).

Na primeira vez, o `.env` já traz `RENOVACAO_ULTIMA=2026-12-02` (dia em que o servidor foi criado). Depois do primeiro `!renovei`, o bot usa a data que você informar. Os prazos (3 e 4 dias) são os do plano gratuito atual; **o painel da Katabump é quem manda**, confira sempre lá.

---

## 5.10 Voz do bot (áudio do !menu)

Quando alguém manda `!menu`, o bot manda uma **mensagem de voz** antes do menu. Outra voz toca quando alguém erra um comando. Por padrão tocam os **áudios da igreja** que estão em `arquivos/audio/menu.mp3` e `cmdinexistente.mp3`. Você troca pelo WhatsApp, sem mexer em arquivos (só o dono, em qualquer conversa):

| Comando | O que faz |
|---|---|
| (responda a um áudio com) `!audiomenu` | Passa a tocar **o seu áudio** no `!menu` (até 1 minuto e 3 MB) |
| (responda a um áudio com) `!audiomenu erro` | Troca a voz de "comando não existe" |
| `!audiomenu off` / `!audiomenu erro off` | Desliga a voz (o menu aparece sem áudio) |
| `!audiomenu padrao` / `!audiomenu erro padrao` | Volta ao áudio original |
| `!audiomenu` (sozinho) | Mostra como está agora |

Dica: grave um áudio no próprio WhatsApp, mande para o bot e responda a ele com `!audiomenu`.
Se preferir trocar o arquivo: em **Files**, na pasta `arquivos/audio`, envie um mp3 com o mesmo nome (`menu.mp3`) por cima.

---

## 6. Regras do grupo e IA

| Comando | Quem | O que faz |
|---|---|---|
| `!setregras <texto>` | admin | Salva as regras do grupo (`!setregras apagar` remove) |
| `!regras` | todos | Mostra as regras |
| `!ia <pergunta>` | todos | Pergunta para a IA. Ela conhece as regras do grupo |

Dica: peça `!ia crie regras para o grupo da sonoplastia`, ajuste o texto e salve com `!setregras`.
A IA precisa de `ANTHROPIC_API_KEY` (Claude) **ou** `GEMINI_API_KEY` no `.env`. Modelo: `IA_MODELO` (opcional). Ela também pode escrever a fala dos lembretes (`!lembretes ia`).

---

## 7. Instalação

### 7.1 Nuvem – Katabump (ligar o bot)

1. Em `dashboard.katabump.com`: **Create a server → Node.js**.
2. No painel (`control.katabump.com`) → **Files**: envie o zip, descompacte e confira que `package.json` e `index.js` estão na raiz.
3. Aba **Startup**: Node.js 20 ou mais novo; **JS FILE** = `index.js`.
4. Copie `.env.example` para `.env` e preencha (tabela abaixo).
5. **Console → Start.** Na primeira vez ele instala as dependências e baixa sozinho o FFmpeg e o yt-dlp.
6. Aparece o **código de pareamento** no console. No celular do bot: *WhatsApp → Aparelhos conectados → Conectar com número de telefone* e digite o código.
7. Teste no celular: `!menu`, `!s`, `!regras`, `!escala`, `!musica <link>`, `!ia oi`.

Variáveis do `.env`:

| Variável | Para quê |
|---|---|
| `PAIRING_NUMBER` | Número do chip **do bot** (55 + DDD + número). Vazio = QR code no console |
| `API_TOKEN` | Senha (mín. 16 caracteres) que o computador usa para buscar os arquivos |
| `ANTHROPIC_API_KEY` / `GEMINI_API_KEY` | IA (opcional, só uma) |
| `MAX_FILA_MB` | Limite da fila (padrão 150) |
| `MAX_VIDEO_MB` | Limite de vídeo (padrão 120) |
| `MAX_ARQUIVO_MB` | Limite de mídia recebida (padrão 100) |
| `YT_COOKIES_B64` | Cookies do YouTube em base64 (só se o YouTube bloquear o servidor) |

O número do **dono** (quem manda no bot) está em `database/config.json` (`NumeroDoDono`) e o prefixo em `prefix`.

### 7.2 Computador (Windows)

1. No painel da Katabump, anote **IP e porta** do servidor. O endereço é `http://IP:PORTA`.
2. Copie a pasta `computador` para o PC (ex.: `C:\BotIgreja`).
3. Dê dois cliques em **`INSTALAR-PC.bat`**. Digite o endereço e a `API_TOKEN`.
4. Procure o ícone perto do relógio (seta `^`). Botão direito: **Baixar agora / Abrir Área de Trabalho / Ver registro / Sair**. Arraste o ícone para a barra para deixá-lo sempre visível.
5. Pronto: ao ligar o PC ele abre sozinho e os arquivos caem na **Área de Trabalho**.

Para tirar: `DESINSTALAR-PC.bat` (não apaga o que já foi baixado). O registro fica em `computador\log.txt`.

### 7.3 Testar o bot no PC em vez da nuvem
`iniciar.bat` (precisa do Node.js instalado).

---

## 8. Avisos importantes

- **Plano grátis da Katabump:** precisa **renovar a cada 4 dias, senão TODOS os dados são apagados** (use o `!backup`, veja 5.8); tem só ~308 MB de memória e ~716 MB de disco. Vídeo em 1080p e conversões grandes podem estourar a memória: se der *Out of memory*, use 480p/720p ou o plano Starter.
- **Porta de acesso:** se o painel não mostrar uma porta aberta, o computador não consegue buscar os arquivos. Pergunte no Discord da Katabump.
- **Segurança da API:** o endereço é `http` (sem cadeado). Use uma `API_TOKEN` longa e não compartilhe.
- **YouTube** pode bloquear downloads vindos de servidor ("confirme que não é robô"). O bot avisa; a solução é configurar `YT_COOKIES_B64` ou baixar pelo computador.
- **Regras da hospedagem:** a Katabump exige seguir as leis da França, EUA e União Europeia. Baixar conteúdo protegido por direitos autorais pode causar suspensão. Em caso de dúvida, pergunte no Discord deles.
- Se o bot cair e não voltar sozinho, clique em **Start** no painel.

## 9. Problemas comuns

| Sintoma | O que fazer |
|---|---|
| Não aparece código de pareamento | Confira `PAIRING_NUMBER` no `.env` (só números, com 55) e reinicie |
| Código não funciona | Ele expira rápido: reinicie o servidor e digite logo |
| `!musica` diz que o yt-dlp não está disponível | Veja o console; reinicie para ele tentar baixar de novo |
| `Out of memory` | Menos qualidade de vídeo, ou plano maior |
| PC não baixa nada | Abra `Ver registro` no ícone; confira endereço/porta e `API_TOKEN` em `computador\config.json` |
| `!escala` diz "sem ninguém" ou `⚠️ ninguém disponível` | Cadastre com `!adicionar`/`!disponivel` e confira os dias com `!frequencia` e `!equipe` |
| O lembrete não saiu | `!lembretes` mostra se está ligado e a hora; o dia da pessoa precisa estar na escala gerada (`!escala <depto>`) ou marcado com `!escalar` |
| Comando "recurso desligado" | `!recursos ligar <nome>` |

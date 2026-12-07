# Bot Relator → Telegram

| Quando (Brasília)                             | Script                | O quê                                                                                                                 |
| --------------------------------------------- | --------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Dia de pregão, 08:00                          | `noticias.py`         | **Resumo do dia**: até 8 notícias, cada uma com título, fonte, horário, tema, link e uma linha de **efeito no bolso** |
| **Todo dia, 07:10 às 20:10, de hora em hora** | `tempo_real.py`       | **Alertas**: até 3 notícias novas e relevantes por rodada, cada uma numa mensagem, com efeito no bolso                |
| Dia de pregão, 10:20                          | `dolar.py abertura`   | Dólar: boletim de abertura da PTAX (Banco Central) e variação sobre a PTAX anterior                                   |
| Dia de pregão, 13:30                          | `dolar.py fechamento` | Dólar: PTAX de fechamento e variação do dia                                                                           |

### Linha editorial

O Relator é um portal de economia: compartilha os fatos da economia brasileira e internacional, mesmo
os de impacto indireto. Cada notícia sai em um de dois formatos:

- **💰 Efeito no bolso** (afeta o leitor diretamente: salário, crédito, dívidas, negócio, investimentos,
  preços, impostos): título, fonte, horário, tema e uma linha de efeito no bolso. Nota mínima 6.
- **📌 Uma linha** (impacto indireto: economia em geral, gasto público, programas, setores, outros países):
  só o título (traduzido quando vier em inglês), com link, fonte e horário. Nota mínima 3.

**Copy (vale para tudo que vai ao Telegram):** título com gancho ético (chama atenção sem exagerar nem
inventar), sempre com um emoji sério e uma palavra em CAPS LOCK; tom leve e profissional.
- **Nota 7 a 10:** título, fonte, horário e a legenda "💰 No seu bolso sendo CLT: … Sendo PJ: …".
- **Notas menores:** uma linha só, com o título e o impacto possível bem resumido.

**Validação com fontes oficiais:** Agência Brasil (EBC), Banco Central, IBGE, Agência Câmara e Agência
Senado (feeds com `oficial: true`) também entram como fontes. Antes do envio, cada notícia escolhida é
comparada, sem IA, com os títulos oficiais das últimas 48h. Se o fato aparece numa fonte oficial, a
mensagem ganha a linha "✅ Confirmado: <fonte>" com o link oficial. Ajustes em `validacao_oficial` no
`config.yaml` (`exigir: true` envia só o que foi confirmado).

São descartadas: agenda de indicadores, disputa sem efeito econômico, notícias fora de economia, sem fato
novo (opinião, "mais lidas", recomendações de ações) e fatos repetidos.

### Tempo real: regras e limites (`tempo_real` no `config.yaml`)

- Só entra notícia publicada nos últimos 90 minutos que ainda não foi avaliada nem enviada.
- A IA recebe a lista do que já foi enviado no dia (resumo + alertas) e descarta o mesmo fato repetido.
- No máximo 3 alertas por rodada (uma por hora) e 40 por dia, contando o resumo das 8h; no máximo 2 por empresa no dia.
  No tempo real não há limite por tema (no resumo das 8h continua o máximo de 2 por tema).
- Se a IA falhar, a rodada não envia nada e as notícias voltam na rodada seguinte. Você recebe no
  máximo um aviso por hora.
- O PC precisa estar ligado (ou em suspensão) e com seu usuário logado das 7h às 21h.

**Fora por enquanto:** os resumos de abertura e fechamento da bolsa (Ibovespa e maiores
altas/baixas). A Política de Consumo de Market Data da B3 proíbe usar dados da B3, mesmo com
atraso ou de fim de dia, sem licença. Para incluí-los, é preciso contratar a licença de
distribuição em atraso (contratacao@b3.com.br).

## Fontes de dados e permissão de uso

| Dado | Fonte | Permissão |
|---|---|---|
| Dólar (PTAX) | API PTAX do Portal de Dados Abertos do Banco Central (`olinda.bcb.gov.br`) | Licença ODbL: uso livre, inclusive comercial, citando a fonte. A mensagem já cita o BC. |
| Notícias | Feeds RSS públicos dos portais (lista no `config.yaml`) | O bot envia só título, link e uma frase própria de efeito no bolso; não reproduz o texto |
| Efeito no bolso | Claude API (Anthropic), modelo `claude-sonnet-5-5` | Conta própria; custo estimado de US$ 0,10 a 0,20 por dia útil |

A PTAX é a taxa de referência do BC, não a cotação de mercado minuto a minuto. Os boletins saem
depois das consultas entre 10h e 10h10 (abertura) e entre 13h e 13h10 (fechamento). Por isso os
horários são 10h20 e 13h30.

## Regras de segurança dos dados

- **Nunca inventa valores.** Se o boletim do dia ou a PTAX anterior faltar, o script tenta por
  até 20 minutos. Depois disso, manda um **aviso interno** (`telegram.chat_id_alertas`) e **não envia** o resumo.
- Se a IA falhar (sem chave, fora do ar, recusa), as notícias **não** são enviadas e você recebe um aviso.
- Cada resumo é enviado no máximo uma vez por dia (`estado_envios.json`).

## Instalação

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Chave da Anthropic (crie em https://console.anthropic.com), salva só para o seu usuário do Windows.
Troque `COLE_SUA_CHAVE_AQUI` pela chave inteira, que começa com `sk-ant-api` e tem mais de 100 caracteres:

```powershell
[Environment]::SetEnvironmentVariable("ANTHROPIC_API_KEY", "COLE_SUA_CHAVE_AQUI", "User")
```

Depois disso, feche e reabra o terminal.

## Testar sem enviar

```powershell
.\.venv\Scripts\python.exe dolar.py abertura --data 2026-11-10 --dry-run
.\.venv\Scripts\python.exe dolar.py fechamento --dry-run
.\.venv\Scripts\python.exe noticias.py --dry-run --ignorar-historico
.\.venv\Scripts\python.exe noticias.py --dry-run --sem-ia      # só as candidatas, sem gastar IA
```

## Quanto a IA está custando

Cada chamada à IA fica anotada em `custos_ia.csv` (data, origem, modelo, tokens e custo em US$).
Os testes com `--dry-run` também entram, porque também são cobrados. Para ver o resumo:

```powershell
.\.venv\Scripts\python.exe custos.py
```

Ele mostra o gasto por dia (resumo das 8h e tempo real separados), o total do mês e a projeção para
30 dias a partir da média dos últimos dias completos. Os preços usados estão em
`ia.precos_usd_por_milhao` no `config.yaml`. O valor oficial é sempre o da fatura no console da Anthropic.

## Agendar

```powershell
powershell -ExecutionPolicy Bypass -File .\agendar_tarefa.ps1
```

Cria 3 tarefas (seg a sex). Em feriado ou dia sem pregão os scripts não enviam nada.
O calendário já cobre feriados nacionais, Carnaval, Sexta-feira Santa, Corpus Christi, 24/12 e 31/12.
Exceções vão em `calendario` no `config.yaml`.

## Como o bloco 2 escolhe as notícias

1. **Pré-seleção** por palavras dos temas (título + início do resumo), nas últimas 24h.
2. **Saem** agendas e calendários (`excluir_titulos`), duplicadas e notícias já enviadas.
2b. **Modo barato (triagem)**: o `claude-haiku-5-5` lê só título e resumo e corta o que claramente não é
   economia. Na dúvida, deixa passar; se a triagem falhar, tudo segue para o Sonnet. Liga e desliga em
   `ia.triagem.ativa` no `config.yaml`. Vale para o resumo das 8h e para o tempo real.
3. O texto das 40 melhores candidatas que sobraram é baixado.
4. **IA**, numa única chamada: confirma o tema lendo o texto, junta notícias do mesmo fato,
   descarta (agenda, disputa regulatória sem efeito no bolso, fora dos temas, sem fato novo,
   sem efeito no bolso claro), dá uma nota de 0 a 10 e escreve o efeito no bolso.
5. **Código**: por fato, fica a fonte com maior `confiabilidade` (empate: a mais recente). Sai o
   que tem nota abaixo de `min_relevancia`. Máximo de 2 por tema e por empresa, até 8 notícias.
   Se passarem menos, vai só o que passou.

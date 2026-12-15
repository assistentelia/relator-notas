---
tipo: registro-operacao
atualizado: 2026-12-15
---

# Decisões e lista "depois"

## Decisões
- **7/12:** prioridade do dia trocada de GitHub para **reestruturar agentes**.
- **7/12:** YouTube Shorts ativo: os 2 Reels do dia reaproveitados. Vídeo longo segue para janeiro/2027.
- **7/12:** criado o subagente **Cibersegurança** (`seguranca/`): auditoria de senhas e acessos às segundas.
- **7/12:** o diretor vira **orquestrador** com o prompt do economista. Fonte = posts do X @BrRelator
  (Henrique edita e não topa responder ao bot). Tarefa `relator-pautas-do-x` às 12h e 20h lê o X no Chrome;
  risco de bloqueio aceito por Yasmim. Social Media decide o formato; orquestrador só sugere.
- **7/12:** versão paga (pauta via API no bot) **não enviada**; commit só local em `C:/Users/yasmi/git/agentes-relator`.

- **7/12:** prioridade passa a ser **gravar o áudio do Reel do dólar**. Roteiro atualizado para PTAX de 4/12 (R$ 5,69; +13% desde 23/10).

- **7/12:** prioridade passa a ser o **carrossel do Simples em 4:5, animado, 3D com mockups** (Social Media produz). Custo aceito: não sai hoje e o slide 5 (CBS) precisa ser conferido depois da votação da CAE em 8/12, às 10h. Capa de referência em `social-media/posts/simples-3d/`: tirar selo de verificado, cédulas sem texto falso, título em português. Áudio do dólar (13h) continua de pé.

- **7/12:** carrossel do Simples **já estava postado**, com slides 1 e 5 corrigidos (confirmado por Yasmim). Reconstrução 3D cancelada; prioridade volta ao **áudio do dólar** (13h).

- **15/12:** Yasmim confirma que o ebook do lançamento é **"Empreendedor: ganhe tempo na sua rotina"** (guia do agente pessoal no Muse; arquivo .docx fora do repositório). O `CLAUDE.md` ainda cita *Guia básico de economia* como produto em lançamento: contradição aberta (ver lista "depois"). Prioridade de hoje: **ebook**. Primeiro passo proposto pelo diretor, **aguardando o ok dela**: testar sozinha os passos 1 a 3 do roteiro no Muse (~1h30) e anotar o que não funciona, antes de adicionar qualquer skill.
- **15/12:** pedido de criar um "agente criador de infoprodutos" **não aceito como tarefa ativa**; foi para a lista "depois". A skill `relator-oferta-infoproduto` já cobre oferta e página de venda.

## Lista "depois"
- [ ] (15/12) Agente criador de infoprodutos. Só volta se, depois do ebook, houver um gargalo concreto que a skill `relator-oferta-infoproduto` não resolva (escolher o próximo produto ou formatar/entregar).
- [ ] (15/12) Skills no Bônus do ebook (máx. 4): Radar do bolso, Guardião de permissões, Resumo 7h30 + fechamento de 5 min, Documento em quatro partes. **Só depois** do teste real dos passos 1 a 3 no Muse.
- [ ] (15/12) Problemas do ebook a corrigir, por gravidade: (1) promessa central do Muse (WhatsApp às 7h30, agenda, e-mail, painel) nunca testada; (2) contradição de privacidade na matriz de permissões, sem LGPD e sem aviso de instrução maliciosa em e-mail recebido; (3) roteiro de 7 passos junta duas missões no mesmo dia, contra o próprio texto, e o dia 7 não cabe em 30 min; (4) crédito "Luis, head de automações e processo" não consta no `CLAUDE.md`: confirmar se existe; (5) confirmar o aviso "sem vínculo com a Meta".
- [ ] (15/12) Decidir o destino do *Guia básico de economia* (segue como produto, vira o próximo ou sai do `CLAUDE.md` e de `metricas/CLAUDE.md`).
- [ ] (7/12) Trello como painel a mais do cronograma. **Não recomendado pelo diretor:** 3ª cópia da grade, sem dono de atualização. Só volta se substituir a página do calendário ou se o Henrique usar.
- [ ] Testar carrossel 4:5 animado 3D com mockups no **próximo** carrossel (capa de referência em `social-media/posts/simples-3d/`; sem selo de verificado, cédulas sem texto falso, título em português).
- [ ] Números de seguidores de 4/12 (atrasados) + 1º relatório semanal de métricas — incluir inscritos do YouTube.
- [ ] GitHub das notas: criar repositório separado (ex.: `relator-notas`); `agentes-relator` é só do bot.
- [ ] Corrigir no `CLAUDE.md` o mapa: bot roda no GitHub Actions; `bot-noticias/` do PC é cópia antiga.
- [ ] Esvaziar o token do Telegram em `bot-noticias/config.yaml` (cópia local, no OneDrive).
- [ ] Após 3 dias de leitura do X funcionando: desfazer o commit da versão paga.

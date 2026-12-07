---
tipo: registro-operacao
atualizado: 2026-12-07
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
- **7/12:** tom de voz do Relator (skill `relator-tom-de-voz`) gravado na memória dos agentes que escrevem texto público: Social Media (arquivo importado no `CLAUDE.md`), orquestrador (regras de conformidade) e bot Relator Notícias (bloco compacto no prompt, só no `agentes-relator`). Métricas e Cibersegurança ficam de fora. Cópia manual em `00-operacao/marca/tom-de-voz-relator.md`: se a skill mudar, atualizar o arquivo.
- **7/12:** skill de terceiros `last30days` (pesquisa de tendências, v4.9.0) copiada **só para o Social Media** (`social-media/.claude/skills/last30days/`), com regras de segurança no `CLAUDE.md` (sem cookies, sem setup, sem dado interno no tema). Métricas ficou de fora: não encaixa na regra de só usar dado com fonte e data. Ainda **não testada**: rodar com 1 tema brasileiro antes de confiar.

## Lista "depois"
- [ ] (7/12) Trello como painel a mais do cronograma. **Não recomendado pelo diretor:** 3ª cópia da grade, sem dono de atualização. Só volta se substituir a página do calendário ou se o Henrique usar.
- [ ] Testar carrossel 4:5 animado 3D com mockups no **próximo** carrossel (capa de referência em `social-media/posts/simples-3d/`; sem selo de verificado, cédulas sem texto falso, título em português).
- [ ] Números de seguidores de 4/12 (atrasados) + 1º relatório semanal de métricas — incluir inscritos do YouTube.
- [ ] GitHub das notas: criar repositório separado (ex.: `relator-notas`); `agentes-relator` é só do bot.
- [ ] Corrigir no `CLAUDE.md` o mapa: bot roda no GitHub Actions; `bot-noticias/` do PC é cópia antiga.
- [ ] Esvaziar o token do Telegram em `bot-noticias/config.yaml` (cópia local, no OneDrive).
- [ ] Após 3 dias de leitura do X funcionando: desfazer o commit da versão paga.

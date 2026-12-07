"""
Notícias em tempo real do Relator: uma rodada feita para rodar a cada 1h
das 7h às 21h, todos os dias (agendador do Windows).

Em cada rodada:
  1. lê os feeds e pega só o que foi publicado nos últimos `50_minutos` e ainda não foi avaliado;
  2. pré-seleciona pelos temas, tira agendas/duplicadas e o que já foi enviado;
  3. a IA lê o texto, confirma o tema, descarta o que não serve, marca fatos já enviados hoje
     e escreve o efeito no bolso;
  4. envia cada notícia aprovada como uma mensagem, respeitando os limites por hora, por dia
     e por tema/empresa (contando também o resumo das 8h).

Uso:
    python tempo_real.py                    # uma rodada (fora do horário não faz nada)
    python tempo_real.py --dry-run          # mostra o que enviaria, não envia nem marca como visto
    python tempo_real.py --dry-run --sem-ia --ignorar-horario
"""

from __future__ import annotations

import argparse
import html
import json
import re
import sys
from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, time as dtime
from functools import partial

from comum import (PASTA, agora, avisar, carregar_config, configurar_log, credenciais_telegram, enviadas_hoje,
                   enviar_telegram, log, registrar_enviadas)
from noticias import (FalhaIA, avaliar_com_ia, baixar_texto, carregar_historico, chaves_grupo, coletar, e_agenda,
                      formatar_noticia, hora_local, validar_com_oficiais, ja_enviada, montar_palavras, normalizar, pre_selecionar,
                      remover_duplicadas, salvar_historico, selecionar, triar_com_ia, url_canonica)


def _hora(texto: str) -> dtime:
    h, m = str(texto).split(":")
    return dtime(int(h), int(m))


def carregar_vistos(caminho, ts_agora: float) -> dict[str, float]:
    try:
        dados = json.loads(caminho.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return {}
    return {k: v for k, v in dados.items() if v >= ts_agora - 3 * 86400}


def formatar(n) -> str:
    """Nota 7-10: gancho + legenda CLT/PJ; notas menores: uma linha (ver noticias.formatar_noticia)."""
    return formatar_noticia(n)


def main() -> int:
    ap = argparse.ArgumentParser(description="Relator: uma rodada de notícias em tempo real")
    ap.add_argument("--dry-run", action="store_true", help="mostra o que enviaria, sem enviar nem marcar como visto")
    ap.add_argument("--sem-ia", action="store_true", help="(com --dry-run) mostra só as candidatas")
    ap.add_argument("--ignorar-horario", action="store_true", help="roda fora da janela 7h-21h (para testes)")
    ap.add_argument("--janela-minutos", type=int, help="sobrescreve tempo_real.janela_minutos (para testes)")
    args = ap.parse_args()

    configurar_log("tempo_real.log")
    cfg = carregar_config()
    tr = cfg.get("tempo_real", {}) or {}
    rel = cfg.get("relatorio", {}) or {}
    agora_ = agora()
    ts_agora = agora_.timestamp()

    inicio, fim = _hora(tr.get("inicio", "07:00")), _hora(tr.get("fim", "21:00"))
    if not args.ignorar_horario and not (inicio <= agora_.time() <= fim):
        log.info("Fora do horário (%s-%s). Nada a fazer.", inicio.strftime("%H:%M"), fim.strftime("%H:%M"))
        return 0

    # limites do dia (contam também o resumo das 8h)
    hoje = enviadas_hoje()
    # 50 min, não 60: com rodadas de hora em hora, o envio da rodada anterior não pode contar nesta
    na_ultima_hora = sum(1 for e in hoje if e.get("ts", 0) >= ts_agora - 50 * 60)
    restante = min(int(tr.get("max_por_dia", 40)) - len(hoje), int(tr.get("max_por_hora", 6)) - na_ultima_hora)
    if restante <= 0 and not args.dry_run:
        log.info("Limite de envios atingido (hoje: %d, última hora: %d).", len(hoje), na_ultima_hora)
        return 0

    janela_min = args.janela_minutos or int(tr.get("janela_minutos", 90))
    rel_janela = {**rel, "janela_horas": janela_min / 60}
    palavras = montar_palavras(cfg.get("palavras"))
    trechos_agenda = [normalizar(t) for t in cfg.get("excluir_titulos", []) or []]

    caminho_vistos = PASTA / tr.get("arquivo_vistos", "vistos_tempo_real.json")
    vistos = carregar_vistos(caminho_vistos, ts_agora)
    caminho_hist = PASTA / rel.get("arquivo_historico", "historico_enviados.json")
    historico = carregar_historico(caminho_hist, int(rel.get("dias_historico", 7)), ts_agora)

    dominios = cfg.get("dominios_permitidos") or []
    noticias = [n for n in coletar(cfg.get("feeds", []), dominios) if n.publicado]  # sem data não dá para saber se é nova
    candidatas = pre_selecionar(noticias, palavras, rel_janela, ts_agora)
    candidatas = [n for n in candidatas
                  if url_canonica(n.link) not in vistos and not ja_enviada(n, historico) and not e_agenda(n, trechos_agenda)]
    candidatas = remover_duplicadas(candidatas, float(rel.get("similaridade_duplicada", 0.85)))
    candidatas = candidatas[: int(tr.get("max_candidatas", 15))]
    log.info("Novas candidatas nesta rodada: %d (janela de %d min)", len(candidatas), janela_min)
    if not candidatas:
        return 0

    descartadas_triagem = []
    if not args.sem_ia:
        aprovadas_triagem = triar_com_ia(candidatas, cfg, origem="tempo_real")
        descartadas_triagem = [n for n in candidatas if n not in aprovadas_triagem]
        candidatas = aprovadas_triagem
        if not candidatas:
            if not args.dry_run:  # cortadas na triagem não são reavaliadas
                for n in descartadas_triagem:
                    vistos[url_canonica(n.link)] = ts_agora
                caminho_vistos.write_text(json.dumps(vistos, ensure_ascii=False, indent=1), encoding="utf-8")
            return 0

    with ThreadPoolExecutor(max_workers=8) as pool:
        list(pool.map(partial(baixar_texto, dominios=dominios), candidatas))

    if args.sem_ia:
        if not args.dry_run:
            log.error("--sem-ia só pode ser usado com --dry-run.")
            return 2
        print()
        for i, n in enumerate(candidatas, 1):
            print(f"{i:2}. {n.fonte} · {hora_local(n.publicado)} · {n.titulo}")
        return 0

    try:
        avaliacoes = avaliar_com_ia(candidatas, cfg, ja_enviadas=[e["titulo"] for e in hoje],
                                    esforco=tr.get("esforco", "low"), origem="tempo_real")
    except FalhaIA as e:
        # não marca como visto: as candidatas voltam na próxima rodada
        avisar(cfg, f"Tempo real parado nesta rodada: {e}.", args.dry_run, chave="ia-tempo-real", intervalo_min=60)
        return 4

    uso = Counter(g for e in hoje for g in chaves_grupo(e.get("tema", ""), e.get("empresa", "")))
    aprovadas = selecionar(candidatas, avaliacoes, cfg, ts_agora,
                           maximo=max(restante, 0) if not args.dry_run else int(tr.get("max_por_hora", 6)),
                           min_rel=int(tr.get("min_relevancia", 6)), uso_inicial=uso,
                           min_rel_por_tema=tr.get("min_relevancia_por_tema"),
                           min_rel_linha=int(tr.get("min_relevancia_linha", 3)),
                           limitar_tema=bool(tr.get("limitar_por_tema", False)))
    aprovadas = validar_com_oficiais(aprovadas, noticias, cfg, ts_agora)

    if args.dry_run:
        print()
        if not aprovadas:
            print("(nenhuma notícia aprovada nesta rodada)")
        for n in aprovadas:
            texto = formatar(n)
            texto = re.sub(r'<a href="[^"]*">(.*?)</a>', r"\1", texto)
            print(re.sub(r"</?(b|i)>", "", texto), f"\n   (nota {n.relevancia}) {n.link}\n")
        return 0

    token, chat, _ = credenciais_telegram(cfg)
    if not token or not chat:
        log.error("Defina telegram.bot_token e telegram.chat_id no config.yaml.")
        return 2
    enviadas = []
    for n in aprovadas:
        try:
            enviar_telegram(token, chat, formatar(n))
            enviadas.append(n)
        except RuntimeError as e:
            log.error("Falha ao enviar '%s': %s", n.titulo, e)
            break

    # tudo que a IA avaliou nesta rodada fica marcado como visto (não é reavaliado),
    # menos as aprovadas que não saíram por falha no envio: essas voltam na próxima rodada
    nao_enviadas = {url_canonica(n.link) for n in aprovadas[len(enviadas):]}
    for n in candidatas + descartadas_triagem:
        if url_canonica(n.link) not in nao_enviadas:
            vistos[url_canonica(n.link)] = ts_agora
    caminho_vistos.write_text(json.dumps(vistos, ensure_ascii=False, indent=1), encoding="utf-8")
    if enviadas:
        registrar_enviadas([{"titulo": n.titulo, "tema": n.tema, "empresa": n.empresa, "ts": ts_agora,
                             "origem": "tempo_real"} for n in enviadas])
        salvar_historico(caminho_hist, historico, enviadas, ts_agora)
    log.info("Rodada concluída: %d avaliadas, %d enviadas.", len(candidatas), len(enviadas))
    return 0 if len(enviadas) == len(aprovadas) else 1


if __name__ == "__main__":
    sys.exit(main())

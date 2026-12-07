"""Partes compartilhadas pelos dois blocos: config, log, Telegram, calendário de pregão e estado."""

from __future__ import annotations

import html
import json
import logging
import os
import sys
import time
from datetime import date, datetime, timedelta
from pathlib import Path
from zoneinfo import ZoneInfo

import requests
import yaml

PASTA = Path(__file__).resolve().parent
FUSO = ZoneInfo("America/Sao_Paulo")  # horário de Brasília
LIMITE_TELEGRAM = 4096

log = logging.getLogger("relator")


# ---------------------------------------------------------------------------
# Config e log
# ---------------------------------------------------------------------------
def carregar_config(caminho: Path | str | None = None) -> dict:
    caminho = Path(caminho or PASTA / "config.yaml")
    with open(caminho, encoding="utf-8") as f:
        return yaml.safe_load(f) or {}


def configurar_log(nome_arquivo: str = "relatorio.log") -> None:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")  # acentos/emojis no console do Windows
    fmt = logging.Formatter("%(asctime)s %(levelname)-7s %(message)s", "%Y-%m-%d %H:%M:%S")
    log.setLevel(logging.INFO)
    for handler in (logging.StreamHandler(sys.stdout), logging.FileHandler(PASTA / nome_arquivo, encoding="utf-8")):
        handler.setFormatter(fmt)
        log.addHandler(handler)


def agora() -> datetime:
    return datetime.now(FUSO)


# ---------------------------------------------------------------------------
# Calendário de pregão da B3
# ---------------------------------------------------------------------------
def _pascoa(ano: int) -> date:
    """Domingo de Páscoa (algoritmo de Meeus/Jones/Butcher, calendário gregoriano)."""
    a, b, c = ano % 19, ano // 100, ano % 100
    d, e = b // 4, b % 4
    f = (b + 8) // 25
    g = (b - f + 1) // 3
    h = (19 * a + b - d - g + 15) % 30
    i, k = c // 4, c % 4
    l = (32 + 2 * e + 2 * i - h - k) % 7
    m = (a + 11 * h + 22 * l) // 451
    mes = (h + l - 7 * m + 114) // 31
    dia = (h + l - 7 * m + 114) % 31 + 1
    return date(ano, mes, dia)


def dias_sem_pregao(ano: int) -> set[date]:
    """Feriados nacionais + dias sem pregão da B3 (24/12 e 31/12)."""
    pascoa = _pascoa(ano)
    fixos = [(1, 1), (4, 21), (5, 1), (9, 7), (10, 12), (11, 2), (11, 15), (11, 20), (12, 24), (12, 25), (12, 31)]
    moveis = [
        pascoa - timedelta(days=48),  # segunda de Carnaval
        pascoa - timedelta(days=47),  # terça de Carnaval
        pascoa - timedelta(days=2),   # Sexta-feira Santa
        pascoa + timedelta(days=60),  # Corpus Christi
    ]
    return {date(ano, m, d) for m, d in fixos} | set(moveis)


def e_dia_de_pregao(dia: date, cfg: dict) -> bool:
    cal = cfg.get("calendario", {}) or {}
    extras_sem = {date.fromisoformat(str(d)) for d in cal.get("dias_sem_pregao_extra", []) or []}
    extras_com = {date.fromisoformat(str(d)) for d in cal.get("dias_com_pregao_extra", []) or []}
    if dia in extras_com:
        return True
    if dia.weekday() >= 5 or dia in extras_sem:
        return False
    return dia not in dias_sem_pregao(dia.year)


# ---------------------------------------------------------------------------
# Estado (evita enviar o mesmo resumo duas vezes no mesmo dia)
# ---------------------------------------------------------------------------
_ESTADO = PASTA / "estado_envios.json"
_ENVIADAS = PASTA / "enviadas_hoje.json"


def _ler_json(caminho: Path, padrao):
    try:
        return json.loads(caminho.read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return padrao


def ja_enviado(chave: str) -> bool:
    return chave in _ler_json(_ESTADO, {})


def marcar_enviado(chave: str) -> None:
    estado = _ler_json(_ESTADO, {})
    estado[chave] = agora().isoformat(timespec="seconds")
    limite = (agora() - timedelta(days=30)).isoformat()
    estado = {k: v for k, v in estado.items() if v >= limite}
    _ESTADO.write_text(json.dumps(estado, ensure_ascii=False, indent=1), encoding="utf-8")


ARQUIVO_CUSTOS = PASTA / "custos_ia.csv"
COLUNAS_CUSTOS = ["data_hora", "origem", "modelo", "tokens_entrada", "tokens_saida", "custo_usd"]


def registrar_custo(cfg: dict, origem: str, modelo: str, entrada: int, saida: int) -> float | None:
    """Anota o custo de uma chamada à IA em custos_ia.csv e devolve o valor em US$ (None se o preço for desconhecido)."""
    import csv

    precos = ((cfg.get("ia") or {}).get("precos_usd_por_milhao") or {}).get(modelo)
    custo = None
    if precos:
        custo = round(entrada / 1e6 * float(precos["entrada"]) + saida / 1e6 * float(precos["saida"]), 6)
    else:
        log.warning("Preço do modelo %s não está em ia.precos_usd_por_milhao; custo não calculado.", modelo)
    novo = not ARQUIVO_CUSTOS.exists()
    with open(ARQUIVO_CUSTOS, "a", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        if novo:
            w.writerow(COLUNAS_CUSTOS)
        w.writerow([agora().isoformat(timespec="seconds"), origem, modelo, entrada, saida,
                    "" if custo is None else f"{custo:.6f}"])
    return custo


def custo_do_dia() -> float:
    import csv

    hoje = agora().date().isoformat()
    try:
        with open(ARQUIVO_CUSTOS, encoding="utf-8") as f:
            return sum(float(r["custo_usd"] or 0) for r in csv.DictReader(f) if r["data_hora"].startswith(hoje))
    except OSError:
        return 0.0


def enviadas_hoje() -> list[dict]:
    """Notícias já enviadas hoje (resumo das 8h + tempo real): titulo, tema, empresa, ts."""
    dados = _ler_json(_ENVIADAS, {})
    return dados.get("itens", []) if dados.get("data") == agora().date().isoformat() else []


def registrar_enviadas(itens: list[dict]) -> None:
    hoje = agora().date().isoformat()
    atuais = enviadas_hoje()
    _ENVIADAS.write_text(json.dumps({"data": hoje, "itens": atuais + itens}, ensure_ascii=False, indent=1),
                         encoding="utf-8")


# ---------------------------------------------------------------------------
# Telegram
# ---------------------------------------------------------------------------
def credenciais_telegram(cfg: dict) -> tuple[str, str, str]:
    tg = cfg.get("telegram", {}) or {}
    token = os.environ.get("TELEGRAM_BOT_TOKEN") or tg.get("bot_token") or ""
    chat = str(os.environ.get("TELEGRAM_CHAT_ID") or tg.get("chat_id") or "")
    alertas = str(tg.get("chat_id_alertas") or chat)
    return token, chat, alertas


def enviar_telegram(token: str, chat_id: str, texto: str, tentativas: int = 3) -> None:
    url = f"https://api.telegram.org/bot{token}/sendMessage"
    payload = {"chat_id": chat_id, "text": texto, "parse_mode": "HTML", "link_preview_options": {"is_disabled": True}}
    for tentativa in range(1, tentativas + 1):
        try:
            resp = requests.post(url, json=payload, timeout=20)
            dados = resp.json()
            if resp.ok and dados.get("ok"):
                return
            if resp.status_code == 429:
                if tentativa == tentativas:
                    raise RuntimeError(f"Telegram recusou (429): limite de envios, {tentativas} tentativas sem sucesso")
                time.sleep(int(dados.get("parameters", {}).get("retry_after", 5)))
                continue
            raise RuntimeError(f"Telegram recusou ({resp.status_code}): {dados.get('description')}")
        except (requests.RequestException, ValueError) as e:
            if tentativa == tentativas:
                # só o tipo do erro: a mensagem do requests traz a URL, que contém o token do bot
                raise RuntimeError(f"Falha ao contatar o Telegram ({type(e).__name__})") from None
            time.sleep(2 * tentativa)


def dividir_mensagem(cabecalho: str, blocos: list[str]) -> list[str]:
    mensagens, atual = [], cabecalho
    for b in blocos:
        if len(atual) + 2 + len(b) > LIMITE_TELEGRAM:
            mensagens.append(atual)
            atual = b
        else:
            atual += "\n\n" + b
    mensagens.append(atual)
    return mensagens


def avisar(cfg: dict, texto: str, dry_run: bool, chave: str | None = None, intervalo_min: int = 60) -> None:
    """Aviso interno (dado faltando, falha de fonte...). Vai para telegram.chat_id_alertas.

    Com `chave`, o mesmo aviso é enviado no máximo uma vez a cada `intervalo_min` minutos
    (evita repetir o mesmo alerta a cada rodada do tempo real).
    """
    log.warning("AVISO: %s", texto)
    if dry_run:
        return
    if chave:
        estado = _ler_json(_ESTADO, {})
        ultimo = estado.get(f"aviso-{chave}")
        if ultimo and datetime.fromisoformat(ultimo) > agora() - timedelta(minutes=intervalo_min):
            return
        marcar_enviado(f"aviso-{chave}")
    token, _, alertas = credenciais_telegram(cfg)
    if token and alertas:
        try:
            enviar_telegram(token, alertas, f"⚠️ <b>Aviso interno do bot</b>\n{html.escape(texto)}")
        except RuntimeError as e:
            log.error("Não consegui enviar o aviso: %s", e)

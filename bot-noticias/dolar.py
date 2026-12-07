"""
Bloco 1: resumos do dólar a partir da PTAX do Banco Central (dados abertos, licença ODbL).

    python dolar.py abertura              # boletim de abertura da PTAX (consulta entre 10h e 10h10)
    python dolar.py fechamento            # PTAX de fechamento (consulta entre 13h e 13h10)
    python dolar.py abertura --dry-run    # só mostra, não envia
    python dolar.py fechamento --data 2026-11-10 --dry-run

Regras: só roda em dia de pregão; nunca inventa valores. Se o boletim do dia ou
a PTAX anterior faltar, avisa (chat de alertas) e NÃO envia o resumo.
"""

from __future__ import annotations

import argparse
import sys
import time
from datetime import date, datetime, timedelta

import requests

from comum import (agora, avisar, carregar_config, configurar_log, credenciais_telegram, e_dia_de_pregao,
                   enviar_telegram, ja_enviado, log, marcar_enviado)

API = "https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata"
BOLETIM = {"abertura": "Abertura", "fechamento": "Fechamento PTAX"}
TITULO = {"abertura": "abertura", "fechamento": "fechamento"}


class DadoIndisponivel(Exception):
    pass


def _consultar(recurso: str, params: dict) -> list[dict]:
    resp = requests.get(f"{API}/{recurso}", params={**params, "$format": "json"}, timeout=20)
    resp.raise_for_status()
    return resp.json().get("value", [])


def boletim_do_dia(dia: date, tipo: str) -> dict:
    itens = _consultar(
        "CotacaoMoedaDia(moeda=@moeda,dataCotacao=@dataCotacao)",
        {"@moeda": "'USD'", "@dataCotacao": f"'{dia:%m-%d-%Y}'"},
    )
    achados = [i for i in itens if i.get("tipoBoletim") == tipo]
    if not achados:
        raise DadoIndisponivel(f"boletim '{tipo}' da PTAX de {dia:%d/%m/%Y} ainda não foi publicado pelo Banco Central")
    return achados[-1]


def fechamento_anterior(dia: date) -> dict:
    itens = _consultar(
        "CotacaoDolarPeriodo(dataInicial=@dataInicial,dataFinalCotacao=@dataFinalCotacao)",
        {"@dataInicial": f"'{dia - timedelta(days=12):%m-%d-%Y}'", "@dataFinalCotacao": f"'{dia - timedelta(days=1):%m-%d-%Y}'"},
    )
    if not itens:
        raise DadoIndisponivel(f"PTAX de fechamento do dia útil anterior a {dia:%d/%m/%Y} não encontrada")
    return itens[-1]


def _valor(item: dict, campo: str) -> float:
    v = item.get(campo)
    if not isinstance(v, (int, float)) or v <= 0:
        raise DadoIndisponivel(f"campo '{campo}' ausente ou inválido na resposta do Banco Central")
    return float(v)


def _br(valor: float, casas: int = 4) -> str:
    return f"{valor:,.{casas}f}".replace(",", "X").replace(".", ",").replace("X", ".")


def montar_mensagem(momento: str, dia: date, atual: dict, anterior: dict) -> str:
    venda, compra = _valor(atual, "cotacaoVenda"), _valor(atual, "cotacaoCompra")
    venda_ant = _valor(anterior, "cotacaoVenda")
    hora = datetime.fromisoformat(atual["dataHoraCotacao"][:19]).strftime("%H:%M")
    data_ant = datetime.fromisoformat(anterior["dataHoraCotacao"][:19]).strftime("%d/%m")
    variacao = (venda / venda_ant - 1) * 100
    seta = "▲" if variacao > 0 else "▼" if variacao < 0 else "="
    return (
        f"💵 <b>Dólar — {TITULO[momento]} (PTAX)</b> · {dia:%d/%m/%Y}\n"
        f"Venda: <b>R$ {_br(venda)}</b>  {seta} {'+' if variacao > 0 else ''}{_br(variacao, 2)}% "
        f"sobre a PTAX de fechamento de {data_ant} (R$ {_br(venda_ant)})\n"
        f"Compra: R$ {_br(compra)}\n"
        f"<i>Fonte: Banco Central do Brasil — PTAX, boletim de {TITULO[momento]} das {hora}. "
        f"Dados abertos, licença ODbL.</i>"
    )


def main() -> int:
    ap = argparse.ArgumentParser(description="Resumo do dólar (PTAX/Banco Central) para o Telegram")
    ap.add_argument("momento", choices=["abertura", "fechamento"])
    ap.add_argument("--data", help="data AAAA-MM-DD (padrão: hoje, horário de Brasília)")
    ap.add_argument("--dry-run", action="store_true", help="mostra a mensagem sem enviar")
    ap.add_argument("--esperar-minutos", type=int, help="tempo máximo esperando o boletim sair (padrão: config)")
    ap.add_argument("--forcar", action="store_true", help="envia mesmo se já tiver enviado hoje")
    args = ap.parse_args()

    configurar_log()
    cfg = carregar_config()
    dia = date.fromisoformat(args.data) if args.data else agora().date()
    chave = f"dolar-{args.momento}-{dia.isoformat()}"

    if not e_dia_de_pregao(dia, cfg):
        log.info("%s não é dia de pregão. Nada a fazer.", dia.strftime("%d/%m/%Y"))
        return 0
    if ja_enviado(chave) and not args.forcar and not args.dry_run:
        log.info("Resumo %s já enviado hoje.", chave)
        return 0

    esperar = args.esperar_minutos if args.esperar_minutos is not None else int((cfg.get("dolar") or {}).get("esperar_minutos", 20))
    limite = time.monotonic() + esperar * 60
    while True:
        try:
            atual = boletim_do_dia(dia, BOLETIM[args.momento])
            anterior = fechamento_anterior(dia)
            mensagem = montar_mensagem(args.momento, dia, atual, anterior)
            break
        except (DadoIndisponivel, requests.RequestException, ValueError, KeyError) as e:
            if time.monotonic() >= limite:
                avisar(cfg, f"Resumo do dólar ({args.momento}, {dia:%d/%m/%Y}) NÃO enviado: {e}.", args.dry_run)
                return 3
            log.info("Ainda sem dado (%s). Nova tentativa em 2 min.", e)
            time.sleep(120)

    if args.dry_run:
        print("\n" + mensagem)
        return 0

    token, chat, _ = credenciais_telegram(cfg)
    if not token or not chat:
        log.error("Defina telegram.bot_token e telegram.chat_id no config.yaml.")
        return 2
    try:
        enviar_telegram(token, chat, mensagem)
    except RuntimeError as e:
        log.error("%s", e)
        return 1
    marcar_enviado(chave)
    log.info("Resumo do dólar (%s) enviado.", args.momento)
    return 0


if __name__ == "__main__":
    sys.exit(main())

"""
Resumo do gasto com a IA (lê custos_ia.csv, preenchido a cada chamada do bot).

    python custos.py            # últimos 14 dias + mês atual + projeção
    python custos.py --dias 30
"""

from __future__ import annotations

import argparse
import csv
import sys
from collections import defaultdict
from datetime import timedelta

from comum import ARQUIVO_CUSTOS, agora


def main() -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser(description="Resumo do gasto com a IA")
    ap.add_argument("--dias", type=int, default=14, help="quantos dias mostrar (padrão 14)")
    args = ap.parse_args()

    if not ARQUIVO_CUSTOS.exists():
        print("Ainda não há custos registrados (custos_ia.csv não existe).")
        return 0

    por_dia: dict[str, dict] = defaultdict(lambda: {"chamadas": 0, "custo": 0.0, "resumo": 0.0, "tempo_real": 0.0,
                                                    "entrada": 0, "saida": 0, "sem_preco": 0})
    with open(ARQUIVO_CUSTOS, encoding="utf-8") as f:
        for r in csv.DictReader(f):
            d = por_dia[r["data_hora"][:10]]
            d["chamadas"] += 1
            d["entrada"] += int(r["tokens_entrada"])
            d["saida"] += int(r["tokens_saida"])
            if r["custo_usd"]:
                valor = float(r["custo_usd"])
                d["custo"] += valor
                d["resumo" if r["origem"].startswith("resumo") else "tempo_real"] += valor  # inclui a triagem
            else:
                d["sem_preco"] += 1

    hoje = agora().date()
    print(f"{'Dia':<12}{'Chamadas':>9}{'Tokens entrada':>16}{'Tokens saída':>14}"
          f"{'Resumo 8h':>12}{'Tempo real':>12}{'Total US$':>11}")
    for i in range(args.dias - 1, -1, -1):
        dia = (hoje - timedelta(days=i)).isoformat()
        d = por_dia.get(dia)
        if not d:
            continue
        aviso = f"  ({d['sem_preco']} sem preço)" if d["sem_preco"] else ""
        print(f"{dia:<12}{d['chamadas']:>9}{d['entrada']:>16,}{d['saida']:>14,}"
              f"{d['resumo']:>12.4f}{d['tempo_real']:>12.4f}{d['custo']:>11.4f}{aviso}")

    mes = hoje.strftime("%Y-%m")
    dias_mes = {k: v for k, v in por_dia.items() if k.startswith(mes)}
    total_mes = sum(v["custo"] for v in dias_mes.values())
    print(f"\nTotal do mês ({hoje:%m/%Y}): US$ {total_mes:.2f} em {len(dias_mes)} dia(s) com uso")

    # média só de dias completos (sem hoje), para a projeção não ficar distorcida
    completos = [v["custo"] for k, v in por_dia.items() if k < hoje.isoformat()][-7:]
    if completos:
        media = sum(completos) / len(completos)
        print(f"Média dos últimos {len(completos)} dia(s) completos: US$ {media:.2f}/dia "
              f"-> projeção de 30 dias: US$ {media * 30:.2f}")
    else:
        print("Projeção: precisa de pelo menos 1 dia completo de uso.")
    print("Obs.: valores calculados com os preços em ia.precos_usd_por_milhao (config.yaml). "
          "O valor oficial é o da fatura no console da Anthropic.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

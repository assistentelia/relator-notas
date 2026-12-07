r"""Junta as duas gravações numa narração só e gera as palavras com tempo final (para a legenda).

Uso: ..\.venv-whisper\Scripts\python.exe -I montar-audio.py
Saídas: assets/narracao.m4a e legenda.json
"""
import json
import subprocess
from pathlib import Path

A = Path("audio")
# Cortes (s) em cada gravação: tira o silêncio do começo e o barulho do fim
P1_INI, P1_FIM = 1.9, 48.6     # gravacao-29: "Sua nota..." até "...mesmo carrinho."
P2_INI, P2_FIM = 0.4, 16.9     # gravacao-35: "Se você tem negócio..." até "Comenta!"
PAUSA = 0.25                   # respiro entre as duas partes
P2_OFF = (P1_FIM - P1_INI) + PAUSA  # onde a parte 2 começa no áudio final

subprocess.run([
    "ffmpeg", "-v", "error", "-y",
    "-i", str(A / "gravacao-29.m4a"), "-i", str(A / "gravacao-35.m4a"),
    "-filter_complex",
    f"[0:a]atrim={P1_INI}:{P1_FIM},asetpts=N/SR/TB,afade=t=out:st={P1_FIM - P1_INI - 0.08}:d=0.08[a];"
    f"[1:a]atrim={P2_INI}:{P2_FIM},asetpts=N/SR/TB,afade=t=in:d=0.05,adelay={int(PAUSA * 1000)}:all=1[b];"
    "[a][b]concat=n=2:v=0:a=1,highpass=f=80,loudnorm=I=-16:TP=-1.5:LRA=11[o]",
    "-map", "[o]", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", "assets/narracao.m4a",
], check=True)

# Palavras: Whisper da gravação 29 (com o trecho 21,5–28,5 s retranscrito, que tinha palavras perdidas) + 35
w29 = json.loads((A / "gravacao-29.palavras.json").read_text(encoding="utf-8"))
tre = json.loads((A / "trecho.json").read_text(encoding="utf-8"))
w35 = json.loads((A / "gravacao-35.palavras.json").read_text(encoding="utf-8"))
for w in tre:
    w["inicio"] += 21.5; w["fim"] += 21.5
p1 = [w for w in w29 if w["inicio"] < 22.5] + [w for w in tre if 22.5 <= w["inicio"] < 28.0] + \
     [w for w in w29 if w["inicio"] >= 28.0]

def mover(ws, ini, off):
    return [{"palavra": w["palavra"], "inicio": round(w["inicio"] - ini + off, 3),
             "fim": round(w["fim"] - ini + off, 3)} for w in ws]

todas = mover(p1, P1_INI, 0) + mover(w35, P2_INI, P2_OFF)

# Junta os pedaços que o Whisper separa ("R", "$", "100" -> "R$ 100"; "4", ",63%" -> "4,63%")
junto = []
for w in todas:
    t = w["palavra"]
    if junto and (t == "$" or t.startswith(",") or t.startswith(".") or t.startswith("-")):
        junto[-1]["palavra"] += t; junto[-1]["fim"] = w["fim"]; continue
    if junto and junto[-1]["palavra"].endswith("R$") and t[0].isdigit():
        junto[-1]["palavra"] += " " + t; junto[-1]["fim"] = w["fim"]; continue
    junto.append(dict(w))

# Correções do que o Whisper ouviu errado (o roteiro é a referência)
FIX = {"R$ 4,5,": "4,5%,", "SLT": "CLT", "preste": "preço", "PCA.": "IPCA.", "R$ 3.139": "R$ 3.139",
       "mil,": "mil,", "-prima,": "-prima,", "4,63?": "4,63%?"}
saida = []
for i, w in enumerate(junto):
    p = FIX.get(w["palavra"], w["palavra"])
    if p == "e" and i + 1 < len(junto) and junto[i + 1]["palavra"] == "PCA.":
        continue  # "e PCA" = "IPCA"
    if p == "e" and i > 0 and junto[i - 1]["palavra"] == "parado":
        p = "é"
    if p == "R$ 3" and i + 1 < len(junto) and junto[i + 1]["palavra"] == "mil,":
        pass
    saida.append({**w, "palavra": p})

Path("legenda.json").write_text(json.dumps(saida, ensure_ascii=False, indent=1), encoding="utf-8")
dur = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                      "assets/narracao.m4a"], capture_output=True, text=True).stdout.strip()
print("narracao", dur, "s;", len(saida), "palavras; parte 2 começa em", round(P2_OFF, 2))
print(" ".join(f"{w['palavra']}@{w['inicio']:.1f}" for w in saida))

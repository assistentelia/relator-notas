"""Transcreve uma narração com tempo por palavra (faster-whisper, modelo small).

Uso (PowerShell, na pasta social-media/video):
  .\.venv-whisper\Scripts\python.exe -I transcrever.py <audio> [saida.json]

Gera um JSON com [{"palavra", "inicio", "fim"}, ...] em segundos, usado para sincronizar
as cenas e as legendas. Se a saída for omitida, grava <audio>.palavras.json ao lado do áudio.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel


def main() -> None:
    audio = Path(sys.argv[1])
    saida = Path(sys.argv[2]) if len(sys.argv) > 2 else audio.with_suffix(".palavras.json")

    # ffmpeg converte qualquer formato (mp3, m4a, wav) para mono 16 kHz, como o Whisper espera
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(audio), "-f", "s16le", "-ac", "1", "-ar", "16000", "-"],
        capture_output=True, check=True,
    ).stdout
    sinal = np.frombuffer(raw, np.int16).astype(np.float32) / 32768

    modelo = WhisperModel("small", device="cpu", compute_type="int8")
    segmentos, _ = modelo.transcribe(sinal, language="pt", word_timestamps=True)

    palavras = [
        {"palavra": w.word.strip(), "inicio": round(w.start, 3), "fim": round(w.end, 3)}
        for s in segmentos for w in s.words
    ]
    saida.write_text(json.dumps(palavras, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"{len(palavras)} palavras, {palavras[-1]['fim']:.1f} s -> {saida}")


if __name__ == "__main__":
    main()

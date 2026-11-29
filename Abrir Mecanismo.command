#!/bin/zsh
# Dois cliques no Finder: liga o servidor e abre o mecanismo no navegador.
# Para desligar, feche esta janela do Terminal ou aperte Ctrl + C.
cd "$(dirname "$0")"
if [ ! -x .venv/bin/python ]; then
  echo "Preparando o ambiente pela primeira vez…"
  python3 -m venv .venv && .venv/bin/pip install -q -r requirements.txt
fi
if lsof -ti tcp:5050 >/dev/null; then
  echo "A porta 5050 já está em uso; abrindo o que já está rodando."
  open http://localhost:5050
  exit 0
fi
(sleep 2; open http://localhost:5050) &
echo "Mecanismo de Anticítera em http://localhost:5050 (Ctrl + C para parar)"
exec .venv/bin/python app.py

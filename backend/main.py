"""Ponto de entrada: liga o servidor da API.

Como rodar (dentro de backend/, com o venv ativado):
    python main.py

(Parecido com "node server.js": este arquivo só liga o servidor;
o app em si é criado em app/main.py.)
"""

import uvicorn

# Só roda quando o arquivo é executado direto (python main.py),
# não quando é importado por outro arquivo
if __name__ == "__main__":
    # reload=True reinicia o servidor sozinho ao salvar arquivos (como o nodemon)
    uvicorn.run("app.main:app", host="127.0.0.1", port=8000, reload=True)

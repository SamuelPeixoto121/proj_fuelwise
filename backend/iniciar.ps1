# Inicia a API em modo de desenvolvimento (reinicia sozinha ao salvar arquivos).
# Não precisa ativar o venv: usa direto o Python de dentro dele.
#
# Como usar (de qualquer pasta do projeto):
#     .\backend\iniciar.ps1      (a partir da raiz)
#     .\iniciar.ps1              (de dentro de backend/)

# Garante que o comando rode dentro de backend/, onde fica a pasta app/
Set-Location $PSScriptRoot

$python = Join-Path $PSScriptRoot "venv\Scripts\python.exe"
if (-not (Test-Path $python)) {
    Write-Host "venv não encontrado. Crie com: py -m venv venv; .\venv\Scripts\pip install -r requirements.txt" -ForegroundColor Red
    exit 1
}

Write-Host "API em http://localhost:8000  |  Documentação em http://localhost:8000/docs" -ForegroundColor Cyan
& $python -m uvicorn app.main:app --reload

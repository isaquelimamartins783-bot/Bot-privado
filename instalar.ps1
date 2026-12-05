# Instala o receptor: pede os dados, testa a conexao e liga junto com o Windows.
$ErrorActionPreference = 'Stop'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$pasta = Split-Path -Parent $MyInvocation.MyCommand.Path
$cfgArq = Join-Path $pasta 'config.json'
$script = Join-Path $pasta 'ReceberArquivos.ps1'

Write-Host ''
Write-Host '=== Bot da Igreja - instalar no computador ===' -ForegroundColor Cyan

if (-not (Test-Path $cfgArq)) {
    Write-Host 'Endereco do servidor do bot (ex: http://123.45.67.89:25565):'
    $url = (Read-Host 'Endereco').Trim().TrimEnd('/')
    $token = (Read-Host 'Senha da API (API_TOKEN)').Trim()
    @{ url = $url; token = $token; intervaloMinutos = 5 } | ConvertTo-Json | Set-Content -Path $cfgArq -Encoding UTF8
} else {
    Write-Host 'Usando o config.json que ja existe.'
}

$cfg = Get-Content $cfgArq -Raw -Encoding UTF8 | ConvertFrom-Json
try {
    $r = Invoke-RestMethod -Uri ("{0}/pendentes" -f ([string]$cfg.url).TrimEnd('/')) -Headers @{ Authorization = "Bearer $($cfg.token)" } -TimeoutSec 20
    Write-Host ("Conexao OK. Arquivos esperando agora: {0}" -f @($r.arquivos).Count) -ForegroundColor Green
} catch {
    Write-Host 'AVISO: nao consegui conectar agora. Confira o endereco e a senha no config.json.' -ForegroundColor Yellow
    Write-Host $_.Exception.Message
}

$argumento = '-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File "' + $script + '"'
$feito = $false
try {
    $acao = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument $argumento
    $gatilho = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
    $conf = New-ScheduledTaskSettingsSet -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries -StartWhenAvailable -ExecutionTimeLimit ([TimeSpan]::Zero)
    Register-ScheduledTask -TaskName 'BotIgrejaReceber' -Action $acao -Trigger $gatilho -Settings $conf -Force | Out-Null
    Write-Host 'Agendador de Tarefas: tarefa "BotIgrejaReceber" criada (abre ao entrar no Windows).' -ForegroundColor Green
    $feito = $true
} catch {
    Write-Host 'Nao consegui usar o Agendador de Tarefas (sem permissao). Vou usar a pasta Inicializar.' -ForegroundColor Yellow
}

if (-not $feito) {
    $ws = New-Object -ComObject WScript.Shell
    $atalho = $ws.CreateShortcut((Join-Path ([Environment]::GetFolderPath('Startup')) 'BotIgrejaReceber.lnk'))
    $atalho.TargetPath = 'powershell.exe'
    $atalho.Arguments = $argumento
    $atalho.WindowStyle = 7
    $atalho.Save()
    Write-Host 'Atalho criado na pasta Inicializar do Windows.' -ForegroundColor Green
}

# abre agora, sem esperar reiniciar
Start-Process powershell.exe -ArgumentList $argumento -WindowStyle Hidden
Write-Host ''
Write-Host 'Pronto! Procure o icone do Bot da Igreja perto do relogio (seta ^ dos icones ocultos).' -ForegroundColor Cyan
Write-Host 'Dica: arraste o icone para a barra para ele ficar sempre visivel.'

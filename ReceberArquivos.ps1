# Bot da Igreja - receptor de arquivos (icone na bandeja do Windows)
$ErrorActionPreference = 'Continue'
$ProgressPreference = 'SilentlyContinue'
Add-Type -AssemblyName System.Windows.Forms
Add-Type -AssemblyName System.Drawing
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$pasta = Split-Path -Parent $MyInvocation.MyCommand.Path
$logArq = Join-Path $pasta 'log.txt'
function Log($msg) {
    try {
        if ((Test-Path $logArq) -and ((Get-Item $logArq).Length -gt 500KB)) { Remove-Item $logArq -Force }
        Add-Content -Path $logArq -Value ("{0}  {1}" -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $msg)
    } catch {}
}

# so uma copia aberta por vez
$novo = $false
$mutex = New-Object System.Threading.Mutex($true, 'Local\BotIgrejaReceber', [ref]$novo)
if (-not $novo) { exit }

$cfgArq = Join-Path $pasta 'config.json'
if (-not (Test-Path $cfgArq)) {
    [System.Windows.Forms.MessageBox]::Show("Nao achei o config.json. Rode o INSTALAR-PC.bat primeiro.", "Bot da Igreja") | Out-Null
    exit
}
$cfg = Get-Content $cfgArq -Raw -Encoding UTF8 | ConvertFrom-Json
$base = ([string]$cfg.url).TrimEnd('/')
$headers = @{ Authorization = "Bearer $($cfg.token)" }
$destino = [Environment]::GetFolderPath('Desktop')
$minutos = 5
if ($cfg.intervaloMinutos) { $minutos = [int]$cfg.intervaloMinutos }
$script:ocupado = $false

$icone = New-Object System.Windows.Forms.NotifyIcon
$icone.Icon = [System.Drawing.SystemIcons]::Information
$icone.Text = 'Bot da Igreja'
$icone.Visible = $true

function Notificar($texto) {
    $icone.BalloonTipTitle = 'Bot da Igreja'
    $icone.BalloonTipText = $texto
    $icone.BalloonTipIcon = [System.Windows.Forms.ToolTipIcon]::Info
    $icone.ShowBalloonTip(6000)
}

function Nome-Seguro($nome) {
    $limpo = ($nome -replace '[\\/:*?"<>|]', '_').Trim()
    if ([string]::IsNullOrWhiteSpace($limpo)) { $limpo = 'arquivo' }
    return $limpo
}

function Caminho-Livre($pastaDestino, $nome) {
    $alvo = Join-Path $pastaDestino $nome
    if (-not (Test-Path -LiteralPath $alvo)) { return $alvo }
    $sem = [System.IO.Path]::GetFileNameWithoutExtension($nome)
    $ext = [System.IO.Path]::GetExtension($nome)
    $i = 1
    do {
        $alvo = Join-Path $pastaDestino ("{0} ({1}){2}" -f $sem, $i, $ext)
        $i++
    } while (Test-Path -LiteralPath $alvo)
    return $alvo
}

function Baixar-Tudo($manual) {
    if ($script:ocupado) { return }
    $script:ocupado = $true
    try {
        $resp = Invoke-RestMethod -Uri "$base/pendentes" -Headers $headers -TimeoutSec 30
        $lista = @($resp.arquivos)
        if ($lista.Count -eq 0) {
            if ($manual) { Notificar 'Nenhum arquivo novo.' }
            return
        }
        $ok = @()
        foreach ($a in $lista) {
            try {
                $final = Caminho-Livre $destino (Nome-Seguro ([string]$a.nome))
                $tmp = $final + '.baixando'
                Invoke-WebRequest -Uri "$base/arquivo/$($a.id)" -Headers $headers -OutFile $tmp -UseBasicParsing -TimeoutSec 900
                Move-Item -LiteralPath $tmp -Destination $final -Force
                $ok += [string]$a.id
                Log "baixado: $final"
            } catch {
                Log "erro ao baixar $($a.nome): $($_.Exception.Message)"
            }
        }
        if ($ok.Count -gt 0) {
            $corpo = @{ ids = $ok } | ConvertTo-Json -Compress
            Invoke-RestMethod -Uri "$base/confirmar" -Method Post -Headers $headers -ContentType 'application/json' -Body $corpo -TimeoutSec 30 | Out-Null
            Notificar ("{0} arquivo(s) salvo(s) na Area de Trabalho." -f $ok.Count)
        }
    } catch {
        Log "erro de conexao: $($_.Exception.Message)"
        if ($manual) { Notificar 'Nao consegui falar com o servidor do bot.' }
    } finally {
        $script:ocupado = $false
    }
}

# menu do icone (botao direito)
$menu = New-Object System.Windows.Forms.ContextMenuStrip
$itemBaixar = $menu.Items.Add('Baixar agora')
$itemAbrir = $menu.Items.Add('Abrir Area de Trabalho')
$itemLog = $menu.Items.Add('Ver registro (log)')
$menu.Items.Add('-') | Out-Null
$itemSair = $menu.Items.Add('Sair')
$icone.ContextMenuStrip = $menu

$itemBaixar.add_Click({ Baixar-Tudo $true })
$itemAbrir.add_Click({ Start-Process explorer.exe $destino })
$itemLog.add_Click({ if (Test-Path $logArq) { Start-Process notepad.exe $logArq } else { Notificar 'Ainda nao ha registro.' } })
$icone.add_DoubleClick({ Baixar-Tudo $true })

$timer = New-Object System.Windows.Forms.Timer
$timer.Interval = $minutos * 60 * 1000
$timer.add_Tick({ Baixar-Tudo $false })
$timer.Start()

# primeira checagem logo depois de ligar (espera a internet subir)
$inicio = New-Object System.Windows.Forms.Timer
$inicio.Interval = 20000
$inicio.add_Tick({ $inicio.Stop(); Baixar-Tudo $false })
$inicio.Start()

$itemSair.add_Click({
    $timer.Stop()
    $icone.Visible = $false
    $icone.Dispose()
    [System.Windows.Forms.Application]::Exit()
})

Log 'iniciado'
[System.Windows.Forms.Application]::Run()
try { $mutex.ReleaseMutex() } catch {}

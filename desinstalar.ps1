# Remove o receptor (nao apaga os arquivos ja baixados).
try { Unregister-ScheduledTask -TaskName 'BotIgrejaReceber' -Confirm:$false -ErrorAction Stop; Write-Host 'Tarefa removida.' } catch { Write-Host 'Nenhuma tarefa agendada encontrada.' }
$atalho = Join-Path ([Environment]::GetFolderPath('Startup')) 'BotIgrejaReceber.lnk'
if (Test-Path $atalho) { Remove-Item $atalho -Force; Write-Host 'Atalho da pasta Inicializar removido.' }
Get-CimInstance Win32_Process -Filter "Name='powershell.exe'" | Where-Object { $_.CommandLine -like '*ReceberArquivos.ps1*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }
Write-Host 'Pronto. Para limpar tudo, apague esta pasta.'

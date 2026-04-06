$ErrorActionPreference = 'SilentlyContinue'

$repoRoot = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$backendPathFragment = 'backend\DispenserApi'
$frontendPathFragment = 'frontend\dispenser-ui'

# Para o mock dispenser.
Get-CimInstance Win32_Process |
  Where-Object { $_.CommandLine -like '*mock-dispenser.ps1*' } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force }

# Para processos do backend iniciados por script (dotnet run no caminho do backend).
Get-CimInstance Win32_Process |
  Where-Object {
    $_.CommandLine -like '*dotnet run*' -and
    $_.CommandLine -like "*$backendPathFragment*"
  } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force }

# Para processos do frontend iniciados por script (vite dev server no caminho do frontend).
Get-CimInstance Win32_Process |
  Where-Object {
    ($_.Name -like 'node.exe' -or $_.Name -like 'powershell.exe') -and
    $_.CommandLine -like '*vite*' -and
    $_.CommandLine -like "*$frontendPathFragment*"
  } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force }

Write-Host 'Processos do ambiente local foram encerrados (quando encontrados).'

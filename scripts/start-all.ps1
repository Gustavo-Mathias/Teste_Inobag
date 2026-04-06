$ErrorActionPreference = 'Stop'

$repoRoot     = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$backendPath  = Join-Path $repoRoot 'backend\DispenserApi'
$frontendPath = Join-Path $repoRoot 'frontend\dispenser-ui'
$mockWsScript = Join-Path $repoRoot 'scripts\mock-websocket.js'
$mockHttpScript = Join-Path $repoRoot 'scripts\mock-dispenser.ps1'
$stopWsScript   = Join-Path $repoRoot 'scripts\stop-mock-websocket.ps1'
$stopHttpScript = Join-Path $repoRoot 'scripts\stop-mock-dispenser.ps1'

Write-Host 'Parando processos mock antigos (se existirem)...'
if (Test-Path $stopWsScript)   { & powershell -ExecutionPolicy Bypass -File $stopWsScript   }
if (Test-Path $stopHttpScript) { & powershell -ExecutionPolicy Bypass -File $stopHttpScript }

# 1. Servidor WebSocket mock (deve subir antes do frontend para que a UI conecte imediatamente)
Write-Host 'Iniciando servidor WebSocket mock em ws://localhost:9001 ...'
$wsCmd = "node `"$mockWsScript`""
Start-Process -FilePath powershell.exe `
  -ArgumentList '-NoExit', '-Command', $wsCmd

# 2. Mock HTTP do dispenser
Write-Host 'Iniciando mock dispenser HTTP em http://localhost:8083 ...'
$httpArgs = "-NoProfile -ExecutionPolicy Bypass -File `"$mockHttpScript`""
Start-Process -FilePath powershell.exe -ArgumentList $httpArgs -WindowStyle Hidden

# 3. Backend .NET
Write-Host 'Iniciando backend (.NET) com launch profile DispenserApi...'
$backendCmd = "Set-Location `"$backendPath`"; dotnet run --launch-profile DispenserApi"
Start-Process -FilePath powershell.exe -ArgumentList '-NoExit', '-Command', $backendCmd

# 4. Frontend Vite (último — depende do WS e do backend já estarem disponíveis)
Write-Host 'Iniciando frontend (Vite)...'
$frontendCmd = "Set-Location `"$frontendPath`"; npm run dev"
Start-Process -FilePath powershell.exe -ArgumentList '-NoExit', '-Command', $frontendCmd

Write-Host ''
Write-Host 'Ambiente iniciado.'
Write-Host '  Frontend:       http://localhost:5173'
Write-Host '  API:            https://localhost:49174  /  http://localhost:49175'
Write-Host '  Mock dispenser: http://localhost:8083'
Write-Host '  Mock WebSocket: ws://localhost:9001'

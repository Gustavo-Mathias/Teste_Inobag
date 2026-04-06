Get-CimInstance Win32_Process |
  Where-Object { $_.CommandLine -like '*mock-websocket.js*' } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force }

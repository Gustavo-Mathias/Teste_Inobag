Get-CimInstance Win32_Process |
  Where-Object { $_.CommandLine -like '*mock-dispenser.ps1*' } |
  ForEach-Object { Stop-Process -Id $_.ProcessId -Force }

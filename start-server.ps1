# Start local server for Ankur Dhatwalia portfolio
Write-Host "Starting local server for Ankur Dhatwalia portfolio..." -ForegroundColor Green
Write-Host "The site will be available at: http://localhost:8000" -ForegroundColor Cyan
Write-Host "Press Ctrl+C to stop the server." -ForegroundColor Yellow
Write-Host ""

Set-Location $PSScriptRoot
python -m http.server 8000
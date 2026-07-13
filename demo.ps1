[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $RootDir

if (-not (Test-Path (Join-Path $RootDir ".venv"))) {
    throw "Python environment is missing. Run .\setup.ps1 first."
}
if (-not (Test-Path (Join-Path $RootDir "frontend\node_modules"))) {
    throw "Frontend dependencies are missing. Run .\setup.ps1 first."
}

foreach ($Stage in 1..5) {
    Write-Host ""
    Write-Host "=== PYTHON STAGE $Stage/5 · EXPECT $($Stage - 1)/4 KILLED ==="
    uv run python mutation_demo.py --stage $Stage
    if ($LASTEXITCODE -ne 0) {
        throw "The Python mutation demo failed at stage $Stage."
    }
}

Push-Location (Join-Path $RootDir "frontend")
try {
    Write-Host ""
    Write-Host "=== JAVASCRIPT STAGES 1-5 · EXPECT 20/40/60/80/100% ==="
    npm run mutation:all
    if ($LASTEXITCODE -ne 0) {
        throw "The staged StrykerJS demo failed."
    }
}
finally {
    Pop-Location
}

Write-Host ""
Write-Host "=== REPORT CONTRACT · STRICT ==="
uv run python scripts/verify_demo.py --strict
if ($LASTEXITCODE -ne 0) {
    throw "The generated mutation reports do not match the declared stage contract."
}

Write-Host ""
Write-Host "All reports are ready. Start the presentation UI with:"
Write-Host "  powershell -ExecutionPolicy Bypass -File .\start-presentation.ps1"

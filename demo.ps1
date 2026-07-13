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

Write-Host ""
Write-Host "=== 1/4 BACKEND · HAPPY PATHS · EXPECT 4 SURVIVED ==="
uv run python mutation_demo.py
if ($LASTEXITCODE -ne 0) {
    throw "The basic mutation demo failed."
}

Write-Host ""
Write-Host "=== 2/4 BACKEND · RISK TESTS · EXPECT 4 KILLED ==="
uv run python mutation_demo.py --hardened
if ($LASTEXITCODE -ne 0) {
    throw "The hardened mutation demo failed."
}

Push-Location (Join-Path $RootDir "frontend")
try {
    Write-Host ""
    Write-Host "=== 3/4 FRONTEND · HAPPY PATHS · EXPECT 20% ==="
    npm run mutation:basic
    if ($LASTEXITCODE -ne 0) {
        throw "The basic StrykerJS demo failed."
    }

    Write-Host ""
    Write-Host "=== 4/4 FRONTEND · RISK TESTS · EXPECT 100% ==="
    npm run mutation:hardened
    if ($LASTEXITCODE -ne 0) {
        throw "The hardened StrykerJS demo failed."
    }
}
finally {
    Pop-Location
}

Write-Host ""
Write-Host "All reports are ready. Start the presentation UI with:"
Write-Host "  powershell -ExecutionPolicy Bypass -File .\start-presentation.ps1"

[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $RootDir

Write-Host "[1/5] Python tests and manifest contracts"
uv run pytest -q
if ($LASTEXITCODE -ne 0) {
    throw "pytest failed."
}

Write-Host "[2/5] Python focused mutation gate (4/4)"
uv run python mutation_demo.py --stage 5
if ($LASTEXITCODE -ne 0) {
    throw "The Python mutation gate failed."
}

Push-Location (Join-Path $RootDir "frontend")
try {
    Write-Host "[3/5] JavaScript tests"
    npm test
    if ($LASTEXITCODE -ne 0) {
        throw "Vitest failed."
    }

    Write-Host "[4/5] Frontend lint and build"
    npm run lint
    if ($LASTEXITCODE -ne 0) {
        throw "ESLint failed."
    }
    npm run build
    if ($LASTEXITCODE -ne 0) {
        throw "Vite build failed."
    }

    Write-Host "[5/5] StrykerJS blocking mutation gate (100%)"
    npm run mutation:stage5:ci
    if ($LASTEXITCODE -ne 0) {
        throw "The StrykerJS mutation score is below the 100% gate."
    }
}
finally {
    Pop-Location
}

Write-Host "Quality gate passed."

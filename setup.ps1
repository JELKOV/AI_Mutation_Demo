[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $RootDir

Write-Host "[1/8] Checking prerequisites..."
foreach ($Command in @("uv", "node", "npm")) {
    if (-not (Get-Command $Command -ErrorAction SilentlyContinue)) {
        throw "Required command '$Command' was not found."
    }
}

$NodeVersionText = (node --version).TrimStart("v")
$NodeVersion = [version]($NodeVersionText.Split("-")[0])
if ($NodeVersion.Major -lt 20) {
    throw "StrykerJS 9 requires Node.js 20 or newer. Current version: $NodeVersionText"
}
if ($NodeVersion.Major -eq 20 -and $NodeVersion.Minor -lt 17) {
    Write-Warning "The demo runs on this version, but Node.js 20.17+ or 22 LTS avoids dependency engine warnings."
}
Write-Host "  Node.js $NodeVersionText"

Write-Host "[2/8] Installing Python dependencies..."
uv sync
if ($LASTEXITCODE -ne 0) {
    throw "uv sync failed."
}

Write-Host "[3/8] Running the complete pytest suite..."
uv run pytest -q
if ($LASTEXITCODE -ne 0) {
    throw "pytest failed."
}

Write-Host "[4/8] Running Ruff..."
uv run ruff check .
if ($LASTEXITCODE -ne 0) {
    throw "Ruff failed."
}

Push-Location (Join-Path $RootDir "frontend")
try {
    Write-Host "[5/8] Installing React and StrykerJS dependencies..."
    npm ci
    if ($LASTEXITCODE -ne 0) {
        throw "npm ci failed."
    }

    Write-Host "[6/8] Running Vitest..."
    npm test
    if ($LASTEXITCODE -ne 0) {
        throw "Vitest failed."
    }

    Write-Host "[7/8] Running ESLint..."
    npm run lint
    if ($LASTEXITCODE -ne 0) {
        throw "ESLint failed."
    }

    Write-Host "[8/8] Building the presentation UI..."
    npm run build
    if ($LASTEXITCODE -ne 0) {
        throw "Vite build failed."
    }
}
finally {
    Pop-Location
}

Write-Host ""
Write-Host "Setup complete. Generate mutation reports with:"
Write-Host "  powershell -ExecutionPolicy Bypass -File .\demo.ps1"
Write-Host "Then open the presentation UI with:"
Write-Host "  powershell -ExecutionPolicy Bypass -File .\start-presentation.ps1"

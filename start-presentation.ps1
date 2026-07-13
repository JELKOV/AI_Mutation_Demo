[CmdletBinding()]
param(
    [ValidateRange(1, 65535)]
    [int]$Port = 4173
)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$FrontendDir = Join-Path $RootDir "frontend"

if (-not (Test-Path (Join-Path $FrontendDir "node_modules"))) {
    throw "Frontend dependencies are missing. Run .\setup.ps1 first."
}

Push-Location $FrontendDir
try {
    $BasicReport = Join-Path $FrontendDir "public\reports\stryker-basic.json"
    $HardenedReport = Join-Path $FrontendDir "public\reports\stryker-hardened.json"
    if (-not (Test-Path $BasicReport) -or -not (Test-Path $HardenedReport)) {
        Write-Host "Mutation reports are missing. Generating them now..."
        npm run mutation:all
        if ($LASTEXITCODE -ne 0) {
            throw "StrykerJS report generation failed."
        }
    }

    Write-Host ""
    Write-Host "Presentation UI: http://127.0.0.1:$Port"
    Write-Host "Press Ctrl+C to stop the server."
    npm run dev -- --host 127.0.0.1 --port $Port --strictPort
    if ($LASTEXITCODE -ne 0) {
        throw "Vite development server failed."
    }
}
finally {
    Pop-Location
}

[CmdletBinding()]
param(
    [switch]$IncludeMutmut
)

$ErrorActionPreference = "Stop"
$ExampleDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$RootDir = Resolve-Path (Join-Path $ExampleDir "..\..")
$BackendDir = Join-Path $ExampleDir "backend"
$FrontendDir = Join-Path $ExampleDir "frontend"
$BackendConfig = Join-Path $BackendDir "cosmic-ray.toml"
$BackendReports = Join-Path $BackendDir "reports"
$BackendSession = Join-Path $BackendReports "session.sqlite"

Set-Location $RootDir
New-Item -ItemType Directory -Force $BackendReports | Out-Null

Write-Host "[1/6] Backend pytest baseline"
uv run pytest examples/admarket/backend/tests/unittests/core/mutation_demo/admarket_policy_test.py -q
if ($LASTEXITCODE -ne 0) { throw "AdMarket backend example pytest failed." }

Write-Host "[2/6] Backend Cosmic Ray baseline and session"
uv run cosmic-ray baseline $BackendConfig
if ($LASTEXITCODE -ne 0) { throw "AdMarket backend Cosmic Ray baseline failed." }
uv run cosmic-ray init --force $BackendConfig $BackendSession
if ($LASTEXITCODE -ne 0) { throw "AdMarket backend Cosmic Ray init failed." }
uv run cosmic-ray exec $BackendConfig $BackendSession
if ($LASTEXITCODE -ne 0) { throw "AdMarket backend Cosmic Ray execution failed." }

Write-Host "[3/6] Backend Cosmic Ray result"
$CosmicReport = uv run cr-report $BackendSession
if ($LASTEXITCODE -ne 0) { throw "AdMarket backend Cosmic Ray report failed." }
$CosmicReport | Write-Host
$CosmicReportText = $CosmicReport -join [Environment]::NewLine
if ($CosmicReportText -notmatch "surviving mutants:\s+0") {
    throw "The AdMarket backend example has surviving mutants."
}
if ($CosmicReportText -notmatch "total jobs:\s+18") {
    throw "The AdMarket backend example no longer has the documented 18-mutant scope."
}
uv run cr-html $BackendSession | Set-Content (Join-Path $BackendReports "mutation.html") -Encoding utf8
if ($LASTEXITCODE -ne 0) { throw "AdMarket backend Cosmic Ray HTML report failed." }

Push-Location $FrontendDir
try {
    if (-not (Test-Path (Join-Path $FrontendDir "node_modules"))) {
        Write-Host "[4/6] Frontend example dependencies"
        npm ci
        if ($LASTEXITCODE -ne 0) { throw "AdMarket frontend example install failed." }
    }
    else {
        Write-Host "[4/6] Frontend example dependencies already installed"
    }

    Write-Host "[5/6] Frontend Vitest baseline"
    npm test
    if ($LASTEXITCODE -ne 0) { throw "AdMarket frontend example Vitest failed." }

    Write-Host "[6/6] Frontend StrykerJS mutation gate"
    npm run mutation
    if ($LASTEXITCODE -ne 0) { throw "AdMarket frontend example mutation gate failed." }

    $StrykerReportPath = Join-Path $FrontendDir "reports\mutation.json"
    $StrykerReport = Get-Content $StrykerReportPath -Raw | ConvertFrom-Json
    $StrykerMutants = @(
        foreach ($FileEntry in $StrykerReport.files.PSObject.Properties) {
            foreach ($Mutant in $FileEntry.Value.mutants) {
                $Mutant
            }
        }
    )
    if ($StrykerMutants.Count -ne 21) {
        throw "The AdMarket frontend example no longer has the documented 21-mutant scope."
    }
    $UnexpectedStrykerStatuses = @($StrykerMutants | Where-Object { $_.status -ne "Killed" })
    if ($UnexpectedStrykerStatuses.Count -ne 0) {
        throw "The AdMarket frontend example has non-killed mutants."
    }
}
finally {
    Pop-Location
}

if ($IncludeMutmut) {
    Write-Host "[optional] Backend Mutmut comparison inside WSL"
    & (Join-Path $RootDir "run-mutmut-wsl.ps1") -Target AdMarket
    if (-not $?) { throw "AdMarket backend Mutmut comparison failed." }
}

Write-Host "AdMarket format example passed independently from the basic shipping demo."

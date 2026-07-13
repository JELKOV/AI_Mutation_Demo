[CmdletBinding()]
param()

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ReportDir = Join-Path $RootDir "reports\cosmic-ray"
$Session = Join-Path $ReportDir "session.sqlite"
$HtmlReport = Join-Path $ReportDir "report.html"
$ExpectedTotal = 29
Set-Location $RootDir

New-Item -ItemType Directory -Path $ReportDir -Force | Out-Null

Write-Host "[1/5] Baseline: tests must pass without a mutation"
uv run cosmic-ray --verbosity INFO baseline mutation_demo.toml
if ($LASTEXITCODE -ne 0) {
    throw "Cosmic Ray baseline failed."
}

Write-Host "[2/5] Initialize the full Cosmic Ray session"
uv run cosmic-ray init --force mutation_demo.toml $Session
if ($LASTEXITCODE -ne 0) {
    throw "Cosmic Ray session initialization failed."
}

Write-Host "[3/5] Execute all discovered Python mutations"
uv run cosmic-ray exec mutation_demo.toml $Session
if ($LASTEXITCODE -ne 0) {
    throw "Cosmic Ray session execution failed."
}

Write-Host "[4/5] Print the session report"
$CosmicReport = uv run cr-report $Session
if ($LASTEXITCODE -ne 0) {
    throw "Cosmic Ray text report failed."
}
$CosmicReport | Write-Host
$CosmicReportText = $CosmicReport -join [Environment]::NewLine
$KilledCount = [regex]::Matches(
    $CosmicReportText,
    "test outcome:\s+TestOutcome\.KILLED"
).Count
if ($CosmicReportText -notmatch "total jobs:\s+$ExpectedTotal") {
    throw "Cosmic Ray no longer has the documented $ExpectedTotal-mutant scope."
}
if ($CosmicReportText -notmatch "complete:\s+$ExpectedTotal\s+\(100\.00%\)") {
    throw "Cosmic Ray did not complete every mutation job."
}
if ($CosmicReportText -notmatch "surviving mutants:\s+0" -or $KilledCount -ne $ExpectedTotal) {
    throw "Cosmic Ray expected $ExpectedTotal killed mutants, got $KilledCount."
}

Write-Host "[5/5] Write the HTML report"
uv run cr-html $Session | Set-Content -Path $HtmlReport -Encoding utf8
if ($LASTEXITCODE -ne 0) {
    throw "Cosmic Ray HTML report failed."
}

Write-Host "Verified: $ExpectedTotal/$ExpectedTotal Cosmic Ray mutants were killed"
Write-Host "Full Cosmic Ray report: $HtmlReport"

[CmdletBinding()]
param(
    [string]$Distribution = "Ubuntu",
    [ValidateSet("Shipping", "AdMarket", "All")]
    [string]$Target = "Shipping"
)

$ErrorActionPreference = "Stop"
$RootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$MutmutVersion = "3.6.0"

function ConvertTo-BashLiteral {
    param([Parameter(Mandatory)][string]$Value)

    return "'" + $Value.Replace("'", "'\''") + "'"
}

function Invoke-WslBash {
    param([Parameter(Mandatory)][string]$Command)

    & wsl.exe -d $Distribution -- bash -lc $Command
    if ($LASTEXITCODE -ne 0) {
        throw "WSL command failed in distribution '$Distribution'."
    }
}

if (-not (Get-Command wsl.exe -ErrorAction SilentlyContinue)) {
    throw "Mutmut 3 requires fork support and cannot run on native Windows. Install WSL first."
}

$WindowsRootForWslPath = $RootDir.Replace("\", "/")
$WslRootOutput = & wsl.exe -d $Distribution -- wslpath -a $WindowsRootForWslPath 2>&1
if ($LASTEXITCODE -ne 0) {
    $Details = $WslRootOutput -join [Environment]::NewLine
    throw "Could not open WSL distribution '$Distribution'. Install it or pass -Distribution. $Details"
}

$WslRoot = ($WslRootOutput | Select-Object -Last 1).Trim()
$QuotedRoot = ConvertTo-BashLiteral $WslRoot
$WslHomeOutput = & wsl.exe -d $Distribution -- bash -lc 'printf "%s" "$HOME"' 2>&1
if ($LASTEXITCODE -ne 0) {
    throw "Could not resolve the home directory in WSL distribution '$Distribution'."
}
$WslHome = ($WslHomeOutput | Select-Object -Last 1).Trim()
$WslVenv = "$WslHome/.cache/ai-mutation-demo/mutmut-$MutmutVersion"
$QuotedVenv = ConvertTo-BashLiteral $WslVenv

Write-Host "[1/5] Prepare Mutmut $MutmutVersion inside WSL ($Distribution)"
$PrepareCommand = @"
set -euo pipefail
if [ ! -x $QuotedVenv/bin/python ]; then
    mkdir -p $(ConvertTo-BashLiteral "$WslHome/.cache/ai-mutation-demo")
    python3 -m venv $QuotedVenv
fi
if ! $QuotedVenv/bin/python -c 'from importlib.metadata import version; raise SystemExit(version("mutmut") != "$MutmutVersion")' 2>/dev/null; then
    $QuotedVenv/bin/python -m pip install --disable-pip-version-check --quiet "mutmut==$MutmutVersion"
fi
"@
Invoke-WslBash $PrepareCommand

$AvailableTargets = [ordered]@{
    Shipping = [pscustomobject]@{
        Name = "basic shipping"
        WslDirectory = $WslRoot
        WindowsDirectory = $RootDir
        ExpectedTotal = 9
    }
    AdMarket = [pscustomobject]@{
        Name = "company-format AdMarket"
        WslDirectory = "$WslRoot/examples/admarket/backend"
        WindowsDirectory = Join-Path $RootDir "examples\admarket\backend"
        ExpectedTotal = 9
    }
}

$SelectedTargets = if ($Target -eq "All") {
    @($AvailableTargets.Shipping, $AvailableTargets.AdMarket)
}
else {
    @($AvailableTargets[$Target])
}

foreach ($Selected in $SelectedTargets) {
    $QuotedWorkingDirectory = ConvertTo-BashLiteral $Selected.WslDirectory
    $StatsPath = Join-Path $Selected.WindowsDirectory "mutants\mutmut-cicd-stats.json"

    Write-Host "[$($Selected.Name)] Run Mutmut (incremental cache is kept in mutants/)"
    Invoke-WslBash "set -euo pipefail; cd $QuotedWorkingDirectory; $QuotedVenv/bin/mutmut run"

    Write-Host "[$($Selected.Name)] Show every mutant result"
    Invoke-WslBash "set -euo pipefail; cd $QuotedWorkingDirectory; $QuotedVenv/bin/mutmut results --all true"

    Write-Host "[$($Selected.Name)] Export machine-readable CI statistics"
    Invoke-WslBash "set -euo pipefail; cd $QuotedWorkingDirectory; $QuotedVenv/bin/mutmut export-cicd-stats"

    if (-not (Test-Path $StatsPath)) {
        throw "Mutmut did not create the expected statistics file: $StatsPath"
    }

    $Stats = Get-Content $StatsPath -Raw | ConvertFrom-Json
    $Expected = [ordered]@{
        total = $Selected.ExpectedTotal
        killed = $Selected.ExpectedTotal
        survived = 0
        no_tests = 0
        skipped = 0
        suspicious = 0
        timeout = 0
        segfault = 0
        check_was_interrupted_by_user = 0
    }

    foreach ($Entry in $Expected.GetEnumerator()) {
        $Actual = $Stats.($Entry.Key)
        if ($null -eq $Actual -or [int]$Actual -ne $Entry.Value) {
            throw "Unexpected $($Selected.Name) Mutmut statistic '$($Entry.Key)': expected $($Entry.Value), got $Actual."
        }
    }

    Write-Host "[$($Selected.Name)] Verified: $($Selected.ExpectedTotal)/$($Selected.ExpectedTotal) Mutmut mutants were killed"
    Write-Host "Stats: $StatsPath"
}

Write-Host "Mutmut verification completed for target: $Target"
Write-Host "Note: Mutmut and Cosmic Ray use different operators and scopes; do not rank the tools by their raw mutant totals."

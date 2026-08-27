[CmdletBinding()]
param(
    [int]$Port = 1313
)

$ErrorActionPreference = "Stop"
$repoRoot = Split-Path -Parent $PSScriptRoot
Push-Location $repoRoot
try {
    hugo server --buildDrafts --disableFastRender --port $Port
} finally {
    Pop-Location
}


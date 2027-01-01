$ErrorActionPreference = 'Stop'

$indexPath = Join-Path $PSScriptRoot '..\index.html'
$indexPath = [System.IO.Path]::GetFullPath($indexPath)
$content = Get-Content -LiteralPath $indexPath -Raw

if ($content -match 'App v(\d+)\.(\d+)\.(\d+)') {
    $major = [int]$Matches[1]
    $minor = [int]$Matches[2]
    $patch = [int]$Matches[3] + 1
    $version = "$major.$minor.$patch"
} else {
    throw 'Could not find the app version in index.html. Expected: App vMAJOR.MINOR.PATCH'
}

$content = $content -replace 'App v\d+\.\d+\.\d+', "App v$version"
Set-Content -LiteralPath $indexPath -Value $content -NoNewline

Write-Host "App version updated to v$version"

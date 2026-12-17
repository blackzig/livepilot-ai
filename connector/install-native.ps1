param([string]$ExtensionId)
$ErrorActionPreference = 'Stop'
if (-not $ExtensionId) { $ExtensionId = Read-Host 'ID do LivePilot AI em chrome://extensions/' }
$ExtensionId = $ExtensionId.Trim()
if ($ExtensionId -cnotmatch '^[a-p]{32}$') { throw 'ID invalido. Copie o ID de 32 letras do LivePilot AI.' }
$node = (Get-Command node.exe -CommandType Application -ErrorAction Stop | Select-Object -First 1).Source
$version = & $node --version
if ($LASTEXITCODE -ne 0 -or $version -notmatch '^v(\d+)\.' -or [int]$Matches[1] -lt 22) { throw 'Node.js 22+ necessario.' }
$server = (Resolve-Path (Join-Path $PSScriptRoot 'server.mjs')).Path
$dir = Join-Path $env:USERPROFILE '.livepilot-ai'
$null = New-Item -ItemType Directory -Path $dir -Force
$launcher = Join-Path $dir 'native-host.cmd'
$manifest = Join-Path $dir 'native-host.json'
foreach ($path in @($node,$server,$launcher,$manifest)) {
 if ($path -match '[%!"&|<>^\r\n]') { throw 'Caminho nao suportado pelo launcher. Use uma pasta sem caracteres especiais.' }
}
$utf8 = New-Object System.Text.UTF8Encoding($false)
$lines = @('@echo off','setlocal DisableDelayedExpansion','chcp 65001 >nul',('"{0}" "{1}" --native "%~1"' -f $node,$server))
[IO.File]::WriteAllLines($launcher,$lines,$utf8)
$config = @{name='com.livepilot.ai';description='LivePilot AI local connector';path=$launcher;type='stdio';allowed_origins=@("chrome-extension://$ExtensionId/")}
[IO.File]::WriteAllText($manifest,($config | ConvertTo-Json -Depth 4),$utf8)
$key = 'HKCU:\Software\Google\Chrome\NativeMessagingHosts\com.livepilot.ai'
$null = New-Item -Path $key -Force
Set-Item -Path $key -Value $manifest
Write-Host 'Host instalado para este usuario. Recarregue a extensao e abra o painel.'
Write-Host 'Nao exige administrador. Nao altere politicas administrativas para contornar bloqueios.'

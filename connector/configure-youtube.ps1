param([string]$ClientId,[switch]$Remove)
$ErrorActionPreference='Stop'
$path=Join-Path $PSScriptRoot '..\extension\manifest.json'
$m=Get-Content -LiteralPath $path -Raw | ConvertFrom-Json
if ($Remove) {
 $m.PSObject.Properties.Remove('oauth2')
} else {
 if (-not $ClientId) { $ClientId=Read-Host 'Client ID OAuth do tipo Chrome Extension' }
 $ClientId=$ClientId.Trim()
 if ($ClientId -cnotmatch '^[A-Za-z0-9_-]+\.apps\.googleusercontent\.com$') { throw 'Client ID invalido. Nao informe Client Secret nem chave API.' }
 $config=[pscustomobject]@{client_id=$ClientId;scopes=@('https://www.googleapis.com/auth/youtube.force-ssl')}
 $m | Add-Member -NotePropertyName oauth2 -NotePropertyValue $config -Force
}
$utf8=New-Object System.Text.UTF8Encoding($false)
[IO.File]::WriteAllText((Resolve-Path $path).Path,($m|ConvertTo-Json -Depth 20)+[Environment]::NewLine,$utf8)
Write-Host 'Manifesto local atualizado. Recarregue a extensao. Nao envie essa alteracao ao Git.'

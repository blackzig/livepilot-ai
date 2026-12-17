$ErrorActionPreference='Stop'
$key='HKCU:\Software\Google\Chrome\NativeMessagingHosts\com.livepilot.ai'
if(Test-Path $key){Remove-Item -Path $key}
$dir=Join-Path $env:USERPROFILE '.livepilot-ai'
foreach($name in @('native-host.cmd','native-host.json')){
 $p=Join-Path $dir $name
 if(Test-Path -LiteralPath $p){Remove-Item -LiteralPath $p}
}
Write-Host 'Host removido. Registro OAuth local preservado. Feche o painel para encerrar o processo.'

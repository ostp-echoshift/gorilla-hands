# DirDeployRoot.ps1 - Empaqueta dist para despliegue
$Source = "$PSScriptRoot\..\..\dist"
$Zip = "$PSScriptRoot\..\..\gorillahands_deploy.zip"
if (Test-Path $Zip) { Remove-Item $Zip }
Compress-Archive -Path "$Source\*" -DestinationPath $Zip -Force
Write-Host "Deploy package created: $Zip" -ForegroundColor Green
# Apne Windows PC par roz subah 7 baje NaukriNest ka data apne aap update karne ke liye.
# Project folder ke andar se chalayein:   powershell -ExecutionPolicy Bypass -File scripts\schedule-windows.ps1
# Hatane ke liye:                           Unregister-ScheduledTask -TaskName "NaukriNest Daily Update" -Confirm:$false
$project = Split-Path -Parent $PSScriptRoot
$node = (Get-Command node).Source
$action = New-ScheduledTaskAction -Execute $node -Argument "scraper\run.js" -WorkingDirectory $project
$trigger = New-ScheduledTaskTrigger -Daily -At 7:00AM
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -RunOnlyIfNetworkAvailable
Register-ScheduledTask -TaskName "NaukriNest Daily Update" -Action $action -Trigger $trigger -Settings $settings -Description "NaukriNest: official sites se naya jobs data" -Force
Write-Host "Ho gaya: har din 7:00 AM par $project mein data update hoga."

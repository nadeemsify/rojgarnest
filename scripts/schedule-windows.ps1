# JobSamaachaar ka roz ka update Windows Task Scheduler mein lagata hai.
# Roz subah 8 baje chalega; PC us waqt band ho to agli baar chalu hote hi chal jayega.
# Lagane ke liye:  powershell -ExecutionPolicy Bypass -File scripts\schedule-windows.ps1
# Hatane ke liye:  Unregister-ScheduledTask -TaskName "JobSamaachaar Daily Update" -Confirm:$false
$script = Join-Path $PSScriptRoot 'local-update.ps1'
$action = New-ScheduledTaskAction -Execute 'powershell.exe' -Argument "-NoProfile -ExecutionPolicy Bypass -WindowStyle Hidden -File `"$script`"" -WorkingDirectory (Split-Path -Parent $PSScriptRoot)
$trigger = New-ScheduledTaskTrigger -Daily -At 8:00AM
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -RunOnlyIfNetworkAvailable -ExecutionTimeLimit (New-TimeSpan -Hours 1) -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
Register-ScheduledTask -TaskName 'JobSamaachaar Daily Update' -Action $action -Trigger $trigger -Settings $settings -Description 'JobSamaachaar: Bharat ki sarkari sites se naya jobs data lekar GitHub par bhejta hai' -Force | Out-Null
Write-Host "Ho gaya: 'JobSamaachaar Daily Update' roz 8:00 AM par chalega (PC band ho to agli baar chalu hote hi)."

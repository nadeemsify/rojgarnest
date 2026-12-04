# RojgarNest — aapke PC se roz ka update.
# GitHub ke videshi server se kai Bharatiya sarkari sites nahi khulti, isliye ye script
# aapke PC (Bharat ke internet) se saare sources padhti hai aur naya data GitHub par bhej deti hai.
# GitHub us data se website apne aap dobara publish kar deta hai.
#
# Haath se chalane ke liye:  powershell -ExecutionPolicy Bypass -File scripts\local-update.ps1
# Log:                       scripts\local-update.log

$ErrorActionPreference = 'Continue'
$project = Split-Path -Parent $PSScriptRoot
$log = Join-Path $PSScriptRoot 'local-update.log'
Set-Location $project

function Write-Log($msg) {
  $line = "[{0}] {1}" -f (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'), $msg
  Add-Content -Path $log -Value $line -Encoding utf8
  Write-Host $line
}

Write-Log '===== Update shuru ====='

# Internet aane ka thoda intezaar (PC abhi-abhi chalu hua ho to)
for ($i = 0; $i -lt 10; $i++) {
  if (Test-Connection -ComputerName github.com -Count 1 -Quiet) { break }
  Start-Sleep -Seconds 30
}

# Scraper se banne wali files (sirf yahi commit hoti hain; code ko yeh script kabhi nahi chhooti)
$generated = @('site/data/jobs.json', 'site/data/flights.json', 'site/data/routes.json', 'site/data/flight-history.json',
  'site/data/affairs.json', 'site/data/admissions.json', 'scraper/cache/pdf-info.json', 'site/jobs', 'site/naukri',
  'site/sitemap.xml', 'site/sitemap-pages.xml', 'site/sitemap-jobs.xml', 'site/robots.txt', 'site/feed.xml', 'site/rss.xml')

# 0) Pichhle adhoore run ka bacha hua generated data hatao, warna git pull ruk jaata hai
git checkout -- $generated 2>&1 | ForEach-Object { Write-Log "git: $_" }
git clean -fdq -- site/jobs site/naukri 2>&1 | ForEach-Object { Write-Log "git: $_" }

# 1) GitHub se taza code/data
git pull --rebase -X theirs origin main 2>&1 | ForEach-Object { Write-Log "git: $_" }

# 2) Libraries (pehli baar ya package badla ho to)
if (-not (Test-Path (Join-Path $project 'node_modules'))) {
  npm ci 2>&1 | Select-Object -Last 2 | ForEach-Object { Write-Log "npm: $_" }
}

# 3) Saare sources padho
node scraper/run.js 2>&1 | ForEach-Object { Write-Log "scrape: $_" }

# 4) Naya data GitHub par bhejo — "[local-data]" se GitHub dobara scrape nahi karega, seedha publish karega
git add -A -- $generated
git diff --cached --quiet
if ($LASTEXITCODE -ne 0) {
  git commit -m "Update jobs data from PC [local-data]" 2>&1 | Select-Object -First 1 | ForEach-Object { Write-Log "git: $_" }
  git pull --rebase -X theirs origin main 2>&1 | ForEach-Object { Write-Log "git: $_" }
  git push origin main 2>&1 | ForEach-Object { Write-Log "git: $_" }
} else {
  Write-Log 'Koi naya data nahi.'
}

# Log chhota rakho (aakhri 2000 lines)
$lines = Get-Content $log -Encoding utf8
if ($lines.Count -gt 2000) { $lines | Select-Object -Last 2000 | Set-Content $log -Encoding utf8 }
Write-Log '===== Update khatam ====='

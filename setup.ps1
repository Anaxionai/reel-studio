# One-time setup on a new Windows machine. Safe to run again: it skips what is already there.
#   powershell -ExecutionPolicy Bypass -File setup.ps1
$ErrorActionPreference = "Stop"
Set-Location $PSScriptRoot

function Test-Tool($name) { [bool](Get-Command $name -ErrorAction SilentlyContinue) }
function Install-WithWinget($id, $name) {
  if (Test-Tool $name) { Write-Host "ok    $name"; return }
  Write-Host "installing $name ..."
  winget install --id $id -e --accept-source-agreements --accept-package-agreements --disable-interactivity | Out-Null
}

Install-WithWinget "OpenJS.NodeJS.LTS" "node"
Install-WithWinget "Gyan.FFmpeg" "ffmpeg"
Install-WithWinget "astral-sh.uv" "uv"

# Pick up tools that winget just added to PATH.
$env:Path = [Environment]::GetEnvironmentVariable("Path", "User") + ";" + [Environment]::GetEnvironmentVariable("Path", "Machine")

Write-Host "installing npm packages ..."
npm install --no-fund --no-audit | Out-Null
npx playwright install chromium | Out-Null

Write-Host "installing auto-editor ..."
uv tool install auto-editor | Out-Null

# Local voice model (Kokoro v1.0, about 350 MB, Apache 2.0). Not stored in git.
$models = Join-Path $PSScriptRoot "models\kokoro"
New-Item -ItemType Directory -Force $models | Out-Null
$base = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0"
foreach ($file in "kokoro-v1.0.onnx", "voices-v1.0.bin") {
  $target = Join-Path $models $file
  if (Test-Path $target) { Write-Host "ok    $file" }
  else { Write-Host "downloading $file ..."; Invoke-WebRequest "$base/$file" -OutFile $target }
}

if (-not (Test-Path ".env")) { Copy-Item ".env.example" ".env"; Write-Host "created .env (add API keys there if you use paid voices)" }

npm run -s doctor

# Jarva AI — Click-to-Launch Script
# Starts backend + frontend silently, then opens the browser.
# Only runs when YOU click the desktop icon — does NOT auto-start on PC boot.

$projectRoot = "C:\Users\prajwal reddy l\Documents\My Personal Placement\My Personal Placement\ChatBot Web"
$backendPath  = "$projectRoot\backend"
$frontendPath = "$projectRoot\frontend"

# ── Kill any existing processes on ports 3001 / 5173 (clean restart) ──
foreach ($port in @(3001, 5173)) {
    $found = netstat -ano | Select-String ":$port\s" | Select-String "LISTENING"
    if ($found) {
        $procId = ($found -split '\s+')[-1]
        try { Stop-Process -Id ([int]$procId) -Force -ErrorAction SilentlyContinue } catch {}
    }
}

Start-Sleep -Seconds 1

# ── Start Ollama (local AI fallback) if not already running ──
$ollamaRunning = Get-Process -Name "ollama" -ErrorAction SilentlyContinue
if (-not $ollamaRunning) {
    Start-Process -FilePath "ollama" `
        -ArgumentList "serve" `
        -WindowStyle Hidden `
        -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 2
}

# ── Start Backend ──
Start-Process -FilePath "node" `
    -ArgumentList "src/server.js" `
    -WorkingDirectory $backendPath `
    -WindowStyle Hidden

# ── Start Frontend ──
Start-Process -FilePath "cmd" `
    -ArgumentList "/c npm run dev" `
    -WorkingDirectory $frontendPath `
    -WindowStyle Hidden

# ── Wait for frontend to be ready (up to 20 seconds) ──
$ready = $false
for ($i = 0; $i -lt 20; $i++) {
    Start-Sleep -Seconds 1
    try {
        $r = Invoke-WebRequest -Uri "http://localhost:5173" -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
        if ($r.StatusCode -eq 200) { $ready = $true; break }
    } catch {}
}

# ── Open browser ──
Start-Process "http://localhost:5173"

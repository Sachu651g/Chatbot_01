# Jarva AI — Auto Start Script
# Starts backend + frontend servers silently, then opens the browser

$backendPath = "C:\Users\prajwal reddy l\Documents\My Personal Placement\My Personal Placement\ChatBot Web\backend"
$frontendPath = "C:\Users\prajwal reddy l\Documents\My Personal Placement\My Personal Placement\ChatBot Web\frontend"

# Kill any existing node processes on ports 3001 / 5173 (clean restart)
$ports = @(3001, 5173)
foreach ($port in $ports) {
    $pid = (netstat -ano | Select-String ":$port " | Select-String "LISTENING") -replace '.*\s+(\d+)$','$1'
    if ($pid) {
        try { Stop-Process -Id ([int]$pid.Trim()) -Force -ErrorAction SilentlyContinue } catch {}
    }
}

Start-Sleep -Seconds 1

# Start backend (node src/server.js — production mode, no nodemon)
Start-Process -FilePath "node" `
    -ArgumentList "src/server.js" `
    -WorkingDirectory $backendPath `
    -WindowStyle Hidden

# Start frontend (vite preview of built files, or dev server)
Start-Process -FilePath "cmd" `
    -ArgumentList "/c npm run dev" `
    -WorkingDirectory $frontendPath `
    -WindowStyle Hidden

# Wait for servers to be ready (up to 15 seconds)
$ready = $false
for ($i = 0; $i -lt 15; $i++) {
    Start-Sleep -Seconds 1
    try {
        $r = Invoke-WebRequest -Uri "http://localhost:5173" -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
        if ($r.StatusCode -eq 200) { $ready = $true; break }
    } catch {}
}

# Open browser
if ($ready) {
    Start-Process "http://localhost:5173"
} else {
    # Open anyway after waiting
    Start-Process "http://localhost:5173"
}

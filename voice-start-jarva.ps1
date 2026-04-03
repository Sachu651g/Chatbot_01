# Jarva AI — Voice Trigger Launcher
# Listens for the phrase "Hey Jarva" or "Start Jarva" and launches the app.
# Run this script once at login; it stays in the background listening.

Add-Type -AssemblyName System.Speech

$recognizer = New-Object System.Speech.Recognition.SpeechRecognitionEngine
$recognizer.SetInputToDefaultAudioDevice()

# Phrases that trigger Jarva startup
$choices = New-Object System.Speech.Recognition.Choices
$choices.Add("hey jarva")
$choices.Add("start jarva")
$choices.Add("open jarva")
$choices.Add("launch jarva")

$grammar = New-Object System.Speech.Recognition.GrammarBuilder($choices)
$g = New-Object System.Speech.Recognition.Grammar($grammar)
$recognizer.LoadGrammar($g)

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$startScript = Join-Path $scriptDir "start-jarva.ps1"

Write-Host "Jarva voice trigger active. Say 'Hey Jarva', 'Start Jarva', 'Open Jarva', or 'Launch Jarva'."
Write-Host "Press Ctrl+C to stop."

$recognizer.add_SpeechRecognized({
    param($sender, $e)
    $text = $e.Result.Text
    Write-Host "Heard: '$text' — launching Jarva..."
    Start-Process -FilePath "powershell.exe" `
        -ArgumentList "-ExecutionPolicy Bypass -File `"$startScript`"" `
        -WindowStyle Hidden
})

# Keep listening indefinitely
$recognizer.RecognizeAsync([System.Speech.Recognition.RecognizeMode]::Multiple)

while ($true) { Start-Sleep -Seconds 1 }

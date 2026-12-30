# A rough check of the narration: what does Windows' own recogniser hear in each line?
Add-Type -AssemblyName System.Speech
$rec = New-Object System.Speech.Recognition.SpeechRecognitionEngine
$rec.LoadGrammar((New-Object System.Speech.Recognition.DictationGrammar))
Get-ChildItem (Join-Path $PSScriptRoot '..\work\vo\*.wav') | ForEach-Object {
  $rec.SetInputToWaveFile($_.FullName); $heard = @()
  try { while ($r = $rec.Recognize()) { $heard += $r.Text } } catch {}
  "$($_.BaseName): $($heard -join ' ')"
}

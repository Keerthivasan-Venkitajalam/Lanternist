# Speaks each line of script.json with this computer's built-in Windows voices (run with Windows PowerShell 5.1).
param([string]$film)
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime] | Out-Null
[Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType = WindowsRuntime] | Out-Null
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
function Wait-Op($op, $type) { $t = $asTask.MakeGenericMethod($type).Invoke($null, @($op)); $t.Wait(-1) | Out-Null; $t.Result }
$voices = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices
$out = @{}
foreach ($line in (Get-Content "$film\src\script.json" -Raw | ConvertFrom-Json)) {
  $s = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
  $name = if ($line.who -eq 'narrator') { 'Microsoft Mark' } else { 'Microsoft David' }
  $s.Voice = $voices | Where-Object { $_.DisplayName -eq $name } | Select-Object -First 1
  if ($line.rate) { $s.Options.SpeakingRate = $line.rate }
  $s.Options.IncludeWordBoundaryMetadata = $true
  $stream = Wait-Op ($s.SynthesizeTextToStreamAsync($line.text)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
  $words = @()
  foreach ($track in $stream.TimedMetadataTracks) { foreach ($c in $track.Cues) { $words += , @($c.StartTime.TotalSeconds, $c.Text) } }
  $reader = New-Object Windows.Storage.Streams.DataReader($stream.GetInputStreamAt(0))
  Wait-Op ($reader.LoadAsync([uint32]$stream.Size)) ([uint32]) | Out-Null
  $bytes = New-Object byte[] $stream.Size
  $reader.ReadBytes($bytes)
  [IO.File]::WriteAllBytes("$film\voice\$($line.id).wav", $bytes)
  $out[$line.id] = $words
}
$out | ConvertTo-Json -Depth 5 -Compress | Set-Content "$film\voice\words.json" -Encoding UTF8

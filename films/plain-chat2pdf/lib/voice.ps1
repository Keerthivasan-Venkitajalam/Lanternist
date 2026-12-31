# Speaks each line with the Windows built-in voice "Mark" (OneCore), through the WinRT speech API.
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime]
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | ? { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$s = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::new()
$s.Voice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | ? { $_.DisplayName -eq 'Microsoft Mark' } | Select-Object -First 1
$lines = Get-Content -Raw -Encoding UTF8 (Join-Path $PSScriptRoot 'script.json') | ConvertFrom-Json
foreach ($l in $lines) {
  $ssml = "<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><prosody rate='$($l.rate)'>$($l.say)</prosody></speak>"
  $t = $asTask.MakeGenericMethod([Windows.Media.SpeechSynthesis.SpeechSynthesisStream]).Invoke($null, @($s.SynthesizeSsmlToStreamAsync($ssml)))
  $t.Wait()
  $in = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($t.Result)
  $out = [System.IO.File]::Create((Join-Path $PSScriptRoot "..\assets\vo\$($l.id).wav"))
  $in.CopyTo($out); $out.Close()
}

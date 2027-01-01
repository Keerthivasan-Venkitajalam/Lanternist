param([string]$dir,[string]$voice="Ravi")
Add-Type -AssemblyName System.Runtime.WindowsRuntime
[Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime] | Out-Null
$asTask = ([System.WindowsRuntimeSystemExtensions].GetMethods() | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$s = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$s.Voice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object { $_.DisplayName -like "*$voice*" } | Select-Object -First 1
$s.Options.SpeakingRate = 1.04
Get-Content (Join-Path $dir "..\src\lines.tsv") | ForEach-Object {
  $id,$text = $_ -split "`t",2
  $op = $s.SynthesizeTextToStreamAsync($text)
  $t = $asTask.MakeGenericMethod([Windows.Media.SpeechSynthesis.SpeechSynthesisStream]).Invoke($null,@($op)); $t.Wait()
  $st = [System.IO.WindowsRuntimeStreamExtensions]::AsStreamForRead($t.Result)
  $f = [System.IO.File]::Create((Join-Path $dir "$id.wav")); $st.CopyTo($f); $f.Close()
}

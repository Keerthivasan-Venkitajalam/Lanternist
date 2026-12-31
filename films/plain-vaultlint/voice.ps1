# Narration with the built-in Windows voice (OneCore "Mark"). Run with Windows PowerShell 5.1.
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
$null=[Windows.Storage.Streams.DataReader,Windows.Storage.Streams,ContentType=WindowsRuntime]
$asTask=([System.WindowsRuntimeSystemExtensions].GetMethods()|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'})[0]
function Await($op,$t){ $k=$asTask.MakeGenericMethod($t).Invoke($null,@($op)); $k.Wait()|Out-Null; $k.Result }
$s=New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$s.Voice=[Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices|?{$_.DisplayName -eq 'Microsoft Mark'}
$lines=Get-Content -Raw "$PSScriptRoot\script.json" | ConvertFrom-Json
foreach($l in $lines){
  $ssml="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='en-US'><prosody rate='$($l.rate)' pitch='-4%'>$($l.say)</prosody></speak>"
  $st=Await ($s.SynthesizeSsmlToStreamAsync($ssml)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
  $r=New-Object Windows.Storage.Streams.DataReader($st.GetInputStreamAt(0))
  $null=Await ($r.LoadAsync([uint32]$st.Size)) ([uint32])
  $b=New-Object byte[] $st.Size; $r.ReadBytes($b)
  [IO.File]::WriteAllBytes("$PSScriptRoot\audio\$($l.id).wav",$b)
}

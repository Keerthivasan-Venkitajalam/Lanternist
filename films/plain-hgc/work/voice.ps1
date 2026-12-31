param([string]$Voice='Microsoft Mark',[string]$Out='voice',[string]$Rate='-8%',[string]$Pitch='-2%')
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null=[Windows.Media.SpeechSynthesis.SpeechSynthesizer,Windows.Media.SpeechSynthesis,ContentType=WindowsRuntime]
$null=[Windows.Storage.Streams.DataReader,Windows.Storage.Streams,ContentType=WindowsRuntime]
$asTask=([System.WindowsRuntimeSystemExtensions].GetMethods()|?{$_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1'})[0]
function Await($op,$t){$k=$asTask.MakeGenericMethod($t).Invoke($null,@($op));$null=$k.Wait(-1);$k.Result}
$s=New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$s.Voice=[Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices|?{$_.DisplayName -eq $Voice}
$here=Split-Path $MyInvocation.MyCommand.Path
$dir=Join-Path $here $Out; $null=New-Item -ItemType Directory -Force $dir
$lines=Get-Content -Raw -Encoding UTF8 (Join-Path $here 'voice.json')|ConvertFrom-Json
foreach($l in $lines){
 $x="<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='$($s.Voice.Language)'><prosody rate='$Rate' pitch='$Pitch'>$($l[1])</prosody></speak>"
 $r=Await ($s.SynthesizeSsmlToStreamAsync($x)) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
 $d=New-Object Windows.Storage.Streams.DataReader $r.GetInputStreamAt(0)
 $null=Await ($d.LoadAsync([uint32]$r.Size)) ([uint32])
 $b=New-Object byte[] $r.Size; $d.ReadBytes($b); [IO.File]::WriteAllBytes((Join-Path $dir "$($l[0]).wav"),$b)
}

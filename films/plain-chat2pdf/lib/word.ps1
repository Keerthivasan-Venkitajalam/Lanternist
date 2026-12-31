# Opens the exported .docx in Microsoft Word (read-only) and saves what Word shows as a PDF.
$a = (Resolve-Path (Join-Path $PSScriptRoot '..\assets')).Path
$w = New-Object -ComObject Word.Application; $w.Visible = $false; $w.DisplayAlerts = 0
$d = $w.Documents.Open("$a\sunset.docx", $false, $true)
"equations: " + $d.OMaths.Count
$d.ExportAsFixedFormat("$a\word.pdf", 17)
$d.Close($false); $w.Quit()

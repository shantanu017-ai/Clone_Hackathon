$ErrorActionPreference = "Stop"
$src = "S:\Zenith_Hackathon_2026\Zenith_HC-01_OPD_Triage_Round1_FINAL.pptx"
$out = "S:\Zenith_Hackathon_2026\preview"
New-Item -ItemType Directory -Force -Path $out | Out-Null
$app = New-Object -ComObject PowerPoint.Application
$pres = $null
try {
  $pres = $app.Presentations.Open($src, $true, $false, $false)
  $pres.Export($out, "PNG", 1280, 720)
  Write-Output "EXPORTED"
} finally {
  if ($null -ne $pres) { $pres.Close() }
  if ($null -ne $pres) { [System.Runtime.InteropServices.Marshal]::ReleaseComObject($pres) | Out-Null }
  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($app) | Out-Null
}
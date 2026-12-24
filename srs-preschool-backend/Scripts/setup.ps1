<#
  Creates the SRS Preschool database: the database itself, its tables and the sample data.
    powershell -ExecutionPolicy Bypass -File setup.ps1
  Brings an existing database up to date (scripts 04 and later, your data is kept):
    powershell -ExecutionPolicy Bypass -File setup.ps1 -Update
  Signs in with your Windows account. Without -Update, an existing database is left as it is.
#>
param(
  [string]$Server = 'ISDU02\SQLEXPRESS',
  [string]$Database = 'srs_DB',
  [switch]$Update
)
$ErrorActionPreference = 'Stop'
if ($Database -notmatch '^\w+$') { throw 'Use only letters, digits and _ in the name of the database.' }
$sqlcmd = (Get-Command sqlcmd -ErrorAction SilentlyContinue).Source
if (-not $sqlcmd) { $sqlcmd = Get-ChildItem 'C:\Program Files\Microsoft SQL Server\Client SDK\ODBC\*\Tools\Binn\sqlcmd.exe' -ErrorAction SilentlyContinue | Select-Object -Last 1 -ExpandProperty FullName }
if (-not $sqlcmd) { throw 'sqlcmd was not found. Install it, or run the numbered scripts in SQL Server Management Studio, in order.' }

$scripts = Get-ChildItem $PSScriptRoot -Filter '*.sql' | Sort-Object Name | Select-Object -ExpandProperty Name
if ($Update) { $scripts = $scripts | Where-Object { [int]$_.Substring(0, 2) -ge 4 } }
foreach ($name in $scripts) {
  Write-Host "Running $name on $Server ($Database)"
  # The scripts are written for srs_DB. For another name, a copy with that name is run.
  $text = [IO.File]::ReadAllText((Join-Path $PSScriptRoot $name)).Replace('[srs_DB]', "[$Database]").Replace("N'srs_DB'", "N'$Database'")
  $copy = Join-Path ([IO.Path]::GetTempPath()) "$([Guid]::NewGuid()).sql"
  try {
    [IO.File]::WriteAllText($copy, $text, (New-Object Text.UTF8Encoding $true))
    & $sqlcmd -S $Server -E -C -b -I -f 65001 -i $copy
    if ($LASTEXITCODE -ne 0) { throw "$name stopped with a problem. See the message above." }
  } finally { Remove-Item $copy -ErrorAction SilentlyContinue }
}
Write-Host "Ready: $Database on $Server"

<#
  Creates the SRS Preschool database: the database itself, its tables and the sample data.
    powershell -ExecutionPolicy Bypass -File setup.ps1
  Signs in with your Windows account. An existing database is never changed or removed.
#>
param(
  [string]$Server = 'ISDU02\SQLEXPRESS',
  [string]$Database = 'srs_DB'
)
$ErrorActionPreference = 'Stop'
if ($Database -notmatch '^\w+$') { throw 'Use only letters, digits and _ in the name of the database.' }
$sqlcmd = (Get-Command sqlcmd -ErrorAction SilentlyContinue).Source
if (-not $sqlcmd) { $sqlcmd = Get-ChildItem 'C:\Program Files\Microsoft SQL Server\Client SDK\ODBC\*\Tools\Binn\sqlcmd.exe' -ErrorAction SilentlyContinue | Select-Object -Last 1 -ExpandProperty FullName }
if (-not $sqlcmd) { throw 'sqlcmd was not found. Install it, or run the three scripts in SQL Server Management Studio, in order.' }

$scripts = @('01_create_database.sql', '02_create_tables.sql', '03_seed_sample_data.sql')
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

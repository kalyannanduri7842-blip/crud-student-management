# Verify zero <img> tags exist inside frontend/src
$matches = Select-String -Path "$PSScriptRoot\..\frontend\src\**\*.tsx" -Pattern "<img\b" -ErrorAction SilentlyContinue
if ($matches) {
    Write-Error "Found forbidden <img> tag(s):"
    $matches | ForEach-Object { Write-Host "$($_.Path):$($_.LineNumber): $($_.Line)" }
    exit 1
}
Write-Host "OK: Zero <img> tags found in frontend/src."

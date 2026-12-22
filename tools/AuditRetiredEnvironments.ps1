# Read-only inventory. Only the new JSON receipt under outputs/ is written.
[CmdletBinding()]
param(
    [string]$Output = ('outputs/runtime-audit/' + [guid]::NewGuid().ToString('N') + '.json'),
    [string[]]$RetiredPrefix = @(),
    [string[]]$AdditionalRoot = @(),
    [string[]]$ConfigFile = @()
)

$ErrorActionPreference = 'Stop'
$repo = [IO.Path]::GetFullPath((Split-Path -Parent $PSScriptRoot))
$prefixes = @((Join-Path $repo '.venv')) + @(
    foreach ($prefix in $RetiredPrefix) {
        [IO.Path]::TrimEndingDirectorySeparator([IO.Path]::GetFullPath($prefix, $repo))
    }
)
$roots = @($repo) + @(
    foreach ($folder in $AdditionalRoot) { [IO.Path]::GetFullPath($folder, $repo) }
)
$paths = @(
    foreach ($file in $ConfigFile) { [IO.Path]::GetFullPath($file, $repo) }
    foreach ($root in $roots) {
        foreach ($name in @('litz.config.json', '.codex/config.toml', '.mcp.json', '.vscode/settings.json')) {
            Join-Path $root $name
        }
    }
)

$destination = [IO.Path]::GetFullPath($Output, $repo)
$base = (Join-Path $repo 'outputs') + [IO.Path]::DirectorySeparatorChar
if (-not $destination.StartsWith($base, [StringComparison]::OrdinalIgnoreCase) -or
    [IO.Path]::GetExtension($destination) -ne '.json' -or
    $destination.Substring($base.Length).Contains(':')) {
    throw 'Write a new .json receipt under outputs/'
}
$parent = [IO.DirectoryInfo]::new([IO.Path]::GetDirectoryName($destination))
for ($item = $parent; $item -and $item.FullName -ne $repo; $item = $item.Parent) {
    if ($item.Exists -and ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)) {
        throw 'The output path must stay inside the project.'
    }
}

$configRecords = @(
    foreach ($path in ($paths | Sort-Object -Unique)) {
        if (-not (Test-Path -LiteralPath $path -PathType Leaf)) { continue }
        # Match slash and escaped JSON spellings. Do not write configuration contents.
        $content = [IO.File]::ReadAllText($path).Replace(([string][char]92 * 2), '/').Replace([char]92, [char]47)
        $references = @(
            foreach ($prefix in $prefixes) {
                $candidate = $prefix.Replace([char]92, [char]47)
                if ($content.IndexOf($candidate, [StringComparison]::OrdinalIgnoreCase) -ge 0) {
                    $prefix
                }
            }
        )
        @{path = $path; old_prefix_matches = $references}
    }
)
$processes = @(Get-CimInstance -ClassName Win32_Process -Property ProcessId,CreationDate,ExecutablePath |
    Where-Object {
        $exe = $_.ExecutablePath
        $exe -and @($prefixes | Where-Object {
            $exe.StartsWith($_ + [IO.Path]::DirectorySeparatorChar, [StringComparison]::OrdinalIgnoreCase)
        }).Count -gt 0
    } | Select-Object ProcessId,CreationDate,ExecutablePath)
$record = @{
    checked_at = [DateTimeOffset]::UtcNow.ToString('o')
    prefixes = $prefixes
    configurations = $configRecords
    active_processes = $processes
    scope = 'Project runtime settings, explicitly supplied paths and matching local executables'
    status = 'reviewed'
    decision = 'Inspect configuration and process owners before retiring any environment.'
}
[void][IO.Directory]::CreateDirectory($parent.FullName)
$bytes = [Text.Encoding]::UTF8.GetBytes(($record | ConvertTo-Json -Depth 8))
$stream = [IO.File]::Open($destination, [IO.FileMode]::CreateNew, [IO.FileAccess]::Write)
try { $stream.Write($bytes, 0, $bytes.Length) } finally { $stream.Dispose() }
$configRecords | Where-Object { $_.old_prefix_matches.Count -gt 0 } | ConvertTo-Json -Depth 5
Write-Output ('Active matching processes: ' + $processes.Count)
Write-Output ('Local report: ' + $destination)

Add-Type -AssemblyName System.Drawing

$outputDir = Join-Path $PSScriptRoot 'assets/products'
New-Item -ItemType Directory -Path $outputDir -Force | Out-Null

Get-ChildItem (Join-Path $PSScriptRoot 'Product_Images') -Filter '*.jpeg' | ForEach-Object {
    $source = [System.Drawing.Bitmap]::FromFile($_.FullName)
    $result = New-Object System.Drawing.Bitmap $source.Width, $source.Height, ([System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $graphics = [System.Drawing.Graphics]::FromImage($result)
    $graphics.DrawImageUnscaled($source, 0, 0)
    $graphics.Dispose()
    $source.Dispose()

    $rect = New-Object System.Drawing.Rectangle 0, 0, $result.Width, $result.Height
    $data = $result.LockBits($rect, [System.Drawing.Imaging.ImageLockMode]::ReadWrite, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $bytes = New-Object byte[] ($data.Stride * $data.Height)
    [System.Runtime.InteropServices.Marshal]::Copy($data.Scan0, $bytes, 0, $bytes.Length)

    for ($y = 0; $y -lt $data.Height; $y++) {
        $row = $y * $data.Stride
        $left = 0
        while ($left -lt $data.Width) {
            $i = $row + ($left * 4)
            $min = [Math]::Min($bytes[$i], [Math]::Min($bytes[$i + 1], $bytes[$i + 2]))
            $max = [Math]::Max($bytes[$i], [Math]::Max($bytes[$i + 1], $bytes[$i + 2]))
            if ($min -lt 235 -or ($max - $min) -gt 28) { break }
            $bytes[$i + 3] = 0
            $left++
        }
        $right = $data.Width - 1
        while ($right -gt $left) {
            $i = $row + ($right * 4)
            $min = [Math]::Min($bytes[$i], [Math]::Min($bytes[$i + 1], $bytes[$i + 2]))
            $max = [Math]::Max($bytes[$i], [Math]::Max($bytes[$i + 1], $bytes[$i + 2]))
            if ($min -lt 235 -or ($max - $min) -gt 28) { break }
            $bytes[$i + 3] = 0
            $right--
        }
    }

    [System.Runtime.InteropServices.Marshal]::Copy($bytes, 0, $data.Scan0, $bytes.Length)
    $result.UnlockBits($data)
    $flavour = [regex]::Match($_.BaseName, '\(([^)]+)\)').Groups[1].Value.ToLowerInvariant()
    $result.Save((Join-Path $outputDir "$flavour.png"), [System.Drawing.Imaging.ImageFormat]::Png)
    $result.Dispose()
}

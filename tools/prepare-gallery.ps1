# Generate lightweight gallery images from the original photographs.
Add-Type -AssemblyName System.Drawing
$root = Split-Path -Parent $PSScriptRoot
$source = Join-Path $root 'images'
$destination = Join-Path $source 'gallery'
New-Item -ItemType Directory -Force -Path $destination | Out-Null
$jpeg = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
    Where-Object MimeType -eq 'image/jpeg'
$parameters = New-Object System.Drawing.Imaging.EncoderParameters(1)
$parameters.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
    [System.Drawing.Imaging.Encoder]::Quality, [long]82
)

try {
    Get-ChildItem -LiteralPath $source -File | Where-Object {
        $_.Name -match '^photo\d+\.jpe?g$'
    } | ForEach-Object {
        $file = $_
        $original = [System.Drawing.Image]::FromFile($file.FullName)
        try {
            if ($original.PropertyIdList -contains 0x112) {
                $orientation = [int]$original.GetPropertyItem(0x112).Value[0]
                $rotation = switch ($orientation) {
                    2 { 'RotateNoneFlipX' }
                    3 { 'Rotate180FlipNone' }
                    4 { 'Rotate180FlipX' }
                    5 { 'Rotate90FlipX' }
                    6 { 'Rotate90FlipNone' }
                    7 { 'Rotate270FlipX' }
                    8 { 'Rotate270FlipNone' }
                }
                if ($rotation) {
                    $original.RotateFlip([System.Drawing.RotateFlipType]::$rotation)
                }
            }
            foreach ($width in @(480, 960)) {
                $newWidth = [Math]::Min($width, $original.Width)
                $newHeight = [int][Math]::Round($original.Height * $newWidth / $original.Width)
                $bitmap = New-Object System.Drawing.Bitmap($newWidth, $newHeight)
                try {
                    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
                    try {
                        $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
                        $graphics.DrawImage($original, 0, 0, $newWidth, $newHeight)
                    } finally {
                        $graphics.Dispose()
                    }
                    $output = Join-Path $destination ("{0}-{1}.jpg" -f $file.BaseName, $width)
                    $bitmap.Save($output, $jpeg, $parameters)
                } finally {
                    $bitmap.Dispose()
                }
            }
            Write-Output ("Prepared {0}" -f $file.Name)
        } finally {
            $original.Dispose()
        }
    }
} finally {
    $parameters.Dispose()
}

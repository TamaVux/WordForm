# Redraws the Android launcher icons and splash screens from icons/*.png (same sizes as the generated files).
# Usage: powershell -File tools\make-android-icons.ps1   (run after "npx cap add android")
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$res = Join-Path $root 'android\app\src\main\res'
$icon = [System.Drawing.Image]::FromFile((Join-Path $root 'icons\icon-512.png'))
$mask = [System.Drawing.Image]::FromFile((Join-Path $root 'icons\icon-maskable-512.png'))
$blue = [System.Drawing.Color]::FromArgb(0x2f, 0x5b, 0xea)

Get-ChildItem $res -Recurse -Filter *.png | ForEach-Object {
  $path = $_.FullName
  $old = [System.Drawing.Image]::FromFile($path); $w = $old.Width; $h = $old.Height; $old.Dispose()
  $bmp = New-Object System.Drawing.Bitmap $w, $h
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'; $g.InterpolationMode = 'HighQualityBicubic'; $g.PixelOffsetMode = 'HighQuality'
  switch -Wildcard ($_.Name) {
    'ic_launcher_foreground.png' { $g.DrawImage($mask, 0, 0, $w, $h) }
    'ic_launcher_round.png' {
      $gp = New-Object System.Drawing.Drawing2D.GraphicsPath; $gp.AddEllipse(0, 0, $w, $h); $g.SetClip($gp)
      $g.DrawImage($mask, 0, 0, $w, $h)
    }
    'ic_launcher.png' { $g.DrawImage($icon, 0, 0, $w, $h) }
    'splash.png' {
      $g.Clear($blue); $s = [int]([Math]::Min($w, $h) * 0.32)
      $g.DrawImage($icon, [int](($w - $s) / 2), [int](($h - $s) / 2), $s, $s)
    }
  }
  $g.Dispose(); $bmp.Save($path, [System.Drawing.Imaging.ImageFormat]::Png); $bmp.Dispose()
}
$icon.Dispose(); $mask.Dispose()
Set-Content (Join-Path $res 'values\ic_launcher_background.xml') '<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#2F5BEA</color>
</resources>' -Encoding utf8
"Android icons and splash redrawn."

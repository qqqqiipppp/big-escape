# Paint a transparent ink texture of Yi Sang's Ogamdo, poem no. 1.
# Public-domain 1934 newspaper page, original mixed Hangul/Hanja spelling and columns.
# https://commons.wikimedia.org/wiki/File:이상_오감도_조선중앙일보(1934).pdf
param([string]$OutputPath = (Join-Path $PSScriptRoot '../assets/exhibits/ogamdo-1934.png'))
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$columns = @(
    '十三人의兒孩가道路로疾走하오.',
    '(길은막달은골목이適當하오.)',
    '第一의兒孩가무섭다고그리오.',
    '第二의兒孩도무섭다고그리오.',
    '第三의兒孩도무섭다고그리오.',
    '第四의兒孩도무섭다고그리오.',
    '第五의兒孩도무섭다고그리오.',
    '第六의兒孩도무섭다고그리오.',
    '第七의兒孩도무섭다고그리오.',
    '第八의兒孩도무섭다고그리오.',
    '第九의兒孩도무섭다고그리오.',
    '第十의兒孩도무섭다고그리오.',
    '第十一의兒孩가무섭다고그리오.',
    '第十二의兒孩도무섭다고그리오.',
    '第十三의兒孩도무섭다고그리오.',
    '十三人의兒孩는무서운兒孩와무서워하는兒孩와그러케',
    '뿐이모혓소.(다른事情은업는것이차라리나앗소)',
    '그中에一人의兒孩가무서운兒孩라도좃소.',
    '그中에二人의兒孩가무서운兒孩라도좃소.',
    '그中에二人의兒孩가무서워하는兒孩라도좃소.',
    '그中에一人의兒孩가무서워하는兒孩라도좃소.',
    '(길은뚤닌골목이라도適當하오.)',
    '十三人의兒孩가道路로疾走하지아니하야도좃소.'
)
$xs = @(1646, 1588, 1488, 1426, 1364, 1303, 1244, 1182, 1121, 1057, 993, 931, 808, 747, 686, 623, 560, 432, 370, 310, 247, 115, 55)
$bmp = New-Object System.Drawing.Bitmap(2048, 1200, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
$gfx = [System.Drawing.Graphics]::FromImage($bmp)
$gfx.Clear([System.Drawing.Color]::Transparent)
$gfx.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$gfx.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit
$fmt = [System.Drawing.StringFormat]::GenericTypographic.Clone()
$fmt.Alignment = [System.Drawing.StringAlignment]::Center
$fmt.LineAlignment = [System.Drawing.StringAlignment]::Center
$rng = New-Object Random 19340724
$installed = (New-Object System.Drawing.Text.InstalledFontCollection).Families.Name
$hangul = if ($installed -contains '나눔손글씨 붓') { '나눔손글씨 붓' } else { '궁서' }
$hanja = if ($installed -contains '한양해서') { '한양해서' } else { '궁서' }
function Draw-Glyph {
    param([string]$Glyph, [float]$X, [float]$Y, [float]$Size)
    $state = $gfx.Save()
    $gfx.TranslateTransform($X + [float](($rng.NextDouble()-.5)*4), $Y + [float](($rng.NextDouble()-.5)*3.2))
    $gfx.RotateTransform([float](($rng.NextDouble()-.5)*7))
    $gfx.ScaleTransform([float](.92+$rng.NextDouble()*.16), [float](.94+$rng.NextDouble()*.13))
    $fontName = if ([int][char]$Glyph[0] -ge 0xAC00 -and [int][char]$Glyph[0] -le 0xD7A3) { $hangul } else { $hanja }
    # Vertical parentheses and right-side full stop, as in the printed page.
    if ($Glyph -eq '(' -or $Glyph -eq ')') {
        $gfx.RotateTransform(90)
        $fontName = '궁서'
    }
    if ($fontName -eq $hangul -and [int][char]$Glyph[0] -ge 0xAC00 -and [int][char]$Glyph[0] -le 0xD7A3) { $Size *= 1.28 }
    $font = New-Object System.Drawing.Font($fontName, $Size, [System.Drawing.FontStyle]::Regular, [System.Drawing.GraphicsUnit]::Pixel)
    $ink = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(232 + $rng.Next(22), 14, 12, 10))
    if ($Glyph -eq '.') {
        $gfx.FillEllipse($ink, [float]8, [float]-9, [float]8, [float]8)
    } else {
        # The slight overprint gives brush weight without adding a uniform outline.
        $gfx.DrawString($Glyph, $font, $ink, [System.Drawing.PointF]::new(0,0), $fmt)
        $gfx.DrawString($Glyph, $font, $ink, [System.Drawing.PointF]::new(.85,.25), $fmt)
    }
    $font.Dispose()
    $ink.Dispose()
    $gfx.Restore($state)
}
for ($i=0; $i -lt $columns.Count; $i++) {
    $y = 57 + [float](($rng.NextDouble()-.5)*7)
    $x = $xs[$i]
    $j=0
    foreach ($c in $columns[$i].ToCharArray()) {
        $shift = [float](2.1 * [Math]::Sin($j*.51+$i*.63))
        Draw-Glyph ([string]$c) ($x + $shift) $y ([float](48 + ($rng.NextDouble()-.5)*4))
        $y += [float](45.9 + ($rng.NextDouble()-.5)*2.0)
        $j++
    }
}
# Title, subtitle, and author occupy the right-hand columns of the original.
$j=0
foreach ($c in '烏瞰圖'.ToCharArray()) { Draw-Glyph ([string]$c) 1911 (138+$j*175) 166; $j++ }
$j=0
foreach ($c in '詩第一號'.ToCharArray()) { Draw-Glyph ([string]$c) 1760 (217+$j*72) 69; $j++ }
Draw-Glyph '李' 1907 744 83
Draw-Glyph '箱' 1907 932 83

$gfx.Dispose()
[System.IO.Directory]::CreateDirectory([System.IO.Path]::GetDirectoryName([System.IO.Path]::GetFullPath($OutputPath))) | Out-Null
$bmp.Save([System.IO.Path]::GetFullPath($OutputPath), [System.Drawing.Imaging.ImageFormat]::Png)
$bmp.Dispose()

# Converte os títulos do Selo em contornos vetoriais (scripts/selo-letras.json).
# Só precisa rodar, no Windows, quando um destes textos mudar.
Add-Type -AssemblyName PresentationCore, PresentationFramework, WindowsBase
$cultura = [Globalization.CultureInfo]::InvariantCulture
function Get-Contorno($texto, $familia) {
  $tipo = New-Object Windows.Media.Typeface((New-Object Windows.Media.FontFamily($familia)), [Windows.FontStyles]::Normal, [Windows.FontWeights]::SemiBold, [Windows.FontStretches]::Normal)
  $formatado = New-Object Windows.Media.FormattedText($texto, $cultura, [Windows.FlowDirection]::LeftToRight, $tipo, 100, [Windows.Media.Brushes]::Black, 1.0)
  $origem = New-Object Windows.Point(0, (-$formatado.Baseline))
  $caminho = [Windows.Media.PathGeometry]::CreateFromGeometry($formatado.BuildGeometry($origem)).ToString($cultura)
  $caminho = [regex]::Replace($caminho, '-?\d+\.\d+(E-?\d+)?', { param($n) [Math]::Round([double]::Parse($n.Value, $cultura), 1).ToString($cultura) })
  [ordered]@{ largura = [Math]::Round($formatado.WidthIncludingTrailingWhitespace, 1); d = ($caminho -replace '^F[01]', '') }
}
$letras = [ordered]@{ titulos = [ordered]@{}; carimbo = [ordered]@{} }
foreach ($t in 'Leonardo', 'de Sousa', 'Vamos', 'conversar?') { $letras.titulos[$t] = Get-Contorno $t 'Sitka Display' }
foreach ($t in 'EmulaGames', 'Controls Life', 'Leonardo de Sousa', 'Enviar e-mail') { $letras.titulos[$t] = Get-Contorno $t 'Sitka Heading' }
foreach ($c in 'ABCDEFGHIJKLMNOPQRSTUVXYZ0123456789#.'.ToCharArray()) { $letras.carimbo["$c"] = Get-Contorno "$c" 'Bahnschrift' }
[IO.File]::WriteAllText("$PSScriptRoot\selo-letras.json", ($letras | ConvertTo-Json -Depth 4), (New-Object Text.UTF8Encoding($false)))

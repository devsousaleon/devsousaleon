// Generates the static, hand-designed SVGs of the profile README:
// banner, contact buttons, the "agora" card and the tools strip.
// Run after editing the content below: node scripts/generate-brand-assets.mjs
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { root, theme, escapeXml, fontFaces, logoUri, studioUri, motionCss, glowDot, glowFilter, monoWidth, mobileWidth, wrapText } from './brand.mjs';

export const content = {
  role: 'Desenvolvedor C# e .NET',
  summary: 'Full stack na migração do Protesto para a web. Jogos autorais com Unity.',
  tagline: 'Entre códigos e novos mundos.',
  now: {
    label: 'CARTSYS SOFTWARE · DESDE SET/2026',
    title: 'Migração do sistema de Protesto do desktop para a web',
    lines: ['Desenvolvimento full stack junto à equipe de Protesto.', 'Antes: QA Tester e Analista de suporte.'],
    metric: '−20 s',
    metricLines: ['na gravação dos selos enviados,', 'após otimizar a exportação'],
  },
  tools: ['C#', '.NET', 'ASP.NET Core', 'EF Core', 'WinForms', 'DevExpress', 'React', 'TypeScript', 'SQL Server', 'PostgreSQL', 'MySQL', 'Unity', 'Git'],
  buttons: [
    { file: 'portfolio', label: 'Ver portfólio', icon: 'arrow', primary: true },
    { file: 'linkedin', label: 'LinkedIn', icon: 'linkedin' },
    { file: 'email', label: 'E-mail', icon: 'mail' },
  ],
};

function document(width, height, title, body, { motion = false } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(title)}">
  <title>${escapeXml(title)}</title>
  <style>${fontFaces()}${motion ? `\n${motionCss}` : ''}</style>
${body}
</svg>
`;
}

export function renderBanner(c = content) {
  return document(1200, 320, `Leonardo de Sousa — ${c.role}. ${c.tagline}`, `  <defs>
    ${glowFilter}
    <radialGradient id="fade" cx="50%" cy="50%" r="50%"><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
    <mask id="studio-mask"><rect x="820" y="-30" width="380" height="380" fill="url(#fade)"/></mask>
    <clipPath id="frame"><rect width="1200" height="320" rx="24"/></clipPath>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="1200" height="320" fill="${theme.background}"/>
    <circle cx="1010" cy="160" r="175" fill="none" stroke="#366cac" stroke-opacity=".035" stroke-width="30"/>
    <circle cx="1010" cy="160" r="145" fill="none" stroke="#366cac" stroke-opacity=".07" stroke-width="30"/>
    <circle cx="1010" cy="160" r="130" fill="none" stroke="#447dc3" stroke-opacity=".2"/>
    <image href="${studioUri()}" x="820" y="-30" width="380" height="380" mask="url(#studio-mask)"/>
    ${glowDot(610, 48, 2.5)}${glowDot(72, 290, 2, 1.4)}${glowDot(720, 262, 3, 2.6)}${glowDot(1160, 36, 2, 3.3)}${glowDot(470, 300, 2, 0.7)}
    <image href="${logoUri()}" x="64" y="50" width="60" height="44"/>
    <text x="136" y="78" font-family="${theme.mono}" font-size="17" font-weight="700" fill="${theme.text}">leonardo<tspan fill="${theme.accent}">.</tspan><tspan font-weight="400" fill="#a4b3c9">sousa</tspan></text>
    <text x="62" y="160" font-family="${theme.mono}" font-size="44" font-weight="700" letter-spacing="-2.2" fill="#f5f7fd">${escapeXml(c.role)}<tspan class="cursor" fill="${theme.accent}">_</tspan></text>
    <text x="64" y="206" font-family="${theme.sans}" font-size="18" fill="${theme.textSecondary}">${escapeXml(c.summary)}</text>
    <text x="64" y="250" font-family="${theme.mono}" font-size="14" fill="${theme.textSoft}">${escapeXml(c.tagline)}</text>
  </g>`, { motion: true });
}

export function renderBannerMobile(c = content) {
  const summary = wrapText(c.summary, 42);
  const taglineY = 176 + summary.length * 20 + 8;
  const height = taglineY + 22;
  return document(mobileWidth, height, `Leonardo de Sousa — ${c.role}. ${c.tagline}`, `  <defs>
    ${glowFilter}
    <radialGradient id="fade" cx="50%" cy="50%" r="50%"><stop offset=".6" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient>
    <mask id="studio-mask"><rect x="184" y="-10" width="140" height="140" fill="url(#fade)"/></mask>
    <clipPath id="frame"><rect width="${mobileWidth}" height="${height}" rx="14"/></clipPath>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="${mobileWidth}" height="${height}" fill="${theme.background}"/>
    <image href="${studioUri()}" x="184" y="-10" width="140" height="140" mask="url(#studio-mask)"/>
    ${glowDot(160, 26, 1.5)}${glowDot(310, 196, 2, 1.4)}${glowDot(120, 112, 1.5, 2.6)}
    <image href="${logoUri()}" x="18" y="32" width="46" height="34"/>
    <text x="18" y="90" font-family="${theme.mono}" font-size="14" font-weight="700" fill="${theme.text}">leonardo<tspan fill="${theme.accent}">.</tspan><tspan font-weight="400" fill="#a4b3c9">sousa</tspan></text>
    <text x="17" y="150" font-family="${theme.mono}" font-size="21" font-weight="700" letter-spacing="-1" fill="#f5f7fd">${escapeXml(c.role)}<tspan class="cursor" fill="${theme.accent}">_</tspan></text>
    ${summary.map((line, index) => `<text x="18" y="${176 + index * 20}" font-family="${theme.sans}" font-size="14" fill="${theme.textSecondary}">${escapeXml(line)}</text>`).join('\n    ')}
    <text x="18" y="${taglineY}" font-family="${theme.mono}" font-size="13" fill="${theme.textSoft}">${escapeXml(c.tagline)}</text>
  </g>`, { motion: true });
}

const icons = {
  arrow: color => `<path d="M0 8h13M8 3l5 5-5 5" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
  linkedin: color => `<rect x=".5" y=".5" width="15" height="15" rx="3" fill="none" stroke="${color}" stroke-width="1.6"/><path d="M4.5 7v4.5M4.5 4.6v.1M7.5 11.5V7m0 2c0-1.3.8-2.1 1.9-2.1s1.8.7 1.8 2.1v2.5" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round"/>`,
  mail: color => `<rect x=".8" y="2.5" width="14.4" height="11" rx="2" fill="none" stroke="${color}" stroke-width="1.6"/><path d="M1.5 3.5 8 8.5l6.5-5" fill="none" stroke="${color}" stroke-width="1.6" stroke-linejoin="round"/>`,
};

export function renderButton({ label, icon, primary = false }) {
  const size = 14;
  const textWidth = monoWidth(label, size);
  const width = Math.ceil(20 + textWidth + 10 + 16 + 20);
  const color = primary ? '#ffffff' : '#dbe8fa';
  const box = primary
    ? `<rect width="${width}" height="44" rx="10" fill="${theme.button}"/>`
    : `<rect x=".5" y=".5" width="${width - 1}" height="43" rx="9.5" fill="${theme.background}" stroke="${theme.borderStrong}"/>`;
  // The primary button reads "label →", the others "icon label".
  const iconX = primary ? 20 + textWidth + 10 : 20;
  const textX = primary ? 20 : 46;
  return document(width, 44, label, `  ${box}
  <g transform="translate(${iconX.toFixed(1)} 14)">${icons[icon](color)}</g>
  <text x="${textX}" y="27" font-family="${theme.mono}" font-size="${size}" font-weight="700" fill="${color}">${escapeXml(label)}</text>`);
}

export function renderNow(c = content.now) {
  const lines = c.lines.map((line, index) => `<text x="28" y="${110 + index * 22}" font-family="${theme.sans}" font-size="14" fill="${theme.textSecondary}">${escapeXml(line)}</text>`).join('\n  ');
  const metricLines = c.metricLines.map((line, index) => `<text x="676" y="${110 + index * 20}" font-family="${theme.sans}" font-size="13" fill="${theme.textSecondary}">${escapeXml(line)}</text>`).join('\n  ');
  return document(900, 170, `${c.title}. ${c.metric} ${c.metricLines.join(' ')}`, `  <rect x=".5" y=".5" width="899" height="169" rx="14" fill="${theme.surface}" stroke="${theme.border}"/>
  <text x="28" y="44" font-family="${theme.sans}" font-size="12" letter-spacing="1.4" fill="${theme.textSecondary}">${escapeXml(c.label)}</text>
  <text x="28" y="76" font-family="${theme.sans}" font-size="18" font-weight="700" fill="${theme.text}">${escapeXml(c.title)}</text>
  ${lines}
  <path d="M652 28V142" stroke="${theme.border}"/>
  <text x="674" y="80" font-family="${theme.mono}" font-size="34" font-weight="700" fill="${theme.accent}">${escapeXml(c.metric)}</text>
  ${metricLines}`);
}

export function renderNowMobile(c = content.now) {
  const rows = [];
  let y = 14;
  const add = (lines, lineHeight, attributes) => {
    for (const line of lines) rows.push(`<text x="18" y="${y += lineHeight}" ${attributes}>${escapeXml(line)}</text>`);
  };
  const secondary = `font-family="${theme.sans}" font-size="14" fill="${theme.textSecondary}"`;
  add([c.label], 18, `font-family="${theme.sans}" font-size="12" letter-spacing="1" fill="${theme.textSecondary}"`);
  y += 6;
  add(wrapText(c.title, 32), 23, `font-family="${theme.sans}" font-size="17" font-weight="700" fill="${theme.text}"`);
  y += 6;
  add(c.lines.flatMap(line => wrapText(line, 42)), 20, secondary);
  y += 18;
  rows.push(`<path d="M18 ${y}H${mobileWidth - 18}" stroke="${theme.border}"/>`);
  y += 6;
  add([c.metric], 34, `font-family="${theme.mono}" font-size="32" font-weight="700" fill="${theme.accent}"`);
  y += 4;
  add(c.metricLines, 20, secondary);
  const height = y + 20;
  return document(mobileWidth, height, `${c.title}. ${c.metric} ${c.metricLines.join(' ')}`, `  <rect x=".5" y=".5" width="${mobileWidth - 1}" height="${height - 1}" rx="14" fill="${theme.surface}" stroke="${theme.border}"/>
  ${rows.join('\n  ')}`);
}

export function renderTools(tools = content.tools, { mobile = false } = {}) {
  const width = mobile ? mobileWidth : 900;
  const left = mobile ? 18 : 228;
  const right = width - (mobile ? 18 : 24);
  const top = mobile ? 66 : 22;
  const chips = [];
  let x = left;
  let row = 0;
  for (const tool of tools) {
    const chipWidth = Math.ceil(monoWidth(tool, 13) + 26);
    if (x + chipWidth > right) {
      x = left;
      row++;
    }
    chips.push({ tool, x, y: top + row * 44, width: chipWidth });
    x += chipWidth + 10;
  }
  const height = top + (row + 1) * 44 + (mobile ? 8 : 12);
  const headingY = mobile ? 30 : height / 2 - 4;
  const headingX = mobile ? 18 : 28;
  const body = chips.map(chip => `<rect x="${chip.x + 0.5}" y="${chip.y + 0.5}" width="${chip.width - 1}" height="33" rx="16.5" fill="${theme.surface}" stroke="#284466"/>
  <text x="${chip.x + chip.width / 2}" y="${chip.y + 22}" text-anchor="middle" font-family="${theme.mono}" font-size="13" fill="#dbe8fa">${escapeXml(chip.tool)}</text>`).join('\n  ');
  return document(width, height, `Ferramentas: ${tools.join(', ')}`, `  <rect x=".5" y=".5" width="${width - 1}" height="${height - 1}" rx="14" fill="${theme.background}" stroke="${theme.border}"/>
  <text font-family="${theme.sans}" font-size="12" letter-spacing="1.4" fill="${theme.textSecondary}"><tspan x="${headingX}" y="${headingY}">FERRAMENTAS QUE</tspan><tspan x="${headingX}" y="${headingY + 18}" font-weight="700" fill="${theme.text}">DÃO VIDA ÀS IDEIAS</tspan></text>
  ${body}`);
}

export async function generateBrandAssets(outputDirectory = join(root, 'assets')) {
  const files = [
    ['profile-banner.svg', renderBanner()],
    ['profile-banner-mobile.svg', renderBannerMobile()],
    ['now.svg', renderNow()],
    ['now-mobile.svg', renderNowMobile()],
    ['tools.svg', renderTools()],
    ['tools-mobile.svg', renderTools(content.tools, { mobile: true })],
    ...content.buttons.map(button => [join('buttons', `${button.file}.svg`), renderButton(button)]),
  ];
  await mkdir(join(outputDirectory, 'buttons'), { recursive: true });
  for (const [name, svg] of files) await writeFile(join(outputDirectory, name), svg, 'utf8');
  return files.map(([name]) => name);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const written = await generateBrandAssets();
  console.log(`Wrote ${written.join(', ')}`);
}

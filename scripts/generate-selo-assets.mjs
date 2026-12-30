// Gera as artes do README em assets/selo: topo, selos dos projetos, carimbos e postal.
// Depois de editar: node scripts/generate-selo-assets.mjs
import { readFileSync } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const letters = JSON.parse(readFileSync(join(here, 'selo-letras.json'), 'utf8'));
export const outputDirectory = resolve(here, '..', 'assets', 'selo');

const color = { green: '#0b4a38', red: '#c8283c', purple: '#5a3a92', ochre: '#a85a08', paper: '#cfe6d7', line: '#ffffffb8' };
export const themes = {
  claro: { background: '#dcede1', ink: '#0b4a38', red: '#c8283c' },
  escuro: { background: '#0c241c', ink: '#cde8d7', red: '#f27c88' },
};
const sans = "system-ui, 'Segoe UI', Roboto, Arial, sans-serif";
const f = value => String(Math.round(value * 10) / 10);
const range = count => Array.from({ length: count }, (_, index) => index);

let ids = 0;
const nextId = () => `i${ids++}`;
const at = (x, y, body, scale = 1) => `<g transform="translate(${f(x)} ${f(y)})${scale === 1 ? '' : ` scale(${scale})`}">${body}</g>`;
const rect = (x, y, width, height, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(width)}" height="${f(height)}"${extra}/>`;
const text = (x, y, size, fill, value, extra = '') => `<text x="${x}" y="${y}" font-family="${sans}" font-size="${size}" fill="${fill}"${extra}>${value}</text>`;

function title(value, x, y, size, fill) {
  return `<path transform="translate(${x} ${y}) scale(${size / 100})" fill="${fill}" d="${letters.titulos[value].d}"/>`;
}

// Roseta de papel de segurança. Na forma redonda, cada volta é a mesma curva girada.
function rosette(radius, lobes, depth, turns, stroke, { width = 0.8, square = false } = {}) {
  const curve = phase => {
    const steps = 480;
    return `M${range(steps).map(step => {
      const angle = step * 2 * Math.PI / steps;
      const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
      const edge = square ? (Math.abs(cos) ** 9 + Math.abs(sin) ** 9) ** (-1 / 9) : 1;
      const r = radius * edge * (1 + depth * Math.sin(lobes * angle + phase));
      return `${f(r * cos)} ${f(r * sin)}`;
    }).join('L')}Z`;
  };
  const style = `fill="none" stroke="${stroke}" stroke-width="${width}"`;
  if (square) return `<path ${style} d="${range(turns).map(turn => curve(turn * 2 * Math.PI / turns)).join('')}"/>`;
  const id = nextId();
  return `<g ${style}><path id="${id}" d="${curve(0)}"/>${range(turns - 1).map(turn => `<use href="#${id}" transform="rotate(${((turn + 1) * 360 / turns / lobes).toFixed(3)})"/>`).join('')}</g>`;
}

function wave(from, to, y, height, stroke, { turns = 10, taper = 0 } = {}) {
  const d = range(turns).map(turn => {
    const points = [];
    for (let x = from; x < to + 4; x += 4) {
      const px = Math.min(x, to);
      const envelope = taper ? Math.cos((px - from) / (to - from) * Math.PI * taper) : 1;
      points.push(`${f(px)} ${f(y + height * envelope * Math.sin(px / 19 + turn * 2 * Math.PI / turns))}`);
    }
    return `M${points.join('L')}`;
  }).join('');
  return `<path fill="none" stroke="${stroke}" stroke-width=".8" d="${d}"/>`;
}

// O picote é furado de verdade, para o selo funcionar sobre qualquer fundo.
function stamp(width, height, body, { split, step = 20, paper = color.paper } = {}) {
  const id = nextId();
  const columns = Math.round(width / step);
  const rows = Math.round(height / step);
  const hole = (x, y, r = 5.6) => `<circle cx="${f(x)}" cy="${f(y)}" r="${r}"/>`;
  const holes = range(columns).flatMap(i => [hole((i + 0.5) * width / columns, 0), hole((i + 0.5) * width / columns, height)])
    .concat(range(rows).flatMap(i => {
      const y = (i + 0.5) * height / rows;
      return [hole(0, y), hole(width, y), ...(split ? [hole(split, y, 4)] : [])];
    }));
  return `<mask id="${id}">${rect(0, 0, width, height, ' fill="#fff"')}<g fill="#000">${holes.join('')}</g></mask><g mask="url(#${id})">${rect(0, 0, width, height, ` fill="${paper}"`)}${body}</g>`;
}

function panel(x, y, width, height, fill, body) {
  const id = nextId();
  return `<clipPath id="${id}">${rect(x, y, width, height)}</clipPath><g clip-path="url(#${id})">${rect(x, y, width, height, ` fill="${fill}"`)}${body}</g>`;
}

const icons = {
  table: `<g fill="#fff">${[-24, -8, 8].map(y => rect(-30, y, 12, 10) + rect(-14, y, 44, 10)).join('')}</g>`,
  board: `<g fill="#fff">${rect(-31, -26, 17, 22)}${rect(-31, 0, 17, 16)}${rect(-8.5, -26, 17, 34)}${rect(14, -26, 17, 16)}${rect(14, -6, 17, 16)}</g>`,
  gamepad: `<path d="M-34-22H34C52-22 60 6 58 24C57 38 42 40 34 28L25 15H-25L-34 28C-42 40-57 38-58 24C-60 6-52-22-34-22Z" fill="#fff"/><g fill="${color.purple}">${rect(-41, -9, 22, 7)}${rect(-33.5, -16.5, 7, 22)}<circle cx="24" cy="-1" r="4.6"/><circle cx="38" cy="-1" r="4.6"/><circle cx="31" cy="-9" r="4.6"/><circle cx="31" cy="7" r="4.6"/></g>`,
  coin: `<circle r="17" fill="none" stroke="#fff" stroke-width="5"/>${rect(-2.5, -9, 5, 18, ' fill="#fff"')}`,
  calendar: `<g fill="#fff">${rect(-18, -17, 36, 9)}${[-18, -5, 8].map(x => rect(x, -4, 10, 9)).join('')}${rect(-18, 9, 10, 9)}${rect(-5, 9, 10, 9)}</g>`,
  clock: '<circle r="17" fill="none" stroke="#fff" stroke-width="5"/><path d="M0-9V1L7 6" fill="none" stroke="#fff" stroke-width="5"/>',
};

function document(width, height, label, body) {
  ids = 0;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label}"><title>${label}</title>${body()}</svg>\n`;
}

const seal = t => rosette(176, 18, 0.17, 14, t.ink) + rosette(122, 12, 0.24, 14, t.red) + rosette(66, 8, 0.36, 12, t.ink) + rosette(26, 6, 0.5, 8, t.red);
const heroLabel = 'Leonardo de Sousa. Desenvolvedor C# e .NET em sistemas para cartórios.';

export const renderHero = t => document(846, 430, heroLabel, () => rect(0, 0, 846, 430, ` fill="${t.background}"`)
  + at(626, 193, seal(t), 0.8)
  + title('Leonardo', 40, 128, 76, t.ink) + title('de Sousa', 40, 202, 76, t.ink)
  + text(42, 258, 21, t.ink, 'Desenvolvedor C# e .NET') + text(42, 287, 21, t.ink, 'em sistemas para cartórios')
  + wave(0, 846, 396, 16, t.ink, { turns: 12, taper: 2 }));

export const renderHeroMobile = t => document(360, 500, heroLabel, () => rect(0, 0, 360, 500, ` fill="${t.background}"`)
  + at(180, 148, seal(t), 0.6)
  + title('Leonardo', 24, 338, 62, t.ink) + title('de Sousa', 24, 398, 62, t.ink)
  + text(25, 440, 18, t.ink, 'Desenvolvedor C# e .NET') + text(25, 465, 18, t.ink, 'em sistemas para cartórios'));

export const renderEvolution = () => document(846, 262, 'JustDoTheWork: a tabela da versão desktop evolui para o quadro da versão web.', () => {
  const [half, middle] = [423, 131];
  return stamp(846, 262,
    panel(16, 16, half - 26, 230, color.green, wave(16, half, middle, 30, color.line)
      + at(half / 2 + 3, middle, rect(-88, -88, 176, 176, ` rx="22" fill="${color.green}"`) + rosette(76, 16, 0.17, 10, color.line, { square: true }) + icons.table))
    + panel(half + 10, 16, half - 26, 230, color.red, wave(half, 830, middle, 30, color.line)
      + at(half * 1.5 - 3, middle, `<circle r="100" fill="${color.red}"/>` + rosette(84, 14, 0.2, 12, color.line) + at(0, 5, icons.board))),
    { split: half });
});

function project(t, name, lines, body) {
  return document(410, 366, `${name}. ${lines.join(' ')}`, () => stamp(394, 250, body())
    + title(name, 0, 290, 27, t.ink)
    + lines.map((line, index) => text(0, 318 + index * 24, 16, t.ink, line)).join(''));
}

export const renderEmulaGames = t => project(t, 'EmulaGames', ['PC, PS2, PS3 e Super Nintendo em uma só biblioteca.', 'Electron, React e TypeScript.'],
  () => panel(16, 16, 362, 218, color.purple, at(197, 125, rosette(92, 24, 0.1, 10, color.line) + icons.gamepad)));

export const renderControlsLife = t => project(t, 'Controls Life', ['Finanças, rotina e controle de ponto no Windows.', 'Electron, React e TypeScript.'],
  () => panel(16, 16, 362, 218, color.ochre, [['coin', -102, 18, 9], ['calendar', 0, -18, 12], ['clock', 102, 18, 15]]
    .map(([icon, x, y, lobes]) => at(197 + x, 125 + y, rosette(56, lobes, 0.22, 9, color.line) + icons[icon])).join('')));

function word(value, size, fill, { radius = 0, bottom = false, spacing = 0 } = {}) {
  const advances = [...value].map(char => (letters.carimbo[char]?.largura ?? 28) * size / 100 + spacing);
  const missing = [...value].find(char => char !== ' ' && !letters.carimbo[char]);
  if (missing) throw new Error(`Falta a letra "${missing}" em selo-letras.json. Rode scripts/selo-letras.ps1.`);
  let cursor = -advances.reduce((sum, width) => sum + width, 0) / 2;
  return [...value].map((char, index) => {
    const center = cursor + advances[index] / 2;
    cursor += advances[index];
    if (!letters.carimbo[char]) return '';
    const degrees = radius ? center / radius * 180 / Math.PI : 0;
    const place = radius ? `rotate(${f(bottom ? -degrees : degrees)}) translate(0 ${bottom ? radius : -radius})` : `translate(${f(center)} 0)`;
    return `<path fill="${fill}" transform="${place} scale(${size / 100}) translate(${f(-letters.carimbo[char].largura / 2)} 0)" d="${letters.carimbo[char].d}"/>`;
  }).join('');
}

function postmark(top, bottom, first, second, ink, rotation) {
  const waves = [-24, -12, 0, 12, 24].map(y => `M${f(Math.sqrt(74 * 74 - y * y) + 3)} ${y}q12-9 24 0t24 0t24 0t24 0`).join('');
  return `<g transform="rotate(${rotation})"><g fill="none" stroke="${ink}"><circle r="74" stroke-width="3"/><circle r="47" stroke-width="1.6"/><path stroke-width="2.4" d="${waves}"/></g>`
    + word(top, 14, ink, { radius: 55, spacing: 0.8 }) + word(bottom, 13, ink, { radius: 65, bottom: true, spacing: 0.9 })
    + at(0, -1, word(first, 22, ink)) + at(0, 22, word(second, 22, ink)) + '</g>';
}

export const roles = [
  { file: 'suporte', label: 'Analista de suporte na CartSys, desde janeiro de 2024', top: 'SUPORTE', month: 'JAN', year: '2024', rotation: -9 },
  { file: 'qa', label: 'QA Tester na CartSys, desde novembro de 2025', top: 'QA TESTER', month: 'NOV', year: '2025', rotation: 5 },
  { file: 'full-stack', label: 'Desenvolvedor full stack na CartSys, desde setembro de 2026', top: 'FULL STACK', month: 'SET', year: '2026', rotation: -5, current: true },
];
export const renderRole = (t, role) => document(264, 160, role.label, () => at(80, 80, postmark(role.top, 'CARTSYS', role.month, role.year, role.current ? t.red : t.ink, role.rotation)));

const postcardLabel = 'Vamos conversar? Enviar e-mail para Leonardo de Sousa.';
const smallStamp = () => stamp(104, 122, panel(9, 9, 86, 104, color.red, at(52, 61, rosette(34, 12, 0.2, 9, color.line) + rosette(15, 7, 0.4, 7, color.line))), { step: 13, paper: '#fff' });
const github = () => at(0, 0, postmark('GITHUB', 'DEVSOUSALEON', 'C#', '.NET', color.green, -10), 0.74);
const rule = (x, y, width) => rect(x, y, width, 1.5, ` fill="${color.green}" fill-opacity=".45"`);

export const renderPostcard = () => document(846, 330, postcardLabel, () => rect(0, 0, 846, 330, ` fill="${themes.claro.background}"`)
  + title('Vamos', 36, 84, 46, color.green) + title('conversar?', 36, 132, 46, color.green)
  + text(37, 178, 18, color.green, 'Sobre um projeto, uma vaga') + text(37, 204, 18, color.green, 'ou uma dúvida em C#.')
  + rect(422, 34, 2, 262, ` fill="${color.green}" fill-opacity=".35"`)
  + at(712, 26, smallStamp()) + at(648, 86, github())
  + title('Leonardo de Sousa', 460, 200, 25, color.green) + rule(460, 214, 350)
  + title('Enviar e-mail', 460, 260, 25, color.green) + rule(460, 274, 350)
  + `<path d="M786 260L804 242M790 242H804V256" fill="none" stroke="${color.green}" stroke-width="2.6"/>`);

export const renderPostcardMobile = () => document(360, 400, postcardLabel, () => rect(0, 0, 360, 400, ` fill="${themes.claro.background}"`)
  + at(232, 24, smallStamp()) + at(168, 84, github())
  + title('Vamos', 24, 206, 42, color.green) + title('conversar?', 24, 250, 42, color.green)
  + text(25, 286, 17, color.green, 'Sobre um projeto, uma vaga') + text(25, 310, 17, color.green, 'ou uma dúvida em C#.')
  + title('Enviar e-mail', 24, 360, 25, color.green) + rule(24, 374, 312)
  + `<path d="M312 360L330 342M316 342H330V356" fill="none" stroke="${color.green}" stroke-width="2.6"/>`);

export function renderAll() {
  const files = { 'justdothework.svg': renderEvolution(), 'postal.svg': renderPostcard(), 'postal-celular.svg': renderPostcardMobile() };
  for (const [name, t] of Object.entries(themes)) {
    files[`topo-${name}.svg`] = renderHero(t);
    files[`topo-celular-${name}.svg`] = renderHeroMobile(t);
    files[`emulagames-${name}.svg`] = renderEmulaGames(t);
    files[`controls-life-${name}.svg`] = renderControlsLife(t);
    for (const role of roles) files[`carimbo-${role.file}-${name}.svg`] = renderRole(t, role);
  }
  return files;
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) {
  const files = renderAll();
  await mkdir(outputDirectory, { recursive: true });
  await Promise.all(Object.entries(files).map(([name, svg]) => writeFile(join(outputDirectory, name), svg, 'utf8')));
  console.log(`${Object.keys(files).length} artes geradas em assets/selo.`);
}

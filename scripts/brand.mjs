// Shared visual identity for every SVG in this profile.
// Mirrors the portfolio (portfolio-web/src/Design/Estilos/EstilosGlobais.css).
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const brandDirectory = join(root, 'assets', 'brand');

export const theme = {
  background: '#081322',
  surface: '#0d1c30',
  border: '#1b2c44',
  borderStrong: '#52739d',
  text: '#f2f6ff',
  textSecondary: '#9aacc3',
  textSoft: '#9eb6d5',
  accent: '#5796ff',
  accentSoft: '#9bc9ff',
  button: '#3e80ed',
  glow: '#70acff',
  mono: "'Space Mono', 'Cascadia Code', Consolas, monospace",
  sans: "system-ui, 'Segoe UI', Roboto, Arial, sans-serif",
};

// Space Mono advance width is 612/1000 em, so text width is predictable.
export const monoWidth = (text, size, letterSpacing = 0) => [...text].length * (size * 0.612 + letterSpacing);

// Width of the phone versions, close to the README column on a phone so text keeps its size.
export const mobileWidth = 330;

// SVG text does not wrap, so break it into lines of at most maxChars.
export function wrapText(text, maxChars) {
  const lines = [''];
  for (const word of text.split(' ')) {
    const line = lines.at(-1);
    if (line && line.length + 1 + word.length > maxChars) lines.push(word);
    else lines[lines.length - 1] = line ? `${line} ${word}` : word;
  }
  return lines;
}

export function escapeXml(value) {
  return String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;' })[char]);
}

const dataUri = (file, type) => `data:${type};base64,${readFileSync(join(brandDirectory, file)).toString('base64')}`;

let cachedFonts;
// Subset of Space Mono (SIL OFL, see assets/brand/SpaceMono-OFL.txt) embedded so
// GitHub renders the same type as the portfolio without loading external fonts.
export function fontFaces() {
  cachedFonts ??= `@font-face{font-family:'Space Mono';font-weight:400;src:url(${dataUri('SpaceMono-Regular.woff', 'font/woff')}) format('woff')}
@font-face{font-family:'Space Mono';font-weight:700;src:url(${dataUri('SpaceMono-Bold.woff', 'font/woff')}) format('woff')}`;
  return cachedFonts;
}

export const logoUri = () => dataUri('logo.svg', 'image/svg+xml');
export const studioUri = () => dataUri('studio.webp', 'image/webp');

export const motionCss = `.dot{animation:pulse 4.5s ease-in-out infinite}
.cursor{animation:blink 1.1s steps(1) infinite}
@keyframes pulse{0%,100%{opacity:.25}50%{opacity:1}}
@keyframes blink{50%{opacity:0}}
@media (prefers-reduced-motion: reduce){.dot,.cursor{animation:none}}`;

export function glowDot(x, y, radius, delay = 0) {
  return `<circle class="dot" cx="${x}" cy="${y}" r="${radius}" fill="${theme.glow}" filter="url(#glow)" style="animation-delay:${delay}s"/>`;
}

export const glowFilter = `<filter id="glow" x="-300%" y="-300%" width="700%" height="700%"><feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { outputDirectory, renderAll } from './generate-selo-assets.mjs';

const root = resolve(outputDirectory, '..', '..');

test('as artes salvas correspondem ao gerador', () => {
  for (const [name, svg] of Object.entries(renderAll())) {
    assert.equal(readFileSync(join(outputDirectory, name), 'utf8').replaceAll('\r\n', '\n'), svg, name);
  }
});

test('as artes não têm valores inválidos nem referências externas', () => {
  for (const [name, svg] of Object.entries(renderAll())) {
    assert.doesNotMatch(svg, /NaN|undefined|Infinity/, name);
    assert.doesNotMatch(svg.replace('http://www.w3.org/2000/svg', ''), /https?:/, name);
    const ids = [...svg.matchAll(/ id="([^"]+)"/g)].map(match => match[1]);
    assert.equal(new Set(ids).size, ids.length, `${name}: id repetido`);
    for (const [, id] of svg.matchAll(/(?:href="#|url\(#)([^")]+)/g)) assert.ok(ids.includes(id), `${name}: ${id}`);
  }
});

test('todas as imagens do README existem', () => {
  const paths = [...readFileSync(join(root, 'README.md'), 'utf8').matchAll(/(?:src|srcset)="\.\/([^"]+)"/g)].map(match => match[1]);
  assert.ok(paths.length > 0);
  for (const path of paths) assert.ok(existsSync(join(root, path)), path);
});

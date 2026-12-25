import assert from 'node:assert/strict';
import { accessSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

interface Manifest {
  manifest_version: number;
  version: string;
  action: { default_popup: string; default_icon: Record<string, string> };
  icons: Record<string, string>;
  content_scripts: { js: string[]; css?: string[] }[];
  web_accessible_resources: { resources: string[] }[];
}

const dist = resolve(import.meta.dirname, '../dist');
const manifest = JSON.parse(readFileSync(resolve(dist, 'manifest.json'), 'utf-8')) as Manifest;
const pkg = JSON.parse(readFileSync(resolve(dist, '../package.json'), 'utf-8')) as { version: string };
assert.equal(manifest.manifest_version, 3);
assert.equal(manifest.version, pkg.version);
const assets = [
  manifest.action.default_popup,
  ...Object.values(manifest.action.default_icon),
  ...Object.values(manifest.icons),
  ...manifest.content_scripts.flatMap(script => [...script.js, ...(script.css ?? [])]),
  ...manifest.web_accessible_resources.flatMap(resource => resource.resources),
];
for (const asset of assets) accessSync(resolve(dist, asset));
assert.deepEqual(manifest.content_scripts[0].js, ['assets/hn-ui.js']);
assert.equal(manifest.content_scripts[0].css, undefined, 'Content styles must be scoped to the shadow root');
console.log('Extension manifest assets verified.');

import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../out/', import.meta.url));
const base = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/+$/, '');
const routes = ['/', '/explore/', '/culture/', '/plan/', '/credits/', '/destinations/hundred-islands/', '/destinations/cape-bolinao-lighthouse/', '/destinations/balungao-hot-springs/'];
const origin = 'https://deployment-check.invalid';
const required = ['.nojekyll','404.html','sw.js','offline.html','manifest.webmanifest','robots.txt','sitemap.xml','icons/favicon.svg','photos/hundred-islands-720.webp','photos/hundred-islands-1280.webp','photos/cape-bolinao-lighthouse-720.webp','photos/cape-bolinao-lighthouse-1280.webp','photos/balungao-hot-springs-720.webp','photos/balungao-hot-springs-1280.webp'];
for (const file of required) assert.ok(existsSync(join(root,file)), `Missing export: ${file}`);
function checkUrl(value, route, label) {
  if (!value || /^(?:#|mailto:|tel:|data:|blob:|https?:|\/\/)/i.test(value)) return;
  const url = new URL(value.replaceAll('&amp;', '&'), origin + base + route);
  assert.ok(!base || url.pathname === base || url.pathname.startsWith(base + '/'), `${label}: ${value} escapes ${base}`);
  const relative = decodeURIComponent(url.pathname.slice(base.length)).replace(/^\/+/, '');
  const file = resolve(root, relative);
  assert.ok(file === resolve(root) || file.startsWith(resolve(root) + sep), `Unsafe URL: ${value}`);
  assert.ok(existsSync(file) && (statSync(file).isFile() || existsSync(join(file,'index.html'))), `${label}: ${value} does not exist in export`);
}
for (const route of routes) {
  const file = join(root, route, 'index.html');
  assert.ok(existsSync(file), `Missing page ${route}`);
  const html = readFileSync(file, 'utf8');
  const markup = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
  const cssLinks = [...markup.matchAll(/<link\b[^>]*>/gi)].filter(([tag]) => /\brel="stylesheet"/i.test(tag));
  assert.ok(cssLinks.length, `No stylesheet in ${route}`);
  assert.ok(/<script\b[^>]*\bsrc="[^"]+\.js(?:\?[^\"]*)?"/i.test(html), `No JS runtime in ${route}`);
  for (const [tag] of html.matchAll(/<script\b[^>]*\bsrc="[^"]+"[^>]*>/gi)) {
    checkUrl(tag.match(/\bsrc="([^"]+)"/i)?.[1], route, 'script');
  }
  for (const [,url] of markup.matchAll(/\b(?:href|src)="([^"]+)"/gi)) checkUrl(url, route, 'HTML asset or link');
  for (const [,url] of markup.matchAll(/url\(&quot;([^&]+)&quot;\)/g)) checkUrl(url, route, 'scene asset');
  assert.ok(markup.includes('site-header'), `Navigation missing in ${route}`);
}
function walk(dir) { return readdirSync(dir, {withFileTypes:true}).flatMap(e => e.isDirectory() ? walk(join(dir,e.name)) : [join(dir,e.name)]); }
const styles = walk(join(root,'_next','static')).filter(x => x.endsWith('.css')).map(x => readFileSync(x,'utf8')).join('\n');
for (const selector of ['.site-header','.home-hero','.cards-grid','.planner','.visual']) assert.ok(styles.includes(selector), `Compiled CSS missing ${selector}`);
const manifest = JSON.parse(readFileSync(join(root,'manifest.webmanifest'),'utf8'));
assert.equal(manifest.start_url,'./'); assert.equal(manifest.scope,'./');
for (const icon of manifest.icons) checkUrl(icon.src,'/','manifest icon');
console.log(`Verified ${routes.length} exported pages, local asset paths, CSS, scripts, manifest and offline files (base: ${base || '/'}).`);

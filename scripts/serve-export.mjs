// Dependency-free local static preview. Supports both / and /johnceasar builds.
import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../out', import.meta.url));
const base = (process.env.NEXT_PUBLIC_BASE_PATH || '').replace(/\/+$/, '');
const port = Number(process.env.PORT || 3000);
if (!existsSync(resolve(root,'index.html'))) { console.error('Run npm run build first.'); process.exit(1); }
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.ico':'image/x-icon','.txt':'text/plain; charset=utf-8','.xml':'application/xml','.woff2':'font/woff2'};
createServer((req,res) => {
  try {
    const url = new URL(req.url || '/', 'http://localhost');
    if (base && url.pathname === '/') { res.writeHead(302,{Location:base+'/'}); return res.end(); }
    if (base && url.pathname === base) { res.writeHead(301,{Location:base+'/'+url.search}); return res.end(); }
    const relative = decodeURIComponent(url.pathname.slice(base.length)).replace(/^\/+/, '');
    let file = resolve(root, relative), status = 200;
    if ((base && !url.pathname.startsWith(base+'/')) || !(file === root || file.startsWith(root+sep))) { res.writeHead(404); return res.end('Not found'); }
    if (existsSync(file) && statSync(file).isDirectory()) {
      if (!url.pathname.endsWith('/')) { res.writeHead(301,{Location:url.pathname+'/'+url.search}); return res.end(); }
      file = resolve(file,'index.html');
    }
    if (!existsSync(file) || !statSync(file).isFile()) { file = resolve(root,'404.html'); status = 404; }
    res.writeHead(status, {'Content-Type':types[extname(file)] || 'application/octet-stream', 'Cache-Control':'no-cache'});
    if (req.method === 'HEAD') return res.end();
    createReadStream(file).on('error',()=>res.destroy()).pipe(res);
  } catch { res.writeHead(400); res.end('Bad request'); }
}).listen(port,'127.0.0.1',()=>console.log(`Preview: http://localhost:${port}${base}/`));

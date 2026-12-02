import http from 'node:http';
import { createReadStream, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = process.argv[3] ? path.resolve(process.argv[3]) : fileURLToPath(new URL('../', import.meta.url));
const prefix = '/portfolio/';
const requested = Number(process.argv[2] ?? 0);
if (!Number.isInteger(requested) || requested < 0 || requested > 65535) throw new Error('端口需为 0 至 65535 的整数。');
const types = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8'};
const server = http.createServer((request, response) => {
  if (!['GET','HEAD'].includes(request.method)) { response.writeHead(405,{Allow:'GET, HEAD'}).end(); return; }
  const pathname = new URL(request.url,'http://localhost').pathname;
  if (pathname === '/' || pathname === '/portfolio') { response.writeHead(302,{Location:prefix}).end(); return; }
  const relative = pathname.startsWith(prefix) ? pathname.slice(prefix.length) : null;
  if (relative === null || !/^(?:(?:projects|changelog|samples|assets|demo|data)\/[a-zA-Z0-9./-]*|index\.html|)$/.test(relative) || relative.split('/').includes('..')) {
    response.writeHead(404).end(); return;
  }
  const file = path.join(root,relative === '' || relative.endsWith('/') ? relative+'index.html' : relative);
  const info = statSync(file,{throwIfNoEntry:false});
  const type = types[path.extname(file)];
  if (!info?.isFile() || !type) { response.writeHead(404).end(); return; }
  response.writeHead(200,{'Content-Type':type,'Content-Length':info.size,'Cache-Control':'no-store'});
  if (request.method === 'HEAD') response.end();
  else createReadStream(file).on('error',()=>response.destroy()).pipe(response);
});
server.listen(requested,'127.0.0.1',() => console.log('Home Atlas  http://127.0.0.1:'+server.address().port+prefix));

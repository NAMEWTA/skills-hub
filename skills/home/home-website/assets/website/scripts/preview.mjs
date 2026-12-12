import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const types = {
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8', '.json':'application/json; charset=utf-8',
  '.png':'image/png', '.jpg':'image/jpeg', '.jpeg':'image/jpeg', '.webp':'image/webp', '.avif':'image/avif',
  '.woff':'font/woff', '.woff2':'font/woff2',
};

export function preview(dist,base,value) {
  if (!/^\d+$/u.test(value) || Number(value) > 65535) throw Error('端口须为 0 至 65535 的整数。');
  const server = http.createServer((request,response) => {
    if (!['GET','HEAD'].includes(request.method)) {
      response.writeHead(405,{Allow:'GET, HEAD'}).end();
      return;
    }
    const url = new URL(request.url,'http://localhost');
    const address = url.pathname;
    if (base !== '/' && (address === '/' || address === base.slice(0,-1))) {
      response.writeHead(302,{Location:base+url.search}).end();
      return;
    }
    const relative = address.startsWith(base) ? address.slice(base.length) : null;
    const valid = relative !== null && /^[a-zA-Z0-9_./-]*$/u.test(relative)
      && relative.split('/').every(segment => !segment.startsWith('.'));
    let file = valid ? path.join(dist, !relative || relative.endsWith('/') ? relative+'index.html' : relative) : null;
    if (file && fs.lstatSync(file,{throwIfNoEntry:false})?.isDirectory()) {
      response.writeHead(308,{Location:address+'/'+url.search}).end();
      return;
    }
    if (file && !path.extname(file)) file += '.html';
    const exists = file && fs.lstatSync(file,{throwIfNoEntry:false})?.isFile() && types[path.extname(file)];
    if (!exists) file = path.join(dist,'404.html');
    const stat = fs.lstatSync(file,{throwIfNoEntry:false});
    if (!stat?.isFile()) { response.writeHead(404).end(); return; }
    response.writeHead(exists ? 200 : 404, {
      'Content-Type':types[path.extname(file)],
      'Content-Length':stat.size,
      'Cache-Control':'no-store',
    });
    if (request.method === 'HEAD') response.end();
    else fs.createReadStream(file).on('error',()=>response.destroy()).pipe(response);
  });
  server.on('error',error => {
    console.error('预览启动失败：'+error.message);
    process.exitCode = 1;
  });
  server.listen(Number(value),'127.0.0.1',() => console.log('http://127.0.0.1:'+server.address().port+base));
}

import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import { execFile } from 'node:child_process';

const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.jpg':'image/jpeg','.json':'application/json'};
import {publicOrigin} from './mail.js';
import { createApi } from './api.js';
const api=createApi();
const server = createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('X-Frame-Options','DENY');
  res.setHeader('Referrer-Policy','strict-origin-when-cross-origin');
  if(req.url==='/health')return res.end('ok');
  if(req.url.startsWith('/api/')) return api(req,res);
  let path = req.url.split('?')[0];
  if (!/^\/[a-zA-Z0-9_./-]*$/.test(path) || path.includes('..')) {
    res.writeHead(400).end(); return;
  }
  if (!extname(path) && !path.endsWith('/')) {
    res.writeHead(302, {Location: '/' + path.replace(/^\/+/, '') + '/'}).end(); return;
  }
  if (path.endsWith('/')) path += 'index.html';
  try {
    const content = await readFile(new URL('./build' + path, import.meta.url));
    res.writeHead(200, {'Content-Type':types[extname(path)] || 'application/octet-stream'});
    res.end(content);
  } catch { res.writeHead(404).end('Page introuvable'); }
});
server.listen(Number(process.env.PORT || process.env.LM_PORT || 4178), publicOrigin?'0.0.0.0':'127.0.0.1', () => {
  if(publicOrigin){console.log('Serveur démarré');return}
  const url = 'http://127.0.0.1:' + server.address().port + '/';
  console.log('Aperçu local : ' + url + '\nCtrl+C pour arrêter.');
  if (process.platform === 'win32' && !process.argv.includes('--no-open'))
    execFile('explorer.exe', [url], () => {});
});

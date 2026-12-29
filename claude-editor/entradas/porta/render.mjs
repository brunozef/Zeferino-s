// Gera GERAL/entrada-porta.mp4 (1080x1920). Uso: node entradas/porta/render.mjs [segundos de prova ...]
import {createServer} from 'node:http';import {readFile,mkdtemp,rm,mkdir} from 'node:fs/promises';import {createRequire} from 'node:module';
import {execFileSync} from 'node:child_process';import {tmpdir} from 'node:os';import path from 'node:path';
const {chromium}=createRequire(import.meta.url)('playwright');
const aqui=import.meta.dirname,raiz=path.resolve(aqui,'../..'),DUR=3.7,FPS=30,N=Math.round(DUR*FPS);
const especial={'/':path.join(aqui,'index.html'),'/z.png':path.join(raiz,'../images/logo-z-transparent.png'),'/logo.png':path.join(raiz,'../content-machine/assets/logo_stacked_transparent.png')};
const tipo={'.html':'text/html','.js':'text/javascript','.png':'image/png','.woff2':'font/woff2'};
const srv=createServer(async(q,a)=>{try{const u=q.url.split('?')[0],f=especial[u]??path.join(raiz,path.normalize(u));if(!especial[u]&&!u.startsWith('/node_modules/'))throw 0;
  const b=await readFile(f);a.setHeader('content-type',tipo[path.extname(f)]??'application/octet-stream');a.end(b)}catch{a.statusCode=404;a.end()}});
await new Promise(k=>srv.listen(0,'127.0.0.1',k));const url=`http://127.0.0.1:${srv.address().port}/`;
const provas=process.argv.slice(2).map(Number),lista=provas.length?provas.map(t=>Math.round(t*FPS)):[...Array(N).keys()];
const dir=await mkdtemp(path.join(tmpdir(),'porta-'));const P=provas.length?Math.min(3,lista.length):3;
await Promise.all([...Array(P).keys()].map(async w=>{const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
  const g=await b.newPage({viewport:{width:1080,height:1920}});g.on('pageerror',e=>console.error('ERRO',e.message));g.on('console',m=>m.type()==='error'&&console.error(m.text()));
  await g.goto(url);await g.waitForFunction('window.pronto',null,{timeout:60000});
  for(let i=w;i<lista.length;i+=P){await g.evaluate(t=>window.quadro(t),lista[i]/FPS);await g.screenshot({path:path.join(dir,`${String(lista[i]).padStart(4,'0')}.jpg`),type:'jpeg',quality:96,timeout:60000})}
  await b.close()}));srv.close();
if(provas.length)console.log(dir);else{
  execFileSync('python3',[path.join(aqui,'som.py'),path.join(aqui,'voz.mp3'),path.join(dir,'som.wav'),String(DUR)],{stdio:'inherit'});
  execFileSync('ffmpeg',['-v','error','-y','-framerate',String(FPS),'-i',path.join(dir,'%04d.jpg'),'-i',path.join(dir,'som.wav'),'-c:v','libx264','-crf','15','-preset','slow','-pix_fmt','yuv420p','-colorspace','bt709','-vf','scale=out_color_matrix=bt709:out_range=tv','-c:a','aac','-b:a','256k','-movflags','+faststart',path.join(raiz,'GERAL/entrada-porta.mp4')]);
  await rm(dir,{recursive:true});console.log('Pronto: GERAL/entrada-porta.mp4')}

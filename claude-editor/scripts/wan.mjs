// Gera tomadas com o WAN (Vercel AI Gateway) a partir de fotos em GERAL/.
// Na nuvem a chave real é um segredo de rede do ambiente (ai-gateway.vercel.sh); o proxy troca o placeholder.
// Sem --gastar só mostra o plano e o custo. Tomadas prontas não são geradas de novo.
// NODE_USE_ENV_PROXY=1 AI_GATEWAY_API_KEY=placeholder node scripts/wan.mjs storyboards/NOME.wan.json [--res 480p|720p|1080p] [--so tomada] [--gastar]
import {existsSync, mkdirSync, readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {parseArgs} from 'node:util';
import {experimental_generateVideo as generateVideo} from 'ai';

const {values: op, positionals} = parseArgs({
  allowPositionals: true,
  options: {res: {type: 'string', default: '480p'}, so: {type: 'string'}, gastar: {type: 'boolean', default: false}},
});
const PRECO = {'480p': 0.05, '720p': 0.1, '1080p': 0.2}; // US$ por segundo, wan-v3.0-video, dez/2026
if (!positionals[0] || !PRECO[op.res]) throw new Error('uso: node scripts/wan.mjs storyboards/NOME.wan.json [--res 480p|720p|1080p] [--so tomada] [--gastar]');

const geral = join(import.meta.dirname, '..', 'GERAL');
const plano = JSON.parse(readFileSync(positionals[0], 'utf8'));
const saida = (t) => join(geral, 'wan', `${t.nome}-${op.res}.mp4`);
const foto = (f) => new Uint8Array(readFileSync(join(geral, f)));
const fila = plano.tomadas.filter((t) => (!op.so || t.nome === op.so) && !existsSync(saida(t)));

for (const t of fila) {
  foto(t.inicio);
  if (t.fim) foto(t.fim);
  console.log(`${t.nome}: ${t.dur}s ${op.res} US$ ${(t.dur * PRECO[op.res]).toFixed(2)}`);
}
console.log(`Total: US$ ${fila.reduce((s, t) => s + t.dur * PRECO[op.res], 0).toFixed(2)}`);

if (op.gastar) {
  mkdirSync(join(geral, 'wan'), {recursive: true});
  const r = await Promise.allSettled(fila.map(async (t) => {
    const texto = `${t.direcao} ${plano.regra}`;
    const {video, warnings} = await generateVideo({
      model: plano.modelo,
      ...(t.fim
        ? {prompt: texto, frameImages: [{image: foto(t.inicio), frameType: 'first_frame'}, {image: foto(t.fim), frameType: 'last_frame'}]}
        : {prompt: {image: foto(t.inicio), text: texto}}),
      duration: t.dur,
      resolution: op.res,
      aspectRatio: 'adaptive',
      generateAudio: false,
      maxRetries: 0, // repetir um pedido pode cobrar duas vezes
    });
    writeFileSync(saida(t), video.uint8Array);
    if (warnings?.length) console.log(t.nome, warnings);
    console.log('Pronto:', saida(t));
  }));
  r.forEach((x, i) => x.status === 'rejected' && console.error(`Falhou ${fila[i].nome}:`, x.reason?.message));
  if (r.some((x) => x.status === 'rejected')) process.exitCode = 1;
}

# Claude Editor

    GERAL/         vídeos brutos (fora do git)
    CONCLUIDOS/    vídeos finalizados
    storyboards/   o plano de cada vídeo, para aprovar antes de renderizar

| Ferramenta | Para quê | Comando |
| --- | --- | --- |
| todas | instalar | `npm run setup` |
| Remotion | montar o vídeo a partir do storyboard | `scripts/render.sh storyboards/NOME.json` (`--rascunho` para prévia) |
| HyperFrames | cartela final animada | `scripts/encerramento.sh` |
| Whisper | transcrever e gerar legendas | `scripts/transcrever.sh GERAL/video.mp4 en` |
| yt-dlp | baixar referência que você pode usar | `scripts/baixar.sh URL` |
| FFmpeg | cortes, áudio, folha de imagens | `scripts/folha.sh GERAL/video.mp4` |

Para usar: coloque o vídeo em `GERAL/` e peça, por exemplo, "faça um reel de 20 segundos com GERAL/obra.mp4".

Precisa de Node 22.19+, Python 3 e FFmpeg. O exemplo `teste-crown.json` usa `GERAL/obra-crown.mp4`, cópia de `../content-machine/footage/fort-myers-crown-finished-walkthrough.mp4`, e `GERAL/encerramento.mp4`.

O Remotion é gratuito para pessoas e empresas de até 3 funcionários; acima disso exige licença (remotion.dev/license).

## ArtCraft

O [ArtCraft](https://github.com/storytold/artcraft) cria imagem, vídeo e música com IA. É um app de computador, com login próprio, e não tem entrada oficial para o Claude controlar. O uso é manual: gere no app, salve em `GERAL/` e o arquivo entra no storyboard como `midia` ou `musica`.

Bom para fundos, texturas e trilha. Nunca para mostrar obra: imagem de projeto é sempre foto ou vídeo real.

## Formato Anuncio

Anúncio 4:5 com narração, no estilo da referência enviada em dezembro de 2026: abertura, logo e telefone no topo, legenda com a palavra falada em amarelo, títulos grandes, faixa de oferta e logo girando no final. Exemplo: `storyboards/novo-ou-reforma.json` (campos em `remotion/Anuncio.tsx`).

1. Narração em `GERAL/`, com `scripts/transcrever.sh` para gerar o tempo das palavras. O Whisper escreve "Zephyrino's": corrija no JSON.
2. `python3 scripts/trilha.py storyboards/NOME.json GERAL/trilha.wav` cria a música e os efeitos (precisa de numpy e pillow).
3. `scripts/render.sh storyboards/NOME.json`

A mídia desse exemplo está no git, menos a música: coloque "Disco Ain't Old School" (Mixkit, faixa 935) em `GERAL/musica-disco.mp3` antes do passo 2.

## Câmera de cinema a partir de foto

`scripts/camera.py` move a câmera em 3D dentro de uma foto real, sem IA generativa: nada da obra é inventado. O plano fica em `storyboards/NOME.camera.json` e os vídeos em `GERAL/camera/`.

    uv pip install --python .venv/bin/python onnxruntime opencv-python-headless numpy
    curl -L -o modelos/midas-small.onnx https://github.com/isl-org/MiDaS/releases/download/v2_1/model-small.onnx
    .venv/bin/python scripts/camera.py storyboards/novo-ou-reforma.camera.json

`scripts/wan.mjs` faz o mesmo papel com o WAN (pago, precisa de chave da Vercel).

## Skills de montagem

Ficam em `.claude/skills/` na raiz do repositório. Atualize com `npx skills update`.

| Skill | Para quê | Como rodar |
| --- | --- | --- |
| `openchatcut` | Tirar pausas, cortar e legendar fala numa linha do tempo editável | `scripts/editores.sh openchatcut`, com `OPENCHATCUT_MCP_TOKEN` definido; MCP em `http://localhost:5199/api/external-mcp/mcp` |
| `hyperframes`, `reverse-any-video` | Refazer um vídeo de referência, todo editável | `npx hyperframes` |
| `openfilm` | Montar o filme ao vivo, com edição à mão | `scripts/editores.sh openfilm film render` na pasta do filme |

Os editores abrem em `localhost`: para ver a tela e mexer à mão, rode no seu computador. Na nuvem, o Claude usa os dois sem a tela.

### Anúncios com a abertura vertical do Z dourado

- `storyboards/portas.json`: portas e baseboard. `storyboards/corrimao.json`: corrimão externo, montado e ainda não renderizado.
- Abertura: `"som": true` usa o áudio do próprio vídeo (a música entra depois) e `"cheia": true` é para vídeo 9:16.
- `scripts/render.sh storyboards/NOME.json --vertical` sai em 1080x1920. Antes, rode `scripts/camera.py storyboards/NOME.camera.json --vertical`.
- Refaça câmera e trilha antes de renderizar: elas não ficam no git. A música `musica-disco.mp3` também não.
- O som original de `GERAL/portas/obra.mp4` foi retirado: era conversa interna da obra.
- `"contatos"` monta o cartão final com Instagram, site e chamada. Vídeo gravado andando treme: prefira quadros nítidos dele com movimento de `scripts/camera.py`.
- `node entradas/porta/render.mjs` gera a abertura "knock knock" (porta em 3D, som e voz) em `GERAL/entrada-porta.mp4`; com segundos no fim (`... 0.5 1.8`) tira só provas.

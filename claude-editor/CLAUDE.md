# Claude Editor

Editor de vídeo por conversa. Leia `ESTILO.md` antes de propor qualquer cena. Comandos no `README.md`.

1. **Preparar:** rode `npm run setup`. O bruto fica em `GERAL/`, que está fora do git: numa sessão na nuvem ele some quando a sessão termina.
2. **Assistir:** `scripts/folha.sh` gera uma imagem por segundo. Olhe a imagem antes de escolher trechos. Se houver fala, rode `scripts/transcrever.sh`.
3. **Storyboard:** escreva `storyboards/NOME.json` (campos em `remotion/Reel.tsx`, tipo `Cena`) e mostre ao usuário uma tabela com cena, trecho, duração e texto. **Espere a aprovação antes do render final.** Para mostrar, use `--rascunho`.
4. **Renderizar:** `scripts/render.sh`. Confira o resultado com `scripts/folha.sh` antes de entregar.

Corte fala só entre palavras, usando os tempos da transcrição. Corrija erros de transcrição no JSON antes de renderizar.

Nada é publicado sem aprovação e nada é impulsionado ou pago. `CONCLUIDOS/` não vai para o site (`.vercelignore`); vídeo que o Instagram precisa buscar em zeferinosusa.com continua em `content-machine/out/`.

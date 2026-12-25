import {Composition, staticFile} from 'remotion';
import {FPS, Reel, quadros, type Palavra, type Storyboard} from './Reel';

type Transcricao = {segments: {words?: {word: string; start: number; end: number}[]}[]};

const exemplo: Storyboard = {cenas: [{dur: 3, titulo: 'Escolha um *storyboard*'}]};

export const Root = () => (
  <Composition
    id="Reel"
    component={Reel}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={90}
    defaultProps={exemplo}
    calculateMetadata={async ({props}) => {
      const cenas = await Promise.all(
        props.cenas.map(async (cena) => {
          if (!cena.legendas) return cena;
          const r = await fetch(staticFile(cena.legendas));
          if (!r.ok) throw new Error(`Transcrição não encontrada em GERAL/: ${cena.legendas}`);
          const t = (await r.json()) as Transcricao;
          const palavras: Palavra[] = t.segments.flatMap((s) => s.words ?? []);
          return {...cena, palavras};
        }),
      );
      return {
        durationInFrames: cenas.reduce((n, c) => n + quadros(c.dur), 0),
        props: {...props, cenas},
      };
    }}
  />
);

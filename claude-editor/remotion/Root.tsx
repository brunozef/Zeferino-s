import {Composition, staticFile} from 'remotion';
import {Anuncio, duracaoAnuncio, type AnuncioProps} from './Anuncio';
import {FPS, Reel, quadros, type Palavra, type Storyboard} from './Reel';

type Transcricao = {segments: {words?: {word: string; start: number; end: number}[]}[]};

const exemplo: Storyboard = {cenas: [{dur: 3, titulo: 'Escolha um *storyboard*'}]};

const lerPalavras = async (arquivo: string): Promise<Palavra[]> => {
  const r = await fetch(staticFile(arquivo));
  if (!r.ok) throw new Error(`Transcrição não encontrada em GERAL/: ${arquivo}`);
  const t = (await r.json()) as Transcricao;
  return t.segments.flatMap((s) => s.words ?? []);
};

const anuncioVazio: AnuncioProps = {telefone: '', narracao: '', legendas: '', logoFinal: 1, cenas: [], titulos: []};

export const Root = () => (
  <>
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
          const palavras = await lerPalavras(cena.legendas);
          return {...cena, palavras};
        }),
      );
      return {
        durationInFrames: cenas.reduce((n, c) => n + quadros(c.dur), 0),
        props: {...props, cenas},
      };
    }}
  />
  <Composition
    id="Anuncio"
    component={Anuncio}
    width={1080}
    height={1350}
    fps={FPS}
    durationInFrames={90}
    defaultProps={anuncioVazio}
    calculateMetadata={async ({props}) => {
      if (!props.cenas.length) return {};
      return {
        durationInFrames: duracaoAnuncio(props),
        height: props.vertical ? 1920 : 1350,
        props: {...props, palavras: await lerPalavras(props.legendas)},
      };
    }}
  />
  </>
);

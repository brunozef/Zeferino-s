import {
  AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence,
  interpolate, staticFile, useCurrentFrame,
} from 'remotion';
import logo from '../../content-machine/assets/logo_stacked_transparent.png';
import {cor, fonte} from './estilo';

export const FPS = 30;
export const quadros = (s: number) => Math.round(s * FPS);

export type Palavra = {word: string; start: number; end: number};

export type Cena = {
  /** Vídeo ou foto dentro de GERAL/. Sem mídia, a cena é uma cartela com o logo. */
  midia?: string;
  /** Segundo do vídeo bruto em que o trecho começa */
  inicio?: number;
  /** Duração da cena no vídeo final, em segundos */
  dur: number;
  velocidade?: number;
  /** Usa o som do clipe */
  som?: boolean;
  etiqueta?: string;
  /** Palavras entre *asteriscos* saem em itálico dourado */
  titulo?: string;
  /** JSON do scripts/transcrever.sh, dentro de GERAL/ */
  legendas?: string;
  palavras?: Palavra[];
};

export type Storyboard = {
  cenas: Cena[];
  /** Música dentro de GERAL/ */
  musica?: string;
  volumeMusica?: number;
};

const suave = {
  easing: Easing.out(Easing.cubic),
  extrapolateLeft: 'clamp',
  extrapolateRight: 'clamp',
} as const;

const sombra = '0 2px 24px rgba(0,0,0,.55)';

const Titulo = ({texto, grande}: {texto: string; grande: boolean}) => {
  const f = useCurrentFrame();
  const palavras = texto
    .split(/(\*[^*]+\*)/)
    .flatMap((p) => {
      const destaque = /^\*.+\*$/.test(p);
      return p.replaceAll('*', '').split(/\s+/).filter(Boolean).map((t) => ({t, destaque}));
    });
  return (
    <div style={{
      fontFamily: fonte.serifa, fontSize: grande ? 116 : 88, lineHeight: 1.08, color: cor.papel,
      textShadow: sombra, display: 'flex', flexWrap: 'wrap', columnGap: '0.26em',
      justifyContent: grande ? 'center' : 'flex-start',
    }}>
      {palavras.map(({t, destaque}, i) => {
        const p = interpolate(f, [4 + i * 3, 18 + i * 3], [0, 1], suave);
        return (
          <span key={i} style={{
            // Pontuação logo depois de um destaque fica colada na palavra
            marginLeft: i > 0 && /^[.,!?;:…]+$/.test(t) ? '-0.26em' : undefined,
            opacity: p, translate: `0 ${(1 - p) * 36}px`,
            ...(destaque ? {fontStyle: 'italic', color: cor.lataoClaro} : {}),
          }}>{t}</span>
        );
      })}
    </div>
  );
};

/** Até 4 palavras por vez, com a palavra falada em dourado. */
const Legendas = ({cena}: {cena: Cena}) => {
  const f = useCurrentFrame();
  const inicio = cena.inicio ?? 0;
  const vel = cena.velocidade ?? 1;
  const t = inicio + (f / FPS) * vel;
  const doTrecho = (cena.palavras ?? []).filter((p) => p.end > inicio && p.start < inicio + cena.dur * vel);
  const grupos: Palavra[][] = [];
  for (const p of doTrecho) {
    const g = grupos.at(-1);
    const ultima = g?.at(-1);
    if (!g || !ultima || g.length >= 4 || p.start - ultima.end > 0.6 || /[.!?]$/.test(ultima.word)) grupos.push([p]);
    else g.push(p);
  }
  const i = grupos.findLastIndex((g) => g[0].start <= t);
  const grupo = grupos[i];
  if (!grupo || t > grupo.at(-1)!.end + 0.5) return null;
  return (
    <div style={{
      position: 'absolute', left: '50%', translate: '-50% 0', bottom: 470, width: 'max-content', maxWidth: 900,
      display: 'flex', flexWrap: 'wrap', justifyContent: 'center', columnGap: '0.28em', padding: '14px 32px',
      borderRadius: 10, background: 'rgba(22,21,20,.78)', fontFamily: fonte.sans, fontSize: 64, lineHeight: 1.25,
      color: cor.papel,
    }}>
      {grupo.map((p, k) => (
        <span key={k} style={{color: t >= p.start && t < (grupo[k + 1]?.start ?? p.end + 0.5) ? cor.lataoClaro : undefined}}>
          {p.word.trim()}
        </span>
      ))}
    </div>
  );
};

const CenaView = ({cena}: {cena: Cena}) => {
  const f = useCurrentFrame();
  const total = quadros(cena.dur);
  const foto = cena.midia && /\.(jpe?g|png|webp)$/i.test(cena.midia);
  const etiqueta = interpolate(f, [0, 14], [0, 1], suave);
  const cobre = {width: '100%', height: '100%', objectFit: 'cover'} as const;
  return (
    <AbsoluteFill style={{backgroundColor: cor.carvao}}>
      {cena.midia && (foto ? (
        <Img src={staticFile(cena.midia)} style={{...cobre, scale: String(interpolate(f, [0, total], [1, 1.07]))}} />
      ) : (
        <OffthreadVideo
          src={staticFile(cena.midia)}
          trimBefore={quadros(cena.inicio ?? 0)}
          playbackRate={cena.velocidade ?? 1}
          muted={!cena.som}
          style={cobre}
        />
      ))}
      {cena.midia && (cena.titulo || cena.etiqueta) && (
        <AbsoluteFill style={{background: 'linear-gradient(transparent 45%, rgba(16,15,14,.82) 82%)'}} />
      )}
      {!cena.midia && (
        <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', gap: 70, padding: 90}}>
          <Img src={logo} style={{width: 460, opacity: etiqueta}} />
          {cena.titulo && <Titulo texto={cena.titulo} grande />}
        </AbsoluteFill>
      )}
      {/* 400px livres embaixo e 90px dos lados: área que os botões do Instagram e do TikTok cobrem */}
      {cena.midia && (
        <div style={{position: 'absolute', left: 90, right: 150, bottom: 400}}>
          {cena.etiqueta && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 22, marginBottom: 24, opacity: etiqueta,
              fontFamily: fonte.sans, fontSize: 32, letterSpacing: '.16em', textTransform: 'uppercase',
              color: cor.lataoClaro, textShadow: sombra,
            }}>
              <span style={{width: 80 * etiqueta, height: 3, background: cor.latao}} />
              {cena.etiqueta}
            </div>
          )}
          {cena.titulo && <Titulo texto={cena.titulo} grande={false} />}
        </div>
      )}
      {cena.palavras && <Legendas cena={cena} />}
    </AbsoluteFill>
  );
};

export const Reel = ({cenas, musica, volumeMusica = 0.25}: Storyboard) => {
  let de = 0;
  return (
    <AbsoluteFill style={{backgroundColor: cor.carvao}}>
      {cenas.map((cena, i) => {
        const from = de;
        de += quadros(cena.dur);
        return (
          <Sequence key={i} from={from} durationInFrames={quadros(cena.dur)}>
            <CenaView cena={cena} />
          </Sequence>
        );
      })}
      {musica && <Audio src={staticFile(musica)} volume={volumeMusica} loop />}
    </AbsoluteFill>
  );
};

import type {CSSProperties} from 'react';
import {
  AbsoluteFill, Audio, Easing, Img, OffthreadVideo, Sequence,
  interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig,
} from 'remotion';
import logo from '../../content-machine/assets/logo_stacked_transparent.png';
import {cor} from './estilo';
import {FPS, quadros, type Palavra} from './Reel';

/** Anúncio 4:5 com narração: abertura, logo fixo, legenda por palavra, títulos grandes e oferta.
 *  Todos os tempos das cenas, dos títulos e das legendas contam a partir do fim da abertura. */
export type CenaAnuncio = {
  midia: string;
  de: number;
  ate: number;
  inicio?: number;
  velocidade?: number;
  zoom?: [number, number];
  /** Ponto da imagem que fica no quadro, em % */
  foco?: [number, number];
  transicao?: 'zoom' | 'vertical';
  /** Padrão: 1.04 em foto, 1.14 em vídeo */
  brilho?: number;
  /** Ajuste de cor em CSS, somado ao padrão. Ex.: "sepia(.12) contrast(1.1)" */
  cor?: string;
  /** Efeito sonoro dentro da cena: [início, duração], usado por scripts/trilha.py */
  som?: [number, number];
};

type Titulo = {
  tipo: 'cartoon' | 'limpo' | 'promo' | 'oferta';
  linhas: string[];
  faixa?: string;
  /** limpo: quadros por letra ao digitar (padrão 2) */
  ritmo?: number;
  de: number;
  ate: number;
};

export type AnuncioProps = {
  telefone: string;
  /** som: usa o áudio do próprio vídeo, baixado para não ficar mais alto que a voz. cheia: vídeo vertical que preenche o quadro */
  entrada?: {midia: string; dur: number; som?: boolean; cheia?: boolean; volume?: number};
  /** 1080x1920 em vez de 1080x1350; usa as tomadas de GERAL/camera-vertical */
  vertical?: boolean;
  narracao: string;
  legendas: string;
  palavras?: Palavra[];
  musica?: string;
  volumeMusica?: number;
  /** Quando o logo grande entra no centro */
  logoFinal: number;
  /** Cartão final: o logo sobe e entram Instagram, site e a chamada. Fica até o último quadro */
  contatos?: {de: number; instagram: string; site: string; chamada: string};
  cenas: CenaAnuncio[];
  titulos: Titulo[];
  /** Etiqueta sobre a imagem. nota: linha miúda, ex.: aviso de que a imagem é digital */
  rotulos?: {texto: string; nota?: string; destaque?: boolean; de: number; ate: number}[];
  /** Carinha que pula na tela. x, y: centro na faixa 4:5; tam em pixels; gira em graus */
  figurinhas?: {arquivo: string; x: number; y: number; tam: number; gira?: number; de: number; ate: number}[];
  /** Trechos em que o logo pequeno do topo some, ex.: quando o logo já está na cena */
  semLogo?: [number, number][];
};

const LADO = 1080;
const ALTO = 1350;
const AMARELO = '#ffe81a';
const preso = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Contorno grosso por fora da letra */
const contorno = (px: number, c: string): CSSProperties => ({
  WebkitTextStroke: `${px}px ${c}`,
  paintOrder: 'stroke fill',
  strokeLinejoin: 'round',
});

const Cena = ({cena, sai}: {cena: CenaAnuncio; sai?: CenaAnuncio['transicao']}) => {
  const f = useCurrentFrame();
  const total = quadros(cena.ate) - quadros(cena.de);
  const [z0, z1] = cena.zoom ?? [1, 1];
  const [x, y] = cena.foco ?? [50, 50];
  // Metade da transição no fim de uma cena, metade no começo da outra
  const entra = cena.transicao ? interpolate(f, [0, 8], [1, 0], {...preso, easing: Easing.out(Easing.cubic)}) : 0;
  const saindo = sai ? interpolate(f, [total - 6, total], [0, 1], {...preso, easing: Easing.in(Easing.cubic)}) : 0;
  const tipo = saindo > 0 ? sai : cena.transicao;
  const forca = Math.max(entra, saindo);
  const zoom = interpolate(f, [0, total], [z0, z1], {easing: Easing.inOut(Easing.ease)})
    * (tipo === 'zoom' ? (saindo > 0 ? 1 + saindo * 0.6 : 1 + entra * 0.45) : 1 + forca * 0.7);
  const desloca = tipo === 'vertical' ? (saindo > 0 ? -saindo : entra) * 420 : 0;
  const midia: CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${x}% ${y}%`};
  const foto = /\.(jpe?g|png|webp)$/i.test(cena.midia);
  const id = `borrao-${cena.de}`;
  return (
    <AbsoluteFill style={{background: cor.carvao, overflow: 'hidden'}}>
      {forca > 0 && (
        <svg width={0} height={0} style={{position: 'absolute'}}>
          <filter id={id} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={tipo === 'vertical' ? `2 ${forca * 70}` : `${forca * 22}`} edgeMode="duplicate" />
          </filter>
        </svg>
      )}
      <AbsoluteFill style={{
        transformOrigin: `${x}% ${y}%`, transform: `translateY(${desloca}px) scale(${zoom})`,
        filter: `${forca > 0 ? `url(#${id}) ` : ''}contrast(1.06) saturate(1.12) brightness(${cena.brilho ?? (foto ? 1.04 : 1.14)}) ${cena.cor ?? ''}`,
      }}>
        {foto ? <Img src={staticFile(cena.midia)} style={midia} /> : (
          <OffthreadVideo src={staticFile(cena.midia)} trimBefore={quadros(cena.inicio ?? 0)}
            playbackRate={cena.velocidade ?? 1} muted style={midia} />
        )}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Abertura = ({midia, dur, som, cheia, volume = 0.42}: NonNullable<AnuncioProps['entrada']>) => {
  const f = useCurrentFrame();
  const alto = useVideoConfig().height;
  const fim = quadros(dur);
  const saida = interpolate(f, [fim - 7, fim], [0, 1], {...preso, easing: Easing.in(Easing.cubic)});
  // O vídeo é 16:9: aparece 40% maior que a largura exata, sem cortar o logo, e se mistura à própria cena desfocada em cima e embaixo
  const altura = LADO * 1.4 * (9 / 16);
  return (
    <AbsoluteFill style={{background: '#050403', overflow: 'hidden', transform: `scale(${1 + saida * 0.6})`, filter: saida ? `blur(${saida * 20}px)` : undefined}}>
      {!cheia && (
        <OffthreadVideo src={staticFile(midia)} muted
          style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', scale: '1.5', filter: 'blur(150px) brightness(.28)'}} />
      )}
      <div style={cheia ? {position: 'absolute', width: LADO, height: 1920, top: (alto - 1920) / 2} : {
        position: 'absolute', width: LADO * 1.4, height: altura, left: -LADO * 0.2, top: (alto - altura) / 2,
        maskImage: 'linear-gradient(transparent, #000 22%, #000 80%, transparent)',
      }}>
        <OffthreadVideo src={staticFile(midia)} muted={!som} style={{width: '100%', height: '100%'}}
          volume={(q) => interpolate(q, [fim - 10, fim], [volume, 0], preso)} />
      </div>
    </AbsoluteFill>
  );
};

/** Só o Z e o nome: as linhas miúdas do logo não são legíveis no celular */
const Logo = ({largura}: {largura: number}) => {
  const alto = largura * (941 / 1612);
  return (
    <div style={{width: largura, height: alto * 0.775, overflow: 'hidden'}}>
      <Img src={logo} style={{width: largura, display: 'block'}} />
    </div>
  );
};

const Assinatura = ({telefone, grande, fim, sobe}: {telefone: string; grande: boolean; fim?: number; sobe?: number}) => {
  const f = useCurrentFrame();
  const alto = sobe === undefined ? 400 : interpolate(f, [sobe, sobe + 14], [400, 170], {...preso, easing: Easing.inOut(Easing.cubic)});
  const ent = interpolate(f, [2, 34], [0, 1], {...preso, easing: Easing.out(Easing.cubic)});
  const sai = fim ? interpolate(f, [fim - 24, fim - 2], [0, 1], {...preso, easing: Easing.in(Easing.cubic)}) : 0;
  const p = ent * (1 - sai);
  const fone = interpolate(f, [2, 18], [0, 1], preso) * (1 - sai);
  const larg = grande ? 700 : 350;
  return (
    <div style={{
      position: 'absolute', left: 0, right: 0, top: grande ? alto : 26, display: 'flex', flexDirection: 'column',
      alignItems: 'center', gap: grande ? 22 : 6, perspective: 1400,
    }}>
      <div style={{
        opacity: Math.min(1, p * 3),
        transform: `scale(${0.3 + 0.7 * p}) rotateY(${(1 - p) * 540}deg) rotateZ(${(1 - p) * -18}deg)`,
        filter: `blur(${(1 - p) * 6}px) drop-shadow(0 0 ${grande ? 3 : 2}px #000) drop-shadow(0 4px ${grande ? 22 : 12}px rgba(0,0,0,.9))`,
      }}>
        <Logo largura={larg} />
      </div>
      <div style={{
        fontFamily: 'Montserrat', fontWeight: 800, fontSize: grande ? 88 : 46, lineHeight: 1.1, letterSpacing: '-.01em',
        color: AMARELO, ...contorno(grande ? 12 : 7, '#000'),
        clipPath: `inset(-40% ${100 - fone * 110}% -40% -10%)`,
        filter: `drop-shadow(0 0 ${grande ? 16 : 9}px rgba(255,214,60,.95))`,
      }}>{telefone}</div>
    </div>
  );
};

const Contatos = ({instagram, site, chamada}: NonNullable<AnuncioProps['contatos']>) => {
  const f = useCurrentFrame();
  const entra = (n: number) => interpolate(f, [8 + n * 6, 20 + n * 6], [0, 1], {...preso, easing: Easing.out(Easing.back(1.4))});
  const linha = (n: number, topo: number): CSSProperties => ({
    position: 'absolute', left: 0, right: 0, top: topo, height: 84, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22,
    fontFamily: 'Montserrat', fontWeight: 800, fontSize: 54, letterSpacing: '-.02em', color: '#fff', ...contorno(9, '#000'),
    opacity: Math.min(1, Math.max(0, entra(n)) * 1.5), transform: `translateY(${(1 - entra(n)) * 50}px)`,
    filter: 'drop-shadow(0 4px 8px rgba(0,0,0,.7))',
  });
  return (
    <>
      <div style={linha(0, 648)}>
        <svg width={76} height={76} viewBox="0 0 76 76" style={{flex: 'none'}}>
          <defs><linearGradient id="ig" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stopColor="#feda75" /><stop offset=".35" stopColor="#fa7e1e" /><stop offset=".65" stopColor="#d62976" /><stop offset="1" stopColor="#6b3fc9" /></linearGradient></defs>
          <rect width={76} height={76} rx={19} fill="url(#ig)" />
          <rect x={15} y={15} width={46} height={46} rx={14} fill="none" stroke="#fff" strokeWidth={5.5} />
          <circle cx={38} cy={38} r={11} fill="none" stroke="#fff" strokeWidth={5.5} /><circle cx={51.5} cy={24.5} r={3.4} fill="#fff" />
        </svg>
        <span>{instagram}</span>
      </div>
      <div style={{...linha(1, 748), fontSize: 66}}>
        <svg width={72} height={72} viewBox="0 0 72 72" style={{flex: 'none'}} fill="none" stroke="#fff" strokeWidth={5}>
          <circle cx={36} cy={36} r={31} fill="#0b0b0b" /><ellipse cx={36} cy={36} rx={13} ry={31} /><path d="M5 36H67M10 20H62M10 52H62" />
        </svg>
        <span>{site}</span>
      </div>
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 864, height: 112, display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: 'linear-gradient(90deg, #8f0000, #b30000 45%, #f20000)', transform: `scaleY(${Math.max(0, entra(2))})`,
        fontFamily: 'Poppins', fontWeight: 700, fontSize: 66, color: '#fff',
      }}>{chamada}</div>
    </>
  );
};

const limpa = (s: string) => s.trim().replace(/[.,!?;:]+$/, '').toUpperCase();

const Legendas = ({palavras}: {palavras: Palavra[]}) => {
  const t = useCurrentFrame() / FPS;
  const grupos: Palavra[][] = [];
  for (const p of palavras) {
    const g = grupos.at(-1);
    const ultima = g?.at(-1);
    const letras = g ? g.reduce((n, w) => n + limpa(w.word).length + 1, 0) : 0;
    if (!g || !ultima || g.length >= 3 || letras + limpa(p.word).length > 17 || /[.,!?;:]$/.test(ultima.word.trim())) grupos.push([p]);
    else g.push(p);
  }
  const i = grupos.findLastIndex((g) => g[0].start <= t);
  const g = grupos[i];
  if (!g || t > g.at(-1)!.end + 0.6) return null;
  const pop = interpolate(t - g[0].start, [0, 0.1], [0.9, 1], preso);
  return (
    <div style={{
      position: 'absolute', left: 0, right: 0, top: 1012, display: 'flex', justifyContent: 'center', gap: 16,
      fontFamily: 'Montserrat', fontWeight: 900, fontSize: 64, letterSpacing: '-.035em', scale: String(pop),
      filter: 'drop-shadow(0 4px 3px rgba(0,0,0,.6))',
    }}>
      {g.map((p, k) => (
        <span key={k} style={{
          color: t >= p.start && t < (g[k + 1]?.start ?? Infinity) ? AMARELO : '#fff', ...contorno(12, '#000'),
        }}>{limpa(p.word)}</span>
      ))}
    </div>
  );
};

/** Letras que caem no lugar, com risquinhos dos lados */
const Cartoon = ({linhas}: {linhas: string[]}) => {
  const f = useCurrentFrame();
  let n = 0;
  const risco = interpolate(f, [26, 32], [0, 1], preso);
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 560, textAlign: 'center'}}>
      {[-1, 1].map((lado) => (
        <svg key={lado} viewBox="0 0 150 170" width={150} height={170} style={{
          position: 'absolute', top: -96, [lado < 0 ? 'left' : 'right']: 28,
          transform: `scaleX(${lado}) rotate(0deg)`, transformOrigin: '20% 100%',
        }}>
          {['M18 92 L10 28', 'M50 96 L66 46', 'M74 112 L128 62', 'M86 138 L126 124', 'M88 160 L142 164'].map((d) => (
            <path key={d} d={d} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - risco} opacity={risco ? 1 : 0}
              stroke="#fff" strokeWidth={9} strokeLinecap="round" style={{filter: 'drop-shadow(0 0 3px rgba(0,0,0,.7))'}} />
          ))}
        </svg>
      ))}
      {linhas.map((l) => (
        <div key={l} style={{height: 132, whiteSpace: 'pre'}}>
          {[...l].map((c) => {
            const i = n++;
            const p = spring({frame: f - 2 - i, fps: FPS, config: {damping: 13, stiffness: 170}});
            const giro = (random(`g${i}`) - 0.5) * 8;
            return (
              <span key={i} style={{
                display: 'inline-block', fontFamily: 'Luckiest Guy', fontSize: 122, lineHeight: '132px', color: '#fff',
                ...contorno(20, '#111'), opacity: Math.min(1, p * 2),
                transform: `translate(${(1 - p) * -60}px, ${(1 - p) * -50}px) rotate(${giro + (1 - p) * -30}deg)`,
                filter: 'drop-shadow(0 0 2px #fff) drop-shadow(0 0 2px #fff)',
              }}>{c}</span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

const Digitado = ({linhas, estilo, topo, ritmo = 2}: {linhas: string[]; estilo: CSSProperties; topo: number; ritmo?: number}) => {
  const f = useCurrentFrame();
  let n = 0;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: topo, textAlign: 'center', whiteSpace: 'pre', ...estilo}}>
      {linhas.map((l) => (
        <div key={l}>
          {[...l].map((c) => {
            const i = n++;
            return <span key={i} style={{opacity: f >= i * ritmo ? 1 : 0}}>{c}</span>;
          })}
        </div>
      ))}
    </div>
  );
};

const Oferta = ({linhas, faixa}: {linhas: string[]; faixa?: string}) => {
  const f = useCurrentFrame();
  const abre = interpolate(f, [0, 9], [0, 1], {...preso, easing: Easing.out(Easing.cubic)});
  const texto = interpolate(f, [9, 16], [0, 1], preso);
  return (
    <>
      <AbsoluteFill style={{background: 'linear-gradient(transparent 35%, rgba(0,0,0,.55) 56%, transparent 85%)', opacity: abre}} />
      <div style={{
        position: 'absolute', left: 0, right: 0, top: 612, textAlign: 'center', whiteSpace: 'pre',
        fontFamily: 'Anton', fontSize: 168, lineHeight: '210px', color: '#fff', textShadow: '0 6px 26px rgba(0,0,0,.6)',
      }}>
        {[...linhas.join(' ')].map((c, i) => {
          const p = interpolate(f, [3 + i, 11 + i], [0, 1], {...preso, easing: Easing.out(Easing.back(1.6))});
          return <span key={i} style={{display: 'inline-block', opacity: Math.min(1, p * 2), transform: `translateY(${(1 - p) * 40}px) scale(${0.5 + p * 0.5})`}}>{c}</span>;
        })}
      </div>
      {faixa && (
        <div style={{
          position: 'absolute', left: 0, right: 0, top: 836, height: 128, display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'linear-gradient(90deg, #8f0000, #b30000 45%, #f20000)', transform: `scaleY(${abre})`,
        }}>
          <span style={{fontFamily: 'Poppins', fontWeight: 700, fontSize: 68, color: '#fff', opacity: texto}}>{faixa}</span>
        </div>
      )}
    </>
  );
};

const TituloView = ({t}: {t: Titulo}) => {
  if (t.tipo === 'cartoon') return <Cartoon linhas={t.linhas} />;
  if (t.tipo === 'oferta') return <Oferta linhas={t.linhas} faixa={t.faixa} />;
  if (t.tipo === 'limpo') {
    return <Digitado linhas={t.linhas} ritmo={t.ritmo} topo={640} estilo={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 126, lineHeight: '142px', letterSpacing: '-.02em', color: '#fff', textShadow: '0 4px 24px rgba(0,0,0,.55)'}} />;
  }
  return <Digitado linhas={t.linhas} topo={500} estilo={{fontFamily: 'Luckiest Guy', fontSize: 214, lineHeight: '206px', color: '#fff', ...contorno(30, '#111'), filter: 'drop-shadow(0 8px 12px rgba(0,0,0,.5))'}} />;
};

const Rotulo = ({texto, nota, destaque}: {texto: string; nota?: string; destaque?: boolean}) => {
  const p = interpolate(useCurrentFrame(), [0, 5], [0, 1], {...preso, easing: Easing.out(Easing.cubic)});
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 1130, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, opacity: p}}>
      {texto && <span style={{
        fontFamily: 'Montserrat', fontWeight: 800, fontSize: 40, letterSpacing: '.04em', lineHeight: '64px', padding: '0 30px', borderRadius: 8,
        color: destaque ? '#111' : '#fff', background: destaque ? AMARELO : 'rgba(0,0,0,.72)', boxShadow: '0 4px 14px rgba(0,0,0,.4)',
      }}>{texto}</span>}
      {nota && <span style={{fontFamily: 'Montserrat', fontWeight: 800, fontSize: 27, color: '#fff', textShadow: '0 0 4px #000, 0 0 8px #000, 0 1px 3px #000'}}>{nota}</span>}
    </div>
  );
};

const Figurinha = ({arquivo, x, y, tam, gira = 0}: NonNullable<AnuncioProps['figurinhas']>[number]) => {
  const f = useCurrentFrame();
  const p = spring({frame: f, fps: FPS, config: {damping: 8, stiffness: 190, mass: 0.7}});
  // Treme de medo logo depois de aparecer e acalma
  const medo = interpolate(f, [5, 10, 30], [0, 1, 0.25], preso);
  return (
    <Img src={staticFile(arquivo)} style={{
      position: 'absolute', left: x - tam / 2, top: y - tam / 2, width: tam, height: tam,
      transform: `translateX(${Math.sin(f * 2.1) * 7 * medo}px) rotate(${gira + (1 - p) * -40}deg) scale(${p})`,
      filter: 'drop-shadow(0 0 5px #fff) drop-shadow(0 0 5px #fff) drop-shadow(0 12px 18px rgba(0,0,0,.55))',
    }} />
  );
};

export const duracaoAnuncio = (p: AnuncioProps) => quadros(p.entrada?.dur ?? 0) + quadros(p.cenas.at(-1)?.ate ?? 1);

export const Anuncio = (p: AnuncioProps) => {
  const f = useCurrentFrame();
  const ent = quadros(p.entrada?.dur ?? 0);
  const fim = quadros(p.cenas.at(-1)!.ate);
  const logoGrande = quadros(p.logoFinal);
  // Textos ficam na faixa 4:5 central: no vertical, fora dos botões do Reels
  const faixa: CSSProperties = {top: ((p.vertical ? 1920 : ALTO) - ALTO) / 2, height: ALTO};
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {p.entrada && (
        <Sequence durationInFrames={ent}><Abertura {...p.entrada} /></Sequence>
      )}
      <Sequence from={ent} durationInFrames={fim}>
        {p.cenas.map((c, i) => (
          <Sequence key={i} from={quadros(c.de)} durationInFrames={quadros(c.ate) - quadros(c.de)}>
            <Cena cena={p.vertical ? {...c, midia: c.midia.replace(/^camera\//, 'camera-vertical/')} : c} sai={p.cenas[i + 1]?.transicao} />
          </Sequence>
        ))}
        <AbsoluteFill style={{background: 'linear-gradient(rgba(0,0,0,.5), transparent 26%)'}} />
        {p.titulos.map((t, i) => (
          <Sequence key={i} from={quadros(t.de)} durationInFrames={quadros(t.ate) - quadros(t.de)}><AbsoluteFill style={faixa}><TituloView t={t} /></AbsoluteFill></Sequence>
        ))}
        <Sequence durationInFrames={logoGrande}><AbsoluteFill style={{...faixa, opacity: (p.semLogo ?? []).some(([a, b]) => f >= quadros(a) + ent && f < quadros(b) + ent) ? 0 : 1}}><Assinatura telefone={p.telefone} grande={false} /></AbsoluteFill></Sequence>
        <Sequence from={logoGrande} durationInFrames={fim - logoGrande}>
          <AbsoluteFill style={{background: `rgba(0,0,0,${p.contatos ? 0.5 : 0.35})`}} />
          <AbsoluteFill style={faixa}><Assinatura telefone={p.telefone} grande fim={p.contatos ? undefined : fim - logoGrande}
            sobe={p.contatos && quadros(p.contatos.de) - logoGrande} /></AbsoluteFill>
        </Sequence>
        {p.contatos && (
          <Sequence from={quadros(p.contatos.de)}><AbsoluteFill style={faixa}><Contatos {...p.contatos} /></AbsoluteFill></Sequence>
        )}
        {(p.rotulos ?? []).map((r, i) => (
          <Sequence key={i} from={quadros(r.de)} durationInFrames={quadros(r.ate) - quadros(r.de)}><AbsoluteFill style={faixa}><Rotulo {...r} /></AbsoluteFill></Sequence>
        ))}
        {(p.figurinhas ?? []).map((g, i) => (
          <Sequence key={i} from={quadros(g.de)} durationInFrames={quadros(g.ate) - quadros(g.de)}><AbsoluteFill style={faixa}><Figurinha {...g} /></AbsoluteFill></Sequence>
        ))}
        <AbsoluteFill style={faixa}><Legendas palavras={p.palavras ?? []} /></AbsoluteFill>
        <Audio src={staticFile(p.narracao)} />
      </Sequence>
      {p.musica && <Audio src={staticFile(p.musica)} volume={(f) => {
        const base = p.volumeMusica ?? 0.2;
        // Alta na abertura, baixa quando a narração começa
        return interpolate(f, [ent - 8, ent + 4], [Math.min(1, base * 3), base], preso);
      }} />}
    </AbsoluteFill>
  );
};

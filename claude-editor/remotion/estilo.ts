import {continueRender, delayRender} from 'remotion';
import inter from '../../fonts/inter-500.woff';
import italica from '../../fonts/pagella-italic.woff';
import serifa from '../../fonts/pagella-regular.woff';

// Mesmas cores e fontes do site (ver ../ESTILO.md)
export const cor = {carvao: '#161514', latao: '#b8956a', lataoClaro: '#d2b48a', papel: '#fbfaf7'};
export const fonte = {serifa: 'Pagella', sans: 'Inter'};

const espera = delayRender('Carregando fontes');
Promise.all(
  [
    new FontFace('Pagella', `url(${serifa})`),
    new FontFace('Pagella', `url(${italica})`, {style: 'italic'}),
    new FontFace('Inter', `url(${inter})`),
  ].map(async (f) => document.fonts.add(await f.load())),
).then(() => continueRender(espera));

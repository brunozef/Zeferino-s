import {continueRender, delayRender} from 'remotion';
import anton from '@fontsource/anton/files/anton-latin-400-normal.woff2';
import luckiest from '@fontsource/luckiest-guy/files/luckiest-guy-latin-400-normal.woff2';
import mont8 from '@fontsource/montserrat/files/montserrat-latin-800-normal.woff2';
import mont9 from '@fontsource/montserrat/files/montserrat-latin-900-normal.woff2';
import poppins from '@fontsource/poppins/files/poppins-latin-700-normal.woff2';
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
    // Fontes do formato Anuncio
    new FontFace('Anton', `url(${anton})`),
    new FontFace('Luckiest Guy', `url(${luckiest})`),
    new FontFace('Montserrat', `url(${mont8})`, {weight: '800'}),
    new FontFace('Montserrat', `url(${mont9})`, {weight: '900'}),
    new FontFace('Poppins', `url(${poppins})`, {weight: '700'}),
  ].map(async (f) => document.fonts.add(await f.load())),
).then(() => continueRender(espera));

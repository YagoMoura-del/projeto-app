/**
 * Design tokens do RevisãoTech (identidade visual v2 — lavanda + índigo).
 * Cores, espaçamentos, raios, tipografia e sombras usados em todas as telas.
 */
export const cores = {
  // Marca
  primaria: '#3B2BB3',
  primariaEscura: '#281C86',
  primariaMedia: '#5B4BD6',
  primariaClara: '#EEEBFE',
  lavanda: '#E4DFFC',
  lavandaForte: '#C9C0F7',
  menu: '#33248F', // fundo da barra lateral (desktop)
  menuEscuro: '#261A72',
  menuAtivo: 'rgba(255,255,255,0.16)',

  // Estados
  foco: '#4A3AD1',
  focoClaro: '#ECE9FD',
  pausa: '#0F9F8A',
  pausaClara: '#D5F5EF',
  sucesso: '#22A05B',
  sucessoClaro: '#E1F6E8',
  alerta: '#E0811A',
  alertaClaro: '#FFF0DF',
  perigo: '#D9304A',
  perigoClaro: '#FDE7EA',
  dica: '#FFF3E6',

  // Neutros
  fundo: '#F4F2FE',
  superficie: '#FFFFFF',
  borda: '#E6E2F8',
  texto: '#1C1650',
  textoSecundario: '#4A4775',
  textoSuave: '#7C79A0',
  branco: '#FFFFFF',
};

/** Paleta oferecida ao cadastrar uma matéria (cor_hex). */
export const CORES_MATERIA = [
  '#3B2BB3', '#5B4BD6', '#2F80ED', '#14A38B', '#F5A623', '#EF5B5B',
  '#A3366B', '#22A05B', '#E0811A', '#7C3AED', '#0EA5E9', '#475569',
];

export const espaco = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 };

export const raio = { sm: 10, md: 14, lg: 18, xl: 24, pilula: 999 };

export const fonte = {
  titulo: { fontSize: 26, fontWeight: '800', color: cores.texto, letterSpacing: -0.6 },
  subtitulo: { fontSize: 18, fontWeight: '800', color: cores.texto, letterSpacing: -0.2 },
  corpo: { fontSize: 15, color: cores.texto },
  legenda: { fontSize: 13, color: cores.textoSuave },
};

export const sombra = {
  shadowColor: '#3B2BB3',
  shadowOpacity: 0.08,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 6 },
  elevation: 3,
};

/** Largura a partir da qual o app usa o layout de desktop (menu lateral). */
export const LARGURA_DESKTOP = 900;

/** Largura máxima do conteúdo em telas de celular/tablet (RNF02). */
export const LARGURA_MAXIMA = 760;

/** Largura máxima da área de conteúdo no desktop. */
export const LARGURA_MAXIMA_DESKTOP = 1240;

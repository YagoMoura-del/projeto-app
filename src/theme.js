/**
 * Design tokens do RevisãoTech (identidade visual v2 — lavanda + índigo).
 * Cores, espaçamentos, raios, tipografia e sombras usados em todas as telas.
 */
import { criarCores } from '@/lib/tema';

/** Cores do tema claro (também são as do app no celular). */
const CLARO = {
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
  avisoTexto: '#92400E',
  dicaBorda: '#FBE3C9',
  perigoFundo: '#FFF5F6',
  perigoBorda: '#F6B9C3',

  // Neutros
  fundo: '#F4F2FE',
  superficie: '#FFFFFF',
  borda: '#E6E2F8',
  bordaSuave: '#EEEBFB',
  separador: '#F0EEFB',
  hover: '#FAF9FF',
  trilho: '#ECE9FB',
  desligado: '#D6D2EE',
  bloqueado: '#F0EEF8',
  bloqueadoIcone: '#B8B4D3',
  futura: '#F1F2F8',
  texto: '#1C1650',
  textoSecundario: '#4A4775',
  textoSuave: '#7C79A0',
  // Texto/ícone sobre fundos coloridos da marca (botão primário, chip ativo, aviso)
  branco: '#FFFFFF',
  veu: 'rgba(28,22,80,0.45)',
};

/** Cores do tema escuro (só na web). */
const ESCURO = {
  primaria: '#A497FF',
  primariaEscura: '#BEB5FF',
  primariaMedia: '#8E80F5',
  primariaClara: '#2A2552',
  lavanda: '#2E2858',
  lavandaForte: '#463E80',
  menu: '#0C0A1D',
  menuEscuro: '#08061A',
  menuAtivo: 'rgba(255,255,255,0.12)',

  foco: '#A497FF',
  focoClaro: '#2A2552',
  pausa: '#3CCBB4',
  pausaClara: '#123A35',
  sucesso: '#4CC983',
  sucessoClaro: '#15352A',
  alerta: '#F0A04B',
  alertaClaro: '#3A2A16',
  perigo: '#FF6B7F',
  perigoClaro: '#3D1A24',
  dica: '#2E2516',
  avisoTexto: '#F3C984',
  dicaBorda: '#4A3A1E',
  perigoFundo: '#2E1720',
  perigoBorda: '#5A2A36',

  fundo: '#121026',
  superficie: '#1B1834',
  borda: '#2E2A4D',
  bordaSuave: '#2A2648',
  separador: '#26223F',
  hover: '#221E3F',
  trilho: '#2A2648',
  desligado: '#3C3762',
  bloqueado: '#25213F',
  bloqueadoIcone: '#6C6790',
  futura: '#24203D',
  texto: '#ECEAF8',
  textoSecundario: '#B6B1D4',
  textoSuave: '#8A85AC',
  branco: '#15112E',
  veu: 'rgba(5,4,14,0.7)',
};

export const cores = criarCores('c', CLARO, ESCURO);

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

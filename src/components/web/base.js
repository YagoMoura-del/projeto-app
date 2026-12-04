/**
 * Base do design web (desktop) do RevisãoTech — "mesa de estudo".
 *
 * Princípios:
 * - Menos caixas: seções separadas por espaço e linhas finas; superfície
 *   branca só para objetos (tabelas, formulário, cronômetro).
 * - Uma fonte de personalidade (Bricolage Grotesque) só em títulos,
 *   números e no cronômetro; o resto usa a fonte do sistema.
 * - Ações direto onde a informação está (ex.: "Concluir" na linha).
 */
import { Children } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { criarCores, iniciarTema } from '@/lib/tema';

export const web = criarCores(
  'w',
  {
    tinta: '#17123F',
    tintaSuave: '#55507A',
    tintaFraca: '#6B6790',
    indigo: '#3B2BB3',
    indigoEscuro: '#2A1E8C',
    indigoNevoa: '#ECEAFB',
    sobreIndigo: '#FFFFFF', // texto/ícone em cima do índigo
    fundo: '#EEEDF5',
    papel: '#FFFFFF',
    linha: '#DCD8EB',
    linhaForte: '#C8C3DE',
    grade: '#EFEDF6',
    trilho: '#ECEAF5',
    hover: '#FAF9FE',
    hoverSuave: '#F7F6FC',
    segmentos: '#E8E6F3',
    barra: '#A99FEA',
    atraso: '#C4303F',
    atrasoNevoa: '#FBE9EB',
    atrasoBorda: '#F0C6CB',
    feito: '#15805A',
    feitoNevoa: '#E4F5EC',
    medio: '#9A5F06',
    pausa: '#0F9F8A',
    destaque: '#F2A93B',
    avisoFundo: '#FFF4E2',
    avisoTexto: '#7A4505',
    avisoIcone: '#A15C07',
    bloqueado: '#F0EEF8',
    bloqueadoIcone: '#A9A4C8',
    desligado: '#D6D2EE',
    curvaSem: '#C9C4E0',
    menu: '#1E1660',
    menuAtivo: '#FFFFFF',
    menuAtivoTexto: '#17123F',
    menuBorda: 'transparent',
    sombra: 'rgba(23,18,63,0.07)',
  },
  {
    tinta: '#EEECFA',
    tintaSuave: '#B3AED0',
    tintaFraca: '#8580A8',
    indigo: '#A497FF',
    indigoEscuro: '#BEB5FF',
    indigoNevoa: '#29244F',
    sobreIndigo: '#15112E',
    fundo: '#121026',
    papel: '#1B1834',
    linha: '#2C2848',
    linhaForte: '#3C3762',
    grade: '#26223F',
    trilho: '#2A2648',
    hover: '#221E3F',
    hoverSuave: '#221E3F',
    segmentos: '#0E0C20',
    barra: '#6A5ED0',
    atraso: '#FF6B7A',
    atrasoNevoa: '#3B1C26',
    atrasoBorda: '#5A2A36',
    feito: '#4CC98B',
    feitoNevoa: '#16352B',
    medio: '#E5A54A',
    pausa: '#3CCBB4',
    destaque: '#F2A93B',
    avisoFundo: '#33260F',
    avisoTexto: '#F3C984',
    avisoIcone: '#F0A04B',
    bloqueado: '#25213F',
    bloqueadoIcone: '#6C6790',
    desligado: '#3C3762',
    curvaSem: '#4A4570',
    menu: '#0C0A1D',
    menuAtivo: '#2B2554',
    menuAtivoTexto: '#F1EFFF',
    menuBorda: '#211D3B',
    sombra: 'rgba(0,0,0,0.35)',
  }
);

/** Fonte de títulos (web). No celular usa a fonte do sistema. */
export const DISPLAY = Platform.OS === 'web' ? "'Bricolage Grotesque', system-ui, sans-serif" : undefined;

let fontesCarregadas = false;
/** Carrega a fonte de títulos do Google Fonts (só na web, uma vez). */
export function carregarFontesWeb() {
  if (Platform.OS !== 'web' || fontesCarregadas || typeof document === 'undefined') return;
  fontesCarregadas = true;
  iniciarTema();
  const pre = document.createElement('link');
  pre.rel = 'preconnect';
  pre.href = 'https://fonts.gstatic.com';
  pre.crossOrigin = 'anonymous';
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&display=swap';
  document.head.append(pre, link);
  carregarAnimacoesWeb();
}

/**
 * Animações da versão web, em CSS puro (leve e sem travar a tela).
 * Os componentes marcam os elementos com `dataSet` (vira data-* no HTML):
 *   data-anim="entrada"  -> sobe e aparece (com data-ordem 0..7 escalonando)
 *   data-anim="saida"    -> some deslizando (linha concluída)
 *   data-anim="surge"    -> aparece com leve zoom (janelas)
 *   data-anim="barra"    -> barra de gráfico crescendo de baixo para cima
 *   data-anim="faixa"    -> barra horizontal se preenchendo da esquerda
 *   data-anim="curva"    -> desenha a linha da curva do esquecimento
 *   data-linha           -> linha de tabela com destaque ao passar o mouse
 * Quem pediu "reduzir movimento" no sistema não vê nenhuma delas.
 */
const CSS_ANIMACOES = `
@keyframes rt-entrada { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
@keyframes rt-saida { to { opacity: 0; transform: translateX(24px); } }
@keyframes rt-surge { from { opacity: 0; transform: translateY(8px) scale(.96); } to { opacity: 1; transform: none; } }
@keyframes rt-barra { from { transform: scaleY(0); } to { transform: scaleY(1); } }
@keyframes rt-traco { from { stroke-dasharray: 1 1; stroke-dashoffset: 1; } to { stroke-dasharray: 1 1; stroke-dashoffset: 0; } }
@keyframes rt-aparece { from { opacity: 0; } to { opacity: 1; } }
@keyframes rt-ponto { 0% { opacity: 0; transform: scale(0); } 70% { opacity: 1; transform: scale(1.35); } 100% { opacity: 1; transform: scale(1); } }
@keyframes rt-faixa { from { transform: scaleX(0); } to { transform: scaleX(1); } }
@keyframes rt-pulso { 0%, 100% { opacity: 1; } 50% { opacity: .35; } }

[data-anim="entrada"] { animation: rt-entrada .5s cubic-bezier(.2,.7,.2,1) both; }
[data-ordem="1"] { animation-delay: .06s; } [data-ordem="2"] { animation-delay: .12s; }
[data-ordem="3"] { animation-delay: .18s; } [data-ordem="4"] { animation-delay: .24s; }
[data-ordem="5"] { animation-delay: .30s; } [data-ordem="6"] { animation-delay: .36s; }
[data-ordem="7"] { animation-delay: .42s; }
[data-anim="saida"] { animation: rt-saida .28s ease-in forwards; pointer-events: none; }
[data-anim="surge"] { animation: rt-surge .24s cubic-bezier(.2,.7,.2,1) both; }
[data-anim="barra"] { transform-origin: bottom; animation: rt-barra .7s cubic-bezier(.2,.7,.2,1) both; }
[data-anim="faixa"] { transform-origin: left; animation: rt-faixa .8s cubic-bezier(.2,.7,.2,1) .3s both; }
[data-anim="pulso"] { animation: rt-pulso 1.6s ease-in-out infinite; }

[data-anim="curva"] path[stroke-linejoin] { animation: rt-traco 2.2s linear .35s both; }
[data-anim="curva"] path[stroke-dasharray] { animation: rt-aparece .9s ease-out 1.1s both; }
[data-anim="curva"] circle { transform-box: fill-box; transform-origin: center; animation: rt-ponto .45s ease-out both; }
[data-anim="curva"] circle:nth-of-type(1) { animation-delay: .2s; }
[data-anim="curva"] circle:nth-of-type(2) { animation-delay: .5s; }
[data-anim="curva"] circle:nth-of-type(3) { animation-delay: 1.1s; }
[data-anim="curva"] circle:nth-of-type(4) { animation-delay: 2.0s; }

[role="button"], [role="link"], [role="tab"], [role="checkbox"], [role="radio"], [role="switch"] {
  transition: background-color .16s ease, border-color .16s ease, color .16s ease, opacity .16s ease, transform .12s ease, box-shadow .16s ease;
}
/* Foco do teclado (Tab): contorno visível só para quem navega pelo teclado */
[role="button"]:focus-visible, [role="link"]:focus-visible, [role="tab"]:focus-visible, [role="radio"]:focus-visible,
[role="switch"]:focus-visible, [role="checkbox"]:focus-visible, a:focus-visible, input[type="checkbox"]:focus-visible {
  outline: 2px solid var(--rt-c-primaria); outline-offset: 2px; border-radius: 10px;
}
[data-linha] { transition: background-color .16s ease; }
[data-linha]:hover { background-color: var(--rt-w-hover); }
[data-trilho] { transition: width .9s linear, background-color .3s ease; }
[data-holofote] { transition: top .4s cubic-bezier(.2,.7,.2,1), left .4s cubic-bezier(.2,.7,.2,1), width .4s cubic-bezier(.2,.7,.2,1), height .4s cubic-bezier(.2,.7,.2,1), opacity .2s ease; }
input, textarea { transition: border-color .16s ease, box-shadow .16s ease; }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation: none !important; transition: none !important; }
}
`;

let animacoesCarregadas = false;
export function carregarAnimacoesWeb() {
  if (Platform.OS !== 'web' || animacoesCarregadas || typeof document === 'undefined') return;
  animacoesCarregadas = true;
  const estilo = document.createElement('style');
  estilo.id = 'rt-animacoes';
  estilo.textContent = CSS_ANIMACOES;
  document.head.append(estilo);
}

/** Atalho para marcar um elemento com animação de entrada escalonada. */
export function entrada(ordem = 0) {
  return { anim: 'entrada', ordem: String(Math.min(7, ordem)) };
}

/** Área de conteúdo com rolagem e largura máxima confortável. */
export function Pagina({ children, larguraMaxima = 1360 }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: web.fundo }} contentContainerStyle={s.paginaConteudo}>
      <View style={{ width: '100%', maxWidth: larguraMaxima, alignSelf: 'center' }}>
        {/* Cada bloco da página entra em sequência, de cima para baixo */}
        {Children.toArray(children).map((filho, i) => (
          <View key={filho.key ?? i} dataSet={entrada(i)}>{filho}</View>
        ))}
      </View>
    </ScrollView>
  );
}

const DIAS = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
export function dataPorExtenso(d = new Date()) {
  const dia = DIAS[d.getDay()];
  return `${dia.charAt(0).toUpperCase()}${dia.slice(1)}, ${d.getDate()} de ${MESES[d.getMonth()]}`;
}

/** Topo das páginas: linha de contexto, título grande e ações à direita. */
export function Topo({ contexto, titulo, apoio, acoes, voltar, cor }) {
  return (
    <View style={s.topo}>
      <View style={{ flex: 1, minWidth: 0 }}>
        {voltar ? (
          <Pressable onPress={voltar.onPress} accessibilityRole="button" accessibilityLabel="Voltar" style={({ hovered }) => [s.voltar, hovered && { color: web.indigo }]}>
            <Ionicons name="chevron-back" size={16} color={web.tintaSuave} />
            <Text style={s.voltarTexto}>{voltar.rotulo || 'Voltar'}</Text>
          </Pressable>
        ) : null}
        {contexto ? <Text style={s.contexto}>{contexto}</Text> : null}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          {cor ? <View style={{ width: 16, height: 16, borderRadius: 5, backgroundColor: cor }} /> : null}
          <Text style={[s.titulo, { flexShrink: 1 }]} accessibilityRole="header">{titulo}</Text>
        </View>
        {apoio ? <Text style={s.apoio}>{apoio}</Text> : null}
      </View>
      {acoes ? <View style={s.acoes}>{acoes}</View> : null}
    </View>
  );
}

/** Título de seção: texto forte + complemento opcional à direita. */
export function Secao({ titulo, direita, children, style, tour }) {
  return (
    <View style={style} dataSet={tour ? { tour } : undefined}>
      <View style={s.secaoTopo}>
        <Text style={s.secaoTitulo} accessibilityRole="header">{titulo}</Text>
        {direita}
      </View>
      {children}
    </View>
  );
}

/** Superfície branca com linha fina (sem sombra). */
export function Folha({ children, style, tour }) {
  return <View style={[s.folha, style]} dataSet={tour ? { tour } : undefined}>{children}</View>;
}

/** Botão de texto/ícone discreto (ações de linha). */
export function AcaoLinha({ icone, rotulo, onPress, perigo, mostrarRotulo = false }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      style={({ hovered, pressed }) => [s.acaoLinha, hovered && { backgroundColor: perigo ? web.atrasoNevoa : web.indigoNevoa }, pressed && { opacity: 0.7 }]}
    >
      <Ionicons name={icone} size={17} color={perigo ? web.atraso : web.tintaSuave} />
      {mostrarRotulo ? <Text style={[s.acaoLinhaTexto, perigo && { color: web.atraso }]}>{rotulo}</Text> : null}
    </Pressable>
  );
}

/** Botões da versão web: primário (índigo), secundário (contorno) e sutil. */
export function BotaoWeb({ titulo, icone, onPress, variante = 'primario', carregando, desabilitado, style }) {
  const v = {
    primario: { fundo: web.indigo, fundoHover: web.indigoEscuro, texto: web.sobreIndigo, borda: web.indigo },
    secundario: { fundo: web.papel, fundoHover: web.indigoNevoa, texto: web.indigo, borda: web.linhaForte },
    sutil: { fundo: 'transparent', fundoHover: web.indigoNevoa, texto: web.indigo, borda: 'transparent' },
    perigo: { fundo: web.papel, fundoHover: web.atrasoNevoa, texto: web.atraso, borda: web.atrasoBorda },
  }[variante];
  return (
    <Pressable
      onPress={onPress}
      disabled={desabilitado || carregando}
      accessibilityRole="button"
      accessibilityLabel={titulo}
      accessibilityState={{ disabled: !!(desabilitado || carregando), busy: !!carregando }}
      style={({ hovered, pressed }) => [
        s.botao,
        { backgroundColor: hovered ? v.fundoHover : v.fundo, borderColor: v.borda },
        (desabilitado || carregando) && { opacity: 0.55 },
        pressed && { transform: [{ scale: 0.98 }] },
        style,
      ]}
    >
      {icone ? <Ionicons name={icone} size={17} color={v.texto} /> : null}
      <Text style={[s.botaoTexto, { color: v.texto }]}>{carregando ? 'Aguarde...' : titulo}</Text>
    </Pressable>
  );
}

/** Controle segmentado (ex.: períodos 7/30/90 dias, modos do Pomodoro). */
export function Segmentos({ opcoes, valor, aoMudar, rotulo }) {
  return (
    <View style={s.segmentos} accessibilityRole="tablist" accessibilityLabel={rotulo}>
      {opcoes.map((o) => {
        const ativo = o.valor === valor;
        return (
          <Pressable
            key={String(o.valor)}
            onPress={() => aoMudar(o.valor)}
            accessibilityRole="tab"
            accessibilityLabel={o.rotulo}
            accessibilityState={{ selected: ativo }}
            style={({ hovered }) => [s.segmento, ativo && s.segmentoAtivo, hovered && !ativo && { backgroundColor: web.hover }]}
          >
            <Text style={[s.segmentoTexto, ativo && { color: web.tinta }]}>{o.rotulo}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Marcador de dificuldade em texto colorido (sem "pílula"). */
const DIF = { facil: ['Fácil', web.feito], medio: ['Médio', web.medio], dificil: ['Difícil', web.atraso] };
export function Dificuldade({ valor }) {
  const [rotulo, cor] = DIF[valor] || DIF.medio;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
      <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: cor }} />
      <Text style={{ fontSize: 14, color: web.tintaSuave }}>{rotulo}</Text>
    </View>
  );
}

export const s = StyleSheet.create({
  paginaConteudo: { paddingHorizontal: 48, paddingTop: 36, paddingBottom: 140 }, // espaço para a Revi no canto
  topo: { flexDirection: 'row', alignItems: 'flex-end', gap: 24, marginBottom: 32 },
  voltar: { flexDirection: 'row', alignItems: 'center', gap: 2, marginBottom: 10, alignSelf: 'flex-start' },
  voltarTexto: { fontSize: 14, color: web.tintaSuave, fontWeight: '600' },
  contexto: { fontSize: 15, color: web.tintaSuave, marginBottom: 6 },
  titulo: { fontFamily: DISPLAY, fontSize: 40, lineHeight: 46, fontWeight: '700', color: web.tinta, letterSpacing: -1 },
  apoio: { fontSize: 17, color: web.tintaSuave, marginTop: 8, lineHeight: 24, maxWidth: 640 },
  acoes: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  secaoTopo: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14, gap: 12 },
  secaoTitulo: { fontFamily: DISPLAY, fontSize: 21, fontWeight: '700', color: web.tinta, letterSpacing: -0.3 },
  // Moldura dos blocos: borda visível + sombra leve (no escuro a sombra some no fundo)
  folha: { backgroundColor: web.papel, borderRadius: 16, borderWidth: 1, borderColor: web.linha, shadowColor: web.sombra, shadowOpacity: 1, shadowRadius: 12, shadowOffset: { width: 0, height: 3 } },
  acaoLinha: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingVertical: 7, borderRadius: 8 },
  acaoLinhaTexto: { fontSize: 14, fontWeight: '600', color: web.tintaSuave },
  botao: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 42, paddingHorizontal: 18, borderRadius: 10, borderWidth: 1 },
  botaoTexto: { fontSize: 15, fontWeight: '700' },
  segmentos: { flexDirection: 'row', backgroundColor: web.segmentos, borderRadius: 10, padding: 3, alignSelf: 'flex-start' },
  segmento: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  segmentoAtivo: { backgroundColor: web.papel, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } },
  segmentoTexto: { fontSize: 14, fontWeight: '700', color: web.tintaSuave },
});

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
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

export const web = {
  tinta: '#17123F',
  tintaSuave: '#55507A',
  tintaFraca: '#8A86A8',
  indigo: '#3B2BB3',
  indigoEscuro: '#2A1E8C',
  indigoNevoa: '#ECEAFB',
  fundo: '#F3F2F9',
  papel: '#FFFFFF',
  linha: '#E4E1F0',
  linhaForte: '#D3CFE6',
  atraso: '#D93F4C',
  atrasoNevoa: '#FBE9EB',
  feito: '#1E9E6A',
  feitoNevoa: '#E4F5EC',
  menu: '#1E1660',
};

/** Fonte de títulos (web). No celular usa a fonte do sistema. */
export const DISPLAY = Platform.OS === 'web' ? "'Bricolage Grotesque', system-ui, sans-serif" : undefined;

let fontesCarregadas = false;
/** Carrega a fonte de títulos do Google Fonts (só na web, uma vez). */
export function carregarFontesWeb() {
  if (Platform.OS !== 'web' || fontesCarregadas || typeof document === 'undefined') return;
  fontesCarregadas = true;
  const pre = document.createElement('link');
  pre.rel = 'preconnect';
  pre.href = 'https://fonts.gstatic.com';
  pre.crossOrigin = 'anonymous';
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500..800&display=swap';
  document.head.append(pre, link);
}

/** Área de conteúdo com rolagem e largura máxima confortável. */
export function Pagina({ children, larguraMaxima = 1360 }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: web.fundo }} contentContainerStyle={s.paginaConteudo}>
      <View style={{ width: '100%', maxWidth: larguraMaxima, alignSelf: 'center' }}>{children}</View>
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
export function Secao({ titulo, direita, children, style }) {
  return (
    <View style={style}>
      <View style={s.secaoTopo}>
        <Text style={s.secaoTitulo} accessibilityRole="header">{titulo}</Text>
        {direita}
      </View>
      {children}
    </View>
  );
}

/** Superfície branca com linha fina (sem sombra). */
export function Folha({ children, style }) {
  return <View style={[s.folha, style]}>{children}</View>;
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
    primario: { fundo: web.indigo, fundoHover: web.indigoEscuro, texto: '#fff', borda: web.indigo },
    secundario: { fundo: web.papel, fundoHover: web.indigoNevoa, texto: web.indigo, borda: web.linhaForte },
    sutil: { fundo: 'transparent', fundoHover: web.indigoNevoa, texto: web.indigo, borda: 'transparent' },
    perigo: { fundo: web.papel, fundoHover: web.atrasoNevoa, texto: web.atraso, borda: '#F0C6CB' },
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
            style={({ hovered }) => [s.segmento, ativo && s.segmentoAtivo, hovered && !ativo && { backgroundColor: 'rgba(59,43,179,0.06)' }]}
          >
            <Text style={[s.segmentoTexto, ativo && { color: web.tinta }]}>{o.rotulo}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Marcador de dificuldade em texto colorido (sem "pílula"). */
const DIF = { facil: ['Fácil', '#1E9E6A'], medio: ['Médio', '#C27A0E'], dificil: ['Difícil', '#D93F4C'] };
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
  paginaConteudo: { paddingHorizontal: 48, paddingTop: 36, paddingBottom: 64 },
  topo: { flexDirection: 'row', alignItems: 'flex-end', gap: 24, marginBottom: 32 },
  voltar: { flexDirection: 'row', alignItems: 'center', gap: 2, marginBottom: 10, alignSelf: 'flex-start' },
  voltarTexto: { fontSize: 14, color: web.tintaSuave, fontWeight: '600' },
  contexto: { fontSize: 15, color: web.tintaSuave, marginBottom: 6 },
  titulo: { fontFamily: DISPLAY, fontSize: 40, lineHeight: 46, fontWeight: '700', color: web.tinta, letterSpacing: -1 },
  apoio: { fontSize: 17, color: web.tintaSuave, marginTop: 8, lineHeight: 24, maxWidth: 640 },
  acoes: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  secaoTopo: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14, gap: 12 },
  secaoTitulo: { fontFamily: DISPLAY, fontSize: 21, fontWeight: '700', color: web.tinta, letterSpacing: -0.3 },
  folha: { backgroundColor: web.papel, borderRadius: 16, borderWidth: 1, borderColor: web.linha },
  acaoLinha: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 8, paddingVertical: 7, borderRadius: 8 },
  acaoLinhaTexto: { fontSize: 14, fontWeight: '600', color: web.tintaSuave },
  botao: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, height: 42, paddingHorizontal: 18, borderRadius: 10, borderWidth: 1 },
  botaoTexto: { fontSize: 15, fontWeight: '700' },
  segmentos: { flexDirection: 'row', backgroundColor: '#E8E6F3', borderRadius: 10, padding: 3, alignSelf: 'flex-start' },
  segmento: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: 8 },
  segmentoAtivo: { backgroundColor: web.papel, shadowColor: '#17123F', shadowOpacity: 0.08, shadowRadius: 3, shadowOffset: { width: 0, height: 1 } },
  segmentoTexto: { fontSize: 14, fontWeight: '700', color: web.tintaSuave },
});

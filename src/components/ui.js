/**
 * Componentes de interface reutilizáveis do RevisãoTech (design v2).
 * Centralizar aqui mantém o visual idêntico em todas as telas,
 * no celular e no desktop.
 */
import { useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  cores,
  espaco,
  fonte,
  raio,
  sombra,
  CORES_MATERIA,
  LARGURA_DESKTOP,
  LARGURA_MAXIMA,
  LARGURA_MAXIMA_DESKTOP,
} from '@/theme';
import { DIFICULDADES, LISTA_DIFICULDADES } from '@/lib/revisao';
import { imagemDoAvatar } from '@/components/Medalha';

/** true quando a janela é larga o bastante para o layout de desktop. */
export function useDesktop() {
  const { width } = useWindowDimensions();
  return width >= LARGURA_DESKTOP;
}

/* -------------------------------------------------------------------------- */
/* Layout                                                                     */
/* -------------------------------------------------------------------------- */

/** Container de tela: área segura + largura máxima centralizada (RNF02). */
/**
 * Empurra o conteúdo para cima quando o teclado abre (celular).
 * Necessário porque no Android "edge-to-edge" (padrão no Expo atual) a
 * janela não encolhe sozinha com o teclado: sem isso, o teclado cobre os
 * campos e a tela "pula" ao tocar para digitar. No navegador não faz nada.
 */
export function EvitarTeclado({ children, style }) {
  if (Platform.OS === 'web') return <View style={[{ flex: 1 }, style]}>{children}</View>;
  return (
    <KeyboardAvoidingView behavior="padding" style={[{ flex: 1 }, style]}>
      {children}
    </KeyboardAvoidingView>
  );
}

export function Tela({ children, rolar = false, style, refreshControl, edges = ['top'], fundo }) {
  const desktop = useDesktop();
  const conteudo = (
    <View
      style={[
        styles.conteudo,
        desktop && styles.conteudoDesktop,
        { maxWidth: desktop ? LARGURA_MAXIMA_DESKTOP : LARGURA_MAXIMA },
        style,
      ]}
    >
      {children}
    </View>
  );
  return (
    <SafeAreaView style={[styles.tela, fundo && { backgroundColor: fundo }]} edges={edges}>
      <EvitarTeclado>
        {rolar ? (
          <ScrollView
            contentContainerStyle={styles.rolagem}
            refreshControl={refreshControl}
            keyboardShouldPersistTaps="handled"
          >
            {conteudo}
          </ScrollView>
        ) : (
          conteudo
        )}
      </EvitarTeclado>
    </SafeAreaView>
  );
}

/** Círculo com a inicial do nome. */
/**
 * Foto do aluno: foto enviada, corujinha escolhida ou a inicial do nome.
 * `foto` vem de useAuth().foto ({ url, avatar }).
 */
export function Avatar({ nome = '', tamanho = 36, onPress, foto, rotulo = 'Abrir perfil', style }) {
  const fonte = foto?.url ? { uri: foto.url } : foto?.avatar ? imagemDoAvatar(foto.avatar) : null;
  const corpo = (
    <View style={[styles.avatar, { width: tamanho, height: tamanho, borderRadius: tamanho / 2, overflow: 'hidden' }, style]}>
      {fonte ? (
        <Image source={fonte} style={{ width: tamanho, height: tamanho }} resizeMode="cover" accessibilityIgnoresInvertColors />
      ) : (
        <Text style={[styles.avatarTexto, { fontSize: tamanho * 0.42 }]}>{(nome.trim().charAt(0) || '?').toUpperCase()}</Text>
      )}
    </View>
  );
  if (!onPress) return corpo;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={rotulo} hitSlop={6}>
      {corpo}
    </Pressable>
  );
}

/**
 * Cabeçalho das telas: título, subtítulo e ações à direita.
 * `voltar` mostra uma seta à esquerda (telas internas no celular).
 */
export function Cabecalho({ titulo, subtitulo, direita, voltar, centralizado = false }) {
  return (
    <View style={styles.cabecalho}>
      {voltar ? <BotaoIcone icone="chevron-back" rotulo="Voltar" cor={cores.texto} tamanho={24} onPress={voltar} /> : null}
      <View style={{ flex: 1, alignItems: centralizado ? 'center' : 'flex-start' }}>
        <Text style={[fonte.titulo, centralizado && { fontSize: 20 }]} accessibilityRole="header" numberOfLines={2}>
          {titulo}
        </Text>
        {subtitulo ? <Text style={styles.cabecalhoSub}>{subtitulo}</Text> : null}
      </View>
      {direita ?? (voltar && centralizado ? <View style={{ width: 40 }} /> : null)}
    </View>
  );
}

export function Cartao({ children, style, onPress, acessibilidade }) {
  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={acessibilidade}
        style={({ pressed, hovered }) => [styles.cartao, hovered && styles.cartaoHover, pressed && { opacity: 0.9 }, style]}
      >
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.cartao, style]}>{children}</View>;
}

/** Título de seção com ação opcional à direita ("Ver todas →"). */
export function TituloSecao({ titulo, acao, aoTocarAcao, style }) {
  return (
    <View style={[styles.tituloSecao, style]}>
      <Text style={styles.tituloSecaoTexto}>{titulo}</Text>
      {acao ? (
        <Pressable onPress={aoTocarAcao} accessibilityRole="button" hitSlop={8} style={styles.tituloSecaoAcao}>
          <Text style={styles.tituloSecaoAcaoTexto}>{acao}</Text>
          <Ionicons name="arrow-forward" size={15} color={cores.primaria} />
        </Pressable>
      ) : null}
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Botões e campos                                                            */
/* -------------------------------------------------------------------------- */

const VARIANTES = {
  primario: { fundo: cores.primaria, texto: cores.branco, borda: cores.primaria },
  secundario: { fundo: cores.primariaClara, texto: cores.primaria, borda: cores.primariaClara },
  contorno: { fundo: cores.superficie, texto: cores.primaria, borda: cores.lavandaForte },
  neutro: { fundo: cores.superficie, texto: cores.texto, borda: cores.borda },
  perigo: { fundo: cores.perigoFundo, texto: cores.perigo, borda: cores.perigoBorda },
  fantasma: { fundo: 'transparent', texto: cores.primaria, borda: 'transparent' },
};

export function Botao({
  titulo,
  onPress,
  variante = 'primario',
  icone,
  iconeDireita,
  carregando = false,
  desabilitado = false,
  compacto = false,
  grande = false,
  style,
  corFundo,
}) {
  const v = VARIANTES[variante];
  const inativo = desabilitado || carregando;
  const corTexto = corFundo ? '#FFFFFF' : v.texto;
  return (
    <Pressable
      onPress={onPress}
      disabled={inativo}
      accessibilityRole="button"
      accessibilityState={{ disabled: inativo, busy: carregando }}
      accessibilityLabel={titulo}
      style={({ pressed, hovered }) => [
        styles.botao,
        compacto && styles.botaoCompacto,
        grande && styles.botaoGrande,
        { backgroundColor: corFundo || v.fundo, borderColor: corFundo || v.borda },
        variante === 'primario' && !corFundo && styles.botaoSombra,
        hovered && !inativo && { opacity: 0.92 },
        pressed && !inativo && { transform: [{ scale: 0.985 }] },
        inativo && { opacity: 0.55 },
        style,
      ]}
    >
      {carregando ? (
        <ActivityIndicator color={corTexto} />
      ) : (
        <>
          {icone ? <Ionicons name={icone} size={compacto ? 16 : grande ? 22 : 18} color={corTexto} /> : null}
          {titulo ? (
            <Text style={[styles.botaoTexto, compacto && { fontSize: 14 }, grande && { fontSize: 18 }, { color: corTexto }]}>
              {titulo}
            </Text>
          ) : null}
          {iconeDireita ? <Ionicons name={iconeDireita} size={compacto ? 15 : 18} color={corTexto} /> : null}
        </>
      )}
    </Pressable>
  );
}

export function BotaoIcone({ icone, onPress, rotulo, cor = cores.textoSecundario, tamanho = 20, fundo }) {
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      style={({ pressed, hovered }) => [
        styles.botaoIcone,
        fundo && { backgroundColor: fundo },
        hovered && { backgroundColor: cores.primariaClara },
        pressed && { opacity: 0.6 },
      ]}
    >
      <Ionicons name={icone} size={tamanho} color={cor} />
    </Pressable>
  );
}

export function Campo({ rotulo, erro, senha = false, icone, style, ...props }) {
  const [oculto, setOculto] = useState(senha);
  const [focado, setFocado] = useState(false);
  return (
    <View style={[{ marginBottom: espaco.lg }, style]}>
      {rotulo ? <Text style={styles.rotulo}>{rotulo}</Text> : null}
      <View style={[styles.campo, focado && styles.campoFocado, erro && { borderColor: cores.perigo }]}>
        {icone ? <Ionicons name={icone} size={19} color={focado ? cores.primaria : cores.textoSuave} /> : null}
        <TextInput
          placeholderTextColor={cores.textoSuave}
          secureTextEntry={oculto}
          onFocus={() => setFocado(true)}
          onBlur={() => setFocado(false)}
          accessibilityLabel={rotulo || props.placeholder}
          style={styles.input}
          {...props}
        />
        {senha ? (
          <Pressable
            onPress={() => setOculto((o) => !o)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={oculto ? 'Mostrar senha' : 'Ocultar senha'}
          >
            <Ionicons name={oculto ? 'eye-off-outline' : 'eye-outline'} size={20} color={cores.textoSuave} />
          </Pressable>
        ) : null}
      </View>
      {erro ? <Text style={styles.erroCampo}>{erro}</Text> : null}
    </View>
  );
}

/**
 * Seletor em lista (substitui o <select>): mostra o valor atual e abre
 * as opções numa janela. opcoes: [{ valor, rotulo, cor? }]
 */
export function Seletor({ rotulo, valor, opcoes, aoMudar, placeholder = 'Selecione', erro }) {
  const [aberto, setAberto] = useState(false);
  const atual = opcoes.find((o) => o.valor === valor);
  return (
    <View style={{ marginBottom: espaco.lg }}>
      {rotulo ? <Text style={styles.rotulo}>{rotulo}</Text> : null}
      <Pressable
        onPress={() => setAberto(true)}
        accessibilityRole="button"
        accessibilityLabel={rotulo ? `${rotulo}: ${atual?.rotulo || placeholder}` : atual?.rotulo || placeholder}
        style={[styles.campo, erro && { borderColor: cores.perigo }]}
      >
        {atual?.cor ? <View style={[styles.pontinho, { backgroundColor: atual.cor, width: 10, height: 10, borderRadius: 5 }]} /> : null}
        <Text style={[styles.input, { paddingVertical: 14 }, !atual && { color: cores.textoSuave }]} numberOfLines={1}>
          {atual?.rotulo || placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color={cores.textoSecundario} />
      </Pressable>
      {erro ? <Text style={styles.erroCampo}>{erro}</Text> : null}
      <Folha visivel={aberto} aoFechar={() => setAberto(false)} titulo={rotulo || placeholder}>
        {opcoes.length === 0 ? (
          <Text style={[fonte.legenda, { textAlign: 'center', padding: espaco.lg }]}>Nenhuma opção disponível.</Text>
        ) : (
          opcoes.map((o) => {
            const ativo = o.valor === valor;
            return (
              <Pressable
                key={o.valor}
                onPress={() => {
                  aoMudar(o.valor);
                  setAberto(false);
                }}
                accessibilityRole="button"
                accessibilityState={{ selected: ativo }}
                style={({ hovered }) => [styles.opcao, hovered && { backgroundColor: cores.fundo }, ativo && { backgroundColor: cores.primariaClara }]}
              >
                {o.cor ? <View style={[styles.pontinho, { backgroundColor: o.cor, width: 10, height: 10, borderRadius: 5 }]} /> : null}
                <Text style={[styles.opcaoTexto, ativo && { color: cores.primaria }]}>{o.rotulo}</Text>
                {ativo ? <Ionicons name="checkmark-circle" size={20} color={cores.primaria} /> : null}
              </Pressable>
            );
          })
        )}
      </Folha>
    </View>
  );
}

/** Linha com rótulo e interruptor (Switch). */
export function LinhaInterruptor({ icone, titulo, descricao, valor, aoMudar, desabilitado = false, travado = false, extra }) {
  return (
    <View style={[styles.linhaInterruptor, desabilitado && { opacity: 0.55 }]}>
      {icone ? <Ionicons name={icone} size={20} color={cores.primaria} /> : null}
      <View style={{ flex: 1 }}>
        <Text style={styles.linhaTitulo}>{titulo}</Text>
        {descricao ? <Text style={fonte.legenda}>{descricao}</Text> : null}
      </View>
      {extra}
      <Switch
        value={valor}
        onValueChange={aoMudar}
        disabled={desabilitado || travado}
        trackColor={{ true: cores.primaria, false: cores.desligado }}
        thumbColor="#FFFFFF"
        activeThumbColor="#FFFFFF"
        accessibilityLabel={titulo}
      />
    </View>
  );
}

/** Linha de menu (ícone + texto + seta), como nas telas de perfil. */
export function LinhaMenu({ icone, corIcone = cores.primaria, titulo, valor, onPress, perigo = false }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={valor ? `${titulo}: ${valor}` : titulo}
      style={({ hovered, pressed }) => [styles.linhaMenu, hovered && { backgroundColor: cores.fundo }, pressed && { opacity: 0.8 }]}
    >
      <Ionicons name={icone} size={20} color={perigo ? cores.perigo : corIcone} />
      <Text style={[styles.linhaTitulo, { flex: 1 }, perigo && { color: cores.perigo }]}>{titulo}</Text>
      {valor ? <Text style={fonte.legenda}>{valor}</Text> : null}
      <Ionicons name="chevron-forward" size={18} color={cores.textoSuave} />
    </Pressable>
  );
}

/* -------------------------------------------------------------------------- */
/* Chips, selos e indicadores                                                 */
/* -------------------------------------------------------------------------- */

/** Chip de filtro (pílula): ativo = preenchido. */
export function Chip({ rotulo, ativo, onPress, icone }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: ativo }}
      accessibilityLabel={rotulo}
      style={({ hovered }) => [styles.chip, ativo && styles.chipAtivo, hovered && !ativo && { borderColor: cores.lavandaForte }]}
    >
      {icone ? <Ionicons name={icone} size={15} color={ativo ? cores.branco : cores.texto} /> : null}
      <Text style={[styles.chipTexto, ativo && { color: cores.branco }]}>{rotulo}</Text>
    </Pressable>
  );
}

export function SeloDificuldade({ dificuldade, style }) {
  const d = DIFICULDADES[dificuldade] || DIFICULDADES.medio;
  return (
    <View style={[styles.selo, { backgroundColor: d.fundo }, style]}>
      <Text style={[styles.seloTexto, { color: d.cor }]}>{d.rotulo}</Text>
    </View>
  );
}

export function Selo({ texto, cor = cores.textoSecundario, fundo = cores.fundo, icone, style }) {
  return (
    <View style={[styles.selo, { backgroundColor: fundo }, style]}>
      {icone ? <Ionicons name={icone} size={12} color={cor} /> : null}
      <Text style={[styles.seloTexto, { color: cor }]}>{texto}</Text>
    </View>
  );
}

export function BarraProgresso({ valor, cor = cores.primaria, altura = 8, fundo = cores.trilho }) {
  const pct = Math.max(0, Math.min(1, valor || 0));
  return (
    <View
      style={[styles.barraFundo, { height: altura, backgroundColor: fundo }]}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }}
    >
      <View style={{ width: `${pct * 100}%`, height: '100%', backgroundColor: cor, borderRadius: raio.pilula }} />
    </View>
  );
}

/** Cartão de indicador: ícone, rótulo, valor grande e detalhe. */
export function CartaoIndicador({ icone, corIcone = cores.primaria, fundoIcone = cores.primariaClara, rotulo, valor, unidade, detalhe, style, compacto = false }) {
  return (
    <Cartao style={[styles.indicador, compacto && styles.indicadorCompacto, style]}>
      <View style={[styles.indicadorIcone, { backgroundColor: fundoIcone }]}>
        <Ionicons name={icone} size={22} color={corIcone} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={styles.indicadorRotulo} numberOfLines={1}>{rotulo}</Text>
        <Text style={styles.indicadorValor} numberOfLines={1}>
          {valor}
          {unidade ? <Text style={styles.indicadorUnidade}> {unidade}</Text> : null}
        </Text>
        {detalhe ? <View style={{ marginTop: 4, flexDirection: 'row' }}>{detalhe}</View> : null}
      </View>
    </Cartao>
  );
}

/** Mini gráfico de barras (decorativo + informativo). */
export function MiniBarras({ valores, cor = cores.primariaMedia, altura = 56, largura = 8 }) {
  const max = Math.max(1, ...valores);
  return (
    <View style={[styles.miniBarras, { height: altura }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {valores.map((v, i) => (
        <View
          key={i}
          style={{
            width: largura,
            height: Math.max(4, (v / max) * altura),
            borderRadius: 3,
            backgroundColor: cor,
            opacity: 0.35 + (0.65 * (i + 1)) / valores.length,
          }}
        />
      ))}
    </View>
  );
}

/** Dica com lâmpada (fundo pêssego). */
export function Dica({ children, style }) {
  return (
    <View style={[styles.dica, style]}>
      <Ionicons name="bulb" size={22} color="#F5A623" />
      <Text style={styles.dicaTexto}>{children}</Text>
      <Ionicons name="bar-chart" size={20} color={cores.primariaMedia} />
    </View>
  );
}

/* -------------------------------------------------------------------------- */
/* Estados de interface (RNF07)                                               */
/* -------------------------------------------------------------------------- */

export function Carregando({ mensagem = 'Carregando...' }) {
  return (
    <View style={styles.centro} accessibilityLiveRegion="polite">
      <ActivityIndicator size="large" color={cores.primaria} />
      <Text style={[fonte.legenda, { marginTop: espaco.md }]}>{mensagem}</Text>
    </View>
  );
}

export function EstadoVazio({ icone = 'sparkles-outline', titulo, mensagem, acao, compacto = false }) {
  return (
    <View style={[styles.centro, compacto && { minHeight: 0, padding: espaco.lg }]}>
      <View style={styles.vazioIcone}>
        <Ionicons name={icone} size={32} color={cores.primaria} />
      </View>
      <Text style={[fonte.subtitulo, { textAlign: 'center', fontSize: 17 }]}>{titulo}</Text>
      {mensagem ? <Text style={styles.vazioMensagem}>{mensagem}</Text> : null}
      {acao ? <View style={{ marginTop: espaco.lg }}>{acao}</View> : null}
    </View>
  );
}

export function EstadoErro({ mensagem, aoTentarNovamente }) {
  return (
    <View style={styles.centro}>
      <View style={[styles.vazioIcone, { backgroundColor: cores.perigoClaro }]}>
        <Ionicons name="cloud-offline-outline" size={32} color={cores.perigo} />
      </View>
      <Text style={[fonte.subtitulo, { textAlign: 'center' }]}>Não foi possível carregar</Text>
      <Text style={styles.vazioMensagem}>{mensagem}</Text>
      {aoTentarNovamente ? (
        <Botao titulo="Tentar novamente" icone="refresh" variante="secundario" onPress={aoTentarNovamente} style={{ marginTop: espaco.lg }} />
      ) : null}
    </View>
  );
}

export function Aviso({ tipo = 'erro', titulo, codigo, icone, children }) {
  const paleta = {
    erro: [cores.perigoClaro, cores.perigo, 'alert-circle'],
    sucesso: [cores.sucessoClaro, cores.sucesso, 'checkmark-circle'],
    info: [cores.primariaClara, cores.primaria, 'information-circle'],
  }[tipo];
  return (
    <View style={[styles.aviso, { backgroundColor: paleta[0] }, titulo && { alignItems: 'flex-start' }]} accessibilityRole="alert">
      <Ionicons name={icone || paleta[2]} size={titulo ? 20 : 18} color={paleta[1]} style={titulo && { marginTop: 1 }} />
      <View style={{ flex: 1 }}>
        {titulo ? <Text style={{ color: paleta[1], fontSize: 15, fontWeight: '800', marginBottom: 2 }}>{titulo}</Text> : null}
        <Text style={{ color: paleta[1], fontSize: 14, fontWeight: titulo ? '500' : '600', lineHeight: 20 }}>{children}</Text>
        {codigo ? (
          <Text style={{ color: paleta[1], opacity: 0.75, fontSize: 12, marginTop: 6, fontWeight: '700' }} selectable>
            Código do erro: {codigo}
          </Text>
        ) : null}
      </View>
    </View>
  );
}

const ICONE_POR_TIPO = {
  login: 'key-outline',
  conta: 'person-circle-outline',
  limite: 'time-outline',
  sessao: 'log-in-outline',
  conexao: 'wifi-outline',
  servidor: 'cloud-offline-outline',
  configuracao: 'construct-outline',
  dados: 'document-text-outline',
};

/** Aviso a partir de um erro já explicado por lib/erros (título, mensagem e código). */
export function AvisoErro({ erro }) {
  if (!erro) return null;
  return (
    <Aviso titulo={erro.titulo} codigo={erro.codigo} icone={ICONE_POR_TIPO[erro.tipo]}>
      {erro.mensagem}
    </Aviso>
  );
}

/* -------------------------------------------------------------------------- */
/* Específicos do domínio                                                     */
/* -------------------------------------------------------------------------- */

export function SeletorCor({ valor, aoMudar, cores: lista = CORES_MATERIA }) {
  return (
    <View style={styles.linhaCores} accessibilityRole="radiogroup" accessibilityLabel="Cor da matéria">
      {lista.map((cor) => {
        const ativo = valor?.toUpperCase() === cor.toUpperCase();
        return (
          <Pressable
            key={cor}
            onPress={() => aoMudar(cor)}
            accessibilityRole="radio"
            accessibilityState={{ selected: ativo }}
            accessibilityLabel={`Cor ${cor}`}
            style={[styles.bolinhaAnel, ativo && { borderColor: cor }]}
          >
            <View style={[styles.bolinhaCor, { backgroundColor: cor }]}>
              {ativo ? <Ionicons name="checkmark" size={16} color={cores.branco} /> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export function SeletorDificuldade({ valor, aoMudar }) {
  return (
    <View style={styles.segmentos} accessibilityRole="radiogroup" accessibilityLabel="Dificuldade">
      {LISTA_DIFICULDADES.map((chave) => {
        const d = DIFICULDADES[chave];
        const ativo = valor === chave;
        return (
          <Pressable
            key={chave}
            onPress={() => aoMudar(chave)}
            accessibilityRole="radio"
            accessibilityState={{ selected: ativo }}
            style={[styles.segmento, ativo && { backgroundColor: d.fundo, borderColor: d.cor }]}
          >
            <View style={[styles.pontinho, { backgroundColor: d.cor }]} />
            <Text style={[styles.segmentoTexto, ativo && { color: d.cor }]}>{d.rotulo}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Janela modal: "bottom sheet" no celular e caixa central no desktop. */
export function Folha({ visivel, aoFechar, titulo, children }) {
  const desktop = useDesktop();
  return (
    <Modal visible={visivel} transparent animationType="fade" onRequestClose={aoFechar}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'web' ? undefined : 'padding'}
        style={[styles.modalFundo, { justifyContent: desktop ? 'center' : 'flex-end' }]}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={aoFechar} accessibilityLabel="Fechar" />
        <View style={[styles.modalCaixa, desktop ? styles.modalDesktop : styles.modalCelular]}>
          {!desktop ? <View style={styles.modalAlca} /> : null}
          <View style={styles.modalTopo}>
            <Text style={fonte.subtitulo}>{titulo}</Text>
            <BotaoIcone icone="close" rotulo="Fechar" onPress={aoFechar} />
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" style={{ flexGrow: 0 }}>
            {children}
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

/* -------------------------------------------------------------------------- */

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  rolagem: { flexGrow: 1 },
  conteudo: {
    flex: 1,
    width: '100%',
    alignSelf: 'center',
    paddingHorizontal: espaco.lg + 2,
    paddingTop: espaco.lg,
    paddingBottom: espaco.xl,
  },
  conteudoDesktop: { paddingHorizontal: espaco.xxl, paddingTop: espaco.xl + 4 },
  cabecalho: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, marginBottom: espaco.lg },
  cabecalhoSub: { fontSize: 15, color: cores.textoSecundario, marginTop: 2 },
  avatar: { backgroundColor: cores.primaria, alignItems: 'center', justifyContent: 'center' },
  avatarTexto: { color: cores.branco, fontWeight: '800' },
  cartao: {
    backgroundColor: cores.superficie,
    borderRadius: raio.lg,
    padding: espaco.lg,
    borderWidth: 1,
    borderColor: cores.bordaSuave,
    ...sombra,
  },
  cartaoHover: { borderColor: cores.lavandaForte },
  tituloSecao: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: espaco.md },
  tituloSecaoTexto: { fontSize: 18, fontWeight: '800', color: cores.texto, letterSpacing: -0.3 },
  tituloSecaoAcao: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  tituloSecaoAcaoTexto: { color: cores.primaria, fontWeight: '700', fontSize: 14 },
  botao: {
    minHeight: 50,
    paddingHorizontal: espaco.xl,
    borderRadius: raio.pilula,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: espaco.sm,
  },
  botaoSombra: { shadowColor: '#3B2BB3', shadowOpacity: 0.28, shadowRadius: 12, shadowOffset: { width: 0, height: 6 }, elevation: 4 },
  botaoCompacto: { minHeight: 40, paddingHorizontal: espaco.lg },
  botaoGrande: { minHeight: 58 },
  botaoTexto: { fontSize: 16, fontWeight: '700' },
  botaoIcone: { padding: 8, borderRadius: raio.pilula },
  rotulo: { fontSize: 14, fontWeight: '600', color: cores.texto, marginBottom: 6 },
  campo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: espaco.sm + 2,
    backgroundColor: cores.superficie,
    borderWidth: 1.5,
    borderColor: cores.borda,
    borderRadius: raio.md,
    paddingHorizontal: espaco.lg,
    minHeight: 52,
  },
  // No foco, no celular muda SÓ a cor da borda. Ligar/desligar sombra no foco
  // fazia o Android (nova arquitetura) reconstruir a caixa e o campo perdia o
  // foco na hora, que pulava para o campo vizinho sem parar (ninguém conseguia
  // digitar). Na web a sombra não causa isso e continua.
  campoFocado: {
    borderColor: cores.primariaMedia,
    ...(Platform.OS === 'web' ? { boxShadow: '0 0 8px rgba(59, 43, 179, 0.12)' } : null),
  },
  // outlineStyle só existe no navegador: no Android/iOS o valor 'none' é inválido.
  input: { flex: 1, minWidth: 0, fontSize: 16, color: cores.texto, paddingVertical: 13, ...(Platform.OS === 'web' ? { outlineStyle: 'none' } : null) },
  erroCampo: { color: cores.perigo, fontSize: 13, marginTop: 4 },
  opcao: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, paddingVertical: 13, paddingHorizontal: espaco.md, borderRadius: raio.sm },
  opcaoTexto: { flex: 1, fontSize: 15, color: cores.texto, fontWeight: '600' },
  linhaInterruptor: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, paddingVertical: espaco.md },
  linhaMenu: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, paddingVertical: 15, paddingHorizontal: espaco.md, borderRadius: raio.md },
  linhaTitulo: { fontSize: 15, fontWeight: '600', color: cores.texto },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: raio.pilula,
    borderWidth: 1.5,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  chipAtivo: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  chipTexto: { fontSize: 14, fontWeight: '700', color: cores.texto },
  selo: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 10, paddingVertical: 4, borderRadius: raio.pilula, alignSelf: 'flex-start' },
  seloTexto: { fontSize: 12, fontWeight: '700' },
  barraFundo: { width: '100%', borderRadius: raio.pilula, overflow: 'hidden' },
  indicador: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, padding: espaco.lg, flexGrow: 1, flexBasis: 200 },
  indicadorCompacto: { flexDirection: 'column', alignItems: 'flex-start', flexBasis: 140 },
  indicadorIcone: { width: 46, height: 46, borderRadius: raio.md, alignItems: 'center', justifyContent: 'center' },
  indicadorRotulo: { fontSize: 14, color: cores.textoSecundario, fontWeight: '600' },
  indicadorValor: { fontSize: 28, fontWeight: '800', color: cores.texto, letterSpacing: -0.8 },
  indicadorUnidade: { fontSize: 16, fontWeight: '700', letterSpacing: 0 },
  miniBarras: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  dica: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, backgroundColor: cores.dica, borderRadius: raio.lg, padding: espaco.lg, borderWidth: 1, borderColor: cores.dicaBorda },
  dicaTexto: { flex: 1, fontSize: 14, color: cores.texto, fontWeight: '600', lineHeight: 20 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: espaco.xl, minHeight: 260 },
  vazioIcone: { width: 70, height: 70, borderRadius: 35, backgroundColor: cores.primariaClara, alignItems: 'center', justifyContent: 'center', marginBottom: espaco.lg },
  vazioMensagem: { ...fonte.corpo, color: cores.textoSuave, textAlign: 'center', marginTop: 6, maxWidth: 360, lineHeight: 21 },
  aviso: { flexDirection: 'row', gap: espaco.sm, alignItems: 'center', padding: espaco.md, borderRadius: raio.md, marginBottom: espaco.lg },
  linhaCores: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  bolinhaAnel: { padding: 3, borderRadius: 24, borderWidth: 2, borderColor: 'transparent' },
  bolinhaCor: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  segmentos: { flexDirection: 'row', gap: espaco.sm },
  segmento: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: raio.md,
    borderWidth: 1.5,
    borderColor: cores.borda,
    backgroundColor: cores.superficie,
  },
  segmentoTexto: { fontWeight: '700', color: cores.textoSecundario },
  pontinho: { width: 8, height: 8, borderRadius: 4 },
  modalFundo: { flex: 1, backgroundColor: cores.veu, alignItems: 'center' },
  modalCaixa: { width: '100%', maxHeight: '90%', backgroundColor: cores.superficie, padding: espaco.xl },
  modalDesktop: { maxWidth: 520, borderRadius: raio.xl },
  modalCelular: { borderTopLeftRadius: raio.xl, borderTopRightRadius: raio.xl, paddingBottom: 40, paddingTop: espaco.md },
  modalAlca: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: cores.borda, marginBottom: espaco.md },
  modalTopo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: espaco.lg },
});

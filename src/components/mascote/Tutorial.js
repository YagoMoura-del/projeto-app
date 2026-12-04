/**
 * Tutorial de boas-vindas apresentado pela Revi.
 * Abre sozinho no primeiro login de cada conta e pode ser revisto em
 * Configurações. Em cada passo o app vai para a tela que está sendo
 * explicada, e a Revi muda de expressão conforme o assunto.
 */
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Coruja from './Coruja';
import { Botao, useDesktop } from '@/components/ui';
import { DISPLAY } from '@/components/web/base';
import { useAuth } from '@/contexts/AuthContext';
import { NOME_MASCOTE, mascote, useMascote } from '@/lib/mascote';
import { cores } from '@/theme';

function passos(nome) {
  const primeiro = (nome || '').split(' ')[0];
  return [
    {
      emocao: 'falando',
      rota: '/',
      titulo: `Oi${primeiro ? `, ${primeiro}` : ''}! Eu sou a ${NOME_MASCOTE}.`,
      texto: 'Sou a coruja do RevisãoTech e vou te mostrar como tudo funciona. Leva só um minutinho!',
    },
    {
      emocao: 'pensativa',
      rota: '/',
      titulo: 'Por que revisar?',
      texto: 'A gente esquece boa parte do que estuda em poucos dias. O jeito de segurar na memória é revisar no momento certo: 1, 7 e 30 dias depois de estudar.',
    },
    {
      emocao: 'animada',
      rota: '/materias',
      alvo: 'registrar',
      titulo: 'Tudo começa em Matérias',
      texto: 'Crie uma matéria para cada disciplina. Depois de estudar, registre o tópico, a dificuldade e a data. Eu marco as 3 revisões na hora.',
    },
    {
      emocao: 'feliz',
      rota: '/',
      alvo: 'agenda',
      titulo: 'Visão geral: o seu dia',
      texto: 'Aqui aparece a agenda das revisões e o que revisar hoje. Revisou? Toque em Concluir e ganhe XP.',
    },
    {
      emocao: 'seria',
      rota: '/',
      alvo: 'revisar',
      titulo: 'Atrasadas ficam em vermelho',
      texto: 'Revisão atrasada ainda vale, mas não deixe acumular. Se juntar muita, eu fico brava, hein!',
    },
    {
      emocao: 'piscando',
      rota: '/pomodoro',
      alvo: 'relogio',
      titulo: 'Pomodoro para focar',
      texto: 'Estude em blocos de 25 minutos com pausas curtas. Escolha o tópico antes de começar, assim o tempo fica salvo no seu histórico.',
    },
    {
      emocao: 'rindo',
      rota: '/progresso',
      alvo: 'numeros',
      titulo: 'Veja o quanto você evoluiu',
      texto: 'Em Progresso ficam os minutos de foco por dia, as revisões feitas no prazo e o seu histórico.',
    },
    {
      emocao: 'falando',
      rota: '/perfil',
      alvo: 'preferencias',
      titulo: 'Configurações e conquistas',
      texto: 'Aqui você acompanha o nível e as conquistas, muda o tema (tem modo escuro!) e pode rever este tutorial quando quiser.',
    },
    {
      emocao: 'feliz',
      rota: '/',
      titulo: 'Prontinho!',
      texto: 'Vou ficar no cantinho da tela te acompanhando. Clique em mim quando quiser uma dica. Bons estudos!',
    },
  ];
}

export default function Tutorial() {
  const { tutorial } = useMascote();
  const { usuario, nome } = useAuth();
  const desktop = useDesktop();
  const insets = useSafeAreaInsets();
  const [i, setI] = useState(0);
  const lista = passos(nome);
  const passo = lista[i];
  const ultimo = i === lista.length - 1;

  // Abre sozinho no primeiro login desta conta
  useEffect(() => {
    if (!usuario?.id) return undefined;
    let ativo = true;
    const t = setTimeout(async () => {
      if (ativo && !(await mascote.jaViuTutorial(usuario.id))) mascote.abrirTutorial();
    }, 800);
    return () => {
      ativo = false;
      clearTimeout(t);
    };
  }, [usuario?.id]);

  useEffect(() => {
    if (tutorial) setI(0);
  }, [tutorial]);

  // Leva o usuário para a tela de cada passo
  useEffect(() => {
    if (tutorial && passo?.rota) router.navigate(passo.rota);
  }, [tutorial, i, passo?.rota]);

  // Computador (web): encontra o bloco explicado, rola até ele e mede a posição
  const holofoteAtivo = desktop && Platform.OS === 'web' && typeof document !== 'undefined';
  const [alvo, setAlvo] = useState(null);
  const [tamanho, setTamanho] = useState(null);
  useEffect(() => {
    if (!tutorial || !holofoteAtivo) return undefined;
    setAlvo(null);
    if (!passo?.alvo) return undefined;
    let ativo = true;
    let elemento = null;
    let tentativas = 0;
    const medir = () => {
      if (!ativo || !elemento) return;
      const r = elemento.getBoundingClientRect();
      setAlvo({ x: r.left, y: r.top, w: r.width, h: r.height });
    };
    const procurar = () => {
      if (!ativo) return;
      // pega o elemento visível (telas anteriores continuam montadas, escondidas)
      elemento = [...document.querySelectorAll(`[data-tour="${passo.alvo}"]`)].find((el) => el.getClientRects().length > 0 && el.getBoundingClientRect().width > 0);
      if (!elemento) {
        if (tentativas++ < 20) setTimeout(procurar, 150);
        return;
      }
      const reduzir = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      elemento.scrollIntoView({ block: 'center', behavior: reduzir ? 'auto' : 'smooth' });
      setTimeout(medir, reduzir ? 50 : 450);
    };
    const t = setTimeout(procurar, 250);
    window.addEventListener('resize', medir);
    return () => {
      ativo = false;
      clearTimeout(t);
      window.removeEventListener('resize', medir);
    };
  }, [tutorial, holofoteAtivo, i, passo?.alvo]);

  function fechar() {
    mascote.fecharTutorial(usuario?.id);
    router.navigate('/');
  }

  // Teclado na web: → próximo, ← voltar, Esc pular
  useEffect(() => {
    if (!tutorial || Platform.OS !== 'web' || typeof document === 'undefined') return undefined;
    const tecla = (e) => {
      if (e.key === 'ArrowRight') setI((n) => Math.min(lista.length - 1, n + 1));
      if (e.key === 'ArrowLeft') setI((n) => Math.max(0, n - 1));
      if (e.key === 'Escape') fechar();
    };
    document.addEventListener('keydown', tecla);
    return () => document.removeEventListener('keydown', tecla);
  });

  if (!tutorial) return null;

  const controles = (
    <View style={styles.rodape}>
      <View style={styles.pontos} accessibilityLabel={`Passo ${i + 1} de ${lista.length}`}>
        {lista.map((_, k) => (
          <View key={k} style={[styles.ponto, k === i && styles.pontoAtivo, k < i && { backgroundColor: cores.lavandaForte }]} />
        ))}
      </View>
      <View style={styles.botoes}>
        {!ultimo ? (
          <Pressable onPress={fechar} accessibilityRole="button" style={({ hovered }) => [styles.pular, hovered && { opacity: 0.7 }]}>
            <Text style={styles.pularTexto}>Pular</Text>
          </Pressable>
        ) : null}
        {i > 0 ? <Botao titulo="Voltar" variante="neutro" compacto onPress={() => setI(i - 1)} /> : null}
        <Botao titulo={ultimo ? 'Começar a estudar' : 'Próximo'} compacto onPress={() => (ultimo ? fechar() : setI(i + 1))} />
      </View>
    </View>
  );

  const cartao = (largura) => (
    <View key={i} style={[styles.cartao, largura && { width: largura }]} dataSet={{ anim: 'surge' }} accessibilityLiveRegion="polite">
      <Text style={styles.contador}>Passo {i + 1} de {lista.length}</Text>
      <Text style={styles.titulo} accessibilityRole="header">{passo.titulo}</Text>
      <Text style={styles.texto}>{passo.texto}</Text>
      {controles}
    </View>
  );

  // Computador: destaca o bloco explicado e põe a mensagem ao lado dele
  if (holofoteAtivo) {
    const pos = posicionar(alvo, tamanho);
    return (
      <View style={[styles.veu, alvo && { backgroundColor: 'transparent' }]} accessibilityViewIsModal>
        {alvo ? (
          <View
            pointerEvents="none"
            dataSet={{ holofote: '1' }}
            style={[styles.holofote, { top: alvo.y - FOLGA, left: alvo.x - FOLGA, width: alvo.w + FOLGA * 2, height: alvo.h + FOLGA * 2 }]}
          />
        ) : null}
        <View
          dataSet={{ holofote: '1' }}
          style={[styles.unidade, { top: pos.top, left: pos.left, width: LARGURA_UNIDADE, opacity: tamanho ? 1 : 0 }]}
          onLayout={(e) => setTamanho({ w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height })}
        >
          <Coruja key={passo.emocao + i} emocao={passo.emocao} animando largura={170} style={styles.corujaUnidade} />
          {cartao()}
        </View>
      </View>
    );
  }

  // Celular: mensagem fixa embaixo, com a coruja em cima
  return (
    <View style={styles.veu} accessibilityViewIsModal>
      <View style={[styles.caixaCelular, { paddingBottom: 16 + insets.bottom }]}>
        <View style={styles.corujaCelular}>
          <Coruja key={passo.emocao + i} emocao={passo.emocao} animando largura={170} />
        </View>
        {cartao()}
      </View>
    </View>
  );
}

const FOLGA = 10; // espaço entre o bloco e a borda do destaque
const LARGURA_UNIDADE = 420;
const ESPACO = 20;

/** Escolhe onde a mensagem fica: embaixo, em cima, à direita ou à esquerda do bloco. */
function posicionar(alvo, tamanho) {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;
  const W = tamanho?.w || LARGURA_UNIDADE;
  const H = tamanho?.h || 300;
  const limitar = (v, min, max) => Math.max(min, Math.min(max, v));
  if (!alvo) return { left: (vw - W) / 2, top: Math.max(16, (vh - H) / 2) };
  const b = { x: alvo.x - FOLGA, y: alvo.y - FOLGA, r: alvo.x + alvo.w + FOLGA, d: alvo.y + alvo.h + FOLGA };
  const horizontal = limitar(b.x, 16, vw - W - 16);
  const vertical = limitar(b.y, 16, vh - H - 16);
  if (b.d + ESPACO + H <= vh - 12) return { top: b.d + ESPACO, left: horizontal };
  if (b.y - ESPACO - H >= 12) return { top: b.y - ESPACO - H, left: horizontal };
  if (b.r + ESPACO + W <= vw - 12) return { left: b.r + ESPACO, top: vertical };
  if (b.x - ESPACO - W >= 12) return { left: b.x - ESPACO - W, top: vertical };
  return { left: vw - W - 24, top: vh - H - 24 };
}

const styles = StyleSheet.create({
  veu: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: cores.veu, zIndex: 100, justifyContent: 'flex-end' },
  holofote: {
    position: 'absolute',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: cores.primaria,
    // O "furo" no véu: uma sombra gigante em volta do bloco escurece o resto da tela
    boxShadow: '0 0 0 9999px var(--rt-c-veu)',
  },
  unidade: { position: 'absolute' },
  corujaUnidade: { marginLeft: 12, marginBottom: -16, zIndex: 2 },
  caixaCelular: { paddingHorizontal: 16, alignItems: 'center' },
  corujaCelular: { marginBottom: -14, zIndex: 2 },
  cartao: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: cores.superficie,
    borderRadius: 20,
    padding: 22,
    borderWidth: 1,
    borderColor: cores.borda,
    shadowColor: '#000',
    shadowOpacity: 0.22,
    shadowRadius: 28,
    shadowOffset: { width: 0, height: 10 },
  },
  contador: { fontSize: 13, fontWeight: '700', color: cores.primaria },
  titulo: { fontFamily: DISPLAY, fontSize: 22, lineHeight: 28, fontWeight: '800', color: cores.texto, marginTop: 6, letterSpacing: -0.4 },
  texto: { fontSize: 15.5, lineHeight: 23, color: cores.textoSecundario, marginTop: 8 },
  rodape: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginTop: 18 },
  pontos: { flexDirection: 'row', gap: 6 },
  ponto: { width: 8, height: 8, borderRadius: 4, backgroundColor: cores.lavanda },
  pontoAtivo: { width: 22, backgroundColor: cores.primaria },
  botoes: { flexDirection: 'row', alignItems: 'center', gap: 10, marginLeft: 'auto' },
  pular: { paddingHorizontal: 6, paddingVertical: 8 },
  pularTexto: { fontSize: 14, fontWeight: '700', color: cores.textoSuave },
});

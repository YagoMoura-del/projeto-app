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
      titulo: 'Tudo começa em Matérias',
      texto: 'Crie uma matéria para cada disciplina. Depois de estudar, registre o tópico, a dificuldade e a data. Eu marco as 3 revisões na hora.',
    },
    {
      emocao: 'feliz',
      rota: '/',
      titulo: 'Visão geral: o seu dia',
      texto: 'Aqui aparece a agenda das revisões e o que revisar hoje. Revisou? Toque em Concluir e ganhe XP.',
    },
    {
      emocao: 'seria',
      rota: '/',
      titulo: 'Atrasadas ficam em vermelho',
      texto: 'Revisão atrasada ainda vale, mas não deixe acumular. Se juntar muita, eu fico brava, hein!',
    },
    {
      emocao: 'piscando',
      rota: '/pomodoro',
      titulo: 'Pomodoro para focar',
      texto: 'Estude em blocos de 25 minutos com pausas curtas. Escolha o tópico antes de começar, assim o tempo fica salvo no seu histórico.',
    },
    {
      emocao: 'rindo',
      rota: '/progresso',
      titulo: 'Veja o quanto você evoluiu',
      texto: 'Em Progresso ficam os minutos de foco por dia, as revisões feitas no prazo e o seu histórico.',
    },
    {
      emocao: 'falando',
      rota: '/perfil',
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
            <Text style={styles.pularTexto}>Pular tutorial</Text>
          </Pressable>
        ) : null}
        {i > 0 ? <Botao titulo="Voltar" variante="neutro" compacto onPress={() => setI(i - 1)} /> : null}
        <Botao titulo={ultimo ? 'Começar a estudar' : 'Próximo'} compacto onPress={() => (ultimo ? fechar() : setI(i + 1))} />
      </View>
    </View>
  );

  return (
    <View style={styles.veu} accessibilityViewIsModal>
      <View
        style={[
          desktop ? styles.caixaDesktop : styles.caixaCelular,
          !desktop && { paddingBottom: 16 + insets.bottom },
        ]}
      >
        <View style={desktop ? styles.corujaDesktop : styles.corujaCelular}>
          <Coruja key={passo.emocao + i} emocao={passo.emocao} animando largura={desktop ? 230 : 170} />
        </View>
        <View key={i} style={desktop ? styles.cartaoDesktop : styles.cartaoCelular} dataSet={{ anim: 'surge' }} accessibilityLiveRegion="polite">
          <Text style={styles.contador}>
            Passo {i + 1} de {lista.length}
          </Text>
          <Text style={styles.titulo} accessibilityRole="header">{passo.titulo}</Text>
          <Text style={styles.texto}>{passo.texto}</Text>
          {controles}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  veu: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: cores.veu, zIndex: 100, justifyContent: 'flex-end' },
  caixaDesktop: { flexDirection: 'row', alignItems: 'flex-end', alignSelf: 'center', marginBottom: 48, maxWidth: 820, width: '92%' },
  caixaCelular: { paddingHorizontal: 16, alignItems: 'center' },
  corujaDesktop: { marginRight: -18, marginBottom: -6, zIndex: 2 },
  corujaCelular: { marginBottom: -14, zIndex: 2 },
  cartaoDesktop: {
    flex: 1,
    backgroundColor: cores.superficie,
    borderRadius: 22,
    paddingHorizontal: 28,
    paddingTop: 22,
    paddingBottom: 20,
    borderWidth: 1,
    borderColor: cores.borda,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 30,
    shadowOffset: { width: 0, height: 12 },
  },
  cartaoCelular: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: cores.superficie,
    borderRadius: 22,
    padding: 20,
    borderWidth: 1,
    borderColor: cores.borda,
  },
  contador: { fontSize: 13, fontWeight: '700', color: cores.primaria },
  titulo: { fontFamily: DISPLAY, fontSize: 24, lineHeight: 30, fontWeight: '800', color: cores.texto, marginTop: 6, letterSpacing: -0.4 },
  texto: { fontSize: 16, lineHeight: 24, color: cores.textoSecundario, marginTop: 8 },
  rodape: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginTop: 20 },
  pontos: { flexDirection: 'row', gap: 6 },
  ponto: { width: 8, height: 8, borderRadius: 4, backgroundColor: cores.lavanda },
  pontoAtivo: { width: 22, backgroundColor: cores.primaria },
  botoes: { flexDirection: 'row', alignItems: 'center', gap: 10, marginLeft: 'auto' },
  pular: { paddingHorizontal: 6, paddingVertical: 8 },
  pularTexto: { fontSize: 14, fontWeight: '700', color: cores.textoSuave },
});

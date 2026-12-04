/**
 * Configurações (perfil) — versão web (desktop).
 * Conta com edição do nome na própria página, nível e conquistas com
 * descrição visível, preferências e dados (LGPD).
 */
import { useState } from 'react';
import { Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { XP_POR_NIVEL } from '@/lib/metricas';
import { BotaoWeb, DISPLAY, Folha, Pagina, Secao, Segmentos, Topo, web } from './base';
import Medalha from '@/components/Medalha';
import EscolherFoto from '@/components/EscolherFoto';
import { Avatar, Folha as Janela } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useTema } from '@/lib/tema';
import { mascote, useMascote } from '@/lib/mascote';

function Linha({ titulo, descricao, children, ultima }) {
  return (
    <View style={[st.linha, !ultima && st.divisor]}>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={st.linhaTitulo}>{titulo}</Text>
        {descricao ? <Text style={st.linhaDescricao}>{descricao}</Text> : null}
      </View>
      {children}
    </View>
  );
}

function Interruptor({ valor, aoMudar, rotulo, desabilitado }) {
  return (
    <Switch
      value={valor}
      onValueChange={aoMudar}
      disabled={desabilitado}
      accessibilityLabel={rotulo}
      trackColor={{ true: web.indigo, false: web.desligado }}
      thumbColor="#fff"
      activeThumbColor="#fff"
    />
  );
}

export default function PerfilWeb({
  nome, email, m, novoNome, setNovoNome, salvarNome, ocupado,
  avisos, aoMudarAvisos, som, aoMudarSom, testarSom,
  aoSair, aoExportar, aoExcluirConta,
}) {
  const tema = useTema();
  const { foto } = useAuth();
  const [escolhendoFoto, setEscolhendoFoto] = useState(false);
  const revi = useMascote();
  const conquistas = m?.conquistas ?? [];
  const desbloqueadas = conquistas.filter((c) => c.ok).length;
  const faltam = XP_POR_NIVEL - Math.round((m?.progressoNivel ?? 0) * XP_POR_NIVEL);
  const nomeMudou = novoNome.trim() && novoNome.trim() !== nome;

  return (
    <Pagina larguraMaxima={1240}>
      <Topo titulo="Configurações" apoio="Sua conta, suas conquistas e o que o RevisãoTech guarda sobre você." />
      <View style={st.colunas}>
        <View style={{ flex: 1.25, minWidth: 0, gap: 36 }}>
          <Secao titulo="Conta">
            <Folha>
              <View style={[st.linha, st.divisor]}>
                <Pressable onPress={() => setEscolhendoFoto(true)} accessibilityRole="button" accessibilityLabel="Trocar foto de perfil" style={({ hovered }) => [hovered && { opacity: 0.85 }]}>
                  <Avatar nome={nome} foto={foto} tamanho={56} />
                  <View style={st.camera}>
                    <Ionicons name="camera" size={12} color={web.sobreIndigo} />
                  </View>
                </Pressable>
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text style={st.rotuloCampo}>Nome</Text>
                  <View style={st.campoLinha}>
                    <TextInput
                      value={novoNome}
                      onChangeText={setNovoNome}
                      onSubmitEditing={salvarNome}
                      maxLength={60}
                      accessibilityLabel="Nome"
                      style={st.campo}
                    />
                    {nomeMudou ? <BotaoWeb titulo="Salvar" onPress={salvarNome} carregando={ocupado === 'nome'} style={{ height: 40 }} /> : null}
                  </View>
                </View>
              </View>
              <Linha titulo="E-mail" descricao={email} />
              <Linha titulo="Sair da conta" descricao="Seus dados continuam salvos. Entre de novo quando quiser." ultima>
                <BotaoWeb titulo="Sair" icone="log-out-outline" variante="secundario" onPress={aoSair} carregando={ocupado === 'sair'} />
              </Linha>
            </Folha>
          </Secao>

          <Secao titulo="Nível e conquistas" direita={<Text style={st.nota}>{desbloqueadas} de {conquistas.length} conquistas</Text>}>
            <Folha style={{ padding: 22 }}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 12 }}>
                <Text style={st.nivel}>Nível {m?.nivel ?? 1}</Text>
                <Text style={st.nota}>{(m?.xp ?? 0).toLocaleString('pt-BR')} XP, faltam {faltam} para o próximo</Text>
              </View>
              <View style={st.trilho}>
                <View dataSet={{ anim: 'faixa' }} style={[st.trilhoValor, { width: `${Math.round((m?.progressoNivel ?? 0) * 100)}%` }]} />
              </View>
              <Text style={st.notaPequena}>Cada revisão concluída vale 20 XP e cada minuto de foco, 2 XP.</Text>
              <View style={st.conquistas}>
                {conquistas.map((c) => (
                  <View key={c.id} style={st.conquista} accessibilityLabel={`${c.titulo}: ${c.ok ? 'desbloqueada' : 'bloqueada'}`}>
                    <Medalha id={c.id} ok={c.ok} tamanho={58} />
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text style={st.conquistaTitulo}>{c.titulo}</Text>
                      <Text style={st.conquistaDescricao}>{c.descricao}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </Folha>
          </Secao>
        </View>

        <View style={{ flex: 1, minWidth: 0, gap: 36 }}>
          <Secao titulo="Preferências" tour="preferencias">
            <Folha>
              <Linha titulo="Aviso de revisões atrasadas" descricao="Mostra um ponto vermelho no painel quando há revisões atrasadas.">
                <Interruptor valor={avisos} aoMudar={aoMudarAvisos} rotulo="Aviso de revisões atrasadas" />
              </Linha>
              <Linha titulo="Som do Pomodoro" descricao="Toca um alerta ao fim de cada foco e de cada pausa.">
                <Pressable onPress={testarSom} accessibilityRole="button" accessibilityLabel="Testar som" style={({ hovered }) => [st.testar, hovered && { backgroundColor: web.indigoNevoa }]}>
                  <Ionicons name="play" size={14} color={web.indigo} />
                  <Text style={st.testarTexto}>Testar</Text>
                </Pressable>
                <Interruptor valor={som} aoMudar={aoMudarSom} rotulo="Som do Pomodoro" />
              </Linha>
              <Linha titulo="Revi, a corujinha" descricao="Mostra a Revi no canto da tela com reações e dicas.">
                <BotaoWeb titulo="Rever tutorial" icone="school-outline" variante="sutil" onPress={mascote.abrirTutorial} style={{ height: 36, paddingHorizontal: 12 }} />
                <Interruptor valor={!revi.oculta} aoMudar={(v) => mascote.definirOculta(!v)} rotulo="Mostrar a Revi" />
              </Linha>
              <Linha titulo="Aparência" descricao="No modo Sistema, o site acompanha o tema claro ou escuro do seu computador." ultima>
                <Segmentos
                  rotulo="Aparência"
                  valor={tema.preferencia}
                  aoMudar={tema.definir}
                  opcoes={[
                    { valor: 'sistema', rotulo: 'Sistema' },
                    { valor: 'claro', rotulo: 'Claro' },
                    { valor: 'escuro', rotulo: 'Escuro' },
                  ]}
                />
              </Linha>
            </Folha>
          </Secao>

          <Secao titulo="Seus dados">
            <Folha>
              <Linha titulo="Política de privacidade" descricao="Quais dados guardamos e por quê (LGPD).">
                <BotaoWeb titulo="Ler" variante="sutil" onPress={() => router.push('/privacidade')} />
              </Linha>
              <Linha titulo="Baixar meus dados" descricao="Um arquivo .json com matérias, tópicos, revisões e sessões.">
                <BotaoWeb titulo="Baixar" icone="download-outline" variante="secundario" onPress={aoExportar} carregando={ocupado === 'exportar'} />
              </Linha>
              <Linha titulo="Excluir minha conta" descricao="Apaga a conta e todos os dados, sem volta." ultima>
                <BotaoWeb titulo="Excluir conta" variante="perigo" onPress={aoExcluirConta} carregando={ocupado === 'excluir'} />
              </Linha>
            </Folha>
          </Secao>

          <Text style={st.sobre}>
            RevisãoTech 1.0. Revisão espaçada em 1, 7 e 30 dias, Pomodoro e acompanhamento de estudos. Projeto final do Curso Técnico em Desenvolvimento de Sistemas.
          </Text>
        </View>
      </View>
      <Janela visivel={escolhendoFoto} aoFechar={() => setEscolhendoFoto(false)} titulo="Foto de perfil">
        <EscolherFoto aoConcluir={() => setEscolhendoFoto(false)} />
      </Janela>
    </Pagina>
  );
}

const st = StyleSheet.create({
  camera: { position: 'absolute', right: -2, bottom: -2, width: 22, height: 22, borderRadius: 11, backgroundColor: web.indigo, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: web.papel },
  colunas: { flexDirection: 'row', gap: 36, alignItems: 'flex-start' },
  linha: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingVertical: 16 },
  divisor: { borderBottomWidth: 1, borderBottomColor: web.linha },
  linhaTitulo: { fontSize: 15, fontWeight: '700', color: web.tinta },
  linhaDescricao: { fontSize: 14, color: web.tintaSuave, marginTop: 2, lineHeight: 19 },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: web.indigo, alignItems: 'center', justifyContent: 'center' },
  avatarTexto: { fontFamily: DISPLAY, color: web.sobreIndigo, fontSize: 22, fontWeight: '700' },
  rotuloCampo: { fontSize: 13, fontWeight: '700', color: web.tintaFraca, marginBottom: 4 },
  campoLinha: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  campo: { flex: 1, height: 40, borderWidth: 1, borderColor: web.linhaForte, borderRadius: 8, paddingHorizontal: 12, fontSize: 16, color: web.tinta, outlineColor: web.indigo },
  nota: { fontSize: 14, color: web.tintaSuave },
  notaPequena: { fontSize: 13, color: web.tintaFraca, marginTop: 8 },
  nivel: { fontFamily: DISPLAY, fontSize: 30, fontWeight: '700', color: web.tinta, letterSpacing: -0.5 },
  trilho: { height: 8, borderRadius: 4, backgroundColor: web.trilho, overflow: 'hidden', marginTop: 12 },
  trilhoValor: { height: 8, borderRadius: 4, backgroundColor: web.destaque },
  conquistas: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 22, rowGap: 18 },
  conquista: { width: '50%', flexDirection: 'row', alignItems: 'center', gap: 12, paddingRight: 12 },
  medalha: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  conquistaTitulo: { fontSize: 15, fontWeight: '700', color: web.tinta },
  conquistaDescricao: { fontSize: 13, color: web.tintaSuave, marginTop: 1 },
  testar: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 },
  testarTexto: { fontSize: 14, fontWeight: '700', color: web.indigo },
  sobre: { fontSize: 13, color: web.tintaFraca, lineHeight: 19 },
});

/**
 * Política de Privacidade (RNF03 — LGPD). Página pública: acessível com
 * ou sem login, inclusive pelo link do formulário de cadastro.
 */
import { StyleSheet, Text, View } from 'react-native';
import { Stack, router } from 'expo-router';
import { BotaoIcone, Cartao, Tela } from '@/components/ui';
import { cores, espaco, fonte } from '@/theme';

const SECOES = [
  [
    'Quais dados coletamos',
    'Nome, e-mail e senha (para criar sua conta) e os dados que você mesmo registra: matérias, conteúdos estudados, datas de estudo, nível de dificuldade, revisões concluídas e tempo de foco no Pomodoro.',
  ],
  [
    'Para que usamos',
    'Exclusivamente para o funcionamento do app: agendar suas revisões, mostrar seu painel diário e calcular suas métricas de estudo. Não vendemos nem compartilhamos seus dados com terceiros e não exibimos publicidade.',
  ],
  [
    'Base legal',
    'Execução do serviço solicitado por você e o seu consentimento, dado no momento do cadastro (art. 7º, incisos I e V, da Lei nº 13.709/2018 — LGPD).',
  ],
  [
    'Como protegemos',
    'Os dados ficam em banco PostgreSQL na nuvem (Supabase) com Row Level Security: cada usuário só consegue ler e alterar os próprios registros. A senha nunca é guardada em texto: o serviço de autenticação armazena apenas um hash bcrypt. A comunicação é feita por HTTPS.',
  ],
  [
    'Seus direitos',
    'Na tela Perfil (Configurações) você pode, a qualquer momento: acessar e baixar uma cópia de todos os seus dados (portabilidade) e excluir definitivamente sua conta e todos os registros associados (eliminação). Você também pode corrigir qualquer informação editando matérias e conteúdos.',
  ],
  [
    'Por quanto tempo guardamos',
    'Enquanto sua conta existir. Ao excluir a conta, todos os dados são apagados imediatamente do banco.',
  ],
  [
    'Contato',
    'Dúvidas sobre privacidade: fale com a equipe do projeto RevisãoTech pelos canais informados na apresentação do curso.',
  ],
];

export default function Privacidade() {
  const voltar = () => (router.canGoBack() ? router.back() : router.replace('/'));
  return (
    <Tela rolar edges={[]}>
      <Stack.Screen
        options={{
          headerShown: true,
          title: 'Política de privacidade',
          headerShadowVisible: false,
          headerStyle: { backgroundColor: cores.fundo },
          headerTintColor: cores.texto,
          headerTitleStyle: { color: cores.texto, fontWeight: '800' },
          headerLeft: () => <BotaoIcone icone="arrow-back" rotulo="Voltar" cor={cores.texto} onPress={voltar} />,
        }}
      />
      <View style={{ width: '100%', maxWidth: 760, alignSelf: 'center' }}>
      <Text style={[fonte.legenda, { marginBottom: espaco.lg }]}>Última atualização: dezembro de 2026</Text>
      <Cartao style={{ gap: espaco.xl }}>
        {SECOES.map(([titulo, texto]) => (
          <View key={titulo}>
            <Text style={styles.titulo}>{titulo}</Text>
            <Text style={styles.texto}>{texto}</Text>
          </View>
        ))}
      </Cartao>
      </View>
    </Tela>
  );
}

const styles = StyleSheet.create({
  titulo: { fontSize: 16, fontWeight: '800', color: cores.texto, marginBottom: 4 },
  texto: { fontSize: 15, lineHeight: 22, color: cores.textoSecundario },
});

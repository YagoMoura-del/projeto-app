/**
 * Medalhas das conquistas (ilustrações da Revi) e avatares prontos.
 * Bloqueada: a medalha aparece apagada, em tons de cinza (na web) e com cadeado.
 */
import { Image, Platform, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { cores } from '@/theme';

export const MEDALHAS = {
  primeira: require('../../assets/medalhas/primeira-revisao.png'),
  dez: require('../../assets/medalhas/dez-revisoes.png'),
  sequencia: require('../../assets/medalhas/em-chamas.png'),
  biblioteca: require('../../assets/medalhas/biblioteca.png'),
  foco: require('../../assets/medalhas/mestre-do-foco.png'),
  coroa: require('../../assets/medalhas/lenda-da-revisao.png'),
};

/** Fotos de perfil prontas (corujinhas). A chave é salva no perfil do aluno. */
export const AVATARES = [
  { id: 'coroa', rotulo: 'Coruja com coroa', imagem: require('../../assets/avatares/coroa.png') },
  { id: 'leitora', rotulo: 'Coruja leitora', imagem: require('../../assets/avatares/leitora.png') },
  { id: 'animada', rotulo: 'Coruja animada', imagem: require('../../assets/avatares/animada.png') },
  { id: 'sonolenta', rotulo: 'Coruja sonolenta', imagem: require('../../assets/avatares/sonolenta.png') },
  { id: 'musica', rotulo: 'Coruja com fones', imagem: require('../../assets/avatares/musica.png') },
];
export const imagemDoAvatar = (id) => AVATARES.find((a) => a.id === id)?.imagem;

export default function Medalha({ id, ok = true, tamanho = 56, style }) {
  const fonte = MEDALHAS[id] || MEDALHAS.primeira;
  return (
    <View style={[{ width: tamanho, height: tamanho }, style]}>
      <Image
        source={fonte}
        resizeMode="contain"
        style={[
          { width: tamanho, height: tamanho },
          !ok && { opacity: 0.38 },
          !ok && Platform.OS === 'web' && { filter: 'grayscale(1)' },
        ]}
        accessibilityIgnoresInvertColors
      />
      {!ok ? (
        <View
          style={{
            position: 'absolute',
            right: -2,
            bottom: -2,
            width: tamanho * 0.36,
            height: tamanho * 0.36,
            borderRadius: tamanho,
            backgroundColor: cores.superficie,
            borderWidth: 1,
            borderColor: cores.borda,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="lock-closed" size={tamanho * 0.18} color={cores.textoSuave} />
        </View>
      ) : null}
    </View>
  );
}

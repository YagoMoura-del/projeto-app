/**
 * Diálogo de confirmação que funciona no celular E na web.
 * (Alert.alert com botões não funciona no navegador.)
 */
import { Alert, Platform } from 'react-native';

export function confirmar({ titulo, mensagem, textoConfirmar = 'Confirmar', destrutivo = false }) {
  if (Platform.OS === 'web') {
    // eslint-disable-next-line no-alert
    return Promise.resolve(window.confirm(`${titulo}\n\n${mensagem}`));
  }
  return new Promise((resolve) => {
    Alert.alert(
      titulo,
      mensagem,
      [
        { text: 'Cancelar', style: 'cancel', onPress: () => resolve(false) },
        { text: textoConfirmar, style: destrutivo ? 'destructive' : 'default', onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) }
    );
  });
}

import { Alert, Platform } from 'react-native';

let mostrarNaWeb = null;

export function registrarConfirmacao(fn) {
  mostrarNaWeb = fn;
  return () => {
    if (mostrarNaWeb === fn) mostrarNaWeb = null;
  };
}

export function confirmar({ titulo, mensagem, textoConfirmar = 'Confirmar', destrutivo = false }) {
  if (Platform.OS === 'web') {
    if (mostrarNaWeb) {
      return new Promise((resolve) => mostrarNaWeb({ titulo, mensagem, textoConfirmar, destrutivo, responder: resolve }));
    }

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

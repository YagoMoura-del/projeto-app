/**
 * Diálogo de confirmação que funciona no celular E na web.
 * - Celular: Alert nativo do Android/iOS.
 * - Web: janela no visual do app (components/Confirmacao.js), no lugar do
 *   window.confirm cinza do navegador — que alguns navegadores bloqueiam.
 */
import { Alert, Platform } from 'react-native';

let mostrarNaWeb = null;

/** Chamado pelo <ConfirmacaoHost /> do layout raiz para receber os pedidos. */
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
    // Plano B (a janela ainda não foi montada)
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

/**
 * Notificações rápidas ("toasts") para feedback de sucesso/erro (RNF04).
 * Uso: const toast = useToast(); toast.sucesso('Matéria criada!');
 *      toast.sucesso('Revisão concluída', { acao: { rotulo: 'Desfazer', aoTocar: fn } });
 */
import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { cores, raio, sombra, LARGURA_MAXIMA } from '@/theme';
import { mascote } from '@/lib/mascote';

const ToastContext = createContext(null);

const ESTILOS = {
  sucesso: { fundo: cores.sucesso, icone: 'checkmark-circle' },
  erro: { fundo: cores.perigo, icone: 'alert-circle' },
  info: { fundo: cores.primariaEscura, icone: 'information-circle' },
};

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const opacidade = useRef(new Animated.Value(0)).current;
  const timer = useRef(null);
  const insets = useSafeAreaInsets();

  const esconder = useCallback(() => {
    Animated.timing(opacidade, { toValue: 0, duration: 180, useNativeDriver: true }).start(() =>
      setToast(null)
    );
  }, [opacidade]);

  const mostrar = useCallback(
    (tipo, mensagem, opcoes = {}) => {
      clearTimeout(timer.current);
      setToast({ tipo, mensagem, acao: opcoes.acao, id: Date.now() });
      mascote.reagirAoAviso(tipo, mensagem); // a Revi reage a cada aviso
      Animated.timing(opacidade, { toValue: 1, duration: 180, useNativeDriver: true }).start();
      timer.current = setTimeout(esconder, opcoes.acao ? 5000 : tipo === 'erro' ? 4500 : 2800);
    },
    [opacidade, esconder]
  );

  const api = useMemo(
    () => ({
      sucesso: (m, o) => mostrar('sucesso', m, o),
      erro: (m, o) => mostrar('erro', m, o),
      info: (m, o) => mostrar('info', m, o),
    }),
    [mostrar]
  );

  const estilo = toast ? ESTILOS[toast.tipo] : null;

  return (
    <ToastContext.Provider value={api}>
      {children}
      {toast && (
        <View pointerEvents="box-none" style={[styles.camada, { top: insets.top + 12 }]}>
          <Animated.View
            style={[
              styles.toast,
              { backgroundColor: estilo.fundo, opacity: opacidade },
              {
                transform: [
                  { translateY: opacidade.interpolate({ inputRange: [0, 1], outputRange: [-12, 0] }) },
                ],
              },
            ]}
            accessibilityLiveRegion="polite"
            accessibilityRole="alert"
          >
            <Ionicons name={estilo.icone} size={20} color={cores.branco} />
            <Text style={styles.texto}>{toast.mensagem}</Text>
            {toast.acao ? (
              <Pressable
                onPress={() => {
                  toast.acao.aoTocar();
                  esconder();
                }}
                accessibilityRole="button"
                style={styles.acao}
              >
                <Text style={styles.acaoTexto}>{toast.acao.rotulo}</Text>
              </Pressable>
            ) : null}
            <Pressable onPress={esconder} hitSlop={10} accessibilityLabel="Fechar aviso">
              <Ionicons name="close" size={18} color={cores.branco} />
            </Pressable>
          </Animated.View>
        </View>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast precisa estar dentro de <ToastProvider>');
  return ctx;
}

const styles = StyleSheet.create({
  camada: { position: 'absolute', left: 0, right: 0, alignItems: 'center', paddingHorizontal: 16, zIndex: 1000 },
  toast: {
    width: '100%',
    maxWidth: LARGURA_MAXIMA - 32,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: raio.md,
    ...sombra,
  },
  texto: { flex: 1, color: cores.branco, fontSize: 14, fontWeight: '600' },
  acao: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: raio.sm, backgroundColor: 'rgba(255,255,255,0.2)' },
  acaoTexto: { color: cores.branco, fontWeight: '800', fontSize: 13 },
});

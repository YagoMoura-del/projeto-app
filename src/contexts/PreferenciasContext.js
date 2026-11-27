/**
 * Preferências do aluno salvas no aparelho (AsyncStorage no celular,
 * localStorage na web): avisos de revisões atrasadas e som do Pomodoro.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CHAVE = 'revisaotech:preferencias';
const PADRAO = { avisos: true, som: true };
const PreferenciasContext = createContext(null);

export function PreferenciasProvider({ children }) {
  const [prefs, setPrefs] = useState(PADRAO);

  useEffect(() => {
    AsyncStorage.getItem(CHAVE)
      .then((texto) => texto && setPrefs({ ...PADRAO, ...JSON.parse(texto) }))
      .catch(() => {});
  }, []);

  const definir = useCallback((chave, valor) => {
    setPrefs((atual) => {
      const novo = { ...atual, [chave]: valor };
      AsyncStorage.setItem(CHAVE, JSON.stringify(novo)).catch(() => {});
      return novo;
    });
  }, []);

  const valor = useMemo(() => ({ ...prefs, definir }), [prefs, definir]);
  return <PreferenciasContext.Provider value={valor}>{children}</PreferenciasContext.Provider>;
}

export function usePreferencias() {
  const ctx = useContext(PreferenciasContext);
  if (!ctx) throw new Error('usePreferencias precisa estar dentro de <PreferenciasProvider>');
  return ctx;
}

/**
 * Hook que padroniza o carregamento de dados das telas (RNF04):
 * estado de carregando, erro amigável, "puxar para atualizar" e
 * recarregamento automático sempre que a tela volta a ficar visível.
 */
import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { explicarErro, formatarErro } from '@/lib/erros';

export function useDados(buscar, dependencias = []) {
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState(null);
  const jaCarregou = useRef(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const executar = useCallback(buscar, dependencias);

  const carregar = useCallback(
    async ({ silencioso = false } = {}) => {
      if (!silencioso) setCarregando(true);
      setErro(null);
      try {
        setDados(await executar());
        jaCarregou.current = true;
      } catch (e) {
        setErro(formatarErro(await explicarErro(e)));
      } finally {
        setCarregando(false);
        setAtualizando(false);
      }
    },
    [executar]
  );

  // Recarrega ao entrar na tela; depois da 1ª vez, sem "piscar" o loading.
  useFocusEffect(
    useCallback(() => {
      carregar({ silencioso: jaCarregou.current });
    }, [carregar])
  );

  const atualizar = useCallback(() => {
    setAtualizando(true);
    carregar({ silencioso: true });
  }, [carregar]);

  return { dados, setDados, carregando, atualizando, erro, recarregar: carregar, atualizar };
}

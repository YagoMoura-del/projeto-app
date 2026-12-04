/**
 * Desenho animado da Revi: troca os 5 quadros da emoção atual.
 * - animando=true (ela está falando): os quadros giram sem parar.
 * - animando=false: fica no 1º quadro e, de vez em quando, mexe um pouco.
 */
import { useEffect, useState } from 'react';
import { Image, View } from 'react-native';
import { PROPORCAO, QUADROS } from './sprites';

const INTERVALO_FALA = 170;

export default function Coruja({ emocao = 'falando', animando = false, largura = 120, style }) {
  const quadros = QUADROS[emocao] || QUADROS.falando;
  const [i, setI] = useState(0);

  useEffect(() => {
    setI(0);
    let ativo = true;
    let t;
    if (animando) {
      t = setInterval(() => setI((n) => (n + 1) % quadros.length), INTERVALO_FALA);
      return () => clearInterval(t);
    }
    // Em repouso: a cada 4–7 s toca os quadros uma vez e volta ao primeiro
    const ciclo = () => {
      t = setTimeout(() => {
        let n = 0;
        const passo = setInterval(() => {
          n += 1;
          if (!ativo || n >= quadros.length) {
            clearInterval(passo);
            if (ativo) {
              setI(0);
              ciclo();
            }
            return;
          }
          setI(n);
        }, 200);
      }, 4000 + Math.random() * 3000);
    };
    ciclo();
    return () => {
      ativo = false;
      clearTimeout(t);
    };
  }, [emocao, animando, quadros.length]);

  return (
    <View style={[{ width: largura, height: largura / PROPORCAO }, style]} pointerEvents="none">
      {/* Todos os quadros ficam carregados; só o atual aparece (sem piscar ao trocar) */}
      {quadros.map((q, k) => (
        <Image
          key={k}
          source={q}
          resizeMode="contain"
          style={{ position: 'absolute', width: '100%', height: '100%', opacity: k === i ? 1 : 0 }}
          accessibilityIgnoresInvertColors
        />
      ))}
    </View>
  );
}

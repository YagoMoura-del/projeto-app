/** Anel de progresso do Pomodoro (SVG), com gradiente lavanda → índigo. */
import { View } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { cores } from '@/theme';

export default function AnelTimer({ tamanho = 260, traco = 14, progresso = 0, cor = cores.primaria, children }) {
  const r = (tamanho - traco) / 2;
  const c = 2 * Math.PI * r;
  // Mesmo parado mostramos um arco cheio suave, como no mockup ("Pronto para iniciar")
  const visivel = progresso > 0 ? progresso : 0.999;
  return (
    <View style={{ width: tamanho, height: tamanho, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={tamanho} height={tamanho} style={{ position: 'absolute' }}>
        <Defs>
          <LinearGradient id="anel" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={cor} />
            <Stop offset="1" stopColor="#B6ABF5" />
          </LinearGradient>
        </Defs>
        <Circle cx={tamanho / 2} cy={tamanho / 2} r={r} stroke={cores.trilho} strokeWidth={traco} fill={cores.superficie} />
        <Circle
          cx={tamanho / 2}
          cy={tamanho / 2}
          r={r}
          stroke={progresso > 0 ? cor : 'url(#anel)'}
          strokeOpacity={progresso > 0 ? 1 : 0.55}
          strokeWidth={traco}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - visivel)}
          transform={`rotate(-90 ${tamanho / 2} ${tamanho / 2})`}
        />
      </Svg>
      {children}
    </View>
  );
}

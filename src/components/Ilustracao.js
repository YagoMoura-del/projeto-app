/**
 * Ilustrações em SVG da identidade visual: livros + capelo + relógio
 * (tela inicial), ondas decorativas e brilhos. Vetoriais, leves e sem
 * imagens externas.
 */
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Line, Path, Rect, Stop } from 'react-native-svg';
import { cores } from '@/theme';

/** Estrela de quatro pontas (brilho). */
export function Brilho({ tamanho = 18, cor = cores.lavandaForte, style }) {
  return (
    <Svg width={tamanho} height={tamanho} viewBox="0 0 20 20" style={style}>
      <Path d="M10 0 Q11.2 8.8 20 10 Q11.2 11.2 10 20 Q8.8 11.2 0 10 Q8.8 8.8 10 0 Z" fill={cor} />
    </Svg>
  );
}

/**
 * Ondas decorativas para o rodapé/fundo das telas.
 * Ocupa toda a largura do container (posicione com absolute).
 */
export function Ondas({ altura = 160, style, intensidade = 1 }) {
  return (
    <View pointerEvents="none" style={[{ height: altura }, style]}>
      <Svg width="100%" height="100%" viewBox="0 0 400 160" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id="onda1" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#B9AEF6" stopOpacity={0.55 * intensidade} />
            <Stop offset="1" stopColor="#8E7FEA" stopOpacity={0.6 * intensidade} />
          </LinearGradient>
          <LinearGradient id="onda2" x1="0" y1="0" x2="1" y2="0">
            <Stop offset="0" stopColor="#5B4BD6" stopOpacity={0.85 * intensidade} />
            <Stop offset="1" stopColor="#3B2BB3" stopOpacity={0.95 * intensidade} />
          </LinearGradient>
        </Defs>
        <Path d="M0 70 C 90 20, 170 110, 260 70 S 360 30, 400 50 L400 160 L0 160 Z" fill="url(#onda1)" />
        <Path d="M0 120 C 100 90, 200 150, 300 105 S 380 80, 400 95 L400 160 L0 160 Z" fill="url(#onda2)" />
      </Svg>
    </View>
  );
}

/** Mancha lavanda suave para o fundo (blob). */
export function Mancha({ largura = 300, altura = 220, cor = cores.lavanda, style }) {
  return (
    <View pointerEvents="none" style={[{ width: largura, height: altura }, style]}>
      <Svg width="100%" height="100%" viewBox="0 0 300 220">
        <Path
          d="M40 120 C 20 60, 90 10, 160 30 S 290 40, 280 120 S 200 215, 130 200 S 55 170, 40 120 Z"
          fill={cor}
        />
      </Svg>
    </View>
  );
}

function Livro({ x, y, largura, altura, capa, lombada }) {
  return (
    <G>
      <Rect x={x} y={y} width={largura} height={altura} rx={6} fill={capa} />
      <Rect x={x + 10} y={y + 5} width={largura - 18} height={altura - 10} rx={3} fill="#F7F5FF" />
      <Line x1={x + 16} y1={y + altura / 2 - 3} x2={x + largura - 14} y2={y + altura / 2 - 3} stroke="#DCD6FA" strokeWidth={1.5} />
      <Line x1={x + 16} y1={y + altura / 2 + 3} x2={x + largura - 14} y2={y + altura / 2 + 3} stroke="#DCD6FA" strokeWidth={1.5} />
      <Rect x={x} y={y} width={12} height={altura} rx={5} fill={lombada} />
    </G>
  );
}

/** Ilustração principal: pilha de livros, capelo de formatura e relógio. */
export function IlustracaoEstudo({ largura = 420 }) {
  const altura = largura * 0.78;
  return (
    <View style={{ width: largura, height: altura }}>
      <Svg width="100%" height="100%" viewBox="0 0 420 330">
        <Defs>
          <LinearGradient id="fundoIl" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#D9D2FB" />
            <Stop offset="1" stopColor="#B7ABF4" />
          </LinearGradient>
          <LinearGradient id="capelo" x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#4B3BC4" />
            <Stop offset="1" stopColor="#2B1E86" />
          </LinearGradient>
        </Defs>
        {/* Fundo em ondas */}
        <Path d="M30 250 C 40 150, 140 120, 210 150 S 360 110, 400 190 S 380 320, 260 320 L 60 320 C 20 320, 25 290, 30 250 Z" fill="url(#fundoIl)" opacity={0.7} />
        <Path d="M0 300 C 90 260, 200 330, 300 290 S 400 280, 420 300 L420 330 L0 330 Z" fill="#9C8EEE" opacity={0.5} />
        {/* Pilha de livros */}
        <Livro x={95} y={248} largura={210} altura={40} capa="#3B2BB3" lombada="#2B1E86" />
        <Livro x={110} y={210} largura={185} altura={38} capa="#6A5BE0" lombada="#5242C9" />
        <Livro x={100} y={174} largura={195} altura={36} capa="#3B2BB3" lombada="#2B1E86" />
        {/* Capelo */}
        <Ellipse cx={200} cy={170} rx={62} ry={14} fill="#2B1E86" />
        <Path d="M146 150 L146 172 Q200 192 254 172 L254 150 Z" fill="url(#capelo)" />
        <Path d="M200 98 L300 132 L200 166 L100 132 Z" fill="#3B2BB3" />
        <Path d="M200 98 L300 132 L200 140 L100 132 Z" fill="#4E3FD0" />
        <Circle cx={200} cy={132} r={6} fill="#2B1E86" />
        <Path d="M200 132 Q 255 140 268 150 L268 196" stroke="#2B1E86" strokeWidth={4} fill="none" strokeLinecap="round" />
        <Rect x={262} y={192} width={12} height={22} rx={4} fill="#2B1E86" />
        {/* Relógio */}
        <Circle cx={330} cy={235} r={52} fill="#2B1E86" />
        <Circle cx={330} cy={235} r={43} fill="#FFFFFF" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i * Math.PI) / 6;
          const r1 = i % 3 === 0 ? 33 : 36;
          return (
            <Line
              key={i}
              x1={330 + Math.sin(a) * r1}
              y1={235 - Math.cos(a) * r1}
              x2={330 + Math.sin(a) * 39}
              y2={235 - Math.cos(a) * 39}
              stroke="#3B2BB3"
              strokeWidth={i % 3 === 0 ? 3 : 1.8}
              strokeLinecap="round"
            />
          );
        })}
        <Line x1={330} y1={235} x2={330} y2={208} stroke="#2B1E86" strokeWidth={4} strokeLinecap="round" />
        <Line x1={330} y1={235} x2={350} y2={248} stroke="#2B1E86" strokeWidth={4} strokeLinecap="round" />
        <Circle cx={330} cy={235} r={4} fill="#2B1E86" />
        <Rect x={322} y={176} width={16} height={9} rx={3} fill="#2B1E86" />
        {/* Brilhos */}
        <Path d="M70 110 Q72 124 86 126 Q72 128 70 142 Q68 128 54 126 Q68 124 70 110 Z" fill="#A99DF2" />
        <Path d="M345 100 Q346 110 356 111 Q346 112 345 122 Q344 112 334 111 Q344 110 345 100 Z" fill="#A99DF2" />
        <Path d="M380 150 Q381 158 389 159 Q381 160 380 168 Q379 160 371 159 Q379 158 380 150 Z" fill="#C3B9F7" />
      </Svg>
    </View>
  );
}

export const estilosIlustracao = StyleSheet.create({
  absolutoBaixo: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});

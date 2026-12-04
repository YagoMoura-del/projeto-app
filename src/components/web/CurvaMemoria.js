/**
 * Curva do esquecimento com as revisões de 1, 7 e 30 dias.
 * Sem revisão a lembrança cai rápido; a cada revisão ela volta ao topo e
 * passa a cair mais devagar. É a ideia do RevisãoTech em um desenho.
 */
import { View } from 'react-native';
import Svg, { Circle, Line, Path, Text as SvgText } from 'react-native-svg';
import { web } from './base';

const DIAS = 36;
const REVISOES = [0, 1, 7, 30];

const ESTABILIDADE = [1.6, 6, 22, 80]; // a lembrança cai mais devagar a cada revisão
const semRevisao = (t) => Math.exp(-t / 2.2) * 0.85 + 0.15;
const aposRevisao = (t, k) => Math.exp(-(t - REVISOES[k]) / ESTABILIDADE[k]) * 0.62 + 0.38;

export default function CurvaMemoria({ largura = 560, altura = 280, claro = false, cores = {} }) {
  const c = {
    linha: claro ? 'rgba(255,255,255,0.18)' : web.linha,
    texto: claro ? 'rgba(255,255,255,0.7)' : web.tintaSuave,
    sem: claro ? 'rgba(255,255,255,0.35)' : web.curvaSem,
    com: claro ? '#FFFFFF' : web.indigo,
    ponto: web.destaque,
    ...cores,
  };
  const margem = { esq: 8, dir: 8, topo: 16, base: 40 };
  const w = largura - margem.esq - margem.dir;
  const h = altura - margem.topo - margem.base;
  // escala de tempo comprimida (raiz) para caber 1 e 30 dias no mesmo desenho
  const x = (t) => margem.esq + (Math.sqrt(t) / Math.sqrt(DIAS)) * w;
  const y = (v) => margem.topo + (1 - v) * h;

  const ponto = (t, v) => `${x(t).toFixed(1)},${y(v).toFixed(1)}`;
  let semCaminho = '';
  for (let i = 0; i <= 240; i += 1) {
    const t = (i / 240) * DIAS;
    semCaminho += `${i ? 'L' : 'M'}${ponto(t, semRevisao(t))} `;
  }
  // com revisões: cada trecho começa no topo (logo após a revisão) e cai até a próxima
  let comCaminho = '';
  REVISOES.forEach((inicio, k) => {
    const fim = REVISOES[k + 1] ?? DIAS;
    for (let i = 0; i <= 80; i += 1) {
      const t = inicio + ((fim - inicio) * i) / 80;
      comCaminho += `${k === 0 && i === 0 ? 'M' : 'L'}${ponto(t, aposRevisao(t, k))} `;
    }
  });

  return (
    <View dataSet={{ anim: 'curva' }} accessibilityRole="image" accessibilityLabel="Gráfico: sem revisão a lembrança cai rápido; com revisões em 1, 7 e 30 dias ela volta ao topo e cai cada vez mais devagar.">
      <Svg width={largura} height={altura}>
        {[0.25, 0.5, 0.75, 1].map((v) => (
          <Line key={v} x1={margem.esq} x2={largura - margem.dir} y1={y(v)} y2={y(v)} stroke={c.linha} strokeWidth={1} />
        ))}
        <Path d={semCaminho} stroke={c.sem} strokeWidth={2.5} fill="none" strokeDasharray="6 6" />
        <Path d={comCaminho} stroke={c.com} strokeWidth={3.5} fill="none" strokeLinejoin="round" pathLength={1} />
        {REVISOES.map((r, i) => (
          <Circle key={r} cx={x(r)} cy={y(1)} r={i === 0 ? 5 : 6.5} fill={i === 0 ? c.com : c.ponto} />
        ))}
        {REVISOES.map((r, i) => (
          <SvgText key={`t${r}`} x={x(r)} y={altura - 14} fontSize={13} fontWeight="600" fontFamily="Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif" fill={c.texto} textAnchor={i === 0 ? 'start' : 'middle'}>
            {i === 0 ? 'estudo' : `${r} ${r === 1 ? 'dia' : 'dias'}`}
          </SvgText>
        ))}
      </Svg>
    </View>
  );
}

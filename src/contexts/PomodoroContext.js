/**
 * Cronômetro Pomodoro configurável (RF08) + registro do tempo líquido (RF09).
 *
 * - Fica em um Context para continuar contando quando o aluno troca de aba.
 * - O tempo é calculado a partir de um horário-alvo (`fimEm`), e não somando
 *   "ticks": assim não atrasa se o navegador/celular desacelerar o app.
 * - RN07: só quando um período de FOCO chega a 00:00 a sessão é gravada.
 *   Pausas curtas/longas, resetar ou trocar de modo não gravam nada.
 * - Matriz de riscos: alerta sonoro ao fim de cada ciclo e o próximo ciclo
 *   só começa com ação manual (evita cronômetro "abandonado" contando).
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Platform, Vibration } from 'react-native';
import { registrarSessaoFocada } from '@/services/sessoes';
import { formatarCronometro } from '@/lib/datas';
import { mensagemDeErro } from '@/lib/erros';
import { useToast } from './ToastContext';
import { usePreferencias } from './PreferenciasContext';

export const PRESETS = [
  { id: 'classico', rotulo: 'Clássico', foco: 25, curta: 5, longa: 15 },
  { id: 'intenso', rotulo: 'Intenso', foco: 50, curta: 10, longa: 20 },
  { id: 'demo', rotulo: 'Demo', foco: 1, curta: 1, longa: 2 }, // para a apresentação ao vivo
];

export const LIMITES = {
  foco: { min: 5, max: 90, passo: 5 },
  curta: { min: 1, max: 30, passo: 1 },
  longa: { min: 5, max: 60, passo: 5 },
};

export const MODOS = {
  foco: { rotulo: 'Foco' },
  curta: { rotulo: 'Pausa curta' },
  longa: { rotulo: 'Pausa longa' },
};

/** A cada 4 focos concluídos, a pausa sugerida é a longa. */
export const FOCOS_ATE_PAUSA_LONGA = 4;

const MINUTO = 60 * 1000;
const PomodoroContext = createContext(null);

/** Alerta sonoro: três bipes na web (Web Audio) e vibração no celular. */
function tocarAlerta() {
  if (Platform.OS !== 'web') {
    Vibration.vibrate([0, 500, 250, 500, 250, 500]);
    return;
  }
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    [0, 0.35, 0.7].forEach((inicio) => {
      const osc = ctx.createOscillator();
      const ganho = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 880;
      ganho.gain.setValueAtTime(0.0001, ctx.currentTime + inicio);
      ganho.gain.exponentialRampToValueAtTime(0.35, ctx.currentTime + inicio + 0.02);
      ganho.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + inicio + 0.25);
      osc.connect(ganho).connect(ctx.destination);
      osc.start(ctx.currentTime + inicio);
      osc.stop(ctx.currentTime + inicio + 0.3);
    });
    setTimeout(() => ctx.close(), 1500);
  } catch {
    // Sem áudio disponível: o aviso visual (toast) continua funcionando.
  }
}

export function PomodoroProvider({ children }) {
  const toast = useToast();

  const [config, setConfig] = useState({ ...PRESETS[0] });
  const [modo, setModo] = useState('foco');
  const [status, setStatus] = useState('parado'); // 'parado' | 'rodando' | 'pausado'
  const [restanteMs, setRestanteMs] = useState(PRESETS[0].foco * MINUTO);
  const [conteudo, setConteudo] = useState(null);
  const [focosConcluidos, setFocosConcluidos] = useState(0);
  const [minutosRegistrados, setMinutosRegistrados] = useState(0);
  const [salvando, setSalvando] = useState(false);
  // O som fica nas preferências salvas (Perfil › Som de notificações)
  const { som: somAtivo, definir } = usePreferencias();
  const setSomAtivo = useCallback((v) => definir('som', v), [definir]);

  const fimEm = useRef(null);
  const iniciadoEm = useRef(null);
  const estado = useRef({});
  estado.current = { modo, config, conteudo, focosConcluidos, somAtivo };

  const duracaoDe = useCallback((m, c = config) => c[m] * MINUTO, [config]);
  const duracaoMs = duracaoDe(modo);

  const finalizarPeriodo = useCallback(async () => {
    const { modo: atual, config: c, conteudo: alvo, focosConcluidos: feitos, somAtivo: som } = estado.current;
    fimEm.current = null;
    if (som) tocarAlerta();

    if (atual === 'foco') {
      const total = feitos + 1;
      setFocosConcluidos(total);
      if (alvo) {
        setSalvando(true);
        try {
          await registrarSessaoFocada({ conteudo_id: alvo.id, minutos_focados: c.foco, iniciada_em: iniciadoEm.current });
          setMinutosRegistrados((m) => m + c.foco);
          toast.sucesso(`Foco concluído! ${c.foco} min registrados em "${alvo.titulo}".`);
        } catch (e) {
          toast.erro(mensagemDeErro(e, 'Não foi possível salvar a sessão.'));
        } finally {
          setSalvando(false);
        }
      } else {
        toast.info('Foco concluído! Vincule um conteúdo para registrar o tempo da próxima vez.');
      }
      const proximo = total % FOCOS_ATE_PAUSA_LONGA === 0 ? 'longa' : 'curta';
      setModo(proximo);
      setRestanteMs(c[proximo] * MINUTO);
    } else {
      toast.info('Pausa encerrada. Quando estiver pronto, inicie o próximo foco.');
      setModo('foco');
      setRestanteMs(c.foco * MINUTO);
    }
    iniciadoEm.current = null;
    setStatus('parado'); // próximo ciclo exige ação manual
  }, [toast]);

  useEffect(() => {
    if (status !== 'rodando') return undefined;
    const id = setInterval(() => {
      const restante = fimEm.current - Date.now();
      if (restante <= 0) {
        clearInterval(id);
        setRestanteMs(0);
        finalizarPeriodo();
      } else {
        setRestanteMs(restante);
      }
    }, 250);
    return () => clearInterval(id);
  }, [status, finalizarPeriodo]);

  // Na web, o tempo aparece no título da aba do navegador
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    document.title =
      status === 'rodando' ? `${formatarCronometro(restanteMs)} · ${MODOS[modo].rotulo} — RevisãoTech` : 'RevisãoTech';
  }, [restanteMs, status, modo]);

  const parar = () => {
    fimEm.current = null;
    iniciadoEm.current = null;
    setStatus('parado');
  };

  const iniciar = useCallback(() => {
    fimEm.current = Date.now() + restanteMs;
    if (!iniciadoEm.current) iniciadoEm.current = Date.now();
    setStatus('rodando');
  }, [restanteMs]);

  const pausar = useCallback(() => {
    if (fimEm.current) setRestanteMs(Math.max(0, fimEm.current - Date.now()));
    fimEm.current = null;
    setStatus('pausado');
  }, []);

  const resetar = useCallback(() => {
    parar();
    setRestanteMs(duracaoMs);
  }, [duracaoMs]);

  const alternarModo = useCallback(
    (novo) => {
      parar();
      setModo(novo);
      setRestanteMs(duracaoDe(novo));
    },
    [duracaoDe]
  );

  /** Aplica um preset ou uma configuração personalizada (RF08). */
  const configurar = useCallback(
    (novaConfig) => {
      const c = { ...config, ...novaConfig };
      parar();
      setConfig(c);
      setRestanteMs(c[modo] * MINUTO);
    },
    [config, modo]
  );

  const valor = useMemo(
    () => ({
      presets: PRESETS,
      config,
      modo,
      status,
      restanteMs,
      duracaoMs,
      progresso: duracaoMs ? 1 - restanteMs / duracaoMs : 0,
      conteudo,
      focosConcluidos,
      minutosRegistrados,
      salvando,
      somAtivo,
      iniciar,
      pausar,
      resetar,
      alternarModo,
      configurar,
      setSomAtivo,
      selecionarConteudo: setConteudo,
      testarSom: tocarAlerta,
    }),
    [config, modo, status, restanteMs, duracaoMs, conteudo, focosConcluidos, minutosRegistrados, salvando, somAtivo,
      setSomAtivo, iniciar, pausar, resetar, alternarModo, configurar]
  );

  return <PomodoroContext.Provider value={valor}>{children}</PomodoroContext.Provider>;
}

export function usePomodoro() {
  const ctx = useContext(PomodoroContext);
  if (!ctx) throw new Error('usePomodoro precisa estar dentro de <PomodoroProvider>');
  return ctx;
}

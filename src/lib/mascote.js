/**
 * Revi, a corujinha do RevisãoTech: estado global e "diretor" de reações.
 *
 * Qualquer parte do app pode chamar `mascote.reagir('feliz', 'Mandou bem!')`.
 * Os avisos (toasts) também passam por aqui: cada tipo de aviso vira uma
 * emoção e uma fala curta da Revi (`reagirAoAviso`).
 *
 * Emoções disponíveis: falando, rindo, feliz, piscando, seria, pensativa,
 * animada, brava, triste, entediada.
 */
import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const NOME_MASCOTE = 'Revi';
const CHAVE_OCULTA = 'rt-mascote-oculta';
const CHAVE_TUTORIAL = 'rt-tutorial-visto';

let estado = {
  emocao: 'falando', // emoção do momento
  base: 'falando', // emoção de repouso (muda com o Pomodoro, por exemplo)
  fala: null, // texto do balão
  medalha: null, // conquista mostrada no balão (id)
  falaId: 0,
  minimizada: false,
  oculta: false,
  tutorial: false,
  quieta: false, // durante o foco do Pomodoro ela só fala o essencial
};
const ouvintes = new Set();
let timerFala = null;

function mudar(parcial) {
  estado = { ...estado, ...parcial };
  ouvintes.forEach((f) => f());
}

AsyncStorage.getItem(CHAVE_OCULTA)
  .then((v) => v === '1' && mudar({ oculta: true }))
  .catch(() => {});

/** Tempo de leitura: 2,8 s + ~45 ms por letra (entre 3,5 e 9 s). */
function tempoDeLeitura(texto) {
  return Math.min(9000, Math.max(3500, 2800 + (texto?.length || 0) * 45));
}

const sorteio = (lista) => lista[Math.floor(Math.random() * lista.length)];

export const mascote = {
  /**
   * Muda a expressão da Revi e, se houver texto, mostra o balão.
   * opcoes.importante: fala mesmo durante o foco do Pomodoro.
   */
  reagir(emocao, fala = null, opcoes = {}) {
    if (estado.tutorial) return;
    if (estado.quieta && !opcoes.importante) fala = null;
    clearTimeout(timerFala);
    mudar({ emocao, fala, medalha: opcoes.medalha || null, falaId: estado.falaId + 1 });
    const duracao = opcoes.duracao ?? (fala ? tempoDeLeitura(fala) : 2600);
    timerFala = setTimeout(() => mudar({ emocao: estado.base, fala: null, medalha: null }), duracao);
  },

  /** Emoção de repouso (ex.: séria durante o foco, sonolenta na pausa). */
  definirBase(base, { quieta = false } = {}) {
    mudar({ base, quieta, ...(estado.fala ? null : { emocao: base }) });
  },

  calar() {
    clearTimeout(timerFala);
    mudar({ fala: null, emocao: estado.base });
  },

  minimizar(v = true) {
    mudar({ minimizada: v, fala: v ? null : estado.fala });
  },

  /** Esconde/mostra a Revi de vez (preferência salva no aparelho). */
  definirOculta(v) {
    mudar({ oculta: v });
    AsyncStorage.setItem(CHAVE_OCULTA, v ? '1' : '0').catch(() => {});
  },

  abrirTutorial() {
    clearTimeout(timerFala);
    mudar({ tutorial: true, fala: null, minimizada: false });
  },

  async fecharTutorial(idUsuario) {
    mudar({ tutorial: false, emocao: estado.base });
    setTimeout(() => mascote.reagir('piscando', 'Estou aqui no cantinho. Clique em mim quando quiser uma dica!'), 900);
    try {
      const lista = JSON.parse((await AsyncStorage.getItem(CHAVE_TUTORIAL)) || '[]');
      if (!lista.includes(idUsuario)) lista.push(idUsuario);
      await AsyncStorage.setItem(CHAVE_TUTORIAL, JSON.stringify(lista));
    } catch {
      // sem armazenamento: o tutorial pode aparecer de novo, sem problema
    }
  },

  /**
   * Compara as conquistas com as já vistas neste aparelho e comemora as novas.
   * Na primeira vez só guarda (para não comemorar conquistas antigas de uma vez).
   */
  async verificarConquistas(idUsuario, conquistas = []) {
    if (!idUsuario || !conquistas.length) return;
    const chave = `rt-conquistas:${idUsuario}`;
    try {
      const salvo = await AsyncStorage.getItem(chave);
      const feitas = conquistas.filter((c) => c.ok).map((c) => c.id);
      await AsyncStorage.setItem(chave, JSON.stringify(feitas));
      if (salvo == null) return;
      const vistas = JSON.parse(salvo);
      const nova = conquistas.find((c) => c.ok && !vistas.includes(c.id));
      if (nova) {
        setTimeout(
          () => mascote.reagir('animada', `Conquista desbloqueada: ${nova.titulo}! ${nova.descricao.replace(/\.$/, '')} e você conseguiu.`, { importante: true, medalha: nova.id, duracao: 9000 }),
          1200
        );
      }
    } catch {
      // sem armazenamento: só não comemora
    }
  },

  async jaViuTutorial(idUsuario) {
    try {
      const lista = JSON.parse((await AsyncStorage.getItem(CHAVE_TUTORIAL)) || '[]');
      return lista.includes(idUsuario);
    } catch {
      return true;
    }
  },

  /** Avisos (toasts) viram reações. Fica tudo num lugar só. */
  reagirAoAviso(tipo, mensagem = '') {
    const m = mensagem.toLowerCase();
    if (tipo === 'erro') {
      if (/internet|conex|servidor|tempo/.test(m)) return mascote.reagir('triste', 'Parece que a conexão falhou. Confira a internet e tente de novo.', { importante: true });
      if (/pelo menos|digite|preencha|escolha|selecione/.test(m)) return mascote.reagir('pensativa', 'Falta só um detalhe no formulário. Dá uma olhada no aviso.', { importante: true });
      return mascote.reagir('triste', sorteio(['Eita, não deu certo desta vez.', 'Algo deu errado. O aviso explica o que foi.']), { importante: true });
    }
    if (/revisão .* concluída/.test(m)) {
      return mascote.reagir('feliz', sorteio([
        'Mandou bem! Cada revisão deixa a lembrança mais forte.',
        'Revisão feita! Seu cérebro agradece.',
        'Isso! Revisar no dia certo é o segredo.',
        'Mais uma! Você está pegando o ritmo.',
      ]));
    }
    if (/foco concluído! \d+ min/.test(m)) return mascote.reagir('animada', 'Foco concluído! Levanta, alonga e bebe uma água.', { importante: true });
    if (/foco concluído/.test(m)) return mascote.reagir('pensativa', 'Esse foco não foi salvo. Da próxima vez escolha um tópico antes de começar.', { importante: true });
    if (/pausa encerrada/.test(m)) return mascote.reagir('falando', 'Pausa acabou! Bora para o próximo foco?', { importante: true });
    if (/criada!/.test(m)) return mascote.reagir('animada', 'Matéria nova na estante! Agora registre o que você estudou nela.');
    if (/registrad|agendadas/.test(m)) return mascote.reagir('feliz', 'Anotado! As revisões já estão na agenda. Eu te aviso quando chegar o dia.');
    if (/excluíd/.test(m)) return mascote.reagir('triste', 'Pronto, apaguei.');
    if (/exportad/.test(m)) return mascote.reagir('piscando', 'Seus dados, sua cópia. Guarde bem!');
    if (/atualizad/.test(m)) return mascote.reagir('feliz', 'Atualizado!');
    if (tipo === 'sucesso') return mascote.reagir('feliz');
    return mascote.reagir('falando');
  },

  /** Comentário ao abrir a Visão geral (uma vez por dia em cada visita). */
  comentarPainel({ atrasadas = 0, hoje = 0, nome = '' }) {
    const chave = new Date().toDateString();
    if (comentouPainel === chave || estado.tutorial) return;
    comentouPainel = chave;
    const h = new Date().getHours();
    const ola = `${h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'}${nome ? `, ${nome.split(' ')[0]}` : ''}!`;
    if (atrasadas >= 3) return mascote.reagir('brava', `${ola} Você tem ${atrasadas} revisões atrasadas. Bora resolver antes que você esqueça tudo!`);
    if (atrasadas > 0) return mascote.reagir('seria', `${ola} Tem ${atrasadas === 1 ? 'uma revisão atrasada' : `${atrasadas} revisões atrasadas`}. Comece por ${atrasadas === 1 ? 'ela' : 'elas'}.`);
    if (hoje > 0) return mascote.reagir('falando', `${ola} Hoje você tem ${hoje === 1 ? '1 revisão' : `${hoje} revisões`}. Vamos nessa?`);
    if (h >= 23 || h < 5) return mascote.reagir('entediada', `${ola} Tudo em dia. Já está tarde: dormir bem também ajuda a memória.`);
    return mascote.reagir('feliz', `${ola} Tudo em dia por aqui. Que tal estudar algo novo?`);
  },
};

let comentouPainel = null;

/** Dicas que a Revi conta quando alguém clica nela. */
export const DICAS = [
  ['falando', 'Revisar logo no dia seguinte é o que mais segura a matéria na memória.'],
  ['pensativa', 'Sabia? Sem revisão, a gente esquece boa parte do conteúdo em poucos dias.'],
  ['piscando', 'Marque a dificuldade certinha: assim você sabe por onde começar.'],
  ['animada', 'Um foco de 25 minutos com o celular longe rende mais que uma hora distraído.'],
  ['rindo', 'Corujas estudam à noite, mas você não precisa. Dormir bem ajuda a memória!'],
  ['falando', 'Explicar o assunto em voz alta, como se fosse para alguém, é um ótimo jeito de revisar.'],
  ['seria', 'Revisão atrasada ainda vale. Melhor tarde do que nunca!'],
  ['feliz', 'Cada revisão concluída vale 20 XP. Cada minuto de foco, 2 XP.'],
  ['pensativa', 'Teste-se antes de reler: tente lembrar o conteúdo e só depois confira.'],
  ['piscando', 'Tem modo escuro em Configurações. Corujas aprovam.'],
];

/** Falas na primeira visita de cada tela (uma vez por sessão). */
export const FALAS_DAS_TELAS = {
  '/notificacoes': ['pensativa', 'Aqui ficam os avisos das suas revisões, separados por matéria. Dá para concluir direto daqui!'],
  '/login': ['falando', 'Oi! Eu sou a Revi. Entre na sua conta e vamos estudar.'],
  '/cadastro': ['animada', 'Que legal, conta nova! Preencha seus dados que eu te espero lá dentro.'],
  '/materias': ['pensativa', 'Aqui você registra o que estudou: matéria, tópico e data. As revisões eu marco sozinha.'],
  '/pomodoro': ['seria', 'Escolha um tópico e aperte Iniciar. Durante o foco eu fico quietinha.'],
  '/progresso': ['animada', 'Vamos ver o quanto você evoluiu!'],
  '/perfil': ['piscando', 'Por aqui você muda o tema, os avisos e pode rever o tutorial comigo.'],
  '/materia/nova': ['falando', 'Uma matéria para cada disciplina. Escolha uma cor que combine com ela!'],
};

const instantaneo = () => estado;
function assinar(f) {
  ouvintes.add(f);
  return () => ouvintes.delete(f);
}

/** Hook com o estado atual da Revi. */
export function useMascote() {
  return useSyncExternalStore(assinar, instantaneo, instantaneo);
}

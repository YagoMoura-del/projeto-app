/**
 * Avisos (sino da tela inicial): revisões atrasadas, de hoje e dos próximos
 * 7 dias, agrupadas por matéria. Dá para concluir direto daqui ou abrir a matéria.
 */
import { useMemo, useState } from 'react';
import { Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Botao, Cabecalho, Carregando, Cartao, EstadoErro, EstadoVazio, Tela, useDesktop } from '@/components/ui';
import { Folha, Pagina, Topo } from '@/components/web/base';
import { useToast } from '@/contexts/ToastContext';
import { useDados } from '@/hooks/useDados';
import { descreverRevisao, hojeISO } from '@/lib/datas';
import { mensagemDeErro } from '@/lib/erros';
import { separarPainel } from '@/lib/revisao';
import { concluirRevisao, listarRevisoesPendentes } from '@/services/revisoes';
import { cores, espaco, fonte, raio } from '@/theme';

function voltar() {
  if (router.canGoBack()) router.back();
  else router.navigate('/');
}

/** Agrupa as revisões por matéria, mantendo a ordem de data. */
function porMateria(lista) {
  const grupos = new Map();
  for (const r of lista) {
    const m = r.conteudo?.materia || { id: 'sem', nome: 'Sem matéria', cor_hex: cores.primaria };
    if (!grupos.has(m.id)) grupos.set(m.id, { materia: m, itens: [] });
    grupos.get(m.id).itens.push(r);
  }
  return [...grupos.values()];
}

function Aviso({ revisao, hoje, aoConcluir, ultimo }) {
  const [ocupado, setOcupado] = useState(false);
  const quando = descreverRevisao(revisao.data_prevista, hoje);
  const atrasada = revisao.data_prevista < hoje;
  const ehHoje = revisao.data_prevista === hoje;
  return (
    <View style={[styles.aviso, !ultimo && styles.avisoDivisor]}>
      <Pressable
        style={{ flex: 1, minWidth: 0 }}
        onPress={() => router.push({ pathname: '/materia/[id]', params: { id: revisao.conteudo?.materia?.id } })}
        accessibilityRole="link"
        accessibilityLabel={`${revisao.conteudo?.titulo}. ${quando}. Abrir a matéria`}
      >
        <Text style={styles.avisoTitulo} numberOfLines={2}>{revisao.conteudo?.titulo}</Text>
        <Text style={[styles.avisoQuando, atrasada && { color: cores.perigo, fontWeight: '700' }, ehHoje && { color: cores.primaria, fontWeight: '700' }]}>
          {revisao.numero}ª revisão ({revisao.intervalo_dias} {revisao.intervalo_dias > 1 ? 'dias' : 'dia'}), {quando.toLowerCase()}
        </Text>
      </Pressable>
      {atrasada || ehHoje ? (
        <Pressable
          onPress={async () => {
            setOcupado(true);
            try {
              await aoConcluir(revisao);
            } finally {
              setOcupado(false);
            }
          }}
          disabled={ocupado}
          accessibilityRole="button"
          accessibilityLabel={`Concluir revisão de ${revisao.conteudo?.titulo}`}
          style={({ hovered, pressed }) => [styles.concluir, (hovered || pressed) && { backgroundColor: cores.primariaClara }, ocupado && { opacity: 0.5 }]}
        >
          <Ionicons name="checkmark" size={16} color={cores.primaria} />
          <Text style={styles.concluirTexto}>{ocupado ? '...' : 'Concluir'}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function Secao({ titulo, icone, cor, itens, hoje, aoConcluir, desktop }) {
  if (!itens.length) return null;
  const Moldura = desktop ? Folha : Cartao;
  return (
    <View style={{ marginBottom: espaco.xl }}>
      <View style={styles.secaoTopo}>
        <Ionicons name={icone} size={18} color={cor} />
        <Text style={[styles.secaoTitulo, { color: cor }]}>{titulo}</Text>
        <Text style={styles.secaoContagem}>{itens.length}</Text>
      </View>
      {porMateria(itens).map(({ materia, itens: lista }) => (
        <Moldura key={materia.id} style={styles.grupo}>
          <View style={styles.grupoTopo}>
            <View style={[styles.grupoCor, { backgroundColor: materia.cor_hex }]} />
            <Text style={styles.grupoNome} numberOfLines={1}>{materia.nome}</Text>
            <Text style={styles.grupoContagem}>{lista.length === 1 ? '1 revisão' : `${lista.length} revisões`}</Text>
          </View>
          {lista.map((r, i) => (
            <Aviso key={r.id} revisao={r} hoje={hoje} aoConcluir={aoConcluir} ultimo={i === lista.length - 1} />
          ))}
        </Moldura>
      ))}
    </View>
  );
}

export default function Notificacoes() {
  const desktop = useDesktop();
  const toast = useToast();
  const hoje = hojeISO();
  const { dados, setDados, carregando, atualizando, erro, recarregar, atualizar } = useDados(() => listarRevisoesPendentes({ diasFuturos: 7 }), []);
  const painel = useMemo(() => separarPainel(dados || [], hoje), [dados, hoje]);
  const total = painel.atrasadas.length + painel.hoje.length;

  async function concluir(revisao) {
    try {
      await concluirRevisao(revisao.id);
      setDados((l) => l.filter((r) => r.id !== revisao.id));
      toast.sucesso(`${revisao.numero}ª revisão de "${revisao.conteudo?.titulo}" concluída!`);
    } catch (e) {
      toast.erro(mensagemDeErro(e, 'Não foi possível concluir a revisão.'));
    }
  }

  const resumo = !dados
    ? ''
    : total === 0
      ? 'Nada pendente para hoje.'
      : `${total} ${total === 1 ? 'revisão pede' : 'revisões pedem'} sua atenção${painel.atrasadas.length ? `, ${painel.atrasadas.length} ${painel.atrasadas.length === 1 ? 'atrasada' : 'atrasadas'}` : ''}.`;

  const conteudo = carregando ? (
    <Carregando mensagem="Buscando seus avisos..." />
  ) : erro ? (
    <EstadoErro mensagem={erro} aoTentarNovamente={recarregar} />
  ) : !dados.length ? (
    <EstadoVazio
      icone="notifications-off-outline"
      titulo="Nenhum aviso por aqui"
      mensagem="Quando uma revisão estiver chegando, atrasada ou marcada para hoje, ela aparece nesta tela."
      acao={<Botao titulo="Registrar estudo" icone="add" onPress={() => router.navigate('/materias')} />}
    />
  ) : (
    <>
      <Secao titulo="Atrasadas" icone="alert-circle" cor={cores.perigo} itens={painel.atrasadas} hoje={hoje} aoConcluir={concluir} desktop={desktop} />
      <Secao titulo="Para hoje" icone="today" cor={cores.primaria} itens={painel.hoje} hoje={hoje} aoConcluir={concluir} desktop={desktop} />
      <Secao titulo="Próximos 7 dias" icone="calendar-outline" cor={cores.textoSecundario} itens={painel.futuras} hoje={hoje} aoConcluir={concluir} desktop={desktop} />
    </>
  );

  if (desktop) {
    return (
      <Pagina larguraMaxima={900}>
        <Topo voltar={{ rotulo: 'Visão geral', onPress: voltar }} titulo="Avisos" apoio={resumo || 'Suas revisões por matéria.'} />
        <View>{conteudo}</View>
      </Pagina>
    );
  }

  return (
    <Tela rolar refreshControl={<RefreshControl refreshing={atualizando} onRefresh={atualizar} tintColor={cores.primaria} />}>
      <Cabecalho titulo="Avisos" subtitulo={resumo} voltar={voltar} />
      {conteudo}
    </Tela>
  );
}

const styles = StyleSheet.create({
  secaoTopo: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: espaco.sm },
  secaoTitulo: { fontSize: 16, fontWeight: '800' },
  secaoContagem: { fontSize: 13, fontWeight: '700', color: cores.textoSuave, backgroundColor: cores.primariaClara, paddingHorizontal: 8, paddingVertical: 2, borderRadius: raio.pilula, overflow: 'hidden' },
  grupo: { padding: 0, marginBottom: espaco.md, overflow: 'hidden' },
  grupoTopo: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: espaco.lg, paddingTop: espaco.md, paddingBottom: espaco.sm },
  grupoCor: { width: 12, height: 12, borderRadius: 4 },
  grupoNome: { ...fonte.corpo, fontWeight: '800', flex: 1 },
  grupoContagem: { fontSize: 13, color: cores.textoSuave },
  aviso: { flexDirection: 'row', alignItems: 'center', gap: espaco.md, paddingHorizontal: espaco.lg, paddingVertical: espaco.md },
  avisoDivisor: { borderBottomWidth: 1, borderBottomColor: cores.separador },
  avisoTitulo: { fontSize: 15, fontWeight: '700', color: cores.texto },
  avisoQuando: { fontSize: 13, color: cores.textoSecundario, marginTop: 2 },
  concluir: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8, borderRadius: raio.pilula, borderWidth: 1, borderColor: cores.borda },
  concluirTexto: { fontSize: 13, fontWeight: '800', color: cores.primaria },
});

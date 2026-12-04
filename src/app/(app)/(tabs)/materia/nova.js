/**
 * Nova matéria / Editar matéria (RF02).
 * Uso: /materia/nova  ou  /materia/nova?editar=<id>
 */
import { useEffect, useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Botao, Cabecalho, Campo, Carregando, Cartao, LinhaInterruptor, SeletorCor, Tela, useDesktop } from '@/components/ui';
import { BotaoWeb, DISPLAY, Folha as FolhaWeb, Pagina, Topo, web } from '@/components/web/base';
import { Brilho } from '@/components/Ilustracao';
import { useToast } from '@/contexts/ToastContext';
import { mensagemDeErro } from '@/lib/erros';
import { atualizarMateria, buscarMateria, criarMateria, listarMaterias, normalizarRevisoes } from '@/services/materias';
import { cores, espaco, raio, CORES_MATERIA } from '@/theme';

const REVISOES_OPCOES = [
  [1, 'Fixa o conteúdo logo no dia seguinte'],
  [7, 'Reforça uma semana depois'],
  [30, 'Confirma que ficou guardado na memória'],
];
const CORES_RAPIDAS = ['#3B2BB3', '#5B4BD6', '#2F80ED', '#14A38B', '#F5A623', '#EF5B5B', '#A3366B'];

function voltar() {
  if (router.canGoBack()) router.back();
  else router.replace('/materias');
}

export default function NovaMateria() {
  const { editar } = useLocalSearchParams();
  const desktop = useDesktop();
  const toast = useToast();
  const [form, setForm] = useState({ nome: '', cor_hex: CORES_RAPIDAS[0], revisoes: [1, 7, 30] });
  const [existentes, setExistentes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erroNome, setErroNome] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    let ativo = true;
    (async () => {
      try {
        const [lista, materia] = await Promise.all([listarMaterias(), editar ? buscarMateria(editar) : null]);
        if (!ativo) return;
        setExistentes(lista);
        if (materia) setForm({ nome: materia.nome, cor_hex: materia.cor_hex.toUpperCase(), revisoes: normalizarRevisoes(materia.revisoes) });
        else {
          const usadas = new Set(lista.map((m) => m.cor_hex.toUpperCase()));
          setForm((f) => ({ ...f, cor_hex: CORES_MATERIA.find((c) => !usadas.has(c)) || CORES_RAPIDAS[0] }));
        }
      } catch (e) {
        toast.erro(mensagemDeErro(e));
      } finally {
        if (ativo) setCarregando(false);
      }
    })();
    return () => {
      ativo = false;
    };
  }, [editar, toast]);

  // Liga/desliga uma revisão (pelo menos uma precisa ficar ligada)
  function alternarRevisao(dias, ligar) {
    setForm((f) => {
      const atual = f.revisoes || [1, 7, 30];
      if (!ligar && atual.length === 1) return f;
      const nova = ligar ? [...new Set([...atual, dias])] : atual.filter((d) => d !== dias);
      return { ...f, revisoes: [1, 7, 30].filter((d) => nova.includes(d)) };
    });
  }
  const so1 = (form.revisoes || []).length === 1;
  const notaRevisoes = editar
    ? 'Vale para os próximos tópicos registrados nesta matéria. Os que já existem continuam com as revisões que têm.'
    : 'Cada tópico desta matéria ganha uma revisão para cada opção ligada, contando a partir da data do estudo.';

  async function salvar() {
    const nome = form.nome.trim();
    if (!nome) return setErroNome('Dê um nome para a matéria.');
    if (nome.length > 60) return setErroNome('Use no máximo 60 caracteres.');
    if (existentes.some((m) => m.id !== editar && m.nome.trim().toLowerCase() === nome.toLowerCase())) {
      return setErroNome('Você já tem uma matéria com esse nome.');
    }
    setSalvando(true);
    try {
      if (editar) {
        await atualizarMateria(editar, form);
        toast.sucesso('Matéria atualizada.');
      } else {
        await criarMateria(form);
        toast.sucesso(`"${nome}" criada! Agora registre o que você estudou.`);
      }
      voltar();
    } catch (e) {
      toast.erro(mensagemDeErro(e, 'Não foi possível salvar a matéria.'));
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) return <Tela><Carregando /></Tela>;

  // A cor atual aparece entre as opções mesmo que não esteja na paleta rápida
  const paleta = CORES_RAPIDAS.includes(form.cor_hex) ? CORES_RAPIDAS : [...CORES_RAPIDAS.slice(0, 6), form.cor_hex];

  if (desktop) {
    return (
      <Pagina larguraMaxima={1100}>
        <Topo
          voltar={{ rotulo: 'Matérias', onPress: voltar }}
          titulo={editar ? 'Editar matéria' : 'Nova matéria'}
          apoio="Uma matéria para cada disciplina. A cor identifica as revisões dela na agenda."
        />
        <View style={{ flexDirection: 'row', gap: 36, alignItems: 'flex-start' }}>
          <FolhaWeb style={{ flex: 1, minWidth: 0, padding: 28 }}>
            <Campo
              rotulo="Nome da matéria"
              placeholder="Ex.: Banco de Dados"
              value={form.nome}
              onChangeText={(nome) => {
                setForm((f) => ({ ...f, nome }));
                setErroNome('');
              }}
              erro={erroNome}
              maxLength={60}
              autoFocus={!editar}
              onSubmitEditing={salvar}
            />
            <Text style={styles.rotulo}>Cor</Text>
            <SeletorCor valor={form.cor_hex} aoMudar={(cor_hex) => setForm((f) => ({ ...f, cor_hex }))} cores={paleta} />
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 32 }}>
              <BotaoWeb titulo={editar ? 'Salvar alterações' : 'Criar matéria'} onPress={salvar} carregando={salvando} style={{ height: 48, paddingHorizontal: 24 }} />
              <BotaoWeb titulo="Cancelar" variante="sutil" onPress={voltar} style={{ height: 48 }} />
            </View>
          </FolhaWeb>
          <View style={{ width: 380 }}>
            <Text style={styles.previaTitulo}>Como vai aparecer</Text>
            <FolhaWeb style={{ padding: 20, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <View style={{ width: 14, height: 14, borderRadius: 4, backgroundColor: form.cor_hex }} />
              <Text style={[styles.previaNome, !form.nome.trim() && { color: web.tintaFraca }]} numberOfLines={1}>
                {form.nome.trim() || 'Nome da matéria'}
              </Text>
            </FolhaWeb>
            <FolhaWeb style={{ marginTop: 20, padding: 20 }} tour="revisoes-materia">
              <Text style={styles.previaTitulo}>Revisões de cada tópico</Text>
              {REVISOES_OPCOES.map(([d, descricao]) => {
                const ligada = form.revisoes.includes(d);
                return (
                  <View key={d} style={styles.revisaoLinha}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.revisaoTitulo}>{d} dia{d > 1 ? 's' : ''} depois</Text>
                      <Text style={styles.revisaoDescricao}>{descricao}</Text>
                    </View>
                    <Switch
                      value={ligada}
                      onValueChange={(v) => alternarRevisao(d, v)}
                      disabled={ligada && so1}
                      trackColor={{ true: web.indigo, false: web.desligado }}
                      thumbColor="#fff"
                      activeThumbColor="#fff"
                      accessibilityLabel={`Revisão em ${d} dia${d > 1 ? 's' : ''}`}
                    />
                  </View>
                );
              })}
              <Text style={[styles.previaTexto, { marginTop: 12, fontSize: 14 }]}>{so1 ? 'Pelo menos uma revisão precisa ficar ligada. ' : ''}{notaRevisoes}</Text>
            </FolhaWeb>
          </View>
        </View>
      </Pagina>
    );
  }

  return (
    <Tela rolar>
      <View style={{ width: '100%', maxWidth: 560, alignSelf: 'center' }}>
        <Cabecalho titulo={editar ? 'Editar matéria' : 'Nova matéria'} voltar={voltar} centralizado />

        <View style={styles.icone}>
          <View style={[styles.iconeCirculo, { backgroundColor: `${form.cor_hex}22` }]}>
            <Ionicons name="book" size={52} color={form.cor_hex} />
          </View>
          <Brilho tamanho={20} cor={cores.lavandaForte} style={{ position: 'absolute', top: 6, right: '30%' }} />
        </View>

        <Campo
          rotulo="Nome da matéria"
          placeholder="Ex: Matemática"
          value={form.nome}
          onChangeText={(nome) => {
            setForm((f) => ({ ...f, nome }));
            setErroNome('');
          }}
          erro={erroNome}
          maxLength={60}
          autoFocus={!editar}
          onSubmitEditing={salvar}
        />

        <Text style={styles.rotulo}>Cor da matéria</Text>
        <SeletorCor valor={form.cor_hex} aoMudar={(cor_hex) => setForm((f) => ({ ...f, cor_hex }))} cores={paleta} />

        <Text style={[styles.rotulo, { marginTop: espaco.xl }]}>Configurações de revisão</Text>
        <Cartao style={styles.revisoes}>
          {REVISOES_OPCOES.map(([d, descricao]) => {
            const ligada = form.revisoes.includes(d);
            return (
              <LinhaInterruptor
                key={d}
                titulo={`Revisão em ${d} dia${d > 1 ? 's' : ''}`}
                descricao={descricao}
                valor={ligada}
                travado={ligada && so1}
                aoMudar={(v) => alternarRevisao(d, v)}
              />
            );
          })}
          <Text style={styles.nota}>{so1 ? 'Pelo menos uma revisão precisa ficar ligada. ' : ''}{notaRevisoes}</Text>
        </Cartao>

        <Botao titulo={editar ? 'Salvar alterações' : 'Salvar matéria'} onPress={salvar} carregando={salvando} grande style={{ marginTop: espaco.xl }} />
      </View>
    </Tela>
  );
}

const styles = StyleSheet.create({
  revisaoLinha: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: web.linha },
  revisaoTitulo: { fontSize: 15, fontWeight: '700', color: web.tinta },
  revisaoDescricao: { fontSize: 13, color: web.tintaSuave, marginTop: 2 },
  previaTitulo: { fontSize: 15, fontWeight: '800', color: web.tinta, marginBottom: 10 },
  previaNome: { fontFamily: DISPLAY, fontSize: 20, fontWeight: '700', color: web.tinta, flex: 1 },
  previaTexto: { fontSize: 15, lineHeight: 22, color: web.tintaSuave },
  icone: { alignItems: 'center', marginVertical: espaco.lg },
  iconeCirculo: { width: 112, height: 112, borderRadius: 56, alignItems: 'center', justifyContent: 'center' },
  rotulo: { fontSize: 16, fontWeight: '800', color: cores.texto, marginBottom: espaco.md },
  revisoes: { paddingVertical: espaco.sm, borderRadius: raio.lg },
  nota: { fontSize: 13, color: cores.textoSuave, lineHeight: 18, marginTop: 4, marginBottom: 6 },
});

/**
 * Nova matéria / Editar matéria (RF02).
 * Uso: /materia/nova  ou  /materia/nova?editar=<id>
 */
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Botao, Cabecalho, Campo, Carregando, Cartao, LinhaInterruptor, SeletorCor, Tela } from '@/components/ui';
import { Brilho } from '@/components/Ilustracao';
import { useToast } from '@/contexts/ToastContext';
import { mensagemDeErro } from '@/lib/erros';
import { atualizarMateria, buscarMateria, criarMateria, listarMaterias } from '@/services/materias';
import { cores, espaco, raio, CORES_MATERIA } from '@/theme';

const CORES_RAPIDAS = ['#3B2BB3', '#5B4BD6', '#2F80ED', '#14A38B', '#F5A623', '#EF5B5B', '#A3366B'];

function voltar() {
  if (router.canGoBack()) router.back();
  else router.replace('/materias');
}

export default function NovaMateria() {
  const { editar } = useLocalSearchParams();
  const toast = useToast();
  const [form, setForm] = useState({ nome: '', cor_hex: CORES_RAPIDAS[0] });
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
        if (materia) setForm({ nome: materia.nome, cor_hex: materia.cor_hex.toUpperCase() });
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
          {[1, 7, 30].map((d) => (
            <LinhaInterruptor key={d} titulo={`Revisão em ${d} dia${d > 1 ? 's' : ''}`} valor travado aoMudar={() => {}} />
          ))}
          <Text style={styles.nota}>
            Todo tópico desta matéria é revisado em +1, +7 e +30 dias a partir da data do estudo (método 1-7-30).
          </Text>
        </Cartao>

        <Botao titulo={editar ? 'Salvar alterações' : 'Salvar matéria'} onPress={salvar} carregando={salvando} grande style={{ marginTop: espaco.xl }} />
      </View>
    </Tela>
  );
}

const styles = StyleSheet.create({
  icone: { alignItems: 'center', marginVertical: espaco.lg },
  iconeCirculo: { width: 112, height: 112, borderRadius: 56, alignItems: 'center', justifyContent: 'center' },
  rotulo: { fontSize: 16, fontWeight: '800', color: cores.texto, marginBottom: espaco.md },
  revisoes: { paddingVertical: espaco.sm, borderRadius: raio.lg },
  nota: { fontSize: 13, color: cores.textoSuave, lineHeight: 18, marginTop: 4, marginBottom: 6 },
});

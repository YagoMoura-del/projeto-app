/**
 * Escolha da foto de perfil: foto do aparelho ou uma das corujinhas prontas.
 * Fica dentro de uma <Folha> (janela) no celular e na web.
 */
import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AVATARES } from '@/components/Medalha';
import { Avatar, Botao } from '@/components/ui';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { mensagemDeErro } from '@/lib/erros';
import { mascote } from '@/lib/mascote';
import { enviarFotoDePerfil, escolherFotoDoAparelho, usarAvatarPronto } from '@/services/fotoPerfil';
import { cores, espaco, fonte } from '@/theme';

export default function EscolherFoto({ aoConcluir }) {
  const { usuario, nome, foto, atualizarUsuario } = useAuth();
  const toast = useToast();
  const [ocupado, setOcupado] = useState(null); // 'aparelho' | id da corujinha | 'inicial'

  async function doAparelho() {
    setOcupado('aparelho');
    try {
      const imagem = await escolherFotoDoAparelho();
      if (!imagem) return;
      const user = await enviarFotoDePerfil(usuario.id, imagem);
      atualizarUsuario(user);
      toast.sucesso('Foto de perfil atualizada.');
      mascote.reagir('animada', 'Que foto linda! Agora ela aparece em todo lugar do app.');
      aoConcluir?.();
    } catch (e) {
      toast.erro(e?.code === 'sem_permissao_fotos' ? e.message : mensagemDeErro(e, 'Não foi possível enviar a foto.'));
    } finally {
      setOcupado(null);
    }
  }

  async function pronto(id) {
    setOcupado(id || 'inicial');
    try {
      const user = await usarAvatarPronto(usuario.id, id);
      atualizarUsuario(user);
      toast.sucesso(id ? 'Foto de perfil atualizada.' : 'Foto removida. Sua inicial voltou a aparecer.');
      if (id) mascote.reagir('rindo', 'Boa escolha! Somos parecidas, né?');
      aoConcluir?.();
    } catch (e) {
      toast.erro(mensagemDeErro(e, 'Não foi possível trocar a foto.'));
    } finally {
      setOcupado(null);
    }
  }

  const temFoto = !!(foto?.url || foto?.avatar);

  return (
    <View>
      <View style={styles.atual}>
        <Avatar nome={nome} foto={foto} tamanho={96} />
        <View style={{ flex: 1, gap: espaco.sm }}>
          <Botao
            titulo="Escolher do aparelho"
            icone="image-outline"
            onPress={doAparelho}
            carregando={ocupado === 'aparelho'}
            desabilitado={!!ocupado && ocupado !== 'aparelho'}
          />
          {temFoto ? (
            <Botao titulo="Usar minha inicial" variante="neutro" icone="text" onPress={() => pronto(null)} carregando={ocupado === 'inicial'} desabilitado={!!ocupado} />
          ) : null}
        </View>
      </View>
      <Text style={styles.titulo}>Ou escolha uma corujinha</Text>
      <View style={styles.grade}>
        {AVATARES.map((a) => {
          const ativo = foto?.avatar === a.id && !foto?.url;
          return (
            <Pressable
              key={a.id}
              onPress={() => pronto(a.id)}
              disabled={!!ocupado}
              accessibilityRole="radio"
              accessibilityLabel={a.rotulo}
              accessibilityState={{ selected: ativo }}
              style={({ hovered, pressed }) => [styles.opcao, ativo && styles.opcaoAtiva, (hovered || pressed) && !ativo && { borderColor: cores.lavandaForte }]}
            >
              <Image source={a.imagem} style={styles.opcaoImagem} accessibilityIgnoresInvertColors />
              {ocupado === a.id ? (
                <View style={styles.carregando}><ActivityIndicator color="#fff" /></View>
              ) : ativo ? (
                <View style={styles.marca}><Ionicons name="checkmark" size={14} color={cores.branco} /></View>
              ) : null}
            </Pressable>
          );
        })}
      </View>
      <Text style={[fonte.legenda, { marginTop: espaco.md }]}>
        A foto do aparelho é cortada em quadrado e guardada com segurança na sua conta. Só você pode trocá-la ou apagá-la.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  atual: { flexDirection: 'row', alignItems: 'center', gap: espaco.lg, marginBottom: espaco.xl },
  titulo: { ...fonte.corpo, fontWeight: '800', marginBottom: espaco.md },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.md },
  opcao: { width: 76, height: 76, borderRadius: 38, borderWidth: 3, borderColor: 'transparent', padding: 2 },
  opcaoAtiva: { borderColor: cores.primaria },
  opcaoImagem: { width: '100%', height: '100%', borderRadius: 36 },
  marca: { position: 'absolute', right: -2, bottom: -2, width: 24, height: 24, borderRadius: 12, backgroundColor: cores.primaria, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: cores.superficie },
  carregando: { position: 'absolute', top: 2, left: 2, right: 2, bottom: 2, borderRadius: 36, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' },
});

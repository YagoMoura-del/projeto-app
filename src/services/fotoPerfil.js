/**
 * Foto de perfil: uma das corujinhas prontas ou uma foto do próprio aparelho.
 * - Corujinha: só o nome dela fica salvo no perfil (user_metadata.avatar).
 * - Foto própria: é cortada em quadrado, reduzida para 400 px e enviada ao
 *   Supabase Storage (bucket "avatares", pasta do aluno). O endereço público
 *   fica em user_metadata.avatar_url.
 */
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { supabase } from '@/lib/supabase';

const BUCKET = 'avatares';
const LADO = 400;

/** base64 → bytes (para enviar a imagem ao Storage em qualquer plataforma). */
function paraBytes(base64) {
  const binario = globalThis.atob(base64);
  const bytes = new Uint8Array(binario.length);
  for (let i = 0; i < binario.length; i += 1) bytes[i] = binario.charCodeAt(i);
  return bytes;
}

/** Abre a galeria. Devolve null se o aluno cancelar. */
export async function escolherFotoDoAparelho() {
  const permissao = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permissao.granted && permissao.accessPrivileges !== 'limited') {
    const erro = new Error('Permita o acesso às fotos para escolher uma imagem do aparelho.');
    erro.code = 'sem_permissao_fotos';
    throw erro;
  }
  const r = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 1,
  });
  if (r.canceled || !r.assets?.length) return null;
  const foto = r.assets[0];
  // Corta no centro (se ainda não estiver quadrada) e reduz para 400 x 400
  const lado = Math.min(foto.width || LADO, foto.height || LADO);
  const acoes = [];
  if (foto.width && foto.height && foto.width !== foto.height) {
    acoes.push({ crop: { originX: (foto.width - lado) / 2, originY: (foto.height - lado) / 2, width: lado, height: lado } });
  }
  acoes.push({ resize: { width: LADO, height: LADO } });
  const pronta = await ImageManipulator.manipulateAsync(foto.uri, acoes, {
    compress: 0.8,
    format: ImageManipulator.SaveFormat.JPEG,
    base64: true,
  });
  return pronta;
}

async function apagarFotosAntigas(idUsuario, manter) {
  const { data } = await supabase.storage.from(BUCKET).list(idUsuario, { limit: 50 });
  const antigas = (data || []).map((f) => `${idUsuario}/${f.name}`).filter((p) => p !== manter);
  if (antigas.length) await supabase.storage.from(BUCKET).remove(antigas);
}

/** Envia a foto e grava o endereço no perfil. Devolve o usuário atualizado. */
export async function enviarFotoDePerfil(idUsuario, foto) {
  const caminho = `${idUsuario}/foto-${Date.now()}.jpg`;
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(caminho, paraBytes(foto.base64), { contentType: 'image/jpeg', upsert: true, cacheControl: '3600' });
  if (error) throw error;
  const { data: publica } = supabase.storage.from(BUCKET).getPublicUrl(caminho);
  const { data, error: erroPerfil } = await supabase.auth.updateUser({ data: { avatar_url: publica.publicUrl, avatar: null } });
  if (erroPerfil) throw erroPerfil;
  apagarFotosAntigas(idUsuario, caminho).catch(() => {});
  return data.user;
}

/** Usa uma das corujinhas prontas (ou nenhuma, com id = null). */
export async function usarAvatarPronto(idUsuario, id) {
  const { data, error } = await supabase.auth.updateUser({ data: { avatar: id, avatar_url: null } });
  if (error) throw error;
  apagarFotosAntigas(idUsuario, null).catch(() => {});
  return data.user;
}

/** Apaga as fotos enviadas (usado também ao excluir a conta). */
export async function apagarFotosDoUsuario(idUsuario) {
  await apagarFotosAntigas(idUsuario, null);
}

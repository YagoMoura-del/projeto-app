import { router } from 'expo-router';
import { Botao, EstadoVazio, Tela } from '@/components/ui';

export default function NaoEncontrada() {
  return (
    <Tela>
      <EstadoVazio
        icone="compass-outline"
        titulo="Página não encontrada"
        mensagem="O endereço que você acessou não existe no RevisãoTech."
        acao={<Botao titulo="Voltar ao início" icone="home-outline" onPress={() => router.replace('/')} />}
      />
    </Tela>
  );
}

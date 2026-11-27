import { Redirect, Stack } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';

// "Âncora" do grupo: o login fica sempre por baixo do cadastro e da
// recuperação de senha, então o botão Voltar do Android tem para onde ir
// (antes aparecia "The action 'GO_BACK' was not handled by any navigator").
// Não usamos a abertura (boas-vindas) como âncora porque ela tem um
// cronômetro que leva para o login.
export const unstable_settings = { anchor: 'login' };

export default function AuthLayout() {
  const { session } = useAuth();
  // Já logado? Vai direto para a tela inicial.
  if (session) return <Redirect href="/" />;

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
      <Stack.Screen name="boas-vindas" options={{ title: 'RevisãoTech — Estude melhor. Conquiste mais.' }} />
      <Stack.Screen name="login" options={{ title: 'Entrar — RevisãoTech' }} />
      <Stack.Screen name="cadastro" options={{ title: 'Criar conta — RevisãoTech' }} />
      <Stack.Screen name="recuperar-senha" options={{ title: 'Recuperar senha — RevisãoTech' }} />
    </Stack>
  );
}

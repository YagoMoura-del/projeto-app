import { Redirect, Stack } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';

export const unstable_settings = { initialRouteName: 'boas-vindas' };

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

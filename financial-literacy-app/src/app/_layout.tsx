import { AuthProvider } from '@/context/AuthContext';
import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack>
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="login" options={{ headerShown: false }} />
        <Stack.Screen name="register" options={{ headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="lesson/[id]" options={{ title: 'Lesson & AI Coach' }} />
        <Stack.Screen name="quiz/[id]" options={{ title: 'Quiz' }} />
        <Stack.Screen
          name="quiz/result"
          options={{ title: 'Result & AI Review', headerBackVisible: false }}
        />
        <Stack.Screen
          name="simulator"
          options={{ title: 'AI Financial Simulator' }}
        />
      </Stack>
    </AuthProvider>
  );
}

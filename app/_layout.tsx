import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import { ActivityIndicator, View } from "react-native";

import { AuthProvider } from "@features/auth/model/AuthProvider";
import { useAuth } from "@features/auth/model/useAuth";
import { LoginScreen } from "@features/auth/ui/LoginScreen";

const queryClient = new QueryClient();

// ─── Guard de autenticación ────────────────────────────────────────────────────

function AuthGate({ children }: { children: React.ReactNode }) {
  const { session, loading } = useAuth();

  if (loading) {
    return (
      <View
        style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F5F7FA" }}
      >
        <ActivityIndicator size="large" color="#1A3A5C" />
      </View>
    );
  }

  if (!session) {
    return <LoginScreen />;
  }

  return <>{children}</>;
}

// ─── Layout raíz ──────────────────────────────────────────────────────────────

export default function RootLayout() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <AuthGate>
          <Stack>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="+not-found" />
          </Stack>
        </AuthGate>
      </AuthProvider>
    </QueryClientProvider>
  );
}

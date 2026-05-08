import { useState } from "react";

import { useRouter } from "expo-router";
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { supabase, supabaseConfigurationError, supabaseConfigured } from "@/src/lib/supabaseClient";

export function RegisterForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    if (!supabaseConfigured || !supabase) {
      setErrorMessage(supabaseConfigurationError);
      return;
    }

    setLoading(true);
    setErrorMessage(null);
    setSuccessMessage(null);

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
    });

    setLoading(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    if (data.session) {
      router.replace("/(tabs)");
      return;
    }

    setSuccessMessage("Revisa tu correo para confirmar la cuenta antes de iniciar sesión.");
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>Crear cuenta</Text>
      <Text style={styles.subtitle}>Regístrate con tu correo y una contraseña segura.</Text>

      <TextInput
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        placeholder="Email"
        placeholderTextColor="#7c8b99"
        value={email}
        onChangeText={setEmail}
        style={styles.input}
      />

      <TextInput
        autoCapitalize="none"
        autoComplete="new-password"
        placeholder="Password"
        placeholderTextColor="#7c8b99"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
        style={styles.input}
      />

      {errorMessage ? <Text style={styles.error}>{errorMessage}</Text> : null}
      {successMessage ? <Text style={styles.success}>{successMessage}</Text> : null}

      <Pressable style={[styles.button, loading && styles.buttonDisabled]} onPress={handleRegister} disabled={loading}>
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Registrarme</Text>}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 12,
    padding: 20,
    borderRadius: 24,
    backgroundColor: "#0f172a",
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.24)",
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#f8fafc",
  },
  subtitle: {
    color: "#cbd5e1",
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderColor: "rgba(148, 163, 184, 0.25)",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: "#f8fafc",
    backgroundColor: "rgba(15, 23, 42, 0.65)",
  },
  button: {
    marginTop: 4,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    paddingVertical: 14,
    backgroundColor: "#38bdf8",
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#082f49",
    fontWeight: "700",
  },
  error: {
    color: "#fca5a5",
    backgroundColor: "rgba(127, 29, 29, 0.35)",
    borderRadius: 12,
    padding: 12,
  },
  success: {
    color: "#86efac",
    backgroundColor: "rgba(20, 83, 45, 0.45)",
    borderRadius: 12,
    padding: 12,
  },
});
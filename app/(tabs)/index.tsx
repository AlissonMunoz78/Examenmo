import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  FadeInDown,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { useAuth } from "@features/auth/model/useAuth";
import { useAgregarItem, useItems } from "@features/items/model/useItems";

const AZUL = "#1A3A5C";

export default function HomeScreen() {
  const { user } = useAuth();
  const [nombre, setNombre] = useState("");
  const { data: items = [], isLoading, error } = useItems();
  const agregarMutation = useAgregarItem();

  const borderColor = useSharedValue("#DDE2E8");
  const searchScale = useSharedValue(1);

  const animatedSearch = useAnimatedStyle(() => ({
    borderColor: borderColor.value,
    transform: [{ scale: searchScale.value }],
  }));

  const agregar = () => {
    if (!nombre.trim()) {
      Alert.alert("Error", "Ingresa un nombre.");
      return;
    }
    agregarMutation.mutate(nombre.trim(), {
      onSuccess: () => setNombre(""),
      onError: (e) =>
        Alert.alert("Error", e instanceof Error ? e.message : "Error al agregar"),
    });
  };

  return (
    <View style={styles.contenedor}>
      {/* Header con info de usuario */}
      <Animated.View
        entering={FadeInDown.duration(500)}
        style={styles.headerCard}
      >
        <Text style={styles.bienvenida}>Sesión activa</Text>
        <Text style={styles.email}>{user?.email ?? "Usuario autenticado"}</Text>
      </Animated.View>

      {/* Agregar ítem */}
      <Animated.View
        entering={FadeInDown.delay(100).duration(500)}
        style={styles.card}
      >
        <Text style={styles.cardTitulo}>Agregar ítem</Text>
        <Animated.View style={[styles.inputWrapper, animatedSearch]}>
          <TextInput
            value={nombre}
            onChangeText={setNombre}
            placeholder="Nombre del ítem..."
            placeholderTextColor="#94a3b8"
            style={styles.input}
            onFocus={() => {
              borderColor.value = withTiming("#2E6DA4", { duration: 200 });
              searchScale.value = withSpring(1.01);
            }}
            onBlur={() => {
              borderColor.value = withTiming("#DDE2E8", { duration: 200 });
              searchScale.value = withSpring(1);
            }}
          />
        </Animated.View>
        <TouchableOpacity
          style={[
            styles.boton,
            agregarMutation.isPending && styles.botonDeshabilitado,
          ]}
          onPress={agregar}
          disabled={agregarMutation.isPending}
        >
          {agregarMutation.isPending ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <View style={styles.botonContenido}>
              <Ionicons name="add" size={18} color="#fff" />
              <Text style={styles.botonTexto}>Agregar</Text>
            </View>
          )}
        </TouchableOpacity>
      </Animated.View>

      {/* Lista */}
      <Animated.View
        entering={FadeInDown.delay(200).duration(500)}
        style={[styles.card, { flex: 1 }]}
      >
        <Text style={styles.cardTitulo}>Ítems registrados</Text>

        {isLoading && (
          <ActivityIndicator color={AZUL} style={{ marginTop: 20 }} />
        )}

        {error ? (
          <Text style={styles.error}>No se pudieron cargar los ítems.</Text>
        ) : null}

        <FlatList
          data={items}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <View style={styles.itemFila}>
              <Ionicons name="ellipse" size={8} color={AZUL} style={{ marginTop: 4 }} />
              <Text style={styles.itemTexto}>{item.nombre}</Text>
            </View>
          )}
          ListEmptyComponent={
            !isLoading ? (
              <Text style={styles.vacio}>Aún no hay ítems registrados.</Text>
            ) : null
          }
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, padding: 16, gap: 12, backgroundColor: "#F5F7FA" },
  headerCard: {
    padding: 18,
    borderRadius: 16,
    backgroundColor: AZUL,
    gap: 4,
  },
  bienvenida: { color: "#93c5fd", fontSize: 12, fontWeight: "600", textTransform: "uppercase", letterSpacing: 1 },
  email: { color: "#f8fafc", fontSize: 16, fontWeight: "700" },
  card: {
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    gap: 10,
  },
  cardTitulo: { fontSize: 16, fontWeight: "700", color: "#0f172a" },
  inputWrapper: {
    borderWidth: 1.5,
    borderRadius: 10,
    overflow: "hidden",
  },
  input: {
    backgroundColor: "#fff",
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: "#0f172a",
  },
  boton: {
    backgroundColor: AZUL,
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: "center",
  },
  botonDeshabilitado: { opacity: 0.6 },
  botonContenido: { flexDirection: "row", alignItems: "center", gap: 6 },
  botonTexto: { color: "#fff", fontWeight: "700", fontSize: 15 },
  itemFila: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  itemTexto: { color: "#0f172a", fontSize: 14, flex: 1 },
  vacio: { color: "#94a3b8", textAlign: "center", marginTop: 20 },
  error: {
    color: "#b91c1c",
    backgroundColor: "#fee2e2",
    padding: 10,
    borderRadius: 10,
  },
});

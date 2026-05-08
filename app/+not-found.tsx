import { Link, Stack } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: "Página no encontrada" }} />
      <View style={styles.container}>
        <Text style={styles.titulo}>Esta pantalla no existe.</Text>
        <Link href="/(tabs)" style={styles.link}>
          Volver al inicio
        </Link>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#F5F7FA",
  },
  titulo: { fontSize: 20, fontWeight: "700", color: "#1A3A5C", marginBottom: 16 },
  link: { fontSize: 14, color: "#2E6DA4", fontWeight: "600" },
});

import React from "react";
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  type TouchableOpacityProps,
} from "react-native";

interface ButtonProps extends TouchableOpacityProps {
  label: string;
  loading?: boolean;
  variant?: "primary" | "secondary" | "danger";
}

const COLORS = {
  primary: "#1A3A5C",
  secondary: "#2E6DA4",
  danger: "#C0392B",
};

export function Button({
  label,
  loading = false,
  variant = "primary",
  style,
  disabled,
  ...rest
}: ButtonProps) {
  return (
    <TouchableOpacity
      style={[
        styles.boton,
        { backgroundColor: COLORS[variant] },
        (disabled || loading) && styles.deshabilitado,
        style,
      ]}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? (
        <ActivityIndicator color="#fff" size="small" />
      ) : (
        <Text style={styles.texto}>{label}</Text>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  boton: {
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  deshabilitado: { opacity: 0.6 },
  texto: { color: "#fff", fontSize: 15, fontWeight: "700" },
});

import React, { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Controller, useForm } from "react-hook-form";
import * as DocumentPicker from "expo-document-picker";

import { storageApi } from "@shared/api/storageApi";

const AZUL = "#1A3A5C";
const AZUL_CLARO = "#2E6DA4";

// ─── Tipos ────────────────────────────────────────────────────────────────────

interface FormData {
  titulo: string;
  descripcion: string;
  archivo_url: string;
}

// ─── Campo animado reutilizable ───────────────────────────────────────────────

interface CampoProps {
  control: any;
  label: string;
  campo: keyof FormData;
  placeholder: string;
  multiline?: boolean;
  required?: string;
}

function Campo({ control, label, campo, placeholder, multiline, required }: CampoProps) {
  const borderColor = useSharedValue("#DDE2E8");
  const borderWidth = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    borderColor: borderColor.value,
    borderWidth: borderWidth.value,
  }));

  return (
    <Controller
      control={control}
      name={campo}
      rules={{ required }}
      render={({ field: { value, onChange }, fieldState: { error } }) => (
        <View style={styles.campoContenedor}>
          <Text style={styles.etiqueta}>{label}</Text>
          <Animated.View
            style={[
              styles.inputAnimado,
              animatedStyle,
              error ? styles.inputErrorBorder : null,
            ]}
          >
            <TextInput
              style={[styles.input, multiline && styles.inputMultiline]}
              placeholder={placeholder}
              placeholderTextColor="#999"
              value={String(value ?? "")}
              onChangeText={onChange}
              multiline={multiline}
              numberOfLines={multiline ? 3 : 1}
              onFocus={() => {
                borderColor.value = withTiming(AZUL_CLARO, { duration: 200 });
                borderWidth.value = withTiming(2, { duration: 200 });
              }}
              onBlur={() => {
                borderColor.value = withTiming(
                  error ? "#E74C3C" : "#DDE2E8",
                  { duration: 200 },
                );
                borderWidth.value = withTiming(error ? 1.5 : 1, {
                  duration: 200,
                });
              }}
            />
          </Animated.View>
          {error?.message ? (
            <Text style={styles.textoError}>{error.message}</Text>
          ) : null}
        </View>
      )}
    />
  );
}

// ─── Selector de PDF ──────────────────────────────────────────────────────────

function CampoDocumento({
  value,
  onChange,
}: {
  value: string;
  onChange: (url: string) => void;
}) {
  const [subiendo, setSubiendo] = useState(false);
  const [nombreArchivo, setNombreArchivo] = useState("");
  const scale = useSharedValue(1);

  const animatedBtn = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const seleccionarPdf = async () => {
    try {
      const resultado = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });

      if (resultado.canceled || !resultado.assets?.[0]) return;

      const archivo = resultado.assets[0];
      setSubiendo(true);
      scale.value = withSpring(0.97);

      const url = await storageApi.uploadPdf(archivo.uri, archivo.name);
      setNombreArchivo(archivo.name);
      onChange(url);

      scale.value = withSpring(1);
      Alert.alert("¡Documento subido!", "El PDF se guardó correctamente.");
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Error al subir el archivo";
      Alert.alert("Error", msg);
      scale.value = withSpring(1);
    } finally {
      setSubiendo(false);
    }
  };

  return (
    <View style={styles.campoContenedor}>
      <Text style={styles.etiqueta}>Documento (PDF) — opcional</Text>
      <Animated.View style={animatedBtn}>
        <TouchableOpacity
          style={[styles.botonDocumento, subiendo && styles.botonDeshabilitado]}
          onPress={seleccionarPdf}
          disabled={subiendo}
        >
          {subiendo ? (
            <ActivityIndicator color={AZUL_CLARO} size="small" />
          ) : (
            <Text style={styles.botonDocumentoTexto}>
              {value ? "📄 Cambiar PDF" : "📎 Seleccionar PDF"}
            </Text>
          )}
        </TouchableOpacity>
      </Animated.View>
      {(nombreArchivo || value) ? (
        <Text style={styles.nombreArchivo} numberOfLines={1}>
          {nombreArchivo || "Documento cargado ✓"}
        </Text>
      ) : null}
    </View>
  );
}

// ─── Pantalla principal ────────────────────────────────────────────────────────

export default function RegistroScreen() {
  const [cargando, setCargando] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    defaultValues: { titulo: "", descripcion: "", archivo_url: "" },
  });

  const archivoUrl = watch("archivo_url");

  const submit = handleSubmit(async (values) => {
    try {
      setCargando(true);
      // TODO: reemplaza con tu servicio/API real
      console.log("Datos a guardar:", values);
      await new Promise((r) => setTimeout(r, 800)); // simulación
      Alert.alert("¡Éxito!", "Registro guardado correctamente.", [
        { text: "OK", onPress: () => reset() },
      ]);
    } catch (e) {
      Alert.alert("Error", e instanceof Error ? e.message : "Error al guardar");
    } finally {
      setCargando(false);
    }
  });

  return (
    <ScrollView
      style={styles.contenedor}
      contentContainerStyle={styles.scroll}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.titulo}>Nuevo Registro</Text>
      <Text style={styles.subtitulo}>Completa los campos del formulario</Text>

      <Campo
        control={control}
        label="Título *"
        campo="titulo"
        placeholder="Ej: Mi primer proyecto"
        required="El título es obligatorio"
      />
      <Campo
        control={control}
        label="Descripción"
        campo="descripcion"
        placeholder="Describe brevemente..."
        multiline
      />

      <CampoDocumento
        value={archivoUrl ?? ""}
        onChange={(url) => setValue("archivo_url", url)}
      />

      <TouchableOpacity
        style={[styles.botonGuardar, cargando && styles.botonDeshabilitado]}
        onPress={submit}
        disabled={cargando}
      >
        {cargando ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.botonTexto}>Guardar Registro</Text>
        )}
      </TouchableOpacity>

      {Object.keys(errors).length > 0 && (
        <Text style={styles.ayudaError}>
          Hay campos por corregir antes de guardar.
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  contenedor: { flex: 1, backgroundColor: "#F5F7FA" },
  scroll: { padding: 20, paddingBottom: 40 },
  titulo: { fontSize: 22, fontWeight: "700", color: AZUL, marginBottom: 4 },
  subtitulo: { fontSize: 13, color: "#666", marginBottom: 24 },
  campoContenedor: { marginBottom: 16 },
  etiqueta: {
    fontSize: 13,
    fontWeight: "600",
    color: "#444",
    marginBottom: 6,
  },
  inputAnimado: { borderRadius: 8, backgroundColor: "#fff", overflow: "hidden" },
  input: {
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === "ios" ? 12 : 10,
    fontSize: 15,
    color: "#1A1A1A",
  },
  inputMultiline: { height: 80, textAlignVertical: "top", paddingTop: 10 },
  inputErrorBorder: { borderColor: "#E74C3C", borderWidth: 1.5 },
  textoError: { color: "#E74C3C", fontSize: 12, marginTop: 4 },
  botonGuardar: {
    backgroundColor: AZUL,
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: "center",
    marginTop: 10,
  },
  botonDeshabilitado: { opacity: 0.6 },
  botonTexto: { color: "#fff", fontSize: 16, fontWeight: "700" },
  ayudaError: {
    marginTop: 12,
    textAlign: "center",
    color: "#C0392B",
    fontSize: 12,
    fontWeight: "600",
  },
  botonDocumento: {
    borderWidth: 1.5,
    borderColor: AZUL_CLARO,
    borderRadius: 10,
    borderStyle: "dashed",
    paddingVertical: 14,
    paddingHorizontal: 16,
    alignItems: "center",
    backgroundColor: "#EBF5FB",
  },
  botonDocumentoTexto: { color: AZUL_CLARO, fontSize: 14, fontWeight: "700" },
  nombreArchivo: {
    marginTop: 6,
    fontSize: 12,
    color: "#27AE60",
    fontWeight: "600",
  },
});

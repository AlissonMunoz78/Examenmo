import * as FileSystem from "expo-file-system/legacy";
import { supabase } from "./supabase";

const BUCKET = "documentos";

export const storageApi = {
  async uploadPdf(uri: string, fileName: string): Promise<string> {
    if (!supabase) throw new Error("Supabase no está configurado.");

    const fileInfo = await FileSystem.getInfoAsync(uri);
    if (!fileInfo.exists) throw new Error("Archivo no encontrado");

    const base64 = await FileSystem.readAsStringAsync(uri, {
      encoding: "base64",
    });

    const byteCharacters = atob(base64);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
      byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);

    const path = `uploads/${Date.now()}_${fileName}`;

    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, byteArray, { contentType: "application/pdf" });

    if (error) throw error;

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return data.publicUrl;
  },
};

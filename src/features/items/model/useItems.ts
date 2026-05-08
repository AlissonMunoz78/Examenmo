import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { itemApi } from "@entities/item/api/itemApi";

const ITEMS_KEY = ["items"];

/**
 * Obtiene todos los ítems — cacheados 5 minutos (patrón Carros)
 */
export function useItems() {
  return useQuery({
    queryKey: ITEMS_KEY,
    queryFn: () => itemApi.getAll(),
    staleTime: 1000 * 60 * 5,
  });
}

/**
 * Agrega un nuevo ítem e invalida el cache automáticamente
 */
export function useAgregarItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (nombre: string) => itemApi.create({ nombre }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ITEMS_KEY }),
  });
}

/**
 * Elimina un ítem por ID e invalida el cache
 */
export function useEliminarItem() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => itemApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ITEMS_KEY }),
  });
}

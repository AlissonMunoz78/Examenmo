// Entidad de ejemplo — reemplaza con tus propios modelos

export interface Item {
  id: string;
  nombre: string;
  created_at?: string;
}

export type CreateItemDto = Omit<Item, "id" | "created_at">;

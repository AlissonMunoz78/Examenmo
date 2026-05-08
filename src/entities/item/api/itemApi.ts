import { apiClient } from "@shared/api/apiClient";
import type { CreateItemDto, Item } from "../model/types";

const ENDPOINT = "/items";

export const itemApi = {
  async getAll(): Promise<Item[]> {
    const { data } = await apiClient.get<Item[]>(ENDPOINT);
    return data;
  },

  async create(dto: CreateItemDto): Promise<Item> {
    const { data } = await apiClient.post<Item>(ENDPOINT, dto);
    return data;
  },

  async remove(id: string): Promise<void> {
    await apiClient.delete(`${ENDPOINT}/${id}`);
  },
};

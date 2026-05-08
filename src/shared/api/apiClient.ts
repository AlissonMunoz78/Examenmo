import axios from "axios";

const baseURL = process.env.EXPO_PUBLIC_API_URL ?? "";

export const apiClient = axios.create({
  baseURL,
  timeout: 10_000,
  headers: {
    "Content-Type": "application/json",
  },
});

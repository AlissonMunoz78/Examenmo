import { useAuthContext } from "@features/auth/model/AuthProvider";

export function useAuth() {
  return useAuthContext();
}

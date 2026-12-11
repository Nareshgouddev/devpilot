import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import { ApiError, api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";

/**
 * Current user, or null when signed out.
 *
 * A 401 is a normal answer here ("not signed in"), not a failure — returning
 * null keeps it out of the error path so guards can redirect calmly.
 */
export function useCurrentUser() {
  return useQuery({
    queryKey: queryKeys.auth.me(),
    queryFn: async () => {
      try {
        return await api.me();
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) return null;
        throw err;
      }
    },
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  return useMutation({
    mutationFn: () => api.logout(),
    // Clear local state even if the request failed — the user asked to leave.
    onSettled: () => {
      queryClient.setQueryData(queryKeys.auth.me(), null);
      queryClient.clear();
      navigate("/login", { replace: true });
    },
  });
}

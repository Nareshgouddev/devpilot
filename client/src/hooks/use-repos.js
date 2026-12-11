import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { api } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { useToast } from "@/components/ui/toast-context";

const POLL_MS = 2000;

const isIndexing = (repos) =>
  Array.isArray(repos) && repos.some((r) => r.indexStatus === "INDEXING");

/**
 * Repositories for the signed-in user.
 *
 * Indexing has no push channel, so while any repo is INDEXING we poll. The
 * interval switches itself off the moment nothing is in flight.
 */
export function useRepos() {
  return useQuery({
    queryKey: queryKeys.repos.list(),
    // Read what's stored first; only hit GitHub if we have nothing yet.
    queryFn: async () => {
      const stored = await api.listRepos(false);
      return stored.length > 0 ? stored : api.listRepos(true);
    },
    staleTime: 30_000,
    refetchInterval: (query) => (isIndexing(query.state.data) ? POLL_MS : false),
  });
}

export function useRepository(repoId) {
  return useQuery({
    queryKey: queryKeys.repos.detail(repoId),
    queryFn: () => api.getRepo(repoId),
    enabled: Boolean(repoId),
    refetchInterval: (query) =>
      query.state.data?.indexStatus === "INDEXING" ? POLL_MS : false,
  });
}

/** Finer-grained progress, polled a little faster while indexing runs. */
export function useIndexStatus(repoId, enabled = false) {
  return useQuery({
    queryKey: queryKeys.repos.status(repoId),
    queryFn: () => api.indexStatus(repoId),
    enabled: Boolean(repoId) && enabled,
    refetchInterval: (query) =>
      query.state.data?.indexStatus === "INDEXING" ? 1500 : false,
  });
}

export function useStartIndexing() {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: (repoId) => api.startIndex(repoId),
    onSuccess: (repo) => {
      queryClient.setQueryData(queryKeys.repos.detail(repo.id), repo);
      queryClient.setQueryData(queryKeys.repos.list(), (current) =>
        current?.map((item) => (item.id === repo.id ? repo : item)),
      );
      toast.show({
        title: "Indexing started",
        description: `Reading ${repo.fullName} — this can take a few minutes.`,
      });
    },
    onError: (error) =>
      toast.show({
        title: "Could not start indexing",
        description: error.message,
        variant: "error",
      }),
  });
}

/** Explicit "Sync with GitHub" — always refetches from the GitHub API. */
export function useSyncRepos() {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: () => api.listRepos(true),
    onSuccess: (repos) => {
      queryClient.setQueryData(queryKeys.repos.list(), repos);
      toast.show({
        title: "Repositories synced",
        description: `${repos.length} ${repos.length === 1 ? "repository" : "repositories"} from GitHub.`,
      });
    },
    onError: (error) =>
      toast.show({
        title: "Sync failed",
        description: error.message,
        variant: "error",
      }),
  });
}

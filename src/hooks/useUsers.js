import { useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchUsers } from "../services/api";

export const usersKey = ["users"];

export function useUsers() {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: usersKey,
    queryFn: fetchUsers,
    // Enquanto houver um PUT de disponibilidade em andamento, não busca a
    // lista de novo: uma resposta lida antes do PUT gravar sobrescreveria o
    // clique e o botão "voltaria sozinho". Quando o PUT termina, o
    // onSettled do useToggleAvailability busca o estado real.
    refetchInterval: () => (queryClient.isMutating() ? false : 60_000),
    refetchOnWindowFocus: () => queryClient.isMutating() === 0
  });
}

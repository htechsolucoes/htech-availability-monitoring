import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateUserAvailability } from "../services/api";
import { usersKey } from "./useUsers";

export const toggleAvailabilityKey = ["toggleAvailability"];

export function useToggleAvailability() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: toggleAvailabilityKey,

    mutationFn: ({ user, newAvailability }) =>
      updateUserAvailability(user.userId, newAvailability),

    onMutate: async ({ user, newAvailability }) => {
      // cancela refetches em andamento pra não sobrescreverem o update otimista
      await queryClient.cancelQueries({ queryKey: usersKey });

      const previousUsers = queryClient.getQueryData(usersKey);

      queryClient.setQueryData(usersKey, (oldUsers = []) =>
        oldUsers.map(item =>
          item.id === user.id
            ? {
                ...item,
                available: newAvailability,
                since:
                  newAvailability === "AVAILABLE"
                    ? new Date().toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit"
                      })
                    : null
              }
            : item
        )
      );

      return { previousUsers };
    },

    onError: (_err, { user }, context) => {
      // desfaz só o atendente que falhou, sem mexer em outros cliques
      const before = context?.previousUsers?.find(item => item.id === user.id);

      if (before) {
        queryClient.setQueryData(usersKey, (oldUsers = []) =>
          oldUsers.map(item => (item.id === user.id ? before : item))
        );
      }
    },

    onSettled: () => {
      // Quando o último PUT pendente termina (sucesso ou erro), busca o estado
      // real da WTS. O teste de propagação mostrou que a WTS já devolve o valor
      // novo logo após o PUT, então esse refetch confirma o clique em vez de
      // desfazê-lo.
      if (queryClient.isMutating({ mutationKey: toggleAvailabilityKey }) === 1) {
        queryClient.invalidateQueries({ queryKey: usersKey });
      }
    }
  });
}

import { useMutation, useQueryClient } from "@tanstack/react-query";

import { updateUserAvailability } from "../services/api";
import { usersKey } from "./useUsers";

export function useToggleAvailability() {
  const queryClient = useQueryClient();

  return useMutation({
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

    onError: (_err, _variables, context) => {
      if (context?.previousUsers) {
        queryClient.setQueryData(usersKey, context.previousUsers);
      }

      // erro de verdade: busca o estado real do servidor
      queryClient.invalidateQueries({ queryKey: usersKey });
    }

    // Sem invalidate no sucesso de propósito: a API do wts.chat leva alguns
    // segundos pra propagar a mudança, então um refetch imediato traria o
    // valor antigo e o toggle "voltaria sozinho". O update otimista fica como
    // fonte da verdade até o próximo refetch natural (refetchInterval / foco).
  });
}

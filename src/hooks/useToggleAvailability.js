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

    onSuccess: (response, { user }) => {
      // A resposta do PUT traz o registro já atualizado, com o updatedAt novo.
      // Ele fica valendo até a lista da WTS (que tem cache) alcançar.
      if (!response?.updatedAt) {
        return;
      }

      queryClient.setQueryData(usersKey, (oldUsers = []) =>
        oldUsers.map(item =>
          item.id === user.id
            ? {
                ...item,
                available: response.availability || item.available,
                updatedAt: response.updatedAt
              }
            : item
        )
      );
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
      // Quando o último PUT pendente termina, recarrega a lista. Se a lista da
      // WTS ainda vier do cache dela, o useUsers mantém o registro mais novo.
      if (queryClient.isMutating({ mutationKey: toggleAvailabilityKey }) === 1) {
        queryClient.invalidateQueries({ queryKey: usersKey });
      }
    }
  });
}

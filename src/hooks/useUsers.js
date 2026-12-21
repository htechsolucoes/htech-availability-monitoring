import { useQuery, useQueryClient } from "@tanstack/react-query";

import { fetchUsers } from "../services/api";

export const usersKey = ["users"];

const toTime = value => (value ? Date.parse(value) || 0 : 0);

// A lista /agent da WTS fica em cache do lado deles por um tempo (vimos mais de
// 40 s): logo depois de um PUT ela ainda devolve o registro antigo, enquanto o
// /agent/{id} já devolve o novo. Por isso, quando a lista chega, um registro
// que já temos na tela com updatedAt mais novo (vindo da resposta do PUT) não é
// substituído pelo da lista. Mudanças feitas direto na WTS têm updatedAt mais
// novo e continuam aparecendo normalmente.
function keepNewest(fromServer, current = []) {
  return fromServer.map(user => {
    const known = current.find(item => item.id === user.id);

    return known && toTime(known.updatedAt) > toTime(user.updatedAt)
      ? known
      : user;
  });
}

export function useUsers() {
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: usersKey,
    queryFn: async () =>
      keepNewest(await fetchUsers(), queryClient.getQueryData(usersKey)),
    // Enquanto houver um PUT de disponibilidade em andamento, não busca a
    // lista de novo, para não sobrescrever o clique.
    refetchInterval: () => (queryClient.isMutating() ? false : 60_000),
    refetchOnWindowFocus: () => queryClient.isMutating() === 0
  });
}

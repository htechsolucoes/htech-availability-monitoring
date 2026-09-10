import { useState } from "react";

import Filters from "./components/filters";
import UserCard from "./components/userCard";
import { useUsers } from "./hooks/useUsers";

function App() {
  const { data: users = [], isPending, isError, error } = useUsers();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("todos");

  const loadAgentsError = isError
    ? error instanceof Error
      ? error.message
      : "Erro ao carregar dados"
    : "";

  const availableCount = users.filter(
    user => user.available === "AVAILABLE"
  ).length;

  const filteredUsers = users
    .filter(user => {
      const matchSearch =
        user.name
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        user.profile
          .toLowerCase()
          .includes(search.toLowerCase());

      if (!matchSearch) {
        return false;
      }

      if (filter === "disponivel") {
        return user.available === "AVAILABLE";
      }

      if (filter === "indisponivel") {
        return user.available === "UNAVAILABLE";
      }

      return true;
    })
    .sort((a, b) => {
      const getPriority = user => {
        if (user.isOwner) return 0;
        if (user.profile === "Administrador") return 1;
        return 2;
      };

      return getPriority(a) - getPriority(b);
    });

  return (
    <main
      className="
        max-w-[1180px]
        mx-auto
        px-8
        py-8
      "
    >
      <div className="mb-4">
        <h1
          className="
            text-3xl
            font-extrabold
            text-slate-800
          "
        >
          Status da equipe
        </h1>

        <p
          className="
            text-sm
            text-gray-500
          "
        >
          {availableCount} de {users.length} colaboradores disponíveis agora
        </p>
      </div>

      <Filters
        search={search}
        setSearch={setSearch}
        filter={filter}
        setFilter={setFilter}
      />

      {isPending ? (
        <div
          className="
            rounded-xl
            border
            border-gray-200
            bg-white
            px-6
            py-8
            text-center
            text-sm
            text-gray-600
          "
        >
          Carregando dados...
        </div>
      ) : loadAgentsError ? (
        <div
          className="
            rounded-xl
            border
            border-red-200
            bg-red-50
            px-6
            py-8
            text-center
            text-sm
            text-red-700
          "
        >
          {loadAgentsError}
        </div>
      ) : (
        <div className="mt-5">
          <div
            className="
              flex
              w-full
              justify-between
              text-xs
              font-semibold
              uppercase
              text-gray-500
              border-b
              border-gray-100
              pb-2
            "
          >
            <span>Colaborador</span>
            <span>Status</span>
          </div>

          {filteredUsers.map(user => (
            <UserCard
              key={user.id}
              user={user}
            />
          ))}
        </div>
      )}
    </main>
  );
}

export default App;

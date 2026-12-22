import { useState } from "react";

import Filters from "./components/filters";
import UserCard, { ROW_GRID } from "./components/userCard";
import MyStatus from "./components/myStatus";
import { useUsers } from "./hooks/useUsers";

function SummaryChip({ label, value, dotClass }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-1.5">
      <span className={`h-2 w-2 rounded-full ${dotClass}`} />
      <span className="text-sm font-semibold text-slate-800">{value}</span>
      <span className="text-xs text-gray-500">{label}</span>
    </div>
  );
}

// Carregamento neutro: ainda não sabemos se é admin ou atendente,
// então não mostra título nem tabela de nenhuma das duas telas.
function LoadingScreen() {
  return (
    <main
      className="flex min-h-screen w-full flex-col items-center justify-center gap-3 bg-white text-gray-500"
      role="status"
    >
      <svg className="h-8 w-8 animate-spin text-gray-400" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z" />
      </svg>
      <p className="text-sm">Carregando…</p>
    </main>
  );
}

function App() {
  const { data: users = [], isPending, isError, error } = useUsers();

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("todos");

  const canManageAll = users.some(user => user.viewerIsAdmin);

  const availableCount = users.filter(user => user.available === "AVAILABLE").length;
  const unavailableCount = users.length - availableCount;

  const term = search.trim().toLowerCase();

  const filteredUsers = users
    .filter(user => {
      const matchSearch =
        user.name.toLowerCase().includes(term) ||
        user.profile.toLowerCase().includes(term);

      if (!matchSearch) return false;
      if (filter === "disponivel") return user.available === "AVAILABLE";
      if (filter === "indisponivel") return user.available === "UNAVAILABLE";
      return true;
    })
    .sort((a, b) => {
      const getPriority = user => {
        if (user.isOwner) return 0;
        if (user.profile === "Administrador") return 1;
        return 2;
      };

      return getPriority(a) - getPriority(b) || a.name.localeCompare(b.name, "pt-BR");
    });

  // Quem não é admin só vê e altera o próprio status.
  if (isPending) {
    return <LoadingScreen />;
  }

  const me = users.find(user => user.isMe);
  if (!isError && !canManageAll && me) {
    return <MyStatus user={me} />;
  }

  return (
    <main className="min-h-screen w-full bg-white px-6 py-5 text-gray-700">
      <header className="flex flex-wrap items-end justify-between gap-4 border-b border-gray-200 pb-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-800">Status da equipe</h1>
          <p className="mt-0.5 text-sm text-gray-500">
            {canManageAll
              ? "Veja e altere a disponibilidade dos atendentes da conta."
              : "Altere a sua disponibilidade para receber atendimentos."}
          </p>
        </div>

        {!isError && (
          <div className="flex gap-2">
            <SummaryChip label="disponíveis" value={availableCount} dotClass="bg-green-500" />
            <SummaryChip label="indisponíveis" value={unavailableCount} dotClass="bg-red-400" />
          </div>
        )}
      </header>

      {isError ? (
        <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
          {error instanceof Error ? error.message : "Erro ao carregar dados"}
        </div>
      ) : (
        <>
          {canManageAll && (
            <Filters
              search={search}
              setSearch={setSearch}
              filter={filter}
              setFilter={setFilter}
              counts={{
                todos: users.length,
                disponivel: availableCount,
                indisponivel: unavailableCount
              }}
            />
          )}

          <section className="mt-4 overflow-hidden rounded-lg border border-gray-200">
            <div
              className={`${ROW_GRID} border-b border-gray-200 bg-gray-50 px-5 py-2.5 text-xs font-medium uppercase tracking-wide text-gray-500`}
            >
              <span>Colaborador</span>
              <span className="hidden md:block">Perfil</span>
              <span className="hidden lg:block">Última alteração</span>
              <span className="text-right">Status</span>
            </div>

            {filteredUsers.length === 0 ? (
              <div className="px-5 py-10 text-center text-sm text-gray-500">
                Nenhum colaborador encontrado.
              </div>
            ) : (
              filteredUsers.map(user => <UserCard key={user.id} user={user} />)
            )}
          </section>
        </>
      )}
    </main>
  );
}

export default App;

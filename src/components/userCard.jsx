import { useToggleAvailability } from "../hooks/useToggleAvailability";
import { useNotification } from "../context/notificationContext";

// Colunas da tabela: colaborador | perfil | última alteração | status.
// Perfil e última alteração somem em telas estreitas.
export const ROW_GRID =
  "grid items-center gap-4 grid-cols-[minmax(0,1fr)_210px] md:grid-cols-[minmax(0,1fr)_150px_210px] lg:grid-cols-[minmax(0,1fr)_150px_170px_210px]";

const OPTIONS = [
  { value: "AVAILABLE", label: "Disponível", activeClass: "bg-green-600 text-white shadow-sm", dotClass: "bg-green-500" },
  { value: "UNAVAILABLE", label: "Indisponível", activeClass: "bg-red-500 text-white shadow-sm", dotClass: "bg-red-400" }
];

const AVATAR_COLORS = [
  "bg-blue-100 text-blue-800",
  "bg-emerald-100 text-emerald-800",
  "bg-amber-100 text-amber-800",
  "bg-violet-100 text-violet-800",
  "bg-rose-100 text-rose-800",
  "bg-cyan-100 text-cyan-800"
];

function avatarColor(name) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

function initials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .map(part => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function formatUpdatedAt(value) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  const time = date.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return `Hoje às ${time}`;
  if (date.toDateString() === yesterday.toDateString()) return `Ontem às ${time}`;

  return `${date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })} às ${time}`;
}

function Spinner() {
  return (
    <svg className="h-3.5 w-3.5 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z" />
    </svg>
  );
}

const UserCard = ({ user }) => {
  const toggle = useToggleAvailability();
  const { notify } = useNotification();

  const pendingTarget = toggle.isPending ? toggle.variables?.newAvailability : null;

  function setAvailability(newAvailability) {
    if (newAvailability === user.available || toggle.isPending) {
      return;
    }

    toggle.mutate(
      { user, newAvailability },
      {
        onSuccess: () => {
          notify({
            type: "success",
            message: "Status atualizado com sucesso.",
            description:
              newAvailability === "AVAILABLE"
                ? `${user.name} está disponível agora.`
                : `${user.name} está indisponível agora.`
          });
        },
        onError: err => {
          notify({
            type: "error",
            message: "Não foi possível atualizar o status.",
            description: err?.message || "Tente novamente em alguns instantes."
          });
        }
      }
    );
  }

  const isAdmin = user.profile === "Administrador";

  return (
    <div className={`${ROW_GRID} border-b border-gray-100 px-5 py-3 transition last:border-b-0 hover:bg-gray-50/70`}>
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${avatarColor(user.name)}`}
        >
          {initials(user.name)}
        </div>

        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-slate-800">
            {user.name}
            {user.isMe && <span className="ml-1.5 text-xs font-normal text-gray-400">(você)</span>}
          </p>
          <p className="truncate text-xs text-gray-500 md:hidden">{user.profile}</p>
        </div>
      </div>

      <div className="hidden md:block">
        <span
          className={`inline-flex rounded-md px-2 py-0.5 text-xs font-medium ${
            isAdmin ? "bg-blue-50 text-blue-800" : "bg-gray-100 text-gray-600"
          }`}
        >
          {user.profile}
        </span>
      </div>

      <div className="hidden text-sm text-gray-500 lg:block">{formatUpdatedAt(user.updatedAt)}</div>

      <div className="flex flex-col items-end gap-1">
        {toggle.isError && (
          <div className="order-last flex items-center gap-1.5 text-xs text-red-600">
            <span>Falha ao atualizar</span>
            <button
              type="button"
              onClick={() => toggle.mutate(toggle.variables)}
              className="cursor-pointer font-semibold underline"
            >
              tentar de novo
            </button>
          </div>
        )}

        <div
          role="group"
          aria-label={`Disponibilidade de ${user.name}`}
          className="inline-flex items-center rounded-full border border-gray-200 bg-gray-50 p-0.5"
        >
          {OPTIONS.map(option => {
            const active = user.available === option.value;
            const loading = pendingTarget === option.value;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setAvailability(option.value)}
                disabled={toggle.isPending}
                aria-pressed={active}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                  active ? option.activeClass : "text-gray-400 hover:text-gray-600"
                } ${toggle.isPending ? "cursor-not-allowed" : "cursor-pointer"}`}
              >
                {loading ? (
                  <Spinner />
                ) : (
                  <span className={`h-1.5 w-1.5 rounded-full ${active ? "bg-white" : `${option.dotClass} opacity-50`}`} />
                )}
                {option.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default UserCard;

import { useToggleAvailability } from "../hooks/useToggleAvailability";
import { useNotification } from "../context/notificationContext";

const OPTIONS = [
  { value: "AVAILABLE", label: "Disponível" },
  { value: "UNAVAILABLE", label: "Indisponível" }
];

function Spinner() {
  return (
    <svg
      className="h-3.5 w-3.5 animate-spin"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z"
      />
    </svg>
  );
}

const UserCard = ({ user }) => {
  const toggle = useToggleAvailability();
  const { notify } = useNotification();

  const pendingTarget = toggle.isPending
    ? toggle.variables?.newAvailability
    : null;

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
                ? "O colaborador está disponível agora."
                : "O colaborador está indisponível agora."
          });
        },
        onError: err => {
          console.error("Erro ao atualizar status:", err);

          notify({
            type: "error",
            message: "Não foi possível atualizar o status.",
            description: "Tente novamente em alguns instantes."
          });
        }
      }
    );
  }

  return (
    <div
      className="
        flex
        items-center
        justify-between
        py-3
        border-b
        border-gray-100
      "
    >
      <div
        className="
          flex
          items-center
          gap-4
        "
      >
        <div
          className="
            w-10.5
            h-10.5
            rounded-full
            flex
            items-center
            justify-center
            text-white
            font-bold
          "
          style={{
            background: user.color
          }}
        >
          {user.name
            .split(" ")
            .map(x => x[0])
            .slice(0, 2)
            .join("")}
        </div>

        <div>
          <h3
            className="
              text-sm
              font-semibold
              text-gray-900
            "
          >
            {user.name}
            {user.isMe && (
              <span className="ml-1.5 text-xs font-normal text-gray-400">
                (você)
              </span>
            )}
          </h3>

          <p
            className="
              text-[12.5px]
              text-gray-500
            "
          >
            {user.profile}
          </p>
        </div>
      </div>

      <div
        className="
          flex
          items-center
          gap-4
        "
      >
{/*         {isAvailable && !toggle.isPending && (
          <span
            className="
              text-sm
              text-gray-400
            "
          >
            desde 09:04
          </span>
        )} */}

        {toggle.isError && (
          <div
            className="
              flex
              items-center
              gap-2
              text-xs
              text-red-600
            "
          >
            <span>Falha ao atualizar</span>

            <button
              type="button"
              onClick={() => toggle.mutate(toggle.variables)}
              className="
                font-semibold
                underline
                cursor-pointer
              "
            >
              tentar de novo
            </button>
          </div>
        )}

        <div
          role="group"
          aria-label={`Disponibilidade de ${user.name}`}
          className="
            inline-flex
            items-center
            rounded-full
            border
            border-gray-200
            bg-gray-50
            p-0.5
          "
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
                className={`
                  flex
                  items-center
                  gap-1.5
                  rounded-full
                  px-3
                  py-1.5
                  text-xs
                  font-medium
                  transition
                  ${
                    active
                      ? option.value === "AVAILABLE"
                        ? "bg-green-600 text-white font-semibold shadow-sm"
                        : "bg-red-600 text-white font-semibold shadow-sm"
                      : "text-gray-400 hover:text-gray-600"
                  }
                  ${
                    toggle.isPending
                      ? "cursor-not-allowed"
                      : "cursor-pointer"
                  }
                `}
              >
                {loading ? (
                  <Spinner />
                ) : (
                  <span
                    className={`
                      h-2
                      w-2
                      rounded-full
                      ${
                        active
                          ? "bg-white"
                          : option.value === "AVAILABLE"
                            ? "bg-green-500 opacity-40"
                            : "bg-red-500 opacity-40"
                      }
                    `}
                  />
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

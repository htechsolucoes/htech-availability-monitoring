import { useState } from "react";

import { useToggleAvailability } from "../hooks/useToggleAvailability";
import { useNotification } from "../context/notificationContext";

function PowerIcon() {
  return (
    <svg
      width="60"
      height="60"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
      <line x1="12" y1="2" x2="12" y2="12" />
    </svg>
  );
}

function Spinner() {
  return (
    <svg className="h-14 w-14 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z" />
    </svg>
  );
}

// Visão de quem não é admin: só o próprio status, com um botão de energia grande.
const MyStatus = ({ user }) => {
  const toggle = useToggleAvailability();
  const { notify } = useNotification();

  const isOn = user.available === "AVAILABLE";

  // anel vermelho que encolhe até sumir logo depois de desligar
  const [shrinking, setShrinking] = useState(false);

  function switchAvailability() {
    if (toggle.isPending) return;

    const newAvailability = isOn ? "UNAVAILABLE" : "AVAILABLE";
    setShrinking(newAvailability === "UNAVAILABLE");

    toggle.mutate(
      { user, newAvailability },
      {
        onSuccess: () => {
          notify({
            type: "success",
            message: "Status atualizado com sucesso.",
            description:
              newAvailability === "AVAILABLE"
                ? "Você está disponível agora."
                : "Você está indisponível agora."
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

  return (
    <main className="flex min-h-screen w-full flex-col bg-white px-6 py-5 text-gray-700">
      <header className="border-b border-gray-200 pb-4">
        <h1 className="text-xl font-semibold text-slate-800">Meu status</h1>
        <p className="mt-0.5 text-sm text-gray-500">
          {user.name} · {user.profile}
        </p>
      </header>

      <section className="flex flex-1 flex-col items-center justify-center gap-7 py-10">
        <div className="relative flex h-[148px] w-[148px] items-center justify-center">
          {isOn && (
            <>
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full bg-green-500/30 animate-[status-pulse_2.4s_ease-out_infinite] motion-reduce:animate-none motion-reduce:scale-[1.16] motion-reduce:opacity-60"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full bg-green-500/30 animate-[status-pulse_2.4s_ease-out_1.2s_infinite] motion-reduce:hidden"
              />
            </>
          )}

          {!isOn && shrinking && (
            <span
              aria-hidden="true"
              onAnimationEnd={() => setShrinking(false)}
              className="pointer-events-none absolute inset-0 rounded-full bg-[#fde6e6] animate-[status-shrink_0.7s_ease-in_forwards] motion-reduce:hidden"
            />
          )}

          <button
            type="button"
            onClick={switchAvailability}
            disabled={toggle.isPending}
            aria-pressed={isOn}
            aria-label={isOn ? "Desligar: ficar indisponível" : "Ligar: ficar disponível"}
            className={`relative flex h-full w-full items-center justify-center rounded-full text-white transition-colors focus-visible:outline-3 focus-visible:outline-offset-[6px] focus-visible:outline-blue-800 ${
              isOn
                ? "bg-green-600 hover:bg-green-700"
                : "bg-[#dc2626] hover:bg-[#b91c1c]"
            } ${toggle.isPending ? "cursor-wait opacity-80" : "cursor-pointer"}`}
          >
            {toggle.isPending ? <Spinner /> : <PowerIcon />}
          </button>
        </div>

        <div className="text-center" aria-live="polite">
          <p className={`text-[22px] font-semibold ${isOn ? "text-green-700" : "text-[#b91c1c]"}`}>
            {isOn ? "Você está disponível" : "Você está indisponível"}
          </p>
          <p className="mt-1.5 text-sm text-gray-500">
            {toggle.isPending
              ? "Salvando…"
              : isOn
                ? "Recebendo novos atendimentos · aperte para desligar"
                : "Sem novos atendimentos · aperte para ligar"}
          </p>

          {toggle.isError && (
            <p className="mt-3 text-sm text-red-600">
              Falha ao atualizar ·{" "}
              <button
                type="button"
                onClick={() => toggle.mutate(toggle.variables)}
                className="cursor-pointer font-semibold underline"
              >
                tentar de novo
              </button>
            </p>
          )}
        </div>
      </section>
    </main>
  );
};

export default MyStatus;

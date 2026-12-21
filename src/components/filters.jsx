const OPTIONS = [
  { value: "todos", label: "Todos" },
  { value: "disponivel", label: "Disponíveis" },
  { value: "indisponivel", label: "Indisponíveis" }
];

const Filters = ({ search, setSearch, filter, setFilter, counts = {} }) => {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <div className="relative min-w-[240px] flex-1">
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m21 21-4.3-4.3" />
        </svg>

        <input
          type="search"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Pesquisar colaborador"
          aria-label="Pesquisar colaborador"
          className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-gray-400 focus:border-blue-800 focus:ring-2 focus:ring-blue-800/10"
        />
      </div>

      <div
        role="tablist"
        aria-label="Filtrar por status"
        className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-0.5"
      >
        {OPTIONS.map(option => {
          const active = filter === option.value;

          return (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(option.value)}
              className={`flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1.5 text-sm transition ${
                active
                  ? "bg-white font-medium text-blue-800 shadow-sm"
                  : "text-gray-500 hover:text-gray-700"
              }`}
            >
              {option.label}
              {counts[option.value] !== undefined && (
                <span
                  className={`rounded-full px-1.5 text-xs ${
                    active ? "bg-blue-50 text-blue-800" : "bg-gray-100 text-gray-500"
                  }`}
                >
                  {counts[option.value]}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default Filters;

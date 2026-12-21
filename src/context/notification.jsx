import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState
} from "react";

import { NotificationContext } from "./notificationContext";

const AUTO_DISMISS_MS = 5000;

export function NotificationProvider({ children }) {
  const [notification, setNotification] = useState(null);
  const timeoutRef = useRef(null);

  const dismiss = useCallback(() => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    setNotification(null);
  }, []);

  const notify = useCallback(
    ({ type, message, description }) => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      setNotification({ type, message, description });

      timeoutRef.current = setTimeout(() => {
        timeoutRef.current = null;
        setNotification(null);
      }, AUTO_DISMISS_MS);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const value = useMemo(() => ({ notify, dismiss }), [notify, dismiss]);

  return (
    <NotificationContext.Provider value={value}>
      {children}

      {notification && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 w-[340px] overflow-hidden rounded-lg border border-gray-200 bg-white px-4 py-3 shadow-lg"
        >
          <div className="flex items-start gap-3">
            <div
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${
                notification.type === "success"
                  ? "bg-green-100 text-green-700"
                  : "bg-red-100 text-red-700"
              }`}
            >
              {notification.type === "success" ? "✓" : "!"}
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-sm font-medium text-slate-800">
                {notification.message}
              </p>

              {notification.description && (
                <p className="mt-0.5 text-xs text-gray-500">
                  {notification.description}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={dismiss}
              aria-label="Fechar aviso"
              className="cursor-pointer text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>

          <div
            className={`absolute bottom-0 left-0 h-0.5 w-full origin-left animate-[shrink_5s_linear_forwards] ${
              notification.type === "success" ? "bg-green-500" : "bg-red-500"
            }`}
          />
        </div>
      )}
    </NotificationContext.Provider>
  );
}

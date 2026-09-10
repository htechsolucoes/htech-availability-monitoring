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
          className={`
            fixed
            bottom-6
            right-6
            z-50
            w-[360px]
            overflow-hidden
            rounded-xl
            px-5
            py-4
            text-white
            shadow-xl
            ${
              notification.type === "success"
                ? "bg-green-500"
                : "bg-red-500"
            }
          `}
        >
          <div className="flex items-start gap-3">
            <div
              className="
                flex
                h-8
                w-8
                shrink-0
                items-center
                justify-center
                rounded-full
                bg-white/20
                text-sm
                font-bold
              "
            >
              {notification.type === "success" ? "✓" : "!"}
            </div>

            <div className="min-w-0">
              <p className="text-sm font-semibold">
                {notification.message}
              </p>

              <p className="mt-1 text-xs text-white/80">
                {notification.description}
              </p>
            </div>
          </div>

          <div
            className="
              absolute
              bottom-0
              left-0
              h-1
              w-full
              origin-left
              animate-[shrink_5s_linear_forwards]
              bg-white/40
            "
          />
        </div>
      )}
    </NotificationContext.Provider>
  );
}

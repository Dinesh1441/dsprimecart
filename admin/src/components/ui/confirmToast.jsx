// src/components/ui/confirmToast.jsx
import { useEffect, useRef } from "react";
import toast from "react-hot-toast";
import { AlertTriangle, X } from "lucide-react";

export function confirmToast({
  title = "Are you sure?",
  message = "This action cannot be undone.",
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  danger = true,
  closeOnOutside = true,
  toastId = `confirm-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
} = {}) {
  return new Promise((resolve) => {
    toast.custom(
      () => (
        <ConfirmCard
          toastId={toastId}
          title={title}
          message={message}
          confirmLabel={confirmLabel}
          cancelLabel={cancelLabel}
          danger={danger}
          closeOnOutside={closeOnOutside}
          resolve={resolve}
        />
      ),
      { id: toastId, duration: Infinity, position: "top-center" }
    );
  });
}

function ConfirmCard({
  toastId,
  title,
  message,
  confirmLabel,
  cancelLabel,
  danger,
  closeOnOutside,
  resolve,
}) {
  const cardRef = useRef(null);

  /* Close on outside click / pointer */
  useEffect(() => {
    if (!closeOnOutside) return;

    let mounted = true;
    let timer;

    const close = () => {
      if (!mounted) return;
      mounted = false;
      toast.remove(toastId);
      resolve(false);
    };

    const handlePointer = (e) => {
      const card = cardRef.current;
      // if card isn't mounted yet, ignore
      if (!card) return;
      // click inside the card → keep open
      if (card.contains(e.target)) return;
      // also ignore if the click is on a nested portal inside the card
      if (e.target?.closest?.("[data-confirm-card]")) return;
      close();
    };

    const handleKey = (e) => {
      if (e.key === "Escape") close();
    };

    // defer one tick → prevents the *same* click that opened the toast
    // from immediately closing it
    timer = setTimeout(() => {
      document.addEventListener("pointerdown", handlePointer, true);
      document.addEventListener("keydown", handleKey, true);
    }, 0);

    return () => {
      mounted = false;
      clearTimeout(timer);
      document.removeEventListener("pointerdown", handlePointer, true);
      document.removeEventListener("keydown", handleKey, true);
    };
  }, [closeOnOutside, toastId, resolve]);

  return (
    <div
      ref={cardRef}
      data-confirm-card
      className="w-[360px] rounded-2xl bg-white p-5 shadow-2xl ring-1 ring-black/5"
      role="dialog"
      aria-modal="true"
    >
      <div className="flex items-start gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
            danger ? "bg-red-50 text-red-600" : "bg-gray-100 text-gray-700"
          }`}
        >
          <AlertTriangle className="h-5 w-5" />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-semibold text-gray-900">{title}</h3>
          {message && (
            <p className="mt-1 text-xs text-gray-500">{message}</p>
          )}
        </div>

        <button
          type="button"
          onClick={() => {
            toast.remove(toastId);
            resolve(false);
          }}
          className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            toast.remove(toastId);
            resolve(false);
          }}
          className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
        >
          {cancelLabel}
        </button>

        <button
          type="button"
           onClick={() => {
            toast.remove(toastId);
            resolve(true);
          }}
          className={`rounded-lg px-3 py-1.5 text-xs font-medium text-white ${
            danger
              ? "bg-red-600 hover:bg-red-700"
              : "bg-gray-900 hover:bg-gray-800"
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  );
}
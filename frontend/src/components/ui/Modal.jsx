import React, { useEffect } from "react";

export function Modal({ open, title, onClose, children, footer }) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 flex min-h-full items-center justify-center p-4">
        <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div className="font-semibold text-slate-900">{title}</div>
            <button
              type="button"
              className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-sm hover:bg-slate-50"
              onClick={onClose}
            >
              Close
            </button>
          </div>
          <div className="px-5 py-4">{children}</div>
          {footer ? <div className="border-t border-slate-100 px-5 py-4">{footer}</div> : null}
        </div>
      </div>
    </div>
  );
}


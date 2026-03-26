import React from "react";

export function Table({ children, className = "" }) {
  return <div className={`overflow-hidden rounded-xl border border-slate-200 bg-white ${className}`}>{children}</div>;
}

export function TableHeader({ children }) {
  return <div className="bg-slate-50 px-1 py-2 border-b border-slate-100">{children}</div>;
}

// Keep row/cell layout fully controlled by pages (avoids dynamic Tailwind class generation).


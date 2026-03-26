import React from "react";

export function Select({ className = "", children, ...props }) {
  return (
    <select
      className={`w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-sm focus:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-400/30 disabled:bg-slate-50 disabled:text-slate-400 ${className}`}
      {...props}
    >
      {children}
    </select>
  );
}


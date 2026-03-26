import React from "react";

const variants = {
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  info: "bg-sky-50 text-sky-700 border-sky-200",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  warning: "bg-amber-50 text-amber-700 border-amber-200",
  danger: "bg-red-50 text-red-700 border-red-200",
};

const colorFor = (value) => {
  const v = String(value).toLowerCase();
  if (v === "won" || v === "completed" || v === "qualified") return "success";
  if (v === "lost" || v === "pending") return "danger";
  if (v === "proposal" || v === "contacted") return "info";
  if (v === "new") return "neutral";
  if (v === "lost") return "warning";
  return "neutral";
};

export function Badge({ value, variant, className = "" }) {
  const v = variant || colorFor(value);
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${variants[v] || variants.neutral} ${className}`}
    >
      {value}
    </span>
  );
}


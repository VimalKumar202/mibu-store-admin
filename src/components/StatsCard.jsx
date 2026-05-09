import React from "react";

export default function StatsCard({ title, value, hint }) {
  return (
    <div className="rounded-3xl border p-5">
      <div className="text-sm text-muted font-bold">{title}</div>
      <div className="mt-2 text-3xl font-black">{value}</div>
      {hint ? <div className="mt-2 text-xs text-muted">{hint}</div> : null}
    </div>
  );
}

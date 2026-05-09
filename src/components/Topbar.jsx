import React from "react";

export default function Topbar({ onLogout }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-black">Admin Panel</h1>
        <p className="text-muted text-sm">MIBU </p>
      </div>
      <button onClick={onLogout} className="px-4 py-3 rounded-2xl bg-ink text-white font-bold">
        Logout
      </button>
    </div>
  );
}

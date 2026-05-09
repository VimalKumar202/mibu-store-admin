import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../services/admin.api.js";

export default function Login() {
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    try {
      setErr("");
      setLoading(true);
      const data = await api("/auth/login", { method: "POST", body: { email, password } });
      if (data.user?.role !== "admin") throw new Error("Not an admin account");
      localStorage.setItem("mibu_admin_token", data.token);
      nav("/admin");
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container py-16">
      <div className="max-w-md mx-auto rounded-3xl border p-8">
        <h1 className="text-2xl font-black">MIBU Admin Login</h1>
        <p className="text-muted mt-1">Use seeded SUPERADMIN credentials.</p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <div>
            <div className="text-sm font-bold">Email</div>
            <input value={email} onChange={(e)=>setEmail(e.target.value)} className="mt-2 w-full px-4 py-3 rounded-2xl border" />
          </div>
          <div>
            <div className="text-sm font-bold">Password</div>
            <input type="password" value={password} onChange={(e)=>setPassword(e.target.value)} className="mt-2 w-full px-4 py-3 rounded-2xl border" />
          </div>

          {err ? <div className="text-red-600 text-sm">{err}</div> : null}

          <button disabled={loading} className="w-full px-5 py-3 rounded-2xl bg-ink text-white font-bold disabled:opacity-60">
            {loading ? "Signing..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}

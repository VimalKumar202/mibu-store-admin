import React, { useEffect, useState } from "react";
import { api } from "../services/admin.api.js";

export default function Users() {
  const token = localStorage.getItem("mibu_admin_token") || "";// ✅ use your real token key
  const [q, setQ] = useState("");
  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const [editing, setEditing] = useState(null);
  const [pw, setPw] = useState("");

  const [create, setCreate] = useState({
    username: "",
    email: "",
    password: "",
    role: "customer"
  });

  async function load() {
    try {
      setErr("");
      setLoading(true);
      const data = await api(`/admin/users?q=${encodeURIComponent(q)}`, { token });
      setItems(data);
    } catch (e) {
      setErr(e.message || "Failed to load users");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function startEdit(u) {
    setEditing({
      _id: u._id,
      username: u.username || "",
      email: u.email || "",
      role: u.role || "customer",
      walletBalance: u.walletBalance ?? 0,
      rtoCount: u.rtoCount ?? 0
    });
    setPw("");
  }

  async function saveEdit() {
    try {
      setErr("");

      await api(`/admin/users/${editing._id}`, {
        method: "PUT",
        token,
        body: {
          username: editing.username,
          role: editing.role,
          walletBalance: Number(editing.walletBalance),
          rtoCount: Number(editing.rtoCount)
        }
      });

      if (pw.trim()) {
        await api(`/admin/users/${editing._id}/password`, {
          method: "PUT",
          token,
          body: { password: pw.trim() }
        });
      }

      setEditing(null);
      setPw("");
      load();
    } catch (e) {
      setErr(e.message || "Update failed");
    }
  }

  async function removeUser(id) {
    if (!confirm("Delete this user?")) return;
    try {
      setErr("");
      await api(`/admin/users/${id}`, { method: "DELETE", token });
      load();
    } catch (e) {
      setErr(e.message || "Delete failed");
    }
  }

  async function createUser(e) {
    e.preventDefault();
    try {
      setErr("");
      await api("/admin/users", { method: "POST", token, body: create });
      setCreate({ username: "", email: "", password: "", role: "customer" });
      load();
    } catch (e2) {
      setErr(e2.message || "Create failed");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-2xl font-black">Users</h1>
          <p className="text-sm text-muted">Customers/Admins management</p>
        </div>

        <div className="flex gap-2">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search name/email"
            className="border rounded-2xl px-3 py-2"
          />
          <button onClick={load} className="px-4 py-2 rounded-2xl bg-ink text-white font-bold">
            Search
          </button>
        </div>
      </div>

      {err ? <div className="text-red-600 font-semibold">{err}</div> : null}

      {/* ✅ CREATE */}
      <form onSubmit={createUser} className="border rounded-3xl p-4 bg-white space-y-3">
        <div className="font-black">Create User</div>

        <div className="grid md:grid-cols-4 gap-3">
          <input
            className="border rounded-2xl px-3 py-2"
            placeholder="Name"
            value={create.username}
            onChange={(e) => setCreate((s) => ({ ...s, username: e.target.value }))}
          />
          <input
            className="border rounded-2xl px-3 py-2"
            placeholder="Email"
            value={create.email}
            onChange={(e) => setCreate((s) => ({ ...s, email: e.target.value }))}
          />
          <input
            className="border rounded-2xl px-3 py-2"
            placeholder="Password"
            value={create.password}
            onChange={(e) => setCreate((s) => ({ ...s, password: e.target.value }))}
          />
          <select
            className="border rounded-2xl px-3 py-2"
            value={create.role}
            onChange={(e) => setCreate((s) => ({ ...s, role: e.target.value }))}
          >
            <option value="customer">customer</option>
            <option value="admin">admin</option>
          </select>
        </div>

        <button className="px-4 py-2 rounded-2xl bg-ink text-white font-bold">Create</button>
      </form>

      {/* ✅ LIST */}
      <div className="border rounded-3xl bg-white overflow-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left border-b">
              <th className="p-3">Name</th>
              <th className="p-3">Email</th>
              <th className="p-3">Role</th>
              <th className="p-3">Wallet (₹)</th>
              <th className="p-3">RTO</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td className="p-4" colSpan="6">Loading...</td>
              </tr>
            ) : null}

            {!loading && items.length === 0 ? (
              <tr>
                <td className="p-4" colSpan="6">No users found.</td>
              </tr>
            ) : null}

            {items.map((u) => (
              <tr key={u._id} className="border-b">
                <td className="p-3">{u.username}</td>
                <td className="p-3">{u.email}</td>
                <td className="p-3">{u.role}</td>
                <td className="p-3">₹{u.walletBalance ?? 0}</td>
                <td className="p-3">{u.rtoCount ?? 0}</td>
                <td className="p-3">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => startEdit(u)} className="px-3 py-1 rounded-xl border font-bold">
                      Edit
                    </button>
                    <button onClick={() => removeUser(u._id)} className="px-3 py-1 rounded-xl border font-bold">
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ✅ EDIT */}
      {editing ? (
        <div className="border rounded-3xl p-4 bg-white space-y-3">
          <div className="flex items-center justify-between">
            <div className="font-black">Edit User</div>
            <button className="font-bold" onClick={() => setEditing(null)}>✕</button>
          </div>

          <div className="grid md:grid-cols-2 gap-3">
            <div>
              <div className="text-xs font-bold mb-1">Name</div>
              <input
                className="border rounded-2xl px-3 py-2 w-full"
                value={editing.username}
                onChange={(e) => setEditing((s) => ({ ...s, username: e.target.value }))}
              />
            </div>

            <div>
              <div className="text-xs font-bold mb-1">Role</div>
              <select
                className="border rounded-2xl px-3 py-2 w-full"
                value={editing.role}
                onChange={(e) => setEditing((s) => ({ ...s, role: e.target.value }))}
              >
                <option value="customer">customer</option>
                <option value="admin">admin</option>
              </select>
            </div>

            <div>
              <div className="text-xs font-bold mb-1">Wallet Balance (₹)</div>
              <input
                type="number"
                className="border rounded-2xl px-3 py-2 w-full"
                value={editing.walletBalance}
                onChange={(e) => setEditing((s) => ({ ...s, walletBalance: e.target.value }))}
              />
            </div>

            <div>
              <div className="text-xs font-bold mb-1">RTO Count</div>
              <input
                type="number"
                className="border rounded-2xl px-3 py-2 w-full"
                value={editing.rtoCount}
                onChange={(e) => setEditing((s) => ({ ...s, rtoCount: e.target.value }))}
              />
            </div>

            <div className="md:col-span-2">
              <div className="text-xs font-bold mb-1">Reset Password (optional)</div>
              <input
                className="border rounded-2xl px-3 py-2 w-full"
                value={pw}
                onChange={(e) => setPw(e.target.value)}
                placeholder="Leave blank to keep same"
              />
            </div>
          </div>

          <div className="flex gap-2">
            <button onClick={saveEdit} className="px-4 py-2 rounded-2xl bg-ink text-white font-bold">
              Save
            </button>
            <button onClick={() => setEditing(null)} className="px-4 py-2 rounded-2xl border font-bold">
              Cancel
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
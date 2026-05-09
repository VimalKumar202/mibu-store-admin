import React, { useEffect, useMemo, useState } from "react";
import { Link, useOutletContext, useNavigate } from "react-router-dom";
import { api } from "../services/admin.api.js";

export default function Products() {
  const { token } = useOutletContext();
  const nav = useNavigate();

  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");

  async function load() {
    try {
      setErr("");
      const data = await api("/products/_admin/all", { token });
      setItems(data);
    } catch (e) {
      setErr(e.message);
    }
  }

  useEffect(() => {
    load();
  }, [token]);

  async function del(id) {
    if (!confirm("Delete product?")) return;
    try {
      await api(`/products/_admin/${id}`, { method: "DELETE", token });
      load();
    } catch (e) {
      alert(e.message);
    }
  }

  // ✅ Client-side filtering
  const filtered = useMemo(() => {
    if (!q.trim()) return items;
    return items.filter((p) =>
      p.title.toLowerCase().includes(q.toLowerCase())
    );
  }, [items, q]);

  return (
    <div>
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-xl font-black">Products</h2>
          <p className="text-muted text-sm mt-1">
            Create, update and manage inventory.
          </p>
        </div>

        <div className="flex gap-3">
          {/* ✅ SEARCH BAR */}
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search product..."
            className="px-4 py-3 rounded-2xl border w-64"
          />

          <Link
            to="/admin/products/new"
            className="px-4 py-3 rounded-2xl bg-ink text-white font-bold"
          >
            + Add Product
          </Link>
        </div>
      </div>

      {err ? <div className="mt-4 text-red-600">{err}</div> : null}

      <div className="mt-6 rounded-3xl border overflow-hidden">
        <div className="grid grid-cols-12 gap-2 bg-soft border-b p-4 text-xs font-bold text-muted">
          <div className="col-span-5">Title</div>
          <div className="col-span-2">Main</div>
          <div className="col-span-2">Sub</div>
          <div className="col-span-1">Price</div>
          <div className="col-span-2 text-right">Action</div>
        </div>

        {filtered.map((p) => (
          <div
            key={p._id}
            className="grid grid-cols-12 gap-2 p-4 border-b last:border-b-0 items-center text-sm"
          >
            <div className="col-span-5 font-bold">{p.title}</div>
            <div className="col-span-2 text-muted">{p.mainCategory}</div>
            <div className="col-span-2 text-muted">{p.subCategory}</div>
            <div className="col-span-1 font-bold">
              ₹{Number(p.price).toLocaleString("en-IN")}
            </div>

            <div className="col-span-2 text-right">
              <div className="flex justify-end gap-3">
                <button
                  onClick={() => nav(`/admin/products/${p._id}/edit`)}
                  className="text-blue-600 font-bold hover:underline"
                >
                  Edit
                </button>

                <button
                  onClick={() => del(p._id)}
                  className="text-red-600 font-bold hover:underline"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}

        {!filtered.length && !err ? (
          <div className="p-6 text-muted">
            No products found.
          </div>
        ) : null}
      </div>
    </div>
  );
}
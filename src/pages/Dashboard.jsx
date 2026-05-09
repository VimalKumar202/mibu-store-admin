import React, { useEffect, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { api } from "../services/admin.api.js";
import StatsCard from "../components/StatsCard.jsx";

export default function Dashboard() {
  const { token } = useOutletContext();
  const [stats, setStats] = useState({ products: 0, orders: 0, customers: 0, revenue: 0 });
  const [err, setErr] = useState("");

  useEffect(() => {
    api("/admin/stats", { token })
      .then(setStats)
      .catch(e => setErr(e.message));
  }, [token]);

  return (
    <div>
      <h2 className="text-xl font-black">Dashboard</h2>
      <p className="text-muted text-sm mt-1">Quick overview of your store.</p>

      {err ? <div className="mt-4 text-red-600">{err}</div> : null}

      <div className="mt-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Products" value={stats.products} />
        <StatsCard title="Orders" value={stats.orders} />
        <StatsCard title="Customers" value={stats.customers} />
        <StatsCard title="Revenue" value={`₹${Number(stats.revenue||0).toLocaleString("en-IN")}`} hint="Based on placed+ orders" />
      </div>

      <div className="mt-8 rounded-3xl border p-6">
        <div className="font-black">Next steps</div>
        <ul className="mt-3 text-sm text-muted list-disc pl-5 space-y-1">
          <li>Add 5–10 products (T-shirts, polos, shorts) with variants.</li>
          <li>Upload real product images (Cloudinary can be integrated).</li>
          <li>Enable Razorpay + Shiprocket for production.</li>
        </ul>
      </div>
    </div>
  );
}

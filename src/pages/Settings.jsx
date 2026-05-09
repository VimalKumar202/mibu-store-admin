import React from "react";

export default function Settings() {
  return (
    <div className="rounded-3xl border p-6">
      <h2 className="text-xl font-black">Settings</h2>
      <p className="text-muted text-sm mt-1">Brand + store configuration.</p>

      <div className="mt-6 grid md:grid-cols-2 gap-4">
        <div className="rounded-2xl bg-soft border p-4">
          <div className="font-black">Brand</div>
          <p className="text-sm text-muted mt-2">Update logo, banner, and contact details (can be extended).</p>
        </div>
        <div className="rounded-2xl bg-soft border p-4">
          <div className="font-black">Payments & Shipping</div>
          <p className="text-sm text-muted mt-2">Razorpay + Shiprocket integration can be added for production.</p>
        </div>
      </div>
    </div>
  );
}

import React from "react";
import { NavLink } from "react-router-dom";

const item = ({ isActive }) =>
  "block px-4 py-3 rounded-2xl font-bold " +
  (isActive ? "bg-soft" : "hover:bg-soft");

export default function Sidebar() {
  return (
    <aside className="w-full md:w-64 border rounded-3xl p-3 h-fit">
      <div className="px-3 py-2 flex items-center gap-2">
        <div className="w-9 h-9 rounded-2xl bg-ink text-white grid place-items-center font-black">
          M
        </div>
        <div>
          <div className="font-black leading-tight">MIBU Admin</div>
          <div className="text-xs text-muted -mt-0.5">Manage store</div>
        </div>
      </div>

      <nav className="mt-4 space-y-1">
        <NavLink className={item} to="/admin">Dashboard</NavLink>
        <NavLink className={item} to="/admin/products">Products</NavLink>
        <NavLink className={item} to="/admin/orders">Orders</NavLink>
        <NavLink className={item} to="/admin/users">Users</NavLink>
        <NavLink className={item} to="/admin/settings">Settings</NavLink>
        <NavLink className={item} to="/admin/coupons">Coupons</NavLink>
        <NavLink className={item} to="/admin/campaigns">Campaigns</NavLink>

        {/* NEW SECTION */}
        <NavLink className={item} to="/admin/reels">Reels</NavLink>
      </nav>
    </aside>
  );
}
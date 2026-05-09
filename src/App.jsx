import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, Outlet, useNavigate } from "react-router-dom";
import Login from "./pages/Login.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Products from "./pages/Products.jsx";
import AddProduct from "./pages/AddProduct.jsx";
import Orders from "./pages/Orders.jsx";
import Settings from "./pages/Settings.jsx";
import Sidebar from "./components/Sidebar.jsx";
import Topbar from "./components/Topbar.jsx";
import Coupons from "./pages/Coupons.jsx";
import EditProduct from "./pages/EditProduct.jsx";
import Users from "./pages/Users.jsx";
import Campaigns from "./pages/Campaigns.jsx";
import Reels from "./pages/Reels.jsx";

function AdminLayout() {
  const nav = useNavigate();
  const [token, setToken] = useState(localStorage.getItem("mibu_admin_token") || "");

  useEffect(() => {
    if (!token) nav("/login");
  }, [token, nav]);

  function logout() {
    localStorage.removeItem("mibu_admin_token");
    setToken("");
    nav("/login");
  }

  return (
    <div className="container py-8">
      <Topbar onLogout={logout} />
      <div className="mt-6 grid md:grid-cols-[260px_1fr] gap-6">
        <Sidebar />
        <div className="min-w-0">
          <Outlet context={{ token, setToken }} />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<Products />} />
        <Route path="products/new" element={<AddProduct />} />
        <Route path="products/:id/edit" element={<EditProduct />} />
        <Route path="orders" element={<Orders />} />
        <Route path="users" element={<Users />} />
        <Route path="settings" element={<Settings />} />
        <Route path="campaigns" element={<Campaigns />} />
        <Route path="coupons" element={<Coupons />} />
        <Route path="reels" element={<Reels />} />
      </Route>

      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  );
}
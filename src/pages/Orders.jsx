// admin/src/pages/Orders.jsx
import React, { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { api } from "../services/admin.api.js";
import { InvoiceService } from "../services/invoice.service.js";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

export default function Orders() {
  const { token } = useOutletContext();

  const [items, setItems] = useState([]);
  const [err, setErr] = useState("");
  const [busyId, setBusyId] = useState("");

  // search + filters + sort
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  // Export Date Range
  const [exportFrom, setExportFrom] = useState("");
  const [exportTo, setExportTo] = useState("");
  const [quickRange, setQuickRange] = useState("all");

  async function load() {
    try {
      setErr("");
      const data = await api("/orders/_admin/all", { token });
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setErr(e.message);
    }
  }

  useEffect(() => {
    if (!token) return;
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  async function setStatus(id, status) {
    try {
      setBusyId(id);
      await api(`/orders/_admin/${id}`, {
        method: "PUT",
        token,
        body: { status },
      });
      await load();
    } catch (e) {
      alert(e.message);
    } finally {
      setBusyId("");
    }
  }

  async function setReturnStatus(id, status, adminNote = "") {
    try {
      setBusyId(id);
      await api(`/orders/_admin/${id}/return`, {
        method: "PUT",
        token,
        body: { status, adminNote },
      });
      await load();
    } catch (e) {
      alert(e.message);
    } finally {
      setBusyId("");
    }
  }

  async function confirmCod(id) {
    try {
      setBusyId(id);
      await api(`/orders/_admin/${id}/confirm-cod`, { method: "PUT", token });
      await load();
    } catch (e) {
      alert(e.message);
    } finally {
      setBusyId("");
    }
  }

  async function downloadInvoice(o) {
    try {
      setBusyId(o._id);
      await InvoiceService.downloadPdf(token, o._id);
    } catch (e) {
      alert(e.message || "Invoice download failed");
    } finally {
      setBusyId("");
    }
  }

  function exportOrdersToExcel(list = []) {
    const rows = [];

    for (const o of list) {
      const orderId = o?.orderNo || o?._id || "";
      const invoiceNo = o?.invoiceNo || "";
      const createdAt = o?.createdAt
        ? new Date(o.createdAt).toLocaleString("en-IN")
        : "";
      const status = String(o?.status || "");
      const paymentStatus = String(o?.payment?.status || "");
      const paymentMethod = String(o?.payment?.method || "");

      const walletUsed = Number(o?.payment?.walletUsed || 0);
      const onlinePaid = Number(o?.payment?.onlinePaid || 0);

      const customerEmail = o?.userId?.email || "";
      const customerName = o?.shipping?.fullName || "";
      const phone = o?.shipping?.phone || "";

      const address1 = o?.shipping?.address1 || "";
      const address2 = o?.shipping?.address2 || "";
      const city = o?.shipping?.city || "";
      const state = o?.shipping?.state || "";
      const pincode = o?.shipping?.pincode || "";

      const subtotal = Number(o?.totals?.subtotal || 0);
      const shippingFee = Number(o?.totals?.shippingFee || 0);
      const discount = Number(o?.totals?.discount || 0);

      const gstTotal = Number(o?.totals?.gstTotal || 0);
      const codFee = Number(o?.totals?.codFee || 0);

      const grandTotal = Number(o?.totals?.grandTotal || 0);

      const couponCode = o?.coupon?.code || "";
      const couponValue = o?.coupon?.value || "";

      const deliveredAt = o?.deliveredAt
        ? new Date(o.deliveredAt).toLocaleString("en-IN")
        : "";
      const returnStatus = String(o?.return?.status || "none");
      const returnType = String(o?.return?.type || "");
      const issueType = String(o?.return?.issueType || "");
      const returnReason = String(o?.return?.reason || "");
      const refundMethod = String(o?.return?.refundMethod || "");
      const reverseFee = Number(o?.return?.reverseFee || 0);

      const orderItems = Array.isArray(o?.items) ? o.items : [];

      if (orderItems.length === 0) {
        rows.push({
          OrderNo: orderId,
          InvoiceNo: invoiceNo,
          CreatedAt: createdAt,
          DeliveredAt: deliveredAt,

          Status: status,
          PaymentStatus: paymentStatus,
          PaymentMethod: paymentMethod,
          WalletUsed: walletUsed,
          OnlinePaid: onlinePaid,

          CustomerEmail: customerEmail,
          CustomerName: customerName,
          Phone: phone,

          Address1: address1,
          Address2: address2,
          City: city,
          State: state,
          Pincode: pincode,

          CouponCode: couponCode,
          CouponValue: couponValue,

          ReturnStatus: returnStatus,
          ReturnType: returnType,
          IssueType: issueType,
          ReturnReason: returnReason,
          RefundMethod: refundMethod,
          ReverseFee: reverseFee,

          ItemTitle: "",
          Color: "",
          Size: "",
          Qty: "",
          UnitPrice: "",
          HSN: "",
          GSTRate: "",

          Subtotal: subtotal,
          ShippingFee: shippingFee,
          Discount: discount,
          GSTTotal: gstTotal,
          CODFee: codFee,
          GrandTotal: grandTotal,
        });
        continue;
      }

      for (const it of orderItems) {
        rows.push({
          OrderNo: orderId,
          InvoiceNo: invoiceNo,
          CreatedAt: createdAt,
          DeliveredAt: deliveredAt,

          Status: status,
          PaymentStatus: paymentStatus,
          PaymentMethod: paymentMethod,
          WalletUsed: walletUsed,
          OnlinePaid: onlinePaid,

          CustomerEmail: customerEmail,
          CustomerName: customerName,
          Phone: phone,

          Address1: address1,
          Address2: address2,
          City: city,
          State: state,
          Pincode: pincode,

          CouponCode: couponCode,
          CouponValue: couponValue,

          ReturnStatus: returnStatus,
          ReturnType: returnType,
          IssueType: issueType,
          ReturnReason: returnReason,
          RefundMethod: refundMethod,
          ReverseFee: reverseFee,

          ItemTitle: it?.title || "",
          Color: it?.color || "",
          Size: it?.size || "",
          Qty: Number(it?.qty || 0),
          UnitPrice: Number(it?.price || 0),
          HSN: it?.hsn || "",
          GSTRate: Number(it?.gstRate || 0),

          Subtotal: subtotal,
          ShippingFee: shippingFee,
          Discount: discount,
          GSTTotal: gstTotal,
          CODFee: codFee,
          GrandTotal: grandTotal,
        });
      }
    }

    const totalOrders = list.length;
    const revenueAll = list.reduce(
      (sum, o) => sum + Number(o?.totals?.grandTotal || 0),
      0,
    );

    const statusCount = {};
    for (const o of list) {
      const st = String(o?.status || "unknown").toLowerCase();
      statusCount[st] = (statusCount[st] || 0) + 1;
    }

    const returnCount = {};
    for (const o of list) {
      const rs = String(o?.return?.status || "none").toLowerCase();
      returnCount[rs] = (returnCount[rs] || 0) + 1;
    }

    const summaryRows = [
      { Metric: "Export Date", Value: new Date().toLocaleString("en-IN") },
      { Metric: "Total Orders", Value: totalOrders },
      { Metric: "Revenue (All)", Value: revenueAll },
      { Metric: "— Status Breakdown —", Value: "" },
      ...Object.keys(statusCount)
        .sort()
        .map((k) => ({ Metric: `Status: ${k}`, Value: statusCount[k] })),
      { Metric: "— Return Breakdown —", Value: "" },
      ...Object.keys(returnCount)
        .sort()
        .map((k) => ({ Metric: `Return: ${k}`, Value: returnCount[k] })),
    ];

    const wb = XLSX.utils.book_new();
    const wsSummary = XLSX.utils.json_to_sheet(summaryRows);
    wsSummary["!cols"] = [{ wch: 28 }, { wch: 22 }];
    XLSX.utils.book_append_sheet(wb, wsSummary, "Summary");

    const wsOrders = XLSX.utils.json_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, wsOrders, "Orders");

    const fileName = `MIBU_Orders_${new Date().toISOString().slice(0, 10)}.xlsx`;
    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([wbout], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

    saveAs(blob, fileName);
  }

  const filtered = useMemo(() => {
    const s = (q || "").trim().toLowerCase();
    let out = [...items];

    if (statusFilter !== "all") {
      out = out.filter(
        (o) => String(o?.status || "").toLowerCase() === statusFilter,
      );
    }

    if (paymentFilter !== "all") {
      out = out.filter(
        (o) => String(o?.payment?.status || "").toLowerCase() === paymentFilter,
      );
    }

    if (s) {
      out = out.filter((o) => {
        const fields = [
          o?.orderNo,
          o?._id,
          o?.invoiceNo,
          o?.status,
          o?.payment?.status,
          o?.payment?.method,
          o?.userId?.email,
          o?.shipping?.fullName,
          o?.shipping?.phone,
          o?.shipping?.city,
          o?.shipping?.state,
          o?.shipping?.pincode,
          o?.return?.status,
          o?.return?.reason,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        return fields.includes(s);
      });
    }

    out.sort((a, b) => {
      const aDate = new Date(a?.createdAt || 0).getTime();
      const bDate = new Date(b?.createdAt || 0).getTime();
      const aAmt = Number(a?.totals?.grandTotal || 0);
      const bAmt = Number(b?.totals?.grandTotal || 0);

      if (sortBy === "newest") return bDate - aDate;
      if (sortBy === "oldest") return aDate - bDate;
      if (sortBy === "amountHigh") return bAmt - aAmt;
      if (sortBy === "amountLow") return aAmt - bAmt;
      return 0;
    });

    return out;
  }, [items, q, statusFilter, paymentFilter, sortBy]);

  const paymentOptions = useMemo(() => {
    const set = new Set(
      items
        .map((o) => String(o?.payment?.status || "").toLowerCase())
        .filter(Boolean),
    );
    const arr = Array.from(set);
    return arr.length ? arr : ["pending", "prepaid"];
  }, [items]);

  function toDateInputValue(d) {
    const dt = new Date(d);
    const yyyy = dt.getFullYear();
    const mm = String(dt.getMonth() + 1).padStart(2, "0");
    const dd = String(dt.getDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
  }

  function applyQuickRange(value) {
    setQuickRange(value);

    if (value === "all") {
      setExportFrom("");
      setExportTo("");
      return;
    }

    const now = new Date();
    const end = toDateInputValue(now);

    let days = 30;
    if (value === "7d") days = 7;
    if (value === "30d") days = 30;
    if (value === "90d") days = 90;

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    setExportFrom(toDateInputValue(startDate));
    setExportTo(end);
  }

  const exportList = useMemo(() => {
    if (!exportFrom && !exportTo) return filtered;

    const fromTime = exportFrom
      ? new Date(`${exportFrom}T00:00:00`).getTime()
      : null;
    const toTime = exportTo ? new Date(`${exportTo}T23:59:59`).getTime() : null;

    return filtered.filter((o) => {
      const t = new Date(o?.createdAt || 0).getTime();
      if (fromTime && t < fromTime) return false;
      if (toTime && t > toTime) return false;
      return true;
    });
  }, [filtered, exportFrom, exportTo]);

  const countLabel = `Showing ${filtered.length} of ${items.length}`;

  const pill = (active) =>
    "px-3 py-2 rounded-full border text-xs font-black uppercase tracking-wider transition " +
    (active ? "bg-ink text-white border-ink" : "bg-white hover:bg-soft");

  const badge = (tone = "default") => {
    const base =
      "inline-flex items-center rounded-full border px-3 py-1 text-xs font-black";
    if (tone === "ok")
      return `${base} border-green-200 bg-green-50 text-green-700`;
    if (tone === "warn")
      return `${base} border-amber-200 bg-amber-50 text-amber-700`;
    if (tone === "bad") return `${base} border-red-200 bg-red-50 text-red-700`;
    return `${base} border-slate-200 bg-white text-ink`;
  };

  const toneForStatus = (s) => {
    const st = String(s || "").toLowerCase();
    if (["delivered", "refunded"].includes(st)) return "ok";
    if (["return_requested", "return_approved", "return_pickup"].includes(st))
      return "warn";
    if (["cancelled", "rejected"].includes(st)) return "bad";
    return "default";
  };

  return (
    <div className="p-4 md:p-6">
      {/* TOP HEADER */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <div className="text-xs font-black text-muted uppercase tracking-widest">
            Admin
          </div>
          <h2 className="mt-2 text-2xl md:text-3xl font-black">Orders</h2>
          <p className="text-muted text-sm mt-1">
            Manage orders, returns and download invoices.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="text-xs text-muted">{countLabel}</div>
          <button
            onClick={() => exportOrdersToExcel(exportList)}
            className="px-4 py-2 rounded-2xl border font-black text-sm hover:bg-soft"
          >
            Export Excel
          </button>
        </div>
      </div>

      {/* FILTER BAR */}
      <div className="mt-5 rounded-3xl border bg-white p-4 md:p-5">
        <div className="grid gap-3 md:grid-cols-12">
          {/* Search */}
          <div className="md:col-span-5">
            <div className="text-[11px] font-black uppercase tracking-widest text-muted">
              Search
            </div>
            <div className="mt-2 flex gap-2">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Order, invoice, email, phone, return reason..."
                className="w-full px-4 py-3 rounded-2xl border outline-none focus:ring-2 focus:ring-black/10"
              />
              {q ? (
                <button
                  type="button"
                  onClick={() => setQ("")}
                  className="px-4 py-3 rounded-2xl border font-black hover:bg-soft"
                >
                  Clear
                </button>
              ) : null}
            </div>
          </div>

          {/* Status */}
          <div className="md:col-span-2">
            <div className="text-[11px] font-black uppercase tracking-widest text-muted">
              Status
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-2xl border bg-white outline-none"
            >
              <option value="all">All</option>
              <option value="pending_confirmation">Pending Confirmation</option>
              <option value="placed">Placed</option>
              <option value="packed">Packed</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
              <option value="cancelled">Cancelled</option>
              <option value="return_requested">Return Requested</option>
              <option value="return_approved">Return Approved</option>
              <option value="return_pickup">Return Pickup</option>
              <option value="returned">Returned</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          {/* Payment */}
          <div className="md:col-span-2">
            <div className="text-[11px] font-black uppercase tracking-widest text-muted">
              Payment
            </div>
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-2xl border bg-white outline-none"
            >
              <option value="all">All</option>
              {paymentOptions.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-3">
            <div className="text-[11px] font-black uppercase tracking-widest text-muted">
              Sort
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-2xl border bg-white outline-none"
            >
              <option value="newest">Newest first</option>
              <option value="oldest">Oldest first</option>
              <option value="amountHigh">Amount: High → Low</option>
              <option value="amountLow">Amount: Low → High</option>
            </select>
          </div>

          {/* Date / Export Range */}
          <div className="md:col-span-12 mt-1">
            <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3">
              <div className="text-xs text-muted">
                {exportFrom || exportTo ? (
                  <>
                    Exporting{" "}
                    <span className="font-black text-ink">
                      {exportList.length}
                    </span>{" "}
                    orders
                    {" • "}
                    Range:{" "}
                    <span className="font-black text-ink">
                      {exportFrom || "—"} to {exportTo || "—"}
                    </span>
                  </>
                ) : (
                  <span>Export range: All</span>
                )}
              </div>

              <div className="flex flex-wrap items-end gap-2">
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-muted">
                    Range
                  </div>
                  <select
                    value={quickRange}
                    onChange={(e) => applyQuickRange(e.target.value)}
                    className="mt-1 px-3 py-2 rounded-2xl border bg-white outline-none text-sm"
                  >
                    <option value="all">All</option>
                    <option value="7d">Last 7 days</option>
                    <option value="30d">Last 30 days</option>
                    <option value="90d">Last 90 days</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>

                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-muted">
                    From
                  </div>
                  <input
                    type="date"
                    value={exportFrom}
                    onChange={(e) => {
                      setQuickRange("custom");
                      setExportFrom(e.target.value);
                    }}
                    className="mt-1 px-3 py-2 rounded-2xl border bg-white outline-none text-sm"
                  />
                </div>

                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-muted">
                    To
                  </div>
                  <input
                    type="date"
                    value={exportTo}
                    onChange={(e) => {
                      setQuickRange("custom");
                      setExportTo(e.target.value);
                    }}
                    className="mt-1 px-3 py-2 rounded-2xl border bg-white outline-none text-sm"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => exportOrdersToExcel(exportList)}
                  className="px-4 py-3 rounded-2xl border font-black text-sm hover:bg-soft"
                >
                  Export Excel
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {err ? (
        <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {err}
        </div>
      ) : null}

      {/* ORDER LIST */}
      <div className="mt-6 space-y-4">
        {filtered.map((o) => {
          const returnStatus = String(
            o?.return?.status || "none",
          ).toLowerCase();
          const hasReturn = returnStatus !== "none" && returnStatus !== "";

          const payStatus = String(
            o?.payment?.status || "pending",
          ).toLowerCase();
          const payMethod = String(o?.payment?.method || "").toUpperCase();

          const walletUsed = Number(o?.payment?.walletUsed || 0);
          const onlinePaid = Number(o?.payment?.onlinePaid || 0);

          const orderNoLabel = o.orderNo || o._id.slice(-6).toUpperCase();
          const createdAt = o?.createdAt
            ? new Date(o.createdAt).toLocaleString("en-IN")
            : "-";
          const deliveredAt = o?.deliveredAt
            ? new Date(o.deliveredAt).toLocaleDateString("en-IN")
            : "";

          const total = Number(o?.totals?.grandTotal || 0);

          return (
            <div
              key={o._id}
              className="rounded-[28px] border bg-white shadow-sm overflow-hidden"
            >
              {/* CARD HEADER STRIP */}
              <div className="p-5 md:p-6 border-b bg-white">
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <div className="text-lg font-black text-ink">
                        Order #{orderNoLabel}
                      </div>

                      <span className={badge(toneForStatus(o.status))}>
                        {String(o.status || "").replaceAll("_", " ")}
                      </span>

                      <span className={badge(toneForStatus(payStatus))}>
                        Pay: {payStatus}
                      </span>

                      {payMethod ? (
                        <span className={badge()}>{payMethod}</span>
                      ) : null}
                    </div>

                    <div className="mt-2 text-sm text-muted">
                      <span className="font-bold text-ink">Invoice:</span>{" "}
                      {o.invoiceNo || "-"}
                      {" • "}
                      <span className="font-bold text-ink">Created:</span>{" "}
                      {createdAt}
                      {deliveredAt ? (
                        <>
                          {" • "}
                          <span className="font-bold text-green-700">
                            Delivered:
                          </span>{" "}
                          <span className="font-bold text-green-700">
                            {deliveredAt}
                          </span>
                        </>
                      ) : null}
                    </div>

                    <div className="mt-2 text-sm text-muted truncate">
                      <span className="font-bold text-ink">Customer:</span>{" "}
                      {o?.shipping?.fullName || "-"}{" "}
                      <span className="text-muted">
                        ({o?.userId?.email || "-"})
                      </span>
                    </div>

                    <div className="mt-1 text-xs text-muted">
                      {o.shipping?.city}, {o.shipping?.state} •{" "}
                      {o.shipping?.pincode}
                      {o.shipping?.phone ? <> • {o.shipping.phone}</> : null}
                    </div>

                    <div className="mt-2 text-xs text-muted">
                      {walletUsed > 0 ? (
                        <>
                          Wallet:{" "}
                          <span className="font-black text-ink">
                            ₹{walletUsed.toLocaleString("en-IN")}
                          </span>
                        </>
                      ) : null}
                      {walletUsed > 0 && onlinePaid > 0 ? " • " : null}
                      {onlinePaid > 0 ? (
                        <>
                          Online:{" "}
                          <span className="font-black text-ink">
                            ₹{onlinePaid.toLocaleString("en-IN")}
                          </span>
                        </>
                      ) : null}
                    </div>
                  </div>

                  {/* TOTAL + ACTIONS */}
                  <div className="flex flex-col items-stretch lg:items-end gap-2">
                    <div className="text-right">
                      <div className="text-xs text-muted">Order Total</div>
                      <div className="text-2xl font-black text-ink">
                        ₹{total.toLocaleString("en-IN")}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 justify-start lg:justify-end">
                      <button
                        onClick={() => downloadInvoice(o)}
                        disabled={busyId === o._id}
                        className="px-4 py-2 rounded-2xl border font-black text-sm hover:bg-soft disabled:opacity-60"
                      >
                        {busyId === o._id ? "Preparing..." : "Invoice PDF"}
                      </button>

                      {payMethod === "COD" &&
                      String(o.status || "").toLowerCase() ===
                        "pending_confirmation" ? (
                        <button
                          onClick={() => confirmCod(o._id)}
                          disabled={busyId === o._id}
                          className="px-4 py-2 rounded-2xl border font-black text-sm hover:bg-soft disabled:opacity-60"
                        >
                          {busyId === o._id ? "..." : "Confirm COD"}
                        </button>
                      ) : null}
                    </div>
                  </div>
                </div>

                {/* STATUS QUICK ACTION PILLS */}
                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    "placed",
                    "packed",
                    "shipped",
                    "delivered",
                    "cancelled",
                  ].map((s) => (
                    <button
                      key={s}
                      onClick={() => setStatus(o._id, s)}
                      disabled={busyId === o._id}
                      className={pill(String(o.status).toLowerCase() === s)}
                      title="Update order status"
                    >
                      {busyId === o._id && String(o.status).toLowerCase() === s
                        ? "..."
                        : s}
                    </button>
                  ))}
                </div>
              </div>

              {/* BODY GRID */}
              <div className="p-5 md:p-6 grid gap-4 lg:grid-cols-12">
                {/* SHIPPING */}
                <div className="lg:col-span-4 rounded-3xl border bg-soft p-4">
                  <div className="text-[11px] font-black uppercase tracking-widest text-muted">
                    Shipping
                  </div>
                  <div className="mt-2 text-sm leading-relaxed">
                    <div className="font-black text-ink">
                      {o.shipping?.fullName || "-"}
                    </div>
                    <div className="text-muted">{o.shipping?.phone || "-"}</div>
                    <div className="mt-2 text-muted">
                      {o.shipping?.address1}
                      {o.shipping?.address2 ? `, ${o.shipping.address2}` : ""}
                      <br />
                      {o.shipping?.city}, {o.shipping?.state} -{" "}
                      {o.shipping?.pincode}
                    </div>
                  </div>
                </div>

                {/* ITEMS */}
                <div className="lg:col-span-8">
                  <div className="flex items-center justify-between">
                    <div className="text-[11px] font-black uppercase tracking-widest text-muted">
                      Items
                    </div>
                    <div className="text-xs text-muted">
                      {Array.isArray(o.items) ? o.items.length : 0} item(s)
                    </div>
                  </div>

                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    {(o.items || []).slice(0, 6).map((it, idx) => (
                      <div
                        key={idx}
                        className="flex gap-3 rounded-3xl border bg-white p-3"
                      >
                        <div className="w-16 h-16 rounded-2xl overflow-hidden border bg-soft flex-shrink-0">
                          <img
                            src={it.image || "https://via.placeholder.com/160"}
                            alt={it.title}
                            className="w-full h-full object-cover"
                            loading="lazy"
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="font-black text-ink leading-snug line-clamp-2">
                            {it.title}
                          </div>
                          <div className="text-xs text-muted mt-1">
                            {it.color ? (
                              <>
                                Color:{" "}
                                <span className="font-bold text-ink">
                                  {it.color}
                                </span>
                              </>
                            ) : null}
                            {it.color && it.size ? " • " : null}
                            {it.size ? (
                              <>
                                Size:{" "}
                                <span className="font-bold text-ink">
                                  {it.size}
                                </span>
                              </>
                            ) : null}
                            {it.color || it.size ? " • " : null}
                            Qty:{" "}
                            <span className="font-bold text-ink">{it.qty}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-[10px] text-muted uppercase tracking-widest">
                            Price
                          </div>
                          <div className="font-black text-ink">
                            ₹{Number(it.price || 0).toLocaleString("en-IN")}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* RETURN */}
                {hasReturn ? (
                  <div className="lg:col-span-12 rounded-3xl border bg-white p-4 md:p-5">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-[11px] font-black uppercase tracking-widest text-muted">
                          Return / Exchange
                        </div>

                        <div className="mt-2 flex flex-wrap gap-2 items-center">
                          <span
                            className={badge(toneForStatus(o.return?.status))}
                          >
                            {String(o.return?.status || "none")}
                          </span>

                          <span className={badge()}>
                            Type: {String(o.return?.type || "-")}
                          </span>

                          <span className={badge()}>
                            Issue: {String(o.return?.issueType || "-")}
                          </span>

                          <span className={badge()}>
                            Refund: {String(o.return?.refundMethod || "-")}
                          </span>

                          <span className={badge("warn")}>
                            Reverse Fee: ₹{Number(o.return?.reverseFee || 0)}
                          </span>
                        </div>

                        {o.return?.requestedAt ? (
                          <div className="mt-2 text-xs text-muted">
                            Requested:{" "}
                            {new Date(o.return.requestedAt).toLocaleString(
                              "en-IN",
                            )}
                          </div>
                        ) : null}

                        {o.return?.reason ? (
                          <div className="mt-3 text-sm">
                            <div className="font-black text-ink">
                              Customer reason
                            </div>
                            <div className="text-muted mt-1">
                              {o.return.reason}
                            </div>
                          </div>
                        ) : null}

                        {o.return?.adminNote ? (
                          <div className="mt-3 text-sm">
                            <div className="font-black text-ink">
                              Admin note
                            </div>
                            <div className="text-muted mt-1">
                              {o.return.adminNote}
                            </div>
                          </div>
                        ) : null}
                      </div>

                      <div className="flex flex-wrap gap-2 md:justify-end">
                        <button
                          className="px-4 py-2 rounded-2xl border font-black text-sm hover:bg-soft"
                          onClick={() => {
                            const note =
                              prompt("Admin note (optional):", "") || "";
                            setReturnStatus(o._id, "approved", note);
                          }}
                          disabled={busyId === o._id}
                        >
                          Approve
                        </button>

                        <button
                          className="px-4 py-2 rounded-2xl border font-black text-sm text-red-700 hover:bg-red-50 hover:border-red-200"
                          onClick={() => {
                            const note =
                              prompt("Reason for rejection:", "") || "";
                            setReturnStatus(o._id, "rejected", note);
                          }}
                          disabled={busyId === o._id}
                        >
                          Reject
                        </button>

                        <button
                          className="px-4 py-2 rounded-2xl border font-black text-sm hover:bg-soft"
                          onClick={() => setReturnStatus(o._id, "picked")}
                          disabled={busyId === o._id}
                        >
                          Picked
                        </button>

                        <button
                          className="px-4 py-2 rounded-2xl border font-black text-sm hover:bg-soft"
                          onClick={() => setReturnStatus(o._id, "returned")}
                          disabled={busyId === o._id}
                        >
                          Returned
                        </button>

                        <button
                          className="px-4 py-2 rounded-2xl border font-black text-sm text-green-700 hover:bg-green-50 hover:border-green-200"
                          onClick={() => setReturnStatus(o._id, "refunded")}
                          disabled={busyId === o._id}
                        >
                          Refunded
                        </button>
                      </div>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}

        {!filtered.length && !err ? (
          <div className="rounded-3xl border bg-white p-10 text-muted">
            No orders found.
          </div>
        ) : null}
      </div>
    </div>
  );
}

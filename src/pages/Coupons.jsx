import React, { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { api } from "../services/admin.api.js";

const INITIAL_FORM = {
  code: "",
  couponCategory: "NORMAL",
  type: "PERCENT",
  value: 10,
  minCart: 0,
  maxDiscount: 0,
  source: "general",
  ownerName: "",
  ownerHandle: "",
  eventName: "",
  description: "",
  maxUsage: 0,
  perUserLimit: 0,
  startsAt: "",
  expiresAt: "",
  autoApply: false,
  firstOrderOnly: false,
  priority: 1,
  active: true,
};

export default function Coupons() {
  const { token } = useOutletContext();

  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const [editingId, setEditingId] = useState("");
  const [form, setForm] = useState(INITIAL_FORM);

  function setField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function load() {
    try {
      setErr("");
      setLoading(true);
      const data = await api("/coupons/_admin", { token });
      setList(Array.isArray(data) ? data : []);
    } catch (e) {
      setErr(e.message || "Failed to load coupons");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function resetForm() {
    setEditingId("");
    setForm(INITIAL_FORM);
  }

  function makePayload() {
    return {
      ...form,
      code: String(form.code || "").trim().toUpperCase(),
      type: String(form.type || "PERCENT").toUpperCase(),
      couponCategory: String(form.couponCategory || "NORMAL").toUpperCase(),
      value: Number(form.value || 0),
      minCart: Number(form.minCart || 0),
      maxDiscount: Number(form.maxDiscount || 0),
      maxUsage: Number(form.maxUsage || 0),
      perUserLimit: Number(form.perUserLimit || 0),
      priority: Number(form.priority || 1),
      startsAt: form.startsAt ? new Date(form.startsAt).toISOString() : null,
      expiresAt: form.expiresAt ? new Date(form.expiresAt).toISOString() : null,
      active: Boolean(form.active),
      autoApply: Boolean(form.autoApply),
      firstOrderOnly: Boolean(form.firstOrderOnly),
    };
  }

  async function submitCoupon(e) {
    e.preventDefault();
    try {
      setErr("");
      setSaving(true);

      const payload = makePayload();

      if (editingId) {
        await api(`/coupons/_admin/${editingId}`, {
          method: "PUT",
          token,
          body: payload,
        });
      } else {
        await api("/coupons/_admin", {
          method: "POST",
          token,
          body: payload,
        });
      }

      resetForm();
      await load();
    } catch (e) {
      setErr(e.message || "Failed to save coupon");
    } finally {
      setSaving(false);
    }
  }

  function startEdit(coupon) {
    setEditingId(coupon._id);
    setForm({
      code: coupon.code || "",
      couponCategory: coupon.couponCategory || "NORMAL",
      type: coupon.type || "PERCENT",
      value: Number(coupon.value || 0),
      minCart: Number(coupon.minCart || 0),
      maxDiscount: Number(coupon.maxDiscount || 0),
      source: coupon.source || "general",
      ownerName: coupon.ownerName || "",
      ownerHandle: coupon.ownerHandle || "",
      eventName: coupon.eventName || "",
      description: coupon.description || "",
      maxUsage: Number(coupon.maxUsage || 0),
      perUserLimit: Number(coupon.perUserLimit || 0),
      startsAt: coupon.startsAt ? new Date(coupon.startsAt).toISOString().slice(0, 10) : "",
      expiresAt: coupon.expiresAt ? new Date(coupon.expiresAt).toISOString().slice(0, 10) : "",
      autoApply: Boolean(coupon.autoApply),
      firstOrderOnly: Boolean(coupon.firstOrderOnly),
      priority: Number(coupon.priority || 1),
      active: Boolean(coupon.active),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function toggleActive(id, active) {
    try {
      setErr("");
      const updated = await api(`/coupons/_admin/${id}`, {
        method: "PATCH",
        token,
        body: { active },
      });
      setList((prev) => prev.map((c) => (c._id === id ? updated : c)));
    } catch (e) {
      setErr(e.message || "Failed to update coupon");
    }
  }

  async function removeCoupon(id) {
    if (!window.confirm("Delete this coupon?")) return;
    try {
      setErr("");
      await api(`/coupons/_admin/${id}`, { method: "DELETE", token });
      setList((prev) => prev.filter((c) => c._id !== id));
      if (editingId === id) resetForm();
    } catch (e) {
      setErr(e.message || "Failed to delete coupon");
    }
  }

  const helperText = useMemo(() => {
    if (form.couponCategory === "SALE") {
      return "Best for festive, launch, event and campaign offers.";
    }
    if (form.couponCategory === "INFLUENCER") {
      return "Best for creators, ambassadors and referral tracking.";
    }
    return "Best for welcome, regular and general customer discounts.";
  }, [form.couponCategory]);

  return (
    <div className="space-y-6">
      <div className="rounded-3xl border p-6 bg-white">
        <h2 className="text-xl font-black">Coupons</h2>
        <p className="text-muted text-sm mt-1">
          Manage normal, influencer and sale/event coupons from one place.
        </p>

        <form onSubmit={submitCoupon} className="mt-6 grid lg:grid-cols-3 gap-4">
          <div>
            <div className="text-sm font-bold">Coupon Code</div>
            <input
              value={form.code}
              onChange={(e) => setField("code", e.target.value)}
              placeholder="WELCOME10 / VIMAL15 / DIWALI25"
              className="mt-2 w-full px-4 py-3 rounded-2xl border"
              required
            />
            <div className="mt-2 text-xs text-muted">Auto uppercased on save.</div>
          </div>

          <div>
            <div className="text-sm font-bold">Coupon Category</div>
            <select
              value={form.couponCategory}
              onChange={(e) => setField("couponCategory", e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-2xl border bg-white"
            >
              <option value="NORMAL">NORMAL</option>
              <option value="INFLUENCER">INFLUENCER</option>
              <option value="SALE">SALE / EVENT</option>
            </select>
            <div className="mt-2 text-xs text-muted">{helperText}</div>
          </div>

          <div>
            <div className="text-sm font-bold">Discount Type</div>
            <select
              value={form.type}
              onChange={(e) => setField("type", e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-2xl border bg-white"
            >
              <option value="PERCENT">PERCENT</option>
              <option value="FLAT">FLAT</option>
            </select>
          </div>

          <div>
            <div className="text-sm font-bold">Value</div>
            <input
              type="number"
              value={form.value}
              onChange={(e) => setField("value", e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-2xl border"
              min="1"
              required
            />
            <div className="mt-2 text-xs text-muted">
              PERCENT = % off, FLAT = ₹ off.
            </div>
          </div>

          <div>
            <div className="text-sm font-bold">Min Cart (₹)</div>
            <input
              type="number"
              value={form.minCart}
              onChange={(e) => setField("minCart", e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-2xl border"
              min="0"
            />
          </div>

          <div>
            <div className="text-sm font-bold">Max Discount (0 = unlimited)</div>
            <input
              type="number"
              value={form.maxDiscount}
              onChange={(e) => setField("maxDiscount", e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-2xl border"
              min="0"
            />
          </div>

          <div>
            <div className="text-sm font-bold">Source</div>
            <input
              value={form.source}
              onChange={(e) => setField("source", e.target.value)}
              placeholder="general / instagram / festive / launch"
              className="mt-2 w-full px-4 py-3 rounded-2xl border"
            />
          </div>

          <div>
            <div className="text-sm font-bold">Owner Name</div>
            <input
              value={form.ownerName}
              onChange={(e) => setField("ownerName", e.target.value)}
              placeholder="Vimal"
              className="mt-2 w-full px-4 py-3 rounded-2xl border"
            />
          </div>

          <div>
            <div className="text-sm font-bold">Owner Handle</div>
            <input
              value={form.ownerHandle}
              onChange={(e) => setField("ownerHandle", e.target.value)}
              placeholder="@vimal"
              className="mt-2 w-full px-4 py-3 rounded-2xl border"
            />
          </div>

          <div>
            <div className="text-sm font-bold">Event Name</div>
            <input
              value={form.eventName}
              onChange={(e) => setField("eventName", e.target.value)}
              placeholder="Diwali Sale / Summer Drop"
              className="mt-2 w-full px-4 py-3 rounded-2xl border"
            />
          </div>

          <div className="lg:col-span-2">
            <div className="text-sm font-bold">Description</div>
            <input
              value={form.description}
              onChange={(e) => setField("description", e.target.value)}
              placeholder="Optional internal note for admin"
              className="mt-2 w-full px-4 py-3 rounded-2xl border"
            />
          </div>

          <div>
            <div className="text-sm font-bold">Max Usage (0 = unlimited)</div>
            <input
              type="number"
              value={form.maxUsage}
              onChange={(e) => setField("maxUsage", e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-2xl border"
              min="0"
            />
          </div>

          <div>
            <div className="text-sm font-bold">Per User Limit (0 = unlimited)</div>
            <input
              type="number"
              value={form.perUserLimit}
              onChange={(e) => setField("perUserLimit", e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-2xl border"
              min="0"
            />
          </div>

          <div>
            <div className="text-sm font-bold">Priority</div>
            <input
              type="number"
              value={form.priority}
              onChange={(e) => setField("priority", e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-2xl border"
              min="1"
            />
            <div className="mt-2 text-xs text-muted">Higher priority wins in auto apply.</div>
          </div>

          <div>
            <div className="text-sm font-bold">Start Date (optional)</div>
            <input
              type="date"
              value={form.startsAt}
              onChange={(e) => setField("startsAt", e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-2xl border"
            />
          </div>

          <div>
            <div className="text-sm font-bold">Expiry Date (optional)</div>
            <input
              type="date"
              value={form.expiresAt}
              onChange={(e) => setField("expiresAt", e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-2xl border"
            />
          </div>

          <div className="lg:col-span-3 grid sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-2">
            <label className="text-sm font-bold flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setField("active", e.target.checked)}
              />
              Active
            </label>

            <label className="text-sm font-bold flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.autoApply}
                onChange={(e) => setField("autoApply", e.target.checked)}
              />
              Auto Apply Eligible
            </label>

            <label className="text-sm font-bold flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.firstOrderOnly}
                onChange={(e) => setField("firstOrderOnly", e.target.checked)}
              />
              First Order Only
            </label>
          </div>

          <div className="lg:col-span-3 flex flex-wrap items-center gap-3 mt-2">
            <button
              disabled={saving}
              className="px-6 py-3 rounded-2xl bg-ink text-white font-bold disabled:opacity-60"
            >
              {saving ? "Saving..." : editingId ? "Update Coupon" : "Create Coupon"}
            </button>

            {editingId ? (
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-3 rounded-2xl border font-bold"
              >
                Cancel Edit
              </button>
            ) : null}

            <button
              type="button"
              onClick={load}
              className="px-6 py-3 rounded-2xl border font-bold"
            >
              Refresh
            </button>
          </div>
        </form>

        {err ? <div className="mt-4 text-red-600 text-sm">{err}</div> : null}
      </div>

      <div className="rounded-3xl border p-6 bg-white">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div>
            <div className="text-lg font-black">All Coupons</div>
            <div className="text-xs text-muted mt-1">
              Sale coupons for campaigns, influencer coupons for creators, normal coupons for all users.
            </div>
          </div>
        </div>

        {loading && !list.length ? <div className="mt-4 text-muted">Loading...</div> : null}

        <div className="mt-5 overflow-x-auto">
          <table className="min-w-[1400px] w-full text-sm">
            <thead>
              <tr className="text-left text-muted">
                <th className="py-2">Code</th>
                <th>Category</th>
                <th>Type</th>
                <th>Value</th>
                <th>Min Cart</th>
                <th>Max Discount</th>
                <th>Used / Max</th>
                <th>Owner / Event</th>
                <th>Priority</th>
                <th>Dates</th>
                <th>Flags</th>
                <th>Active</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => (
                <tr key={c._id} className="border-t align-top">
                  <td className="py-3 font-black">{c.code}</td>
                  <td>{c.couponCategory || "NORMAL"}</td>
                  <td>{c.type}</td>
                  <td>{c.type === "PERCENT" ? `${c.value}%` : `₹${c.value}`}</td>
                  <td>₹{c.minCart || 0}</td>
                  <td>{c.maxDiscount ? `₹${c.maxDiscount}` : "∞"}</td>
                  <td>{Number(c.usedCount || 0)} / {c.maxUsage ? c.maxUsage : "∞"}</td>
                  <td>
                    <div className="font-bold">{c.ownerName || c.eventName || "-"}</div>
                    <div className="text-xs text-muted">{c.ownerHandle || c.source || "general"}</div>
                  </td>
                  <td>{c.priority || 1}</td>
                  <td className="text-xs text-muted">
                    <div>Start: {c.startsAt ? new Date(c.startsAt).toLocaleDateString() : "-"}</div>
                    <div>End: {c.expiresAt ? new Date(c.expiresAt).toLocaleDateString() : "-"}</div>
                  </td>
                  <td className="text-xs">
                    <div>{c.autoApply ? "Auto Apply" : "Manual"}</div>
                    <div>{c.firstOrderOnly ? "First Order" : "All Orders"}</div>
                  </td>
                  <td>
                    <span
                      className={
                        "px-2 py-1 rounded-xl text-xs font-bold border " +
                        (c.active ? "bg-soft" : "bg-white")
                      }
                    >
                      {c.active ? "Active" : "Off"}
                    </span>
                  </td>
                  <td className="text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => startEdit(c)}
                        className="px-3 py-2 rounded-2xl border font-bold"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleActive(c._id, !c.active)}
                        className="px-3 py-2 rounded-2xl border font-bold"
                      >
                        {c.active ? "Disable" : "Enable"}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeCoupon(c._id)}
                        className="px-3 py-2 rounded-2xl border font-bold"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

              {!list.length && !loading ? (
                <tr>
                  <td colSpan="13" className="py-6 text-muted">
                    No coupons yet. Create your first one above.
                  </td>
                </tr>
              ) : null}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { api } from "../services/admin.api.js";

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

const emptyForm = {
  name: "",
  title: "",
  subtitle: "",
  offerText: "",
  topBarText: "",
  buttonText: "Shop Now",
  buttonLink: "/shop",
  desktopImage: "",
  mobileImage: "",
  startDate: "",
  endDate: "",
  active: true,
  showTopBar: true,
  showHeroBanner: true,
};

function Input({ className = "", ...props }) {
  return (
    <input
      {...props}
      className={`w-full rounded-2xl border px-4 py-3 outline-none ${className}`}
    />
  );
}

async function uploadToCloudinary(file) {
  if (!CLOUD_NAME || !UPLOAD_PRESET) {
    throw new Error("Cloudinary config missing in admin .env");
  }

  const fd = new FormData();
  fd.append("file", file);
  fd.append("upload_preset", UPLOAD_PRESET);

  const res = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
    {
      method: "POST",
      body: fd,
    }
  );

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.error?.message || "Image upload failed");
  }

  return data.secure_url;
}

export default function Campaigns() {
  const { token } = useOutletContext();

  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingDesktop, setUploadingDesktop] = useState(false);
  const [uploadingMobile, setUploadingMobile] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");

  async function load() {
    try {
      setLoading(true);
      setErr("");
      const data = await api("/campaign/_admin", { token });
      setItems(Array.isArray(data) ? data : []);
    } catch (e) {
      setErr(e.message || "Failed to load campaigns");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function onChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId("");
    setErr("");
    setMsg("");
  }

  function toDateInputValue(value) {
    if (!value) return "";
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return "";
    return d.toISOString().slice(0, 10);
  }

  function onEdit(item) {
    setEditingId(item._id);
    setForm({
      name: item.name || "",
      title: item.title || "",
      subtitle: item.subtitle || "",
      offerText: item.offerText || "",
      topBarText: item.topBarText || "",
      buttonText: item.buttonText || "Shop Now",
      buttonLink: item.buttonLink || "/shop",
      desktopImage: item.desktopImage || "",
      mobileImage: item.mobileImage || "",
      startDate: toDateInputValue(item.startDate),
      endDate: toDateInputValue(item.endDate),
      active: item.active !== false,
      showTopBar: item.showTopBar !== false,
      showHeroBanner: item.showHeroBanner !== false,
    });

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function onDelete(id) {
    if (!window.confirm("Delete this campaign?")) return;

    try {
      setErr("");
      setMsg("");
      await api(`/campaign/_admin/${id}`, {
        method: "DELETE",
        token,
      });
      setMsg("Campaign deleted successfully");
      await load();
      if (editingId === id) resetForm();
    } catch (e) {
      setErr(e.message || "Failed to delete campaign");
    }
  }

  async function onDesktopFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingDesktop(true);
      setErr("");
      setMsg("");
      const secureUrl = await uploadToCloudinary(file);
      setForm((prev) => ({ ...prev, desktopImage: secureUrl }));
      setMsg("Desktop image uploaded successfully");
    } catch (e2) {
      setErr(e2.message || "Desktop image upload failed");
    } finally {
      setUploadingDesktop(false);
      e.target.value = "";
    }
  }

  async function onMobileFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingMobile(true);
      setErr("");
      setMsg("");
      const secureUrl = await uploadToCloudinary(file);
      setForm((prev) => ({ ...prev, mobileImage: secureUrl }));
      setMsg("Mobile image uploaded successfully");
    } catch (e2) {
      setErr(e2.message || "Mobile image upload failed");
    } finally {
      setUploadingMobile(false);
      e.target.value = "";
    }
  }

  async function onSubmit(e) {
    e.preventDefault();

    if (!form.name.trim()) {
      setErr("Campaign name is required");
      return;
    }

    if (!form.startDate || !form.endDate) {
      setErr("Start date and end date are required");
      return;
    }

    if (new Date(form.startDate) > new Date(form.endDate)) {
      setErr("Start date cannot be after end date");
      return;
    }

    try {
      setSaving(true);
      setErr("");
      setMsg("");

      const payload = {
        ...form,
        name: String(form.name || "").trim(),
        title: String(form.title || "").trim(),
        subtitle: String(form.subtitle || "").trim(),
        offerText: String(form.offerText || "").trim(),
        topBarText: String(form.topBarText || "").trim(),
        buttonText: String(form.buttonText || "Shop Now").trim(),
        buttonLink: String(form.buttonLink || "/shop").trim(),
        desktopImage: String(form.desktopImage || "").trim(),
        mobileImage: String(form.mobileImage || "").trim(),
        startDate: new Date(form.startDate).toISOString(),
        endDate: new Date(`${form.endDate}T23:59:59`).toISOString(),
      };

      if (editingId) {
        await api(`/campaign/_admin/${editingId}`, {
          method: "PUT",
          token,
          body: payload,
        });
        setMsg("Campaign updated successfully");
      } else {
        await api("/campaign/_admin", {
          method: "POST",
          token,
          body: payload,
        });
        setMsg("Campaign created successfully");
      }

      resetForm();
      await load();
    } catch (e2) {
      setErr(e2.message || "Failed to save campaign");
    } finally {
      setSaving(false);
    }
  }

  async function quickToggle(item) {
    try {
      setErr("");
      setMsg("");
      await api(`/campaign/_admin/${item._id}`, {
        method: "PUT",
        token,
        body: { active: !item.active },
      });
      setMsg(`Campaign ${item.active ? "disabled" : "enabled"} successfully`);
      await load();
    } catch (e) {
      setErr(e.message || "Failed to update campaign");
    }
  }

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items;

    return items.filter((it) =>
      [
        it.name,
        it.title,
        it.subtitle,
        it.offerText,
        it.topBarText,
        it.buttonLink,
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(s)
    );
  }, [items, q]);

  function statusLabel(item) {
    const now = new Date();
    const start = item?.startDate ? new Date(item.startDate) : null;
    const end = item?.endDate ? new Date(item.endDate) : null;

    if (!item?.active) return "Inactive";
    if (start && now < start) return "Scheduled";
    if (start && end && now >= start && now <= end) return "Live";
    if (end && now > end) return "Ended";
    return "Active";
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-black">Campaigns</h1>
          <p className="text-sm text-muted">
            Manage sale banners, top bars, and homepage campaigns.
          </p>
        </div>

        <div className="w-full max-w-sm">
          <Input
            placeholder="Search campaigns..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      {msg ? (
        <div className="rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {msg}
        </div>
      ) : null}

      {err ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {err}
        </div>
      ) : null}

      <form onSubmit={onSubmit} className="rounded-3xl border bg-white p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black">
              {editingId ? "Edit Campaign" : "Create Campaign"}
            </h2>
            <p className="text-sm text-muted">
              Control sale text shown on top bar and homepage hero.
            </p>
          </div>

          {editingId ? (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-2xl border px-4 py-2 font-bold"
            >
              Cancel
            </button>
          ) : null}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <Input
            name="name"
            placeholder="Campaign Name"
            value={form.name}
            onChange={onChange}
            required
          />

          <Input
            name="title"
            placeholder="Hero Title"
            value={form.title}
            onChange={onChange}
          />

          <Input
            name="subtitle"
            placeholder="Subtitle"
            value={form.subtitle}
            onChange={onChange}
          />

          <Input
            name="offerText"
            placeholder="Offer Text"
            value={form.offerText}
            onChange={onChange}
          />

          <div className="md:col-span-2">
            <Input
              name="topBarText"
              placeholder="Top Bar Text"
              value={form.topBarText}
              onChange={onChange}
            />
          </div>

          <Input
            name="buttonText"
            placeholder="Button Text"
            value={form.buttonText}
            onChange={onChange}
          />

          <Input
            name="buttonLink"
            placeholder="/shop"
            value={form.buttonLink}
            onChange={onChange}
          />

          <div className="rounded-2xl border p-4 space-y-3">
            <div className="font-black">Desktop Image</div>
            <Input
              name="desktopImage"
              placeholder="Desktop Image URL"
              value={form.desktopImage}
              onChange={onChange}
            />
            <label className="inline-flex rounded-2xl bg-ink text-white px-4 py-2 font-bold cursor-pointer">
              {uploadingDesktop ? "Uploading..." : "Upload Desktop Image"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onDesktopFileChange}
                disabled={uploadingDesktop}
              />
            </label>

            {form.desktopImage ? (
              <img
                src={form.desktopImage}
                alt="Desktop preview"
                className="w-full h-44 rounded-2xl border object-cover"
              />
            ) : null}
          </div>

          <div className="rounded-2xl border p-4 space-y-3">
            <div className="font-black">Mobile Image</div>
            <Input
              name="mobileImage"
              placeholder="Mobile Image URL"
              value={form.mobileImage}
              onChange={onChange}
            />
            <label className="inline-flex rounded-2xl bg-ink text-white px-4 py-2 font-bold cursor-pointer">
              {uploadingMobile ? "Uploading..." : "Upload Mobile Image"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onMobileFileChange}
                disabled={uploadingMobile}
              />
            </label>

            {form.mobileImage ? (
              <img
                src={form.mobileImage}
                alt="Mobile preview"
                className="w-full h-44 rounded-2xl border object-cover"
              />
            ) : null}
          </div>

          <div>
            <div className="mb-2 text-sm font-bold">Start Date</div>
            <Input
              type="date"
              name="startDate"
              value={form.startDate}
              onChange={onChange}
              required
            />
          </div>

          <div>
            <div className="mb-2 text-sm font-bold">End Date</div>
            <Input
              type="date"
              name="endDate"
              value={form.endDate}
              onChange={onChange}
              required
            />
          </div>

          <label className="flex items-center gap-3 rounded-2xl border px-4 py-3">
            <input
              type="checkbox"
              name="active"
              checked={form.active}
              onChange={onChange}
            />
            <span className="font-semibold">Active</span>
          </label>

          <label className="flex items-center gap-3 rounded-2xl border px-4 py-3">
            <input
              type="checkbox"
              name="showTopBar"
              checked={form.showTopBar}
              onChange={onChange}
            />
            <span className="font-semibold">Show Top Bar</span>
          </label>

          <label className="flex items-center gap-3 rounded-2xl border px-4 py-3 md:col-span-2">
            <input
              type="checkbox"
              name="showHeroBanner"
              checked={form.showHeroBanner}
              onChange={onChange}
            />
            <span className="font-semibold">Show Hero Banner</span>
          </label>
        </div>

        <button
          type="submit"
          disabled={saving || uploadingDesktop || uploadingMobile}
          className="rounded-2xl bg-ink px-5 py-3 font-bold text-white disabled:opacity-60"
        >
          {saving ? "Saving..." : editingId ? "Update Campaign" : "Create Campaign"}
        </button>
      </form>

      <div className="rounded-3xl border bg-white overflow-hidden">
        <div className="grid grid-cols-12 gap-3 border-b px-4 py-3 text-xs font-bold uppercase text-muted">
          <div className="col-span-4">Campaign</div>
          <div className="col-span-2">Status</div>
          <div className="col-span-3">Date Range</div>
          <div className="col-span-1">Top Bar</div>
          <div className="col-span-1">Hero</div>
          <div className="col-span-1">Actions</div>
        </div>

        {loading ? (
          <div className="p-5">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="p-5 text-muted">No campaigns found.</div>
        ) : (
          filtered.map((item) => (
            <div
              key={item._id}
              className="grid grid-cols-12 gap-3 border-b px-4 py-4 items-center"
            >
              <div className="col-span-4 min-w-0">
                <div className="font-bold truncate">{item.name}</div>
                <div className="text-sm text-muted truncate">
                  {item.title || item.offerText || "—"}
                </div>
              </div>

              <div className="col-span-2">
                <span
                  className={
                    "inline-flex rounded-full border px-3 py-1 text-xs font-black " +
                    (statusLabel(item) === "Live"
                      ? "border-green-200 bg-green-50 text-green-700"
                      : "border-slate-200 bg-white text-ink")
                  }
                >
                  {statusLabel(item)}
                </span>
              </div>

              <div className="col-span-3 text-sm text-muted">
                {item.startDate
                  ? new Date(item.startDate).toLocaleDateString("en-IN")
                  : "—"}{" "}
                →{" "}
                {item.endDate
                  ? new Date(item.endDate).toLocaleDateString("en-IN")
                  : "—"}
              </div>

              <div className="col-span-1 text-sm">{item.showTopBar ? "Yes" : "No"}</div>
              <div className="col-span-1 text-sm">{item.showHeroBanner ? "Yes" : "No"}</div>

              <div className="col-span-1 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  className="rounded-xl border px-3 py-2 text-sm font-bold"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => quickToggle(item)}
                  className="rounded-xl border px-3 py-2 text-sm font-bold"
                >
                  {item.active ? "Off" : "On"}
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(item._id)}
                  className="rounded-xl border px-3 py-2 text-sm font-bold"
                >
                  Del
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
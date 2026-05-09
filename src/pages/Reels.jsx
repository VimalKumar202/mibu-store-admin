import React, { useEffect, useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { ReelService } from "../services/reel.service.js";

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

const emptyForm = {
  title: "",
  subtitle: "",
  link: "/shop",
  videoUrl: "",
  posterUrl: "",
  order: 0,
  active: true,
};

async function uploadToCloudinary(file, resourceType = "image") {
  const url = `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/${resourceType}/upload`;

  const fd = new FormData();
  fd.append("file", file);
  fd.append("upload_preset", UPLOAD_PRESET);

  const res = await fetch(url, {
    method: "POST",
    body: fd,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data?.error?.message || `Failed to upload ${resourceType}`);
  }

  return data.secure_url;
}

function Input({ className = "", ...props }) {
  return (
    <input
      {...props}
      className={`w-full rounded-2xl border px-4 py-3 outline-none ${className}`}
    />
  );
}

export default function Reels() {
  const { token } = useOutletContext();

  const [items, setItems] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [uploadingPoster, setUploadingPoster] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");
  const [q, setQ] = useState("");

  async function load() {
    try {
      setLoading(true);
      setErr("");
      const data = await ReelService.list(token);
      setItems(Array.isArray(data) ? data : data?.items || []);
    } catch (e) {
      setErr(e.message || "Failed to load reels");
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

  async function onVideoFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingVideo(true);
      setErr("");
      setMsg("");
      const secureUrl = await uploadToCloudinary(file, "video");
      setForm((prev) => ({ ...prev, videoUrl: secureUrl }));
      setMsg("Video uploaded successfully");
    } catch (e2) {
      setErr(e2.message || "Video upload failed");
    } finally {
      setUploadingVideo(false);
      e.target.value = "";
    }
  }

  async function onPosterFileChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingPoster(true);
      setErr("");
      setMsg("");
      const secureUrl = await uploadToCloudinary(file, "image");
      setForm((prev) => ({ ...prev, posterUrl: secureUrl }));
      setMsg("Image uploaded successfully");
    } catch (e2) {
      setErr(e2.message || "Image upload failed");
    } finally {
      setUploadingPoster(false);
      e.target.value = "";
    }
  }

  function resetForm() {
    setForm(emptyForm);
    setEditingId("");
    setErr("");
    setMsg("");
  }

  function onEdit(item) {
    setEditingId(item._id || item.id);
    setForm({
      title: item.title || "",
      subtitle: item.subtitle || "",
      link: item.link || "/shop",
      videoUrl: item.videoUrl || "",
      posterUrl: item.posterUrl || "",
      order: item.order || 0,
      active: item.active !== false,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function onDelete(id) {
    const ok = window.confirm("Delete this reel?");
    if (!ok) return;

    try {
      setErr("");
      setMsg("");
      await ReelService.remove(id, token);
      setMsg("Reel deleted successfully");
      await load();
      if (editingId === id) resetForm();
    } catch (e) {
      setErr(e.message || "Failed to delete reel");
    }
  }

  async function onSubmit(e) {
    e.preventDefault();

    if (!form.title.trim()) {
      setErr("Title is required");
      return;
    }

    if (!form.videoUrl.trim() && !form.posterUrl.trim()) {
      setErr("Please upload or add video/image URL");
      return;
    }

    try {
      setSaving(true);
      setErr("");
      setMsg("");

      const payload = {
        ...form,
        order: Number(form.order || 0),
      };

      if (editingId) {
        await ReelService.update(editingId, payload, token);
        setMsg("Reel updated successfully");
      } else {
        await ReelService.create(payload, token);
        setMsg("Reel created successfully");
      }

      resetForm();
      await load();
    } catch (e2) {
      setErr(e2.message || "Failed to save reel");
    } finally {
      setSaving(false);
    }
  }

  const filtered = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return items;

    return items.filter((it) =>
      [it.title, it.subtitle, it.link]
        .filter(Boolean)
        .join(" ")
        .toLowerCase()
        .includes(s)
    );
  }, [items, q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h1 className="text-2xl font-black">Reels</h1>
          <p className="text-sm text-muted">
            Manage homepage fashion reels for MIBU.
          </p>
        </div>

        <div className="w-full max-w-sm">
          <Input
            placeholder="Search reels..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
      </div>

      {msg && (
        <div className="rounded-2xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
          {msg}
        </div>
      )}

      {err && (
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {err}
        </div>
      )}

      <form onSubmit={onSubmit} className="rounded-3xl border bg-white p-6 space-y-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-black">
              {editingId ? "Edit Reel" : "Create Reel"}
            </h2>
            <p className="text-sm text-muted">
              Upload video and poster or paste Cloudinary URL.
            </p>
          </div>

          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="rounded-2xl border px-4 py-2 font-bold"
            >
              Cancel
            </button>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <Input
            name="title"
            placeholder="Title"
            value={form.title}
            onChange={onChange}
            required
          />

          <Input
            name="subtitle"
            placeholder="Subtitle"
            value={form.subtitle}
            onChange={onChange}
          />

          <Input
            name="link"
            placeholder="/shop"
            value={form.link}
            onChange={onChange}
          />

          <Input
            type="number"
            name="order"
            placeholder="Order"
            value={form.order}
            onChange={onChange}
          />

          <label className="flex items-center gap-3 rounded-2xl border px-4 py-3 md:col-span-2">
            <input
              type="checkbox"
              name="active"
              checked={form.active}
              onChange={onChange}
            />
            <span className="font-semibold">Active</span>
          </label>
        </div>

        <div className="grid lg:grid-cols-2 gap-5">
          <div className="rounded-3xl border p-4 space-y-4">
            <div>
              <div className="font-black">Video</div>
              <div className="text-sm text-muted">
                Upload video or paste Cloudinary video URL
              </div>
            </div>

            <Input
              name="videoUrl"
              placeholder="Cloudinary video URL"
              value={form.videoUrl}
              onChange={onChange}
            />

            <label className="inline-flex rounded-2xl bg-ink text-white px-4 py-2 font-bold cursor-pointer">
              {uploadingVideo ? "Uploading..." : "Upload Video"}
              <input
                type="file"
                accept="video/*"
                className="hidden"
                onChange={onVideoFileChange}
                disabled={uploadingVideo}
              />
            </label>

            {form.videoUrl && (
              <video
                src={form.videoUrl}
                controls
                className="w-full h-64 rounded-2xl border bg-black object-contain"
              />
            )}
          </div>

          <div className="rounded-3xl border p-4 space-y-4">
            <div>
              <div className="font-black">Poster Image</div>
              <div className="text-sm text-muted">
                Upload image or paste Cloudinary image URL
              </div>
            </div>

            <Input
              name="posterUrl"
              placeholder="Cloudinary image URL"
              value={form.posterUrl}
              onChange={onChange}
            />

            <label className="inline-flex rounded-2xl bg-ink text-white px-4 py-2 font-bold cursor-pointer">
              {uploadingPoster ? "Uploading..." : "Upload Image"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onPosterFileChange}
                disabled={uploadingPoster}
              />
            </label>

            {form.posterUrl && (
              <img
                src={form.posterUrl}
                alt="Poster preview"
                className="w-full h-64 rounded-2xl border object-cover"
              />
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={saving || uploadingVideo || uploadingPoster}
          className="rounded-2xl bg-ink px-5 py-3 font-bold text-white disabled:opacity-60"
        >
          {saving ? "Saving..." : editingId ? "Update Reel" : "Create Reel"}
        </button>
      </form>

      <div className="rounded-3xl border bg-white overflow-hidden">
        <div className="grid grid-cols-10 gap-3 border-b px-4 py-3 text-xs font-bold uppercase text-muted">
          <div className="col-span-4">Reel</div>
          <div className="col-span-2">Order</div>
          <div className="col-span-2">Active</div>
          <div className="col-span-2">Actions</div>
        </div>

        {loading ? (
          <div className="p-5">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="p-5 text-muted">No reels found.</div>
        ) : (
          filtered.map((item) => (
            <div
              key={item._id || item.id}
              className="grid grid-cols-10 gap-3 border-b px-4 py-4 items-center"
            >
              <div className="col-span-4 min-w-0 flex items-center gap-3">
                <div className="w-16 h-16 rounded-2xl overflow-hidden border bg-soft shrink-0">
                  {item.posterUrl ? (
                    <img
                      src={item.posterUrl}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full grid place-items-center text-xs text-muted">
                      No image
                    </div>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="font-bold truncate">{item.title}</div>
                  <div className="text-sm text-muted truncate">
                    {item.subtitle || "—"}
                  </div>
                </div>
              </div>

              <div className="col-span-2">{item.order || 0}</div>
              <div className="col-span-2">{item.active ? "Yes" : "No"}</div>

              <div className="col-span-2 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(item)}
                  className="rounded-xl border px-3 py-2 text-sm font-bold"
                >
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(item._id || item.id)}
                  className="rounded-xl border px-3 py-2 text-sm font-bold"
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
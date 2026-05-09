import React, { useEffect, useState } from "react";
import { useNavigate, useOutletContext, useParams } from "react-router-dom";
import { api } from "../services/admin.api.js";
import VariantsEditor from "../components/VariantsEditor.jsx";

export default function EditProduct() {
  const nav = useNavigate();
  const { token } = useOutletContext();
  const { id } = useParams();

  const [form, setForm] = useState(null);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  function set(k, v) {
    setForm((s) => ({ ...s, [k]: v }));
  }

  async function uploadToCloudinary(file) {
    const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
    const preset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;
    if (!cloudName || !preset)
      throw new Error("Cloudinary config missing in admin/.env");

    const fd = new FormData();
    fd.append("file", file);
    fd.append("upload_preset", preset);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: "POST",
        body: fd,
      }
    );

    const data = await res.json();
    if (!res.ok) throw new Error(data?.error?.message || "Upload failed");
    return data.secure_url;
  }

  function normalizeColorMedia(cm) {
    const arr = Array.isArray(cm) ? cm : [];
    return arr
      .map((x) => ({
        color: String(x.color || "").trim(),
        stock: Number(x.stock || 0),
        images: Array.isArray(x.images) ? x.images.filter(Boolean) : [],
        price: Number(x.price || 0),
        mrp: Number(x.mrp || 0),
      }))
      .filter((x) => x.color);
  }

  useEffect(() => {
    (async () => {
      try {
        setErr("");
        setLoading(true);
        const data = await api(`/products/_admin/${id}`, {
          method: "GET",
          token,
        });

        setForm({
          title: data.title || "",
          mainCategory: data.mainCategory || "men",
          subCategory: data.subCategory || "",
          price: Number(data.price || 0),
          mrp: Number(data.mrp || 0),
          discountPercent: Number(data.discountPercent || 0),
          description: data.description || "",
          images: Array.isArray(data.images) ? data.images : [],
          colorMedia: Array.isArray(data.colorMedia) ? data.colorMedia : [],
          variants: Array.isArray(data.variants) ? data.variants : [],
          isActive: data.isActive !== false,
          isBestSeller: !!data.isBestSeller,
          isNewArrival: !!data.isNewArrival,
        });
      } catch (e) {
        setErr(e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [id, token]);

  async function submit(e) {
    e.preventDefault();
    try {
      setErr("");
      setLoading(true);

      const payload = {
        ...form,
        price: Number(form.price),
        mrp: Number(form.mrp),
        discountPercent: Number(form.discountPercent || 0),
        images: Array.isArray(form.images) ? form.images : [],
        colorMedia: normalizeColorMedia(form.colorMedia),
        variants: Array.isArray(form.variants) ? form.variants : [],
        isActive: !!form.isActive,
        isBestSeller: !!form.isBestSeller,
        isNewArrival: !!form.isNewArrival,
        subCategory: String(form.subCategory || "").trim().toLowerCase(),
      };

      await api(`/products/_admin/${id}`, {
        method: "PUT",
        token,
        body: payload,
      });
      nav("/admin/products");
    } catch (e) {
      setErr(e.message);
    } finally {
      setLoading(false);
    }
  }

  if (loading && !form)
    return <div className="rounded-3xl border p-6">Loading...</div>;
  if (err && !form)
    return <div className="rounded-3xl border p-6 text-red-600">{err}</div>;
  if (!form) return null;

  return (
    <div className="rounded-3xl border p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-black">Edit Product</h2>
          <p className="text-muted text-sm mt-1">
            Update title, price, stock, color images, etc.
          </p>
        </div>
        <button
          onClick={() => nav("/admin/products")}
          className="px-4 py-2 rounded-xl border font-bold"
        >
          Back
        </button>
      </div>

      <form onSubmit={submit} className="mt-6 space-y-4">
        <div className="grid sm:grid-cols-3 gap-4">
          <div>
            <div className="text-sm font-bold">Title</div>
            <input
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-2xl border"
              required
            />
          </div>

          <div>
            <div className="text-sm font-bold">Main Category</div>
            <select
              value={form.mainCategory}
              onChange={(e) => set("mainCategory", e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-2xl border bg-white"
            >
              <option value="men">men</option>
              <option value="women">women</option>
              <option value="unisex">unisex</option>
              <option value="accessories">accessories</option>
            </select>
          </div>

          <div>
            <div className="text-sm font-bold">Sub Category</div>
            <input
              value={form.subCategory}
              onChange={(e) => set("subCategory", e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-2xl border"
              placeholder="jeans / jogger / trouser / hoodie"
              required
            />
          </div>
        </div>

        <div className="grid sm:grid-cols-5 gap-4">
          <div>
            <div className="text-sm font-bold">Price</div>
            <input
              type="number"
              value={form.price}
              onChange={(e) => set("price", e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-2xl border"
            />
          </div>

          <div>
            <div className="text-sm font-bold">MRP</div>
            <input
              type="number"
              value={form.mrp}
              onChange={(e) => set("mrp", e.target.value)}
              className="mt-2 w-full px-4 py-3 rounded-2xl border"
            />
          </div>

          <div>
            <div className="text-sm font-bold">Discount %</div>
            <select
              value={form.discountPercent}
              onChange={(e) => set("discountPercent", Number(e.target.value))}
              className="mt-2 w-full px-4 py-3 rounded-2xl border bg-white"
            >
              <option value={0}>0%</option>
              <option value={5}>5%</option>
              <option value={10}>10%</option>
              <option value={15}>15%</option>
            </select>
          </div>

          <div className="flex items-end">
            <label className="flex items-center gap-2 font-bold">
              <input
                type="checkbox"
                checked={!!form.isActive}
                onChange={(e) => set("isActive", e.target.checked)}
              />
              Active
            </label>
          </div>

          <div className="flex flex-col justify-end gap-3">
            <label className="flex items-center gap-2 font-bold">
              <input
                type="checkbox"
                checked={!!form.isBestSeller}
                onChange={(e) => set("isBestSeller", e.target.checked)}
              />
              Best Seller
            </label>

            <label className="flex items-center gap-2 font-bold">
              <input
                type="checkbox"
                checked={!!form.isNewArrival}
                onChange={(e) => set("isNewArrival", e.target.checked)}
              />
              New Arrival
            </label>
          </div>
        </div>

        <div>
          <div className="text-sm font-bold">Description</div>
          <textarea
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
            className="mt-2 w-full px-4 py-3 rounded-2xl border min-h-[110px]"
          />
        </div>

        <div className="rounded-2xl border p-4">
          <div className="font-black">Base Images (Optional)</div>

          <input
            type="file"
            accept="image/*"
            multiple
            onChange={async (e) => {
              const files = Array.from(e.target.files || []);
              if (!files.length) return;
              try {
                setErr("");
                setLoading(true);
                const uploaded = [];
                for (const f of files) uploaded.push(await uploadToCloudinary(f));
                setForm((s) => ({
                  ...s,
                  images: [...(s.images || []), ...uploaded],
                }));
              } catch (ex) {
                setErr(ex.message);
              } finally {
                setLoading(false);
                e.target.value = "";
              }
            }}
            className="mt-3 w-full px-4 py-3 rounded-2xl border bg-white"
          />

          {(form.images || []).length ? (
            <div className="mt-4 grid grid-cols-2 md:grid-cols-6 gap-3">
              {form.images.map((url, i) => (
                <div
                  key={url + i}
                  className="relative rounded-2xl border overflow-hidden bg-soft"
                >
                  <img
                    src={url}
                    alt="preview"
                    className="w-full h-24 object-cover"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      set(
                        "images",
                        form.images.filter((_, k) => k !== i)
                      )
                    }
                    className="absolute top-1 right-1 bg-white/90 border rounded-lg px-2 py-1 text-xs font-black"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div className="rounded-2xl border p-4">
          <div className="font-black">Color Images (Flipkart/Amazon)</div>

          <div className="mt-4 space-y-4">
            {(form.colorMedia || []).map((c, idx) => (
              <div key={idx} className="rounded-2xl border p-4">
                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <div className="text-sm font-bold">Color</div>
                    <input
                      value={c.color || ""}
                      onChange={(e) => {
                        const v = e.target.value;
                        setForm((s) => {
                          const copy = [...(s.colorMedia || [])];
                          copy[idx] = { ...copy[idx], color: v };
                          return { ...s, colorMedia: copy };
                        });
                      }}
                      className="mt-2 w-full px-4 py-3 rounded-2xl border"
                    />
                  </div>

                  <div>
                    <div className="text-sm font-bold">Stock</div>
                    <input
                      type="number"
                      value={Number(c.stock || 0)}
                      onChange={(e) => {
                        const v = Number(e.target.value || 0);
                        setForm((s) => {
                          const copy = [...(s.colorMedia || [])];
                          copy[idx] = { ...copy[idx], stock: v };
                          return { ...s, colorMedia: copy };
                        });
                      }}
                      className="mt-2 w-full px-4 py-3 rounded-2xl border"
                      min="0"
                    />
                  </div>

                  <div className="flex items-end gap-2">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={async (e) => {
                        const files = Array.from(e.target.files || []);
                        if (!files.length) return;
                        try {
                          setErr("");
                          setLoading(true);
                          const uploaded = [];
                          for (const f of files)
                            uploaded.push(await uploadToCloudinary(f));
                          setForm((s) => {
                            const copy = [...(s.colorMedia || [])];
                            const old = copy[idx] || {};
                            copy[idx] = {
                              ...old,
                              images: [...(old.images || []), ...uploaded],
                            };
                            return { ...s, colorMedia: copy };
                          });
                        } catch (ex) {
                          setErr(ex.message);
                        } finally {
                          setLoading(false);
                          e.target.value = "";
                        }
                      }}
                      className="w-full px-4 py-3 rounded-2xl border bg-white"
                    />
                  </div>
                </div>

                {(c.images || []).length ? (
                  <div className="mt-4 grid grid-cols-2 md:grid-cols-6 gap-3">
                    {(c.images || []).map((img, i) => (
                      <div
                        key={img + i}
                        className="relative rounded-2xl border overflow-hidden bg-soft"
                      >
                        <img
                          src={img}
                          alt="preview"
                          className="w-full h-24 object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setForm((s) => {
                              const copy = [...(s.colorMedia || [])];
                              const old = copy[idx] || {};
                              copy[idx] = {
                                ...old,
                                images: (old.images || []).filter((_, k) => k !== i),
                              };
                              return { ...s, colorMedia: copy };
                            });
                          }}
                          className="absolute top-1 right-1 bg-white/90 border rounded-lg px-2 py-1 text-xs font-black"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="mt-3 text-xs text-muted">
                    No images for this color.
                  </div>
                )}

                <div className="mt-4 flex justify-between">
                  <button
                    type="button"
                    onClick={() => {
                      setForm((s) => {
                        const copy = [...(s.colorMedia || [])];
                        copy.splice(idx, 1);
                        return { ...s, colorMedia: copy };
                      });
                    }}
                    className="px-4 py-2 rounded-xl border font-bold text-sm text-red-600"
                  >
                    Remove Color
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() =>
              setForm((s) => ({
                ...s,
                colorMedia: [
                  ...(s.colorMedia || []),
                  { color: "", stock: 0, images: [] },
                ],
              }))
            }
            className="mt-4 px-5 py-3 rounded-2xl bg-ink text-white font-bold"
          >
            + Add Color
          </button>
        </div>

        <VariantsEditor
          value={form.variants}
          onChange={(next) => set("variants", next)}
        />

        {err ? <div className="text-red-600 text-sm">{err}</div> : null}

        <button
          disabled={loading}
          className="px-6 py-3 rounded-2xl bg-ink text-white font-bold disabled:opacity-60"
        >
          {loading ? "Saving..." : "Update Product"}
        </button>
      </form>
    </div>
  );
}
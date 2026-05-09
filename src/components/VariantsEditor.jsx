import React, { useEffect, useMemo, useState } from "react";

const ALPHA_SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL", "4XL"];
const NUMERIC_SIZES = Array.from({ length: 50 }, (_, i) => String(i + 1));

export default function VariantsEditor({
  value = [],
  onChange,
  defaultMode = "alpha" // "alpha" | "numeric" | "custom"
}) {
  const variants = Array.isArray(value) ? value : [];

  // ✅ global mode for this product variants
  const [mode, setMode] = useState(defaultMode);

  // if parent changes defaultMode (optional), sync
  useEffect(() => {
    setMode(defaultMode);
  }, [defaultMode]);

  const sizeOptions = useMemo(() => {
    if (mode === "numeric") return NUMERIC_SIZES;
    return ALPHA_SIZES;
  }, [mode]);

  function setAt(i, patch) {
    const next = variants.map((v, idx) => (idx === i ? { ...v, ...patch } : v));
    onChange(next);
  }

  function addRow() {
    const firstColor = variants?.[0]?.color || "Black";

    const defaultSize =
      mode === "numeric"
        ? NUMERIC_SIZES[0]
        : mode === "custom"
        ? ""
        : ALPHA_SIZES[2]; // M

    onChange([
      ...variants,
      { color: firstColor, size: defaultSize, stock: 0 }
    ]);
  }

  function removeRow(i) {
    onChange(variants.filter((_, idx) => idx !== i));
  }

  // ✅ when mode changes, fix existing sizes (only if switching away from custom)
  function changeMode(nextMode) {
    setMode(nextMode);

    // keep existing if custom
    if (nextMode === "custom") return;

    const fallback = nextMode === "numeric" ? NUMERIC_SIZES[0] : ALPHA_SIZES[2];

    const fixed = variants.map((v) => {
      const s = String(v.size || "").trim();
      // if size not in options, set fallback
      if (!s || !(nextMode === "numeric" ? NUMERIC_SIZES : ALPHA_SIZES).includes(s)) {
        return { ...v, size: fallback };
      }
      return v;
    });

    onChange(fixed);
  }

  return (
    <div className="rounded-2xl border p-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <div className="font-black">Variants (Color / Size / Stock)</div>
          <div className="text-xs text-muted mt-1">
            Alpha (S/M/L), Numeric (28/30/32), or Custom (32/30, Free Size).
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={mode}
            onChange={(e) => changeMode(e.target.value)}
            className="px-3 py-2 rounded-xl border bg-white text-sm font-bold"
          >
            <option value="alpha">Alpha Sizes</option>
            <option value="numeric">Numeric Sizes</option>
            <option value="custom">Custom Size</option>
          </select>

          <button
            type="button"
            onClick={addRow}
            className="px-4 py-2 rounded-xl bg-ink text-white font-bold"
          >
            + Add Variant
          </button>
        </div>
      </div>

      <div className="mt-4 grid gap-3">
        {variants.map((v, i) => (
          <div
            key={i}
            className="grid grid-cols-12 gap-3 items-end rounded-2xl border p-3 bg-white"
          >
            {/* Color */}
            <div className="col-span-12 sm:col-span-5">
              <div className="text-xs font-bold text-muted">Color</div>
              <input
                value={v.color || ""}
                onChange={(e) => setAt(i, { color: e.target.value })}
                className="mt-1 w-full px-3 py-2 rounded-xl border"
                placeholder="Black"
              />
            </div>

            {/* Size */}
            <div className="col-span-12 sm:col-span-3">
              <div className="text-xs font-bold text-muted">Size</div>

              {mode === "custom" ? (
                <input
                  value={v.size || ""}
                  onChange={(e) => setAt(i, { size: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-xl border"
                  placeholder="e.g. 32/30, Free Size, UK10"
                />
              ) : (
                <select
                  value={String(v.size || sizeOptions[0])}
                  onChange={(e) => setAt(i, { size: e.target.value })}
                  className="mt-1 w-full px-3 py-2 rounded-xl border bg-white"
                >
                  {sizeOptions.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Stock */}
            <div className="col-span-10 sm:col-span-3">
              <div className="text-xs font-bold text-muted">Stock</div>
              <input
                type="number"
                min="0"
                value={Number.isFinite(Number(v.stock)) ? v.stock : 0}
                onChange={(e) => {
                  const n = Number.parseInt(e.target.value, 10);
                  setAt(i, { stock: Number.isFinite(n) ? n : 0 });
                }}
                className="mt-1 w-full px-3 py-2 rounded-xl border"
              />
            </div>

            {/* Remove */}
            <div className="col-span-2 sm:col-span-1 flex justify-end">
              <button
                type="button"
                onClick={() => removeRow(i)}
                className="text-red-600 font-black"
                title="Remove"
              >
                ✕
              </button>
            </div>
          </div>
        ))}

        {!variants.length ? (
          <div className="text-sm text-muted">
            No variants yet. Click “Add Variant”.
          </div>
        ) : null}
      </div>
    </div>
  );
}

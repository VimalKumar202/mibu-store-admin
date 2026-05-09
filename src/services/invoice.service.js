const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000/api";

export const InvoiceService = {
  async downloadPdf(token, orderId) {
    const res = await fetch(`${API_BASE}/invoice/order/${orderId}/pdf`, {
      method: "GET",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      }
    });

    const contentType = res.headers.get("content-type") || "";
    if (!res.ok || !contentType.includes("application/pdf")) {
      const text = await res.text().catch(() => "");
      throw new Error(text || "Invoice download failed");
    }

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = `MIBU_Invoice_${orderId}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();

    window.URL.revokeObjectURL(url);
  },

  // ✅ alias to prevent old calls breaking
  async downloadByOrderId(token, orderId) {
    return this.downloadPdf(token, orderId);
  }
};
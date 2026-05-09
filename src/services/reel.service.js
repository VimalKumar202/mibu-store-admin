import { api } from "./admin.api.js";

export const ReelService = {
  list: (token) =>
    api("/admin/reels", {
      method: "GET",
      token,
    }),

  create: (body, token) =>
    api("/admin/reels", {
      method: "POST",
      body,
      token,
    }),

  update: (id, body, token) =>
    api(`/admin/reels/${id}`, {
      method: "PUT",
      body,
      token,
    }),

  remove: (id, token) =>
    api(`/admin/reels/${id}`, {
      method: "DELETE",
      token,
    }),
};
import api from "./axios";

export const roleApi = {
    getAll: (params = {}) =>
        api.get("/roles", {
            params,
        }),

    getOne: (id) =>
        api.get(`/roles/${id}`),

    create: (data) =>
        api.post("/roles", data),

    update: (id, data) =>
        api.patch(
            `/roles/${id}`,
            data,
        ),

    remove: (id) =>
        api.delete(`/roles/${id}`),

    restore: (id) =>
        api.patch(
            `/roles/${id}/restore`,
        ),

    bulkCreate: (data) =>
        api.post("/roles/bulk", data),
};
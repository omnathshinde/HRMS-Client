import api from "./axios";

export const userApi = {
    getAll: (params = {}) =>
        api.get("/users", {
            params,
        }),

    getOne: (id) =>
        api.get(`/users/${id}`),

    create: (data) =>
        api.post("/users", data),

    update: (id, data) =>
        api.patch(
            `/users/${id}`,
            data,
        ),

    remove: (id) =>
        api.delete(`/users/${id}`),

    restore: (id) =>
        api.patch(
            `/users/${id}/restore`,
        ),
};
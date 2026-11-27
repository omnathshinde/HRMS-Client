import api from "./axios";

const employeeApi = {
    getAll: (params) =>
        api.get("/employees", {
            params,
        }),

    getOne: (id) =>
        api.get(`/employees/${id}`),

    create: (data) =>
        api.post("/employees", data),

    update: (id, data) =>
        api.patch(`/employees/${id}`, data),

    delete: (id) =>
        api.delete(`/employees/${id}`),

    restore: (id) =>
        api.patch(`/employees/${id}/restore`),

    bulkDelete: (ids) =>
        api.patch("/employees/bulk", {
            ids,
        }),
};

export default employeeApi;
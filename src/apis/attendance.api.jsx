import api from "./axios";

export const attendanceApi = {
    getAll: (params = {}) =>
        api.get("/attendance", {
            params,
        }),

    getOne: (id) =>
        api.get(`/attendance/${id}`),

    create: (data) =>
        api.post("/attendance", data),

    update: (id, data) =>
        api.patch(
            `/attendance/${id}`,
            data,
        ),

    remove: (id) =>
        api.delete(`/attendance/${id}`),

    checkIn: (data) =>
        api.post(
            "/attendance/check-in",
            {employeeId: data},
        ),

    checkOut: (data) =>
        api.post(
            "/attendance/check-out",
            {employeeId: data},
        ),
};
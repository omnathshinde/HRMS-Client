import api from "./axios";

export const reportApi = {
    dashboard: (params = {}) =>
        api.get(
            "/reports/dashboard",
            { params },
        ),

    employees: (params = {}) =>
        api.get(
            "/reports/employees",
            { params },
        ),

    attendance: (params = {}) =>
        api.get(
            "/reports/attendance",
            { params },
        ),

    attendanceSummary: (
        params = {},
    ) =>
        api.get(
            "/reports/attendance/summary",
            { params },
        ),

    leaves: (params = {}) =>
        api.get(
            "/reports/leave",
            { params },
        ),

    leaveSummary: (params = {}) =>
        api.get(
            "/reports/leave/summary",
            { params },
        ),

    users: (params = {}) =>
        api.get(
            "/reports/users",
            { params },
        ),
};
import { useEffect, useMemo, useState } from "react";
import {
    BarChart3,
    CalendarCheck,
    CalendarDays,
    Users,
    Download,
    Search,
    Clock3,
    UserCheck,
    UserX,
    BriefcaseBusiness,
    RefreshCw,
} from "lucide-react";

import employeeApi from "src/apis/employee.api";
import leaveApi from "src/apis/leave.api";
import {attendanceApi} from "src/apis/attendance.api";

/* ============================================================
   REPORT TYPES
============================================================ */

const REPORT_TYPES = {
    ATTENDANCE: "attendance",
    LEAVE: "leave",
    EMPLOYEE: "employee",
    DEPARTMENT: "department",
};

/* ============================================================
   SAFE HELPERS
============================================================ */

const isObject = (value) =>
    value !== null &&
    typeof value === "object" &&
    !Array.isArray(value);

const safeString = (value) => {
    if (
        value === null ||
        value === undefined
    ) {
        return "";
    }

    if (typeof value === "string") {
        return value;
    }

    if (
        typeof value === "number" ||
        typeof value === "boolean"
    ) {
        return String(value);
    }

    if (Array.isArray(value)) {
        return value
            .map((item) => safeString(item))
            .filter(Boolean)
            .join(", ");
    }

    if (isObject(value)) {
        return (
            safeString(value.name) ||
            safeString(value.label) ||
            safeString(value.title) ||
            safeString(value.employeeId) ||
            safeString(value.code) ||
            safeString(value._id) ||
            ""
        );
    }

    return "";
};

const safeNumber = (value) => {
    const number = Number(value);

    return Number.isFinite(number)
        ? number
        : 0;
};

/* ============================================================
   API RESPONSE HELPERS
============================================================ */

const getResponseData = (response) => {
    const root = response?.data;

    if (root === undefined) {
        return {};
    }

    if (
        root &&
        isObject(root) &&
        root.data !== undefined
    ) {
        return root.data;
    }

    return root;
};

const getRows = (response) => {
    const data = getResponseData(response);

    if (Array.isArray(data)) {
        return data;
    }

    if (
        isObject(data) &&
        Array.isArray(data.rows)
    ) {
        return data.rows;
    }

    if (
        isObject(data) &&
        Array.isArray(data.items)
    ) {
        return data.items;
    }

    if (
        isObject(data) &&
        Array.isArray(data.results)
    ) {
        return data.results;
    }

    if (
        isObject(data) &&
        Array.isArray(data.records)
    ) {
        return data.records;
    }

    return [];
};

/* ============================================================
   EMPLOYEE HELPERS
============================================================ */

const getEmployeeObject = (
    employee,
) => {
    if (isObject(employee)) {
        return employee;
    }

    return null;
};

const getEmployeeName = (
    employee,
) => {
    const data =
        getEmployeeObject(employee);

    if (!data) {
        return (
            safeString(employee) ||
            "Unknown Employee"
        );
    }

    const fullName = [
        data.firstName,
        data.lastName,
    ]
        .map((item) =>
            safeString(item).trim(),
        )
        .filter(Boolean)
        .join(" ");

    return (
        fullName ||
        safeString(data.name) ||
        safeString(data.fullName) ||
        safeString(data.email) ||
        "Unknown Employee"
    );
};

const getEmployeeId = (
    employee,
) => {
    const data =
        getEmployeeObject(employee);

    if (!data) {
        return safeString(employee);
    }

    return (
        safeString(data.employeeId) ||
        safeString(data.employeeCode) ||
        safeString(data.code) ||
        safeString(data._id)
    );
};

const getDepartment = (
    employee,
) => {
    if (!employee) {
        return "";
    }

    const department =
        employee.department;

    if (isObject(department)) {
        return (
            safeString(
                department.name,
            ) ||
            safeString(
                department.label,
            ) ||
            safeString(
                department.title,
            ) ||
            safeString(
                department._id,
            )
        );
    }

    return safeString(department);
};

const getDesignation = (
    employee,
) => {
    if (!employee) {
        return "";
    }

    const designation =
        employee.designation;

    if (isObject(designation)) {
        return (
            safeString(
                designation.name,
            ) ||
            safeString(
                designation.label,
            ) ||
            safeString(
                designation.title,
            ) ||
            safeString(
                designation._id,
            )
        );
    }

    return safeString(designation);
};

const getEmploymentStatus = (
    employee,
) => {
    if (!employee) {
        return "INACTIVE";
    }

    const status = safeString(
        employee.employmentStatus ||
            employee.status ||
            employee.employeeStatus,
    ).toUpperCase();

    if (
        status === "INACTIVE" ||
        status === "TERMINATED" ||
        status === "RESIGNED" ||
        status === "DELETED"
    ) {
        return "INACTIVE";
    }

    if (
        employee.isActive === false
    ) {
        return "INACTIVE";
    }

    return "ACTIVE";
};

/* ============================================================
   DATE HELPERS
============================================================ */

const formatDate = (value) => {
    if (!value) {
        return "-";
    }

    const date = new Date(value);

    if (
        Number.isNaN(
            date.getTime(),
        )
    ) {
        return "-";
    }

    return date.toLocaleDateString(
        "en-IN",
        {
            day: "2-digit",
            month: "short",
            year: "numeric",
        },
    );
};

const formatTime = (value) => {
    if (!value) {
        return "-";
    }

    const date = new Date(value);

    if (
        Number.isNaN(
            date.getTime(),
        )
    ) {
        return "-";
    }

    return date.toLocaleTimeString(
        "en-IN",
        {
            hour: "2-digit",
            minute: "2-digit",
        },
    );
};

const formatPercent = (value) => {
    return `${safeNumber(value).toFixed(1)}%`;
};

/* ============================================================
   TEXT HELPERS
============================================================ */

const getInitials = (
    name = "",
) => {
    const text = safeString(name);

    const parts = text
        .split(" ")
        .filter(Boolean);

    if (parts.length === 0) {
        return "?";
    }

    return parts
        .map(
            (word) =>
                word.charAt(0),
        )
        .join("")
        .slice(0, 2)
        .toUpperCase();
};

const escapeCsv = (value) => {
    const text = safeString(value);

    return `"${text.replace(
        /"/g,
        '""',
    )}"`;
};

/* ============================================================
   STATUS NORMALIZATION
============================================================ */

const normalizeStatus = (
    value,
) => {
    const status = safeString(
        value,
    )
        .trim()
        .toUpperCase()
        .replace(/[\s-]+/g, "_");

    const aliases = {
        PRESENT: "PRESENT",
        ABSENT: "ABSENT",
        LATE: "LATE",
        HALF_DAY: "HALF_DAY",

        LEAVE: "ON_LEAVE",
        ON_LEAVE: "ON_LEAVE",

        PENDING: "PENDING",
        APPROVED: "APPROVED",
        REJECTED: "REJECTED",
        CANCELLED: "CANCELLED",

        ACTIVE: "ACTIVE",
        INACTIVE: "INACTIVE",
    };

    return aliases[status] || status;
};

/* ============================================================
   REPORT COMPONENT
============================================================ */

const Report = () => {
    const [reportType, setReportType] =
        useState(
            REPORT_TYPES.ATTENDANCE,
        );

    const [fromDate, setFromDate] =
        useState(() => {
            const date =
                new Date();

            date.setDate(1);

            return date
                .toISOString()
                .split("T")[0];
        });

    const [toDate, setToDate] =
        useState(() =>
            new Date()
                .toISOString()
                .split("T")[0],
        );

    const [search, setSearch] =
        useState("");

    const [department, setDepartment] =
        useState("all");

    const [employees, setEmployees] =
        useState([]);

    const [leaves, setLeaves] =
        useState([]);

    const [attendance, setAttendance] =
        useState([]);

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    /* ========================================================
       EMPLOYEE LOOKUP
    ======================================================== */

    const employeeMap = useMemo(() => {
        const map = new Map();

        employees.forEach(
            (employee) => {
                if (!employee) {
                    return;
                }

                if (employee._id) {
                    map.set(
                        String(
                            employee._id,
                        ),
                        employee,
                    );
                }

                const employeeId =
                    getEmployeeId(
                        employee,
                    );

                if (employeeId) {
                    map.set(
                        String(
                            employeeId,
                        ),
                        employee,
                    );
                }
            },
        );

        return map;
    }, [employees]);

    /* ========================================================
       LOAD EMPLOYEES
    ======================================================== */

    const loadEmployees =
        async () => {
            const response =
                await employeeApi.getAll(
                    {
                        offset: 0,
                        limit: 1000,
                    },
                );

            const rows =
                getRows(response);

            setEmployees(rows);

            return rows;
        };

    /* ========================================================
       LOAD LEAVES
    ======================================================== */

    const loadLeaves =
        async () => {
            const response =
                await leaveApi.getAll(
                    {
                        offset: 0,
                        limit: 1000,
                        fromDate,
                        toDate,
                    },
                );

            const rows =
                getRows(response);

            setLeaves(rows);

            return rows;
        };

    /* ========================================================
       LOAD ATTENDANCE
    ======================================================== */

    const loadAttendance =
        async () => {
            const response =
                await attendanceApi.getAll(
                    {
                        offset: 0,
                        limit: 1000,
                        fromDate,
                        toDate,
                    },
                );

            const rows =
                getRows(response);

            setAttendance(rows);

            return rows;
        };

    /* ========================================================
       LOAD ALL REPORT DATA
    ======================================================== */

    const loadReports =
        async () => {
            if (
                !fromDate ||
                !toDate
            ) {
                setError(
                    "Please select both dates.",
                );
                return;
            }

            if (
                fromDate > toDate
            ) {
                setError(
                    "From Date cannot be after To Date.",
                );
                return;
            }

            try {
                setLoading(true);
                setError("");

                await Promise.all([
                    loadEmployees(),
                    loadLeaves(),
                    loadAttendance(),
                ]);
            } catch (err) {
                console.error(
                    "Report loading error:",
                    err,
                );

                const message =
                    err?.response
                        ?.data
                        ?.message ||
                    err?.message ||
                    "Unable to load report data.";

                setError(
                    safeString(
                        message,
                    ),
                );
            } finally {
                setLoading(false);
            }
        };

    useEffect(() => {
        loadReports();
    }, [fromDate, toDate]);

    /* ========================================================
       DEPARTMENTS
    ======================================================== */

    const departments =
        useMemo(() => {
            const values =
                employees
                    .map(
                        (employee) =>
                            getDepartment(
                                employee,
                            ),
                    )
                    .map((value) =>
                        value.trim(),
                    )
                    .filter(Boolean);

            return [
                ...new Set(values),
            ].sort((a, b) =>
                a.localeCompare(b),
            );
        }, [employees]);

    /* ========================================================
       EMPLOYEE REPORT
    ======================================================== */

    const employeeReport =
        useMemo(() => {
            return employees.map(
                (employee) => {
                    const employeeId =
                        getEmployeeId(
                            employee,
                        );

                    const name =
                        getEmployeeName(
                            employee,
                        );

                    const employeeDepartment =
                        getDepartment(
                            employee,
                        );

                    const joiningDate =
                        employee.joiningDate ||
                        employee.dateOfJoining;

                    return {
                        id:
                            employee._id ||
                            employeeId ||
                            name,

                        employeeId:
                            employeeId ||
                            "-",

                        name,

                        department:
                            employeeDepartment ||
                            "-",

                        designation:
                            getDesignation(
                                employee,
                            ) || "-",

                        joiningDate,

                        status:
                            getEmploymentStatus(
                                employee,
                            ),
                    };
                },
            );
        }, [employees]);

    /* ========================================================
       LEAVE REPORT
    ======================================================== */

    const leaveReport =
        useMemo(() => {
            return leaves.map(
                (leave) => {
                    const rawEmployee =
                        leave.employeeId;

                    let employee =
                        rawEmployee;

                    if (
                        !isObject(
                            rawEmployee,
                        )
                    ) {
                        employee =
                            employeeMap.get(
                                String(
                                    rawEmployee,
                                ),
                            ) ||
                            null;
                    }

                    const employeeId =
                        getEmployeeId(
                            employee ||
                                rawEmployee,
                        );

                    const employeeName =
                        getEmployeeName(
                            employee ||
                                rawEmployee,
                        );

                    const employeeDepartment =
                        getDepartment(
                            employee,
                        );

                    return {
                        id:
                            leave._id ||
                            `${employeeId}-${leave.fromDate}`,

                        employeeId:
                            employeeId ||
                            "-",

                        employeeName,

                        department:
                            employeeDepartment ||
                            "-",

                        leaveType:
                            safeString(
                                leave.leaveType ||
                                    leave.leaveTypeName ||
                                    leave.leaveTypeId,
                            ) || "-",

                        fromDate:
                            leave.fromDate,

                        toDate:
                            leave.toDate,

                        days:
                            safeNumber(
                                leave.totalDays,
                            ),

                        status:
                            normalizeStatus(
                                leave.status,
                            ),
                    };
                },
            );
        }, [
            leaves,
            employeeMap,
        ]);

    /* ========================================================
       ATTENDANCE REPORT
    ======================================================== */

    const attendanceReport =
        useMemo(() => {
            return attendance.map(
                (record) => {
                    const rawEmployee =
                        record.employeeId;

                    let employee =
                        rawEmployee;

                    if (
                        !isObject(
                            rawEmployee,
                        )
                    ) {
                        employee =
                            employeeMap.get(
                                String(
                                    rawEmployee,
                                ),
                            ) ||
                            null;
                    }

                    const employeeId =
                        getEmployeeId(
                            employee ||
                                rawEmployee,
                        );

                    const employeeName =
                        getEmployeeName(
                            employee ||
                                rawEmployee,
                        );

                    const employeeDepartment =
                        getDepartment(
                            employee,
                        );

                    return {
                        id:
                            record._id ||
                            `${employeeId}-${record.attendanceDate}`,

                        employeeId:
                            employeeId ||
                            "-",

                        employeeName,

                        department:
                            employeeDepartment ||
                            "-",

                        attendanceDate:
                            record.attendanceDate,

                        checkIn:
                            record.checkIn,

                        checkOut:
                            record.checkOut,

                        workingMinutes:
                            safeNumber(
                                record.workingMinutes,
                            ),

                        lateMinutes:
                            safeNumber(
                                record.lateMinutes,
                            ),

                        overtimeMinutes:
                            safeNumber(
                                record.overtimeMinutes,
                            ),

                        status:
                            normalizeStatus(
                                record.status,
                            ),
                    };
                },
            );
        }, [
            attendance,
            employeeMap,
        ]);

    /* ========================================================
       DEPARTMENT REPORT
    ======================================================== */

    const departmentReport =
        useMemo(() => {
            const map = new Map();

            employees.forEach(
                (employee) => {
                    const name =
                        getDepartment(
                            employee,
                        ) ||
                        "Unassigned";

                    if (
                        !map.has(name)
                    ) {
                        map.set(name, {
                            name,
                            employees: 0,
                            active: 0,
                            inactive: 0,
                            attendanceTotal: 0,
                            attendancePresent: 0,
                            leaveRequests: 0,
                        });
                    }

                    const item =
                        map.get(name);

                    item.employees += 1;

                    if (
                        getEmploymentStatus(
                            employee,
                        ) === "ACTIVE"
                    ) {
                        item.active += 1;
                    } else {
                        item.inactive += 1;
                    }
                },
            );

            attendanceReport.forEach(
                (record) => {
                    const name =
                        record.department ||
                        "Unassigned";

                    if (
                        !map.has(name)
                    ) {
                        map.set(name, {
                            name,
                            employees: 0,
                            active: 0,
                            inactive: 0,
                            attendanceTotal: 0,
                            attendancePresent: 0,
                            leaveRequests: 0,
                        });
                    }

                    const item =
                        map.get(name);

                    item.attendanceTotal += 1;

                    if (
                        record.status ===
                            "PRESENT" ||
                        record.status ===
                            "LATE"
                    ) {
                        item.attendancePresent += 1;
                    }
                },
            );

            leaveReport.forEach(
                (leave) => {
                    const name =
                        leave.department ||
                        "Unassigned";

                    if (
                        !map.has(name)
                    ) {
                        map.set(name, {
                            name,
                            employees: 0,
                            active: 0,
                            inactive: 0,
                            attendanceTotal: 0,
                            attendancePresent: 0,
                            leaveRequests: 0,
                        });
                    }

                    map.get(
                        name,
                    ).leaveRequests += 1;
                },
            );

            return Array.from(
                map.values(),
            ).map((item) => ({
                name: item.name,

                employees:
                    item.employees,

                active:
                    item.active,

                inactive:
                    item.inactive,

                attendanceRate:
                    item.attendanceTotal >
                    0
                        ? (item.attendancePresent /
                              item.attendanceTotal) *
                          100
                        : 0,

                leaveRequests:
                    item.leaveRequests,
            }));
        }, [
            employees,
            attendanceReport,
            leaveReport,
        ]);

    /* ========================================================
       ATTENDANCE SUMMARY
    ======================================================== */

    const attendanceSummary =
        useMemo(() => {
            const total =
                attendanceReport.length;

            const present =
                attendanceReport.filter(
                    (item) =>
                        item.status ===
                            "PRESENT" ||
                        item.status ===
                            "LATE",
                ).length;

            const absent =
                attendanceReport.filter(
                    (item) =>
                        item.status ===
                        "ABSENT",
                ).length;

            const late =
                attendanceReport.filter(
                    (item) =>
                        item.status ===
                        "LATE",
                ).length;

            const leave =
                attendanceReport.filter(
                    (item) =>
                        item.status ===
                        "ON_LEAVE",
                ).length;

            return {
                totalEmployees:
                    employees.length,

                present,

                absent,

                late,

                leave,

                attendanceRate:
                    total > 0
                        ? (present / total) *
                          100
                        : 0,
            };
        }, [
            attendanceReport,
            employees,
        ]);

    /* ========================================================
       LEAVE SUMMARY
    ======================================================== */

    const leaveSummary =
        useMemo(() => {
            return {
                totalRequests:
                    leaveReport.length,

                pending:
                    leaveReport.filter(
                        (item) =>
                            item.status ===
                            "PENDING",
                    ).length,

                approved:
                    leaveReport.filter(
                        (item) =>
                            item.status ===
                            "APPROVED",
                    ).length,

                rejected:
                    leaveReport.filter(
                        (item) =>
                            item.status ===
                            "REJECTED",
                    ).length,

                cancelled:
                    leaveReport.filter(
                        (item) =>
                            item.status ===
                            "CANCELLED",
                    ).length,

                totalDays:
                    leaveReport.reduce(
                        (
                            total,
                            item,
                        ) =>
                            total +
                            safeNumber(
                                item.days,
                            ),
                        0,
                    ),
            };
        }, [leaveReport]);

    /* ========================================================
       EMPLOYEE SUMMARY
    ======================================================== */

    const employeeSummary =
        useMemo(() => {
            const active =
                employees.filter(
                    (employee) =>
                        getEmploymentStatus(
                            employee,
                        ) === "ACTIVE",
                ).length;

            const newEmployees =
                employees.filter(
                    (employee) => {
                        const joiningDate =
                            employee.joiningDate ||
                            employee.dateOfJoining;

                        if (
                            !joiningDate
                        ) {
                            return false;
                        }

                        const joining =
                            new Date(
                                joiningDate,
                            );

                        const from =
                            new Date(
                                `${fromDate}T00:00:00`,
                            );

                        const to =
                            new Date(
                                `${toDate}T23:59:59`,
                            );

                        return (
                            joining >=
                                from &&
                            joining <=
                                to
                        );
                    },
                ).length;

            return {
                total:
                    employees.length,

                active,

                inactive:
                    employees.length -
                    active,

                newEmployees,
            };
        }, [
            employees,
            fromDate,
            toDate,
        ]);

    /* ========================================================
       DEPARTMENT SUMMARY
    ======================================================== */

    const departmentSummary =
        useMemo(() => {
            if (
                departmentReport.length ===
                0
            ) {
                return {
                    departments: 0,
                    totalEmployees: 0,
                    largestDepartment:
                        "-",
                    averageEmployees: 0,
                };
            }

            const largest =
                [...departmentReport].sort(
                    (a, b) =>
                        b.employees -
                        a.employees,
                )[0];

            const totalEmployees =
                departmentReport.reduce(
                    (
                        total,
                        item,
                    ) =>
                        total +
                        item.employees,
                    0,
                );

            return {
                departments:
                    departmentReport.length,

                totalEmployees,

                largestDepartment:
                    largest?.name ||
                    "-",

                averageEmployees:
                    departmentReport.length >
                    0
                        ? (
                              totalEmployees /
                              departmentReport.length
                          ).toFixed(1)
                        : 0,
            };
        }, [
            departmentReport,
        ]);

    /* ========================================================
       CURRENT ROWS
    ======================================================== */

    const currentRows =
        useMemo(() => {
            switch (reportType) {
                case REPORT_TYPES.ATTENDANCE:
                    return attendanceReport;

                case REPORT_TYPES.LEAVE:
                    return leaveReport;

                case REPORT_TYPES.EMPLOYEE:
                    return employeeReport;

                case REPORT_TYPES.DEPARTMENT:
                    return departmentReport;

                default:
                    return [];
            }
        }, [
            reportType,
            attendanceReport,
            leaveReport,
            employeeReport,
            departmentReport,
        ]);

    /* ========================================================
       FILTER
    ======================================================== */

    const filteredRows =
        useMemo(() => {
            const searchValue =
                search
                    .trim()
                    .toLowerCase();

            return currentRows.filter(
                (row) => {
                    const rowName =
                        safeString(
                            row.employeeName ||
                                row.name,
                        );

                    const rowId =
                        safeString(
                            row.employeeId,
                        );

                    const rowDepartment =
                        safeString(
                            row.department,
                        );

                    const matchesSearch =
                        !searchValue ||
                        rowName
                            .toLowerCase()
                            .includes(
                                searchValue,
                            ) ||
                        rowId
                            .toLowerCase()
                            .includes(
                                searchValue,
                            ) ||
                        rowDepartment
                            .toLowerCase()
                            .includes(
                                searchValue,
                            );

                    const matchesDepartment =
                        department ===
                            "all" ||
                        rowDepartment ===
                            department;

                    return (
                        matchesSearch &&
                        matchesDepartment
                    );
                },
            );
        }, [
            currentRows,
            search,
            department,
        ]);

    /* ========================================================
       CURRENT SUMMARY
    ======================================================== */

    const currentSummary =
        useMemo(() => {
            switch (reportType) {
                case REPORT_TYPES.ATTENDANCE:
                    return attendanceSummary;

                case REPORT_TYPES.LEAVE:
                    return leaveSummary;

                case REPORT_TYPES.EMPLOYEE:
                    return employeeSummary;

                case REPORT_TYPES.DEPARTMENT:
                    return departmentSummary;

                default:
                    return {};
            }
        }, [
            reportType,
            attendanceSummary,
            leaveSummary,
            employeeSummary,
            departmentSummary,
        ]);

    /* ========================================================
       CSV EXPORT
    ======================================================== */

    const handleExport = () => {
        if (
            filteredRows.length ===
            0
        ) {
            return;
        }

        let headers = [];
        let data = [];

        if (
            reportType ===
            REPORT_TYPES.ATTENDANCE
        ) {
            headers = [
                "Employee ID",
                "Employee Name",
                "Department",
                "Date",
                "Check In",
                "Check Out",
                "Working Minutes",
                "Late Minutes",
                "Overtime Minutes",
                "Status",
            ];

            data =
                filteredRows.map(
                    (row) => [
                        row.employeeId,
                        row.employeeName,
                        row.department,
                        formatDate(
                            row.attendanceDate,
                        ),
                        formatTime(
                            row.checkIn,
                        ),
                        formatTime(
                            row.checkOut,
                        ),
                        row.workingMinutes,
                        row.lateMinutes,
                        row.overtimeMinutes,
                        row.status,
                    ],
                );
        } else if (
            reportType ===
            REPORT_TYPES.LEAVE
        ) {
            headers = [
                "Employee ID",
                "Employee Name",
                "Department",
                "Leave Type",
                "From Date",
                "To Date",
                "Days",
                "Status",
            ];

            data =
                filteredRows.map(
                    (row) => [
                        row.employeeId,
                        row.employeeName,
                        row.department,
                        row.leaveType,
                        formatDate(
                            row.fromDate,
                        ),
                        formatDate(
                            row.toDate,
                        ),
                        row.days,
                        row.status,
                    ],
                );
        } else if (
            reportType ===
            REPORT_TYPES.EMPLOYEE
        ) {
            headers = [
                "Employee ID",
                "Name",
                "Department",
                "Designation",
                "Joining Date",
                "Status",
            ];

            data =
                filteredRows.map(
                    (row) => [
                        row.employeeId,
                        row.name,
                        row.department,
                        row.designation,
                        formatDate(
                            row.joiningDate,
                        ),
                        row.status,
                    ],
                );
        } else {
            headers = [
                "Department",
                "Employees",
                "Active",
                "Inactive",
                "Attendance Rate",
                "Leave Requests",
            ];

            data =
                filteredRows.map(
                    (row) => [
                        row.name,
                        row.employees,
                        row.active,
                        row.inactive,
                        formatPercent(
                            row.attendanceRate,
                        ),
                        row.leaveRequests,
                    ],
                );
        }

        const csv = [
            headers,
            ...data,
        ]
            .map((row) =>
                row
                    .map(escapeCsv)
                    .join(","),
            )
            .join("\n");

        const blob =
            new Blob([csv], {
                type: "text/csv;charset=utf-8;",
            });

        const url =
            URL.createObjectURL(
                blob,
            );

        const link =
            document.createElement(
                "a",
            );

        link.href = url;

        link.download =
            `${reportType}-report-${fromDate}-to-${toDate}.csv`;

        document.body.appendChild(
            link,
        );

        link.click();

        document.body.removeChild(
            link,
        );

        URL.revokeObjectURL(url);
    };

    /* ========================================================
       RENDER
    ======================================================== */

    return (
        <div className="space-y-6">
            {/* HEADER */}

            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Reports
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Analyze employees,
                        attendance,
                        leaves and
                        departments.
                    </p>
                </div>

                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={
                            loadReports
                        }
                        disabled={
                            loading
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={17}
                            className={
                                loading
                                    ? "animate-spin"
                                    : ""
                            }
                        />

                        Refresh
                    </button>

                    <button
                        type="button"
                        onClick={
                            handleExport
                        }
                        disabled={
                            filteredRows.length ===
                            0
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Download
                            size={17}
                        />

                        Export
                    </button>
                </div>
            </div>

            {/* ERROR */}

            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* REPORT TYPES */}

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <ReportType
                    active={
                        reportType ===
                        REPORT_TYPES.ATTENDANCE
                    }
                    icon={
                        CalendarCheck
                    }
                    title="Attendance"
                    description="Attendance report"
                    onClick={() =>
                        setReportType(
                            REPORT_TYPES.ATTENDANCE,
                        )
                    }
                />

                <ReportType
                    active={
                        reportType ===
                        REPORT_TYPES.LEAVE
                    }
                    icon={
                        CalendarDays
                    }
                    title="Leave"
                    description="Leave report"
                    onClick={() =>
                        setReportType(
                            REPORT_TYPES.LEAVE,
                        )
                    }
                />

                <ReportType
                    active={
                        reportType ===
                        REPORT_TYPES.EMPLOYEE
                    }
                    icon={Users}
                    title="Employees"
                    description="Employee report"
                    onClick={() =>
                        setReportType(
                            REPORT_TYPES.EMPLOYEE,
                        )
                    }
                />

                <ReportType
                    active={
                        reportType ===
                        REPORT_TYPES.DEPARTMENT
                    }
                    icon={
                        BriefcaseBusiness
                    }
                    title="Departments"
                    description="Department report"
                    onClick={() =>
                        setReportType(
                            REPORT_TYPES.DEPARTMENT,
                        )
                    }
                />
            </div>

            {/* FILTERS */}

            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                    <FormField
                        label="From Date"
                        type="date"
                        value={
                            fromDate
                        }
                        onChange={(
                            event,
                        ) =>
                            setFromDate(
                                event
                                    .target
                                    .value,
                            )
                        }
                    />

                    <FormField
                        label="To Date"
                        type="date"
                        value={
                            toDate
                        }
                        onChange={(
                            event,
                        ) =>
                            setToDate(
                                event
                                    .target
                                    .value,
                            )
                        }
                    />

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Department
                        </label>

                        <select
                            value={
                                department
                            }
                            onChange={(
                                event,
                            ) =>
                                setDepartment(
                                    event
                                        .target
                                        .value,
                                )
                            }
                            className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400"
                        >
                            <option value="all">
                                All Departments
                            </option>

                            {departments.map(
                                (
                                    item,
                                ) => (
                                    <option
                                        key={
                                            item
                                        }
                                        value={
                                            item
                                        }
                                    >
                                        {
                                            item
                                        }
                                    </option>
                                ),
                            )}
                        </select>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Search
                        </label>

                        <div className="relative">
                            <Search
                                size={
                                    18
                                }
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="text"
                                value={
                                    search
                                }
                                onChange={(
                                    event,
                                ) =>
                                    setSearch(
                                        event
                                            .target
                                            .value,
                                    )
                                }
                                placeholder="Employee ID, name..."
                                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-slate-400"
                            />
                        </div>
                    </div>

                    <div className="flex items-end">
                        <button
                            type="button"
                            onClick={
                                loadReports
                            }
                            disabled={
                                loading
                            }
                            className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
                        >
                            {loading
                                ? "Loading..."
                                : "Generate Report"}
                        </button>
                    </div>
                </div>
            </div>

            {/* SUMMARY */}

            <Summary
                type={
                    reportType
                }
                data={
                    currentSummary
                }
            />

            {/* TABLE */}

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
                    <div>
                        <h2 className="font-semibold text-slate-900">
                            {getReportTitle(
                                reportType,
                            )}
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                            {fromDate}{" "}
                            to{" "}
                            {toDate}{" "}
                            ·{" "}
                            {
                                filteredRows.length
                            }{" "}
                            records
                        </p>
                    </div>

                    <BarChart3
                        size={20}
                        className="text-slate-400"
                    />
                </div>

                {loading ? (
                    <div className="px-5 py-12 text-center text-sm text-slate-500">
                        Loading report...
                    </div>
                ) : filteredRows.length ===
                  0 ? (
                    <div className="px-5 py-12 text-center text-sm text-slate-500">
                        No records found.
                    </div>
                ) : (
                    <>
                        {reportType ===
                            REPORT_TYPES.ATTENDANCE && (
                            <AttendanceTable
                                rows={
                                    filteredRows
                                }
                            />
                        )}

                        {reportType ===
                            REPORT_TYPES.LEAVE && (
                            <LeaveTable
                                rows={
                                    filteredRows
                                }
                            />
                        )}

                        {reportType ===
                            REPORT_TYPES.EMPLOYEE && (
                            <EmployeeTable
                                rows={
                                    filteredRows
                                }
                            />
                        )}

                        {reportType ===
                            REPORT_TYPES.DEPARTMENT && (
                            <DepartmentTable
                                rows={
                                    filteredRows
                                }
                            />
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

/* ============================================================
   REPORT TYPE
============================================================ */

const ReportType = ({
    active,
    icon: Icon,
    title,
    description,
    onClick,
}) => {
    return (
        <button
            type="button"
            onClick={
                onClick
            }
            className={[
                "rounded-xl border p-4 text-left transition",
                active
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50",
            ].join(" ")}
        >
            <Icon size={21} />

            <p className="mt-3 font-semibold">
                {title}
            </p>

            <p
                className={
                    active
                        ? "mt-1 text-xs text-slate-300"
                        : "mt-1 text-xs text-slate-500"
                }
            >
                {description}
            </p>
        </button>
    );
};

/* ============================================================
   SUMMARY
============================================================ */

const Summary = ({
    type,
    data,
}) => {
    let cards = [];

    if (
        type ===
        REPORT_TYPES.ATTENDANCE
    ) {
        cards = [
            {
                title: "Employees",
                value:
                    data.totalEmployees ||
                    0,
                icon: Users,
            },
            {
                title: "Present",
                value:
                    data.present ||
                    0,
                icon: UserCheck,
            },
            {
                title: "Absent",
                value:
                    data.absent ||
                    0,
                icon: UserX,
            },
            {
                title: "Attendance Rate",
                value:
                    formatPercent(
                        data.attendanceRate,
                    ),
                icon: BarChart3,
            },
        ];
    }

    if (
        type ===
        REPORT_TYPES.LEAVE
    ) {
        cards = [
            {
                title: "Requests",
                value:
                    data.totalRequests ||
                    0,
                icon: CalendarDays,
            },
            {
                title: "Pending",
                value:
                    data.pending ||
                    0,
                icon: Clock3,
            },
            {
                title: "Approved",
                value:
                    data.approved ||
                    0,
                icon: UserCheck,
            },
            {
                title: "Rejected",
                value:
                    data.rejected ||
                    0,
                icon: UserX,
            },
        ];
    }

    if (
        type ===
        REPORT_TYPES.EMPLOYEE
    ) {
        cards = [
            {
                title: "Total Employees",
                value:
                    data.total ||
                    0,
                icon: Users,
            },
            {
                title: "Active",
                value:
                    data.active ||
                    0,
                icon: UserCheck,
            },
            {
                title: "Inactive",
                value:
                    data.inactive ||
                    0,
                icon: UserX,
            },
            {
                title: "New Employees",
                value:
                    data.newEmployees ||
                    0,
                icon: BarChart3,
            },
        ];
    }

    if (
        type ===
        REPORT_TYPES.DEPARTMENT
    ) {
        cards = [
            {
                title: "Departments",
                value:
                    data.departments ||
                    0,
                icon:
                    BriefcaseBusiness,
            },
            {
                title: "Employees",
                value:
                    data.totalEmployees ||
                    0,
                icon: Users,
            },
            {
                title: "Largest Department",
                value:
                    data.largestDepartment ||
                    "-",
                icon: BarChart3,
            },
            {
                title: "Average Employees",
                value:
                    data.averageEmployees ||
                    0,
                icon: Users,
            },
        ];
    }

    return (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {cards.map(
                (card) => (
                    <StatCard
                        key={
                            card.title
                        }
                        {...card}
                    />
                ),
            )}
        </div>
    );
};

/* ============================================================
   STAT CARD
============================================================ */

const StatCard = ({
    title,
    value,
    icon: Icon,
}) => {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-sm text-slate-500">
                        {title}
                    </p>

                    <p className="mt-2 truncate text-2xl font-bold text-slate-900">
                        {safeString(
                            value,
                        ) || "0"}
                    </p>
                </div>

                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                    <Icon
                        size={19}
                        className="text-slate-600"
                    />
                </div>
            </div>
        </div>
    );
};

/* ============================================================
   ATTENDANCE TABLE
============================================================ */

const AttendanceTable = ({
    rows,
}) => {
    return (
        <ResponsiveTable>
            <thead>
                <tr>
                    <th>
                        Employee
                    </th>

                    <th>
                        Department
                    </th>

                    <th>
                        Date
                    </th>

                    <th>
                        Check In
                    </th>

                    <th>
                        Check Out
                    </th>

                    <th>
                        Working
                    </th>

                    <th>
                        Late
                    </th>

                    <th>
                        Overtime
                    </th>

                    <th>
                        Status
                    </th>
                </tr>
            </thead>

            <tbody>
                {rows.map(
                    (row) => (
                        <tr
                            key={
                                row.id
                            }
                        >
                            <td>
                                <EmployeeName
                                    name={
                                        row.employeeName
                                    }
                                    id={
                                        row.employeeId
                                    }
                                />
                            </td>

                            <td>
                                {
                                    row.department
                                }
                            </td>

                            <td>
                                {formatDate(
                                    row.attendanceDate,
                                )}
                            </td>

                            <td>
                                <TimeValue
                                    value={
                                        row.checkIn
                                    }
                                />
                            </td>

                            <td>
                                <TimeValue
                                    value={
                                        row.checkOut
                                    }
                                />
                            </td>

                            <td>
                                {
                                    row.workingMinutes
                                }{" "}
                                min
                            </td>

                            <td>
                                {
                                    row.lateMinutes
                                }{" "}
                                min
                            </td>

                            <td>
                                {
                                    row.overtimeMinutes
                                }{" "}
                                min
                            </td>

                            <td>
                                <StatusBadge
                                    status={
                                        row.status
                                    }
                                />
                            </td>
                        </tr>
                    ),
                )}
            </tbody>
        </ResponsiveTable>
    );
};

/* ============================================================
   LEAVE TABLE
============================================================ */

const LeaveTable = ({
    rows,
}) => {
    return (
        <ResponsiveTable>
            <thead>
                <tr>
                    <th>
                        Employee
                    </th>

                    <th>
                        Department
                    </th>

                    <th>
                        Leave Type
                    </th>

                    <th>
                        From
                    </th>

                    <th>
                        To
                    </th>

                    <th>
                        Days
                    </th>

                    <th>
                        Status
                    </th>
                </tr>
            </thead>

            <tbody>
                {rows.map(
                    (row) => (
                        <tr
                            key={
                                row.id
                            }
                        >
                            <td>
                                <EmployeeName
                                    name={
                                        row.employeeName
                                    }
                                    id={
                                        row.employeeId
                                    }
                                />
                            </td>

                            <td>
                                {
                                    row.department
                                }
                            </td>

                            <td>
                                {
                                    row.leaveType
                                }
                            </td>

                            <td>
                                {formatDate(
                                    row.fromDate,
                                )}
                            </td>

                            <td>
                                {formatDate(
                                    row.toDate,
                                )}
                            </td>

                            <td>
                                {
                                    row.days
                                }
                            </td>

                            <td>
                                <StatusBadge
                                    status={
                                        row.status
                                    }
                                />
                            </td>
                        </tr>
                    ),
                )}
            </tbody>
        </ResponsiveTable>
    );
};

/* ============================================================
   EMPLOYEE TABLE
============================================================ */

const EmployeeTable = ({
    rows,
}) => {
    return (
        <ResponsiveTable>
            <thead>
                <tr>
                    <th>
                        Employee
                    </th>

                    <th>
                        Department
                    </th>

                    <th>
                        Designation
                    </th>

                    <th>
                        Joining Date
                    </th>

                    <th>
                        Status
                    </th>
                </tr>
            </thead>

            <tbody>
                {rows.map(
                    (row) => (
                        <tr
                            key={
                                row.id
                            }
                        >
                            <td>
                                <EmployeeName
                                    name={
                                        row.name
                                    }
                                    id={
                                        row.employeeId
                                    }
                                />
                            </td>

                            <td>
                                {
                                    row.department
                                }
                            </td>

                            <td>
                                {
                                    row.designation
                                }
                            </td>

                            <td>
                                {formatDate(
                                    row.joiningDate,
                                )}
                            </td>

                            <td>
                                <StatusBadge
                                    status={
                                        row.status
                                    }
                                />
                            </td>
                        </tr>
                    ),
                )}
            </tbody>
        </ResponsiveTable>
    );
};

/* ============================================================
   DEPARTMENT TABLE
============================================================ */

const DepartmentTable = ({
    rows,
}) => {
    return (
        <ResponsiveTable>
            <thead>
                <tr>
                    <th>
                        Department
                    </th>

                    <th>
                        Employees
                    </th>

                    <th>
                        Active
                    </th>

                    <th>
                        Inactive
                    </th>

                    <th>
                        Attendance
                    </th>

                    <th>
                        Leave Requests
                    </th>
                </tr>
            </thead>

            <tbody>
                {rows.map(
                    (row) => (
                        <tr
                            key={
                                row.name
                            }
                        >
                            <td className="font-medium text-slate-900">
                                {
                                    row.name
                                }
                            </td>

                            <td>
                                {
                                    row.employees
                                }
                            </td>

                            <td>
                                {
                                    row.active
                                }
                            </td>

                            <td>
                                {
                                    row.inactive
                                }
                            </td>

                            <td>
                                <Rate
                                    value={
                                        row.attendanceRate
                                    }
                                />
                            </td>

                            <td>
                                {
                                    row.leaveRequests
                                }
                            </td>
                        </tr>
                    ),
                )}
            </tbody>
        </ResponsiveTable>
    );
};

/* ============================================================
   RESPONSIVE TABLE
============================================================ */

const ResponsiveTable = ({
    children,
}) => {
    return (
        <div className="overflow-x-auto">
            <table className="w-full text-left text-sm [&_td]:border-t [&_td]:border-slate-100 [&_td]:px-5 [&_td]:py-3 [&_th]:bg-slate-50 [&_th]:px-5 [&_th]:py-3 [&_th]:text-xs [&_th]:font-semibold [&_th]:uppercase [&_th]:tracking-wide [&_th]:text-slate-500">
                {children}
            </table>
        </div>
    );
};

/* ============================================================
   EMPLOYEE NAME
============================================================ */

const EmployeeName = ({
    name,
    id,
}) => {
    const safeName =
        safeString(name) ||
        "Unknown Employee";

    const safeId =
        safeString(id) || "-";

    return (
        <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700">
                {getInitials(
                    safeName,
                )}
            </div>

            <div>
                <p className="font-medium text-slate-900">
                    {safeName}
                </p>

                <p className="text-xs text-slate-500">
                    {safeId}
                </p>
            </div>
        </div>
    );
};

/* ============================================================
   TIME
============================================================ */

const TimeValue = ({
    value,
}) => {
    return (
        <span className="text-slate-600">
            {formatTime(value)}
        </span>
    );
};

/* ============================================================
   RATE
============================================================ */

const Rate = ({
    value,
}) => {
    return (
        <span className="font-medium text-slate-700">
            {formatPercent(
                value,
            )}
        </span>
    );
};

/* ============================================================
   STATUS BADGE
============================================================ */

const StatusBadge = ({
    status,
}) => {
    const normalized =
        normalizeStatus(
            status,
        );

    const labels = {
        ACTIVE: "Active",
        INACTIVE: "Inactive",

        PRESENT: "Present",
        ABSENT: "Absent",
        LATE: "Late",
        HALF_DAY: "Half Day",
        ON_LEAVE: "On Leave",

        PENDING: "Pending",
        APPROVED: "Approved",
        REJECTED: "Rejected",
        CANCELLED: "Cancelled",
    };

    const styles = {
        ACTIVE:
            "bg-emerald-50 text-emerald-700",

        INACTIVE:
            "bg-slate-100 text-slate-600",

        PRESENT:
            "bg-emerald-50 text-emerald-700",

        ABSENT:
            "bg-red-50 text-red-700",

        LATE:
            "bg-amber-50 text-amber-700",

        HALF_DAY:
            "bg-blue-50 text-blue-700",

        ON_LEAVE:
            "bg-purple-50 text-purple-700",

        PENDING:
            "bg-amber-50 text-amber-700",

        APPROVED:
            "bg-emerald-50 text-emerald-700",

        REJECTED:
            "bg-red-50 text-red-700",

        CANCELLED:
            "bg-slate-100 text-slate-600",
    };

    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                styles[
                    normalized
                ] ||
                "bg-slate-100 text-slate-600"
            }`}
        >
            {labels[
                normalized
            ] ||
                safeString(
                    status,
                ) ||
                "-"}
        </span>
    );
};

/* ============================================================
   FORM FIELD
============================================================ */

const FormField = ({
    label,
    type,
    value,
    onChange,
}) => {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {label}
            </label>

            <input
                type={type}
                value={
                    value || ""
                }
                onChange={
                    onChange
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
            />
        </div>
    );
};

/* ============================================================
   REPORT TITLE
============================================================ */

const getReportTitle = (
    type,
) => {
    switch (type) {
        case REPORT_TYPES.ATTENDANCE:
            return "Attendance Report";

        case REPORT_TYPES.LEAVE:
            return "Leave Report";

        case REPORT_TYPES.EMPLOYEE:
            return "Employee Report";

        case REPORT_TYPES.DEPARTMENT:
            return "Department Report";

        default:
            return "Report";
    }
};

export default Report;

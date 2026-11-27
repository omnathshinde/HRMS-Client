import { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    Clock3,
    CheckCircle2,
    XCircle,
    Search,
    Plus,
    MoreVertical,
    Eye,
    Pencil,
    Check,
    X,
    Ban,
} from "lucide-react";

import employeeApi from "src/apis/employee.api";
import leaveApi from "src/apis/leave.api";

/*
|--------------------------------------------------------------------------
| Constants
|--------------------------------------------------------------------------
*/

const LIMIT = 5;

const LEAVE_TYPES = [
    "Casual Leave",
    "Sick Leave",
    "Earned Leave",
    "Unpaid Leave",
];

const STATUS = {
    PENDING: "PENDING",
    APPROVED: "APPROVED",
    REJECTED: "REJECTED",
    CANCELLED: "CANCELLED",
};

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

const getId = (value) => {
    if (!value) {
        return "";
    }

    if (typeof value === "string") {
        return value;
    }

    if (typeof value === "object") {
        return value._id || "";
    }

    return "";
};

const getEmployeeName = (employee) => {
    if (!employee) {
        return "Unknown Employee";
    }

    if (typeof employee === "string") {
        return employee;
    }

    return (
        [employee.firstName, employee.lastName]
            .filter(Boolean)
            .join(" ") ||
        employee.name ||
        employee.email ||
        "Unknown Employee"
    );
};

const getEmployeeNumber = (employee) => {
    if (!employee) {
        return "-";
    }

    if (
        typeof employee === "object" &&
        employee.employeeId !== undefined &&
        employee.employeeId !== null
    ) {
        return String(employee.employeeId);
    }

    return "-";
};

const formatDate = (value) => {
    if (!value) {
        return "-";
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "-";
    }

    return date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

const formatDateInput = (value) => {
    if (!value) {
        return "";
    }

    /*
     * If already YYYY-MM-DD, don't run it through
     * Date because timezone conversion can change
     * the displayed day.
     */
    if (
        typeof value === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
        return value;
    }

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
        return "";
    }

    const year = date.getFullYear();

    const month = String(
        date.getMonth() + 1,
    ).padStart(2, "0");

    const day = String(
        date.getDate(),
    ).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

const normalizeStatus = (status) =>
    String(status || "").toUpperCase();

const statusLabel = (status) => {
    const labels = {
        PENDING: "Pending",
        APPROVED: "Approved",
        REJECTED: "Rejected",
        CANCELLED: "Cancelled",
    };

    return (
        labels[normalizeStatus(status)] ||
        status ||
        "-"
    );
};

const getErrorMessage = (
    error,
    fallback,
) => {
    return (
        error?.response?.data?.message ||
        error?.response?.data?.error ||
        error?.message ||
        fallback
    );
};

/*
|--------------------------------------------------------------------------
| Main Component
|--------------------------------------------------------------------------
*/

const Leave = () => {
    const [leaves, setLeaves] = useState([]);
    const [employees, setEmployees] = useState([]);

    const [loading, setLoading] = useState(false);
    const [employeeLoading, setEmployeeLoading] =
        useState(false);

    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");
    const [leaveType, setLeaveType] = useState("all");

    const [offset, setOffset] = useState(0);
    const [total, setTotal] = useState(0);

    const [selectedLeave, setSelectedLeave] =
        useState(null);

    const [showForm, setShowForm] =
        useState(false);

    const [showView, setShowView] =
        useState(false);

    const [showReject, setShowReject] =
        useState(false);

    const [openAction, setOpenAction] =
        useState(null);

    const [actionLoading, setActionLoading] =
        useState(false);

    /*
    |--------------------------------------------------------------------------
    | Load Employees
    |--------------------------------------------------------------------------
    */

    useEffect(() => {
        loadEmployees();
    }, []);

    const loadEmployees = async () => {
        try {
            setEmployeeLoading(true);

            const response =
                await employeeApi.getAll({
                    offset: 0,
                    limit: 100,
                    status: "ACTIVE",
                });

            const result =
                response?.data?.data ??
                response?.data ??
                {};

            const rows =
                result?.rows ??
                result?.employees ??
                (Array.isArray(result)
                    ? result
                    : []);

            const activeEmployees =
                Array.isArray(rows)
                    ? rows.filter(
                          (employee) =>
                              employee?.isActive !==
                              false,
                      )
                    : [];

            setEmployees(
                activeEmployees,
            );
        } catch (error) {
            console.error(
                "Failed to load employees:",
                error,
            );

            setEmployees([]);

            setError(
                getErrorMessage(
                    error,
                    "Failed to load employees.",
                ),
            );
        } finally {
            setEmployeeLoading(false);
        }
    };

    /*
    |--------------------------------------------------------------------------
    | Load Leaves
    |--------------------------------------------------------------------------
    */

    useEffect(() => {
        loadLeaves();
    }, [
        offset,
        status,
        leaveType,
    ]);

    const loadLeaves = async () => {
        try {
            setLoading(true);
            setError("");

            const params = {
                offset,
                limit: LIMIT,
            };

            if (status !== "all") {
                params.status =
                    status;
            }

            if (leaveType !== "all") {
                params.leaveType =
                    leaveType;
            }

            const response =
                await leaveApi.getAll(
                    params,
                );

            const result =
                response?.data?.data ??
                response?.data ??
                {};

            const rows =
                Array.isArray(
                    result?.rows,
                )
                    ? result.rows
                    : Array.isArray(
                          result,
                      )
                      ? result
                      : [];

            setLeaves(rows);

            setTotal(
                Number(
                    result?.total ??
                        rows.length ??
                        0,
                ),
            );
        } catch (error) {
            console.error(
                "Failed to load leaves:",
                error,
            );

            setLeaves([]);
            setTotal(0);

            setError(
                getErrorMessage(
                    error,
                    "Failed to load leave requests.",
                ),
            );
        } finally {
            setLoading(false);
        }
    };

    /*
    |--------------------------------------------------------------------------
    | Search
    |--------------------------------------------------------------------------
    */

    const filteredLeaves =
        useMemo(() => {
            const value =
                search
                    .trim()
                    .toLowerCase();

            if (!value) {
                return leaves;
            }

            return leaves.filter(
                (leave) => {
                    const employee =
                        leave?.employeeId;

                    const name =
                        getEmployeeName(
                            employee,
                        ).toLowerCase();

                    const employeeNumber =
                        getEmployeeNumber(
                            employee,
                        ).toLowerCase();

                    const email =
                        String(
                            employee?.email ||
                                "",
                        ).toLowerCase();

                    const reason =
                        String(
                            leave?.reason ||
                                "",
                        ).toLowerCase();

                    const leaveTypeValue =
                        String(
                            leave?.leaveType ||
                                "",
                        ).toLowerCase();

                    return (
                        name.includes(
                            value,
                        ) ||
                        employeeNumber.includes(
                            value,
                        ) ||
                        email.includes(
                            value,
                        ) ||
                        reason.includes(
                            value,
                        ) ||
                        leaveTypeValue.includes(
                            value,
                        )
                    );
                },
            );
        }, [
            leaves,
            search,
        ]);

    /*
    |--------------------------------------------------------------------------
    | Summary
    |--------------------------------------------------------------------------
    */

    const summary =
        useMemo(() => {
            return {
                total,

                pending:
                    leaves.filter(
                        (item) =>
                            normalizeStatus(
                                item?.status,
                            ) ===
                            STATUS.PENDING,
                    ).length,

                approved:
                    leaves.filter(
                        (item) =>
                            normalizeStatus(
                                item?.status,
                            ) ===
                            STATUS.APPROVED,
                    ).length,

                rejected:
                    leaves.filter(
                        (item) =>
                            normalizeStatus(
                                item?.status,
                            ) ===
                            STATUS.REJECTED,
                    ).length,
            };
        }, [
            leaves,
            total,
        ]);

    /*
    |--------------------------------------------------------------------------
    | Pagination
    |--------------------------------------------------------------------------
    */

    const totalPages =
        Math.max(
            Math.ceil(
                total / LIMIT,
            ),
            1,
        );

    const currentPage =
        Math.floor(
            offset / LIMIT,
        ) + 1;

    const handlePrevious = () => {
        setOffset(
            (previous) =>
                Math.max(
                    previous -
                        LIMIT,
                    0,
                ),
        );
    };

    const handleNext = () => {
        if (
            currentPage <
            totalPages
        ) {
            setOffset(
                (previous) =>
                    previous +
                    LIMIT,
            );
        }
    };

    /*
    |--------------------------------------------------------------------------
    | Open Form
    |--------------------------------------------------------------------------
    */

    const openCreateForm = () => {
        setSelectedLeave(null);
        setShowForm(true);
        setError("");
    };

    const closeAllModals = () => {
        if (actionLoading) {
            return;
        }

        setShowForm(false);
        setShowView(false);
        setShowReject(false);
        setSelectedLeave(null);
    };

    /*
    |--------------------------------------------------------------------------
    | View
    |--------------------------------------------------------------------------
    */

    const handleView = (
        leave,
    ) => {
        setSelectedLeave(leave);
        setShowView(true);
        setOpenAction(null);
    };

    /*
    |--------------------------------------------------------------------------
    | Edit
    |--------------------------------------------------------------------------
    */

    const handleEdit = (
        leave,
    ) => {
        if (
            normalizeStatus(
                leave?.status,
            ) !== STATUS.PENDING
        ) {
            alert(
                "Only pending leave can be edited.",
            );

            return;
        }

        setSelectedLeave(leave);
        setShowForm(true);
        setOpenAction(null);
        setError("");
    };

    /*
    |--------------------------------------------------------------------------
    | Approve
    |--------------------------------------------------------------------------
    */

    const handleApprove =
        async (leave) => {
            if (
                normalizeStatus(
                    leave?.status,
                ) !== STATUS.PENDING
            ) {
                return;
            }

            const employeeName =
                getEmployeeName(
                    leave?.employeeId,
                );

            const confirmed =
                window.confirm(
                    `Approve leave for ${employeeName}?`,
                );

            if (!confirmed) {
                return;
            }

            try {
                setActionLoading(
                    true,
                );

                setOpenAction(null);

                await leaveApi.approve(
                    leave._id,
                );

                await loadLeaves();
            } catch (error) {
                console.error(
                    "Approve leave error:",
                    error,
                );

                alert(
                    getErrorMessage(
                        error,
                        "Failed to approve leave.",
                    ),
                );
            } finally {
                setActionLoading(
                    false,
                );
            }
        };

    /*
    |--------------------------------------------------------------------------
    | Reject
    |--------------------------------------------------------------------------
    */

    const handleReject = (
        leave,
    ) => {
        if (
            normalizeStatus(
                leave?.status,
            ) !== STATUS.PENDING
        ) {
            return;
        }

        setSelectedLeave(leave);
        setShowReject(true);
        setOpenAction(null);
    };

    /*
    |--------------------------------------------------------------------------
    | Cancel
    |--------------------------------------------------------------------------
    */

    const handleCancel =
        async (leave) => {
            const currentStatus =
                normalizeStatus(
                    leave?.status,
                );

            if (
                ![
                    STATUS.PENDING,
                    STATUS.APPROVED,
                ].includes(
                    currentStatus,
                )
            ) {
                return;
            }

            const employeeName =
                getEmployeeName(
                    leave?.employeeId,
                );

            const confirmed =
                window.confirm(
                    `Cancel leave for ${employeeName}?`,
                );

            if (!confirmed) {
                return;
            }

            try {
                setActionLoading(
                    true,
                );

                setOpenAction(null);

                await leaveApi.cancel(
                    leave._id,
                );

                await loadLeaves();
            } catch (error) {
                console.error(
                    "Cancel leave error:",
                    error,
                );

                alert(
                    getErrorMessage(
                        error,
                        "Failed to cancel leave.",
                    ),
                );
            } finally {
                setActionLoading(
                    false,
                );
            }
        };

    /*
    |--------------------------------------------------------------------------
    | Render
    |--------------------------------------------------------------------------
    */

    return (
        <div
            className="space-y-6"
            onClick={() =>
                openAction &&
                setOpenAction(null)
            }
        >
            {/* HEADER */}

            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Leave Management
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage employee leave requests,
                        approvals and cancellations.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={(event) => {
                        event.stopPropagation();
                        openCreateForm();
                    }}
                    disabled={
                        employeeLoading
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    <Plus size={18} />

                    Apply Leave
                </button>
            </div>

            {/* ERROR */}

            {error && (
                <div className="flex items-start justify-between gap-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <span>
                        {error}
                    </span>

                    <button
                        type="button"
                        onClick={() =>
                            setError("")
                        }
                        className="font-semibold"
                    >
                        ×
                    </button>
                </div>
            )}

            {/* SUMMARY */}

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
                <StatCard
                    title="Total Requests"
                    value={
                        summary.total
                    }
                    icon={
                        CalendarDays
                    }
                />

                <StatCard
                    title="Pending"
                    value={
                        summary.pending
                    }
                    icon={Clock3}
                />

                <StatCard
                    title="Approved"
                    value={
                        summary.approved
                    }
                    icon={
                        CheckCircle2
                    }
                />

                <StatCard
                    title="Rejected"
                    value={
                        summary.rejected
                    }
                    icon={XCircle}
                />
            </div>

            {/* TABLE */}

            <div
                className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
                onClick={(event) =>
                    event.stopPropagation()
                }
            >
                {/* FILTERS */}

                <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row">
                    <div className="relative w-full sm:max-w-sm">
                        <Search
                            size={18}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            value={
                                search
                            }
                            onChange={(
                                event,
                            ) => {
                                setSearch(
                                    event
                                        .target
                                        .value,
                                );

                                setOffset(
                                    0,
                                );
                            }}
                            placeholder="Search employee, ID, email..."
                            className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-slate-400 focus:ring-1 focus:ring-slate-200"
                        />
                    </div>

                    <select
                        value={
                            leaveType
                        }
                        onChange={(
                            event,
                        ) => {
                            setLeaveType(
                                event
                                    .target
                                    .value,
                            );

                            setOffset(
                                0,
                            );
                        }}
                        className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400"
                    >
                        <option value="all">
                            All Leave Types
                        </option>

                        {LEAVE_TYPES.map(
                            (type) => (
                                <option
                                    key={
                                        type
                                    }
                                    value={
                                        type
                                    }
                                >
                                    {type}
                                </option>
                            ),
                        )}
                    </select>

                    <select
                        value={
                            status
                        }
                        onChange={(
                            event,
                        ) => {
                            setStatus(
                                event
                                    .target
                                    .value,
                            );

                            setOffset(
                                0,
                            );
                        }}
                        className="rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400"
                    >
                        <option value="all">
                            All Status
                        </option>

                        <option value="PENDING">
                            Pending
                        </option>

                        <option value="APPROVED">
                            Approved
                        </option>

                        <option value="REJECTED">
                            Rejected
                        </option>

                        <option value="CANCELLED">
                            Cancelled
                        </option>
                    </select>
                </div>

                {/* DESKTOP TABLE */}

                <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-4 py-3">
                                    Employee
                                </th>

                                <th className="px-4 py-3">
                                    Leave Type
                                </th>

                                <th className="px-4 py-3">
                                    Duration
                                </th>

                                <th className="px-4 py-3">
                                    Days
                                </th>

                                <th className="px-4 py-3">
                                    Reason
                                </th>

                                <th className="px-4 py-3">
                                    Status
                                </th>

                                <th className="px-4 py-3 text-right">
                                    Action
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td
                                        colSpan={
                                            7
                                        }
                                        className="px-4 py-10 text-center text-slate-500"
                                    >
                                        Loading leave
                                        requests...
                                    </td>
                                </tr>
                            ) : filteredLeaves.length ===
                              0 ? (
                                <tr>
                                    <td
                                        colSpan={
                                            7
                                        }
                                        className="px-4 py-10 text-center text-slate-500"
                                    >
                                        No leave
                                        requests
                                        found.
                                    </td>
                                </tr>
                            ) : (
                                filteredLeaves.map(
                                    (
                                        leave,
                                    ) => {
                                        const id =
                                            leave?._id;

                                        const employee =
                                            leave?.employeeId;

                                        const name =
                                            getEmployeeName(
                                                employee,
                                            );

                                        const employeeNumber =
                                            getEmployeeNumber(
                                                employee,
                                            );

                                        const currentStatus =
                                            normalizeStatus(
                                                leave?.status,
                                            );

                                        return (
                                            <tr
                                                key={
                                                    id
                                                }
                                                className="hover:bg-slate-50"
                                            >
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar
                                                            name={
                                                                name
                                                            }
                                                        />

                                                        <div className="min-w-0">
                                                            <p className="truncate font-medium text-slate-900">
                                                                {
                                                                    name
                                                                }
                                                            </p>

                                                            <p className="text-xs text-slate-500">
                                                                ID:{" "}
                                                                {
                                                                    employeeNumber
                                                                }
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-4 py-3 text-slate-600">
                                                    {leave?.leaveType ||
                                                        "-"}
                                                </td>

                                                <td className="px-4 py-3 text-slate-600">
                                                    <div>
                                                        {formatDate(
                                                            leave?.startDate,
                                                        )}
                                                    </div>

                                                    <div className="text-xs text-slate-400">
                                                        to{" "}
                                                        {formatDate(
                                                            leave?.endDate,
                                                        )}
                                                    </div>
                                                </td>

                                                <td className="px-4 py-3 font-medium">
                                                    {leave?.totalDays ??
                                                        0}
                                                </td>

                                                <td className="max-w-xs px-4 py-3">
                                                    <p
                                                        className="truncate text-slate-600"
                                                        title={
                                                            leave?.reason ||
                                                            ""
                                                        }
                                                    >
                                                        {leave?.reason ||
                                                            "-"}
                                                    </p>
                                                </td>

                                                <td className="px-4 py-3">
                                                    <StatusBadge
                                                        status={
                                                            currentStatus
                                                        }
                                                    />
                                                </td>

                                                <td className="relative px-4 py-3 text-right">
                                                    <button
                                                        type="button"
                                                        disabled={
                                                            actionLoading
                                                        }
                                                        onClick={() =>
                                                            setOpenAction(
                                                                openAction ===
                                                                    id
                                                                    ? null
                                                                    : id,
                                                            )
                                                        }
                                                        className="rounded-lg p-2 hover:bg-slate-100 disabled:opacity-50"
                                                    >
                                                        <MoreVertical
                                                            size={
                                                                18
                                                            }
                                                        />
                                                    </button>

                                                    {openAction ===
                                                        id && (
                                                        <ActionMenu
                                                            leave={
                                                                leave
                                                            }
                                                            onView={
                                                                handleView
                                                            }
                                                            onEdit={
                                                                handleEdit
                                                            }
                                                            onApprove={
                                                                handleApprove
                                                            }
                                                            onReject={
                                                                handleReject
                                                            }
                                                            onCancel={
                                                                handleCancel
                                                            }
                                                        />
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    },
                                )
                            )}
                        </tbody>
                    </table>
                </div>

                {/* MOBILE */}

                <div className="divide-y divide-slate-100 md:hidden">
                    {loading ? (
                        <div className="px-4 py-10 text-center text-sm text-slate-500">
                            Loading leave
                            requests...
                        </div>
                    ) : filteredLeaves.length ===
                      0 ? (
                        <div className="px-4 py-10 text-center text-sm text-slate-500">
                            No leave requests
                            found.
                        </div>
                    ) : (
                        filteredLeaves.map(
                            (leave) => {
                                const employee =
                                    leave?.employeeId;

                                const name =
                                    getEmployeeName(
                                        employee,
                                    );

                                const currentStatus =
                                    normalizeStatus(
                                        leave?.status,
                                    );

                                return (
                                    <div
                                        key={
                                            leave?._id
                                        }
                                        className="p-4"
                                    >
                                        <div className="flex gap-3">
                                            <Avatar
                                                name={
                                                    name
                                                }
                                            />

                                            <div className="min-w-0 flex-1">
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="min-w-0">
                                                        <p className="truncate font-medium text-slate-900">
                                                            {
                                                                name
                                                            }
                                                        </p>

                                                        <p className="text-xs text-slate-500">
                                                            ID:{" "}
                                                            {getEmployeeNumber(
                                                                employee,
                                                            )}
                                                        </p>
                                                    </div>

                                                    <StatusBadge
                                                        status={
                                                            currentStatus
                                                        }
                                                    />
                                                </div>

                                                <div className="mt-3 grid grid-cols-2 gap-2">
                                                    <Detail
                                                        label="Type"
                                                        value={
                                                            leave?.leaveType
                                                        }
                                                    />

                                                    <Detail
                                                        label="Days"
                                                        value={
                                                            leave?.totalDays ??
                                                            0
                                                        }
                                                    />

                                                    <Detail
                                                        label="From"
                                                        value={formatDate(
                                                            leave?.startDate,
                                                        )}
                                                    />

                                                    <Detail
                                                        label="To"
                                                        value={formatDate(
                                                            leave?.endDate,
                                                        )}
                                                    />
                                                </div>

                                                <p className="mt-3 text-sm text-slate-600">
                                                    {leave?.reason ||
                                                        "-"}
                                                </p>

                                                <div className="mt-3 flex flex-wrap gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleView(
                                                                leave,
                                                            )
                                                        }
                                                        className="rounded-lg border px-3 py-1.5 text-xs"
                                                    >
                                                        View
                                                    </button>

                                                    {currentStatus ===
                                                        STATUS.PENDING && (
                                                        <>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleEdit(
                                                                        leave,
                                                                    )
                                                                }
                                                                className="rounded-lg border px-3 py-1.5 text-xs"
                                                            >
                                                                Edit
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleApprove(
                                                                        leave,
                                                                    )
                                                                }
                                                                disabled={
                                                                    actionLoading
                                                                }
                                                                className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs text-emerald-700 disabled:opacity-50"
                                                            >
                                                                Approve
                                                            </button>

                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    handleReject(
                                                                        leave,
                                                                    )
                                                                }
                                                                disabled={
                                                                    actionLoading
                                                                }
                                                                className="rounded-lg bg-red-50 px-3 py-1.5 text-xs text-red-700 disabled:opacity-50"
                                                            >
                                                                Reject
                                                            </button>
                                                        </>
                                                    )}

                                                    {[
                                                        STATUS.PENDING,
                                                        STATUS.APPROVED,
                                                    ].includes(
                                                        currentStatus,
                                                    ) && (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                handleCancel(
                                                                    leave,
                                                                )
                                                            }
                                                            disabled={
                                                                actionLoading
                                                            }
                                                            className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs text-slate-700 disabled:opacity-50"
                                                        >
                                                            Cancel
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            },
                        )
                    )}
                </div>

                {/* PAGINATION */}

                <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3">
                    <p className="text-xs text-slate-500">
                        Page{" "}
                        {currentPage}{" "}
                        of{" "}
                        {totalPages}
                    </p>

                    <div className="flex gap-2">
                        <button
                            type="button"
                            disabled={
                                offset ===
                                    0 ||
                                loading
                            }
                            onClick={
                                handlePrevious
                            }
                            className="rounded-lg border px-3 py-2 text-xs disabled:opacity-40"
                        >
                            Previous
                        </button>

                        <button
                            type="button"
                            disabled={
                                currentPage >=
                                    totalPages ||
                                loading
                            }
                            onClick={
                                handleNext
                            }
                            className="rounded-lg border px-3 py-2 text-xs disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            {/* CREATE / EDIT */}

            {showForm && (
                <LeaveFormModal
                    leave={
                        selectedLeave
                    }
                    employees={
                        employees
                    }
                    employeeLoading={
                        employeeLoading
                    }
                    onClose={() => {
                        setShowForm(
                            false,
                        );
                        setSelectedLeave(
                            null,
                        );
                    }}
                    onSuccess={async () => {
                        setShowForm(
                            false,
                        );
                        setSelectedLeave(
                            null,
                        );

                        await loadLeaves();
                    }}
                />
            )}

            {/* VIEW */}

            {showView && (
                <LeaveViewModal
                    leave={
                        selectedLeave
                    }
                    onClose={() => {
                        setShowView(
                            false,
                        );
                        setSelectedLeave(
                            null,
                        );
                    }}
                />
            )}

            {/* REJECT */}

            {showReject && (
                <RejectModal
                    leave={
                        selectedLeave
                    }
                    onClose={() => {
                        setShowReject(
                            false,
                        );
                        setSelectedLeave(
                            null,
                        );
                    }}
                    onSuccess={async () => {
                        setShowReject(
                            false,
                        );
                        setSelectedLeave(
                            null,
                        );

                        await loadLeaves();
                    }}
                />
            )}
        </div>
    );
};

/*
|--------------------------------------------------------------------------
| Leave Form Modal
|--------------------------------------------------------------------------
*/

const LeaveFormModal = ({
    leave,
    employees,
    employeeLoading,
    onClose,
    onSuccess,
}) => {
    const isEdit =
        Boolean(leave);

    const [form, setForm] =
        useState({
            employeeId: "",
            leaveType:
                LEAVE_TYPES[0],
            startDate: "",
            endDate: "",
            reason: "",
            remarks: "",
        });

    const [saving, setSaving] =
        useState(false);

    const [error, setError] =
        useState("");

    /*
    |--------------------------------------------------------------------------
    | Populate form when editing
    |--------------------------------------------------------------------------
    */

    useEffect(() => {
        if (!leave) {
            setForm({
                employeeId: "",
                leaveType:
                    LEAVE_TYPES[0],
                startDate: "",
                endDate: "",
                reason: "",
                remarks: "",
            });

            return;
        }

        setForm({
            employeeId:
                getId(
                    leave?.employeeId,
                ),

            leaveType:
                leave?.leaveType ||
                LEAVE_TYPES[0],

            startDate:
                formatDateInput(
                    leave?.startDate,
                ),

            endDate:
                formatDateInput(
                    leave?.endDate,
                ),

            reason:
                leave?.reason || "",

            remarks:
                leave?.remarks || "",
        });
    }, [leave]);

    /*
    |--------------------------------------------------------------------------
    | Change
    |--------------------------------------------------------------------------
    */

    const handleChange = (
        event,
    ) => {
        const {
            name,
            value,
        } = event.target;

        setForm(
            (previous) => ({
                ...previous,
                [name]: value,
            }),
        );

        if (error) {
            setError("");
        }
    };

    /*
    |--------------------------------------------------------------------------
    | Submit
    |--------------------------------------------------------------------------
    */

    const handleSubmit =
        async (event) => {
            event.preventDefault();

            setError("");

            const employeeId =
                String(
                    form.employeeId ||
                        "",
                ).trim();

            const leaveType =
                String(
                    form.leaveType ||
                        "",
                ).trim();

            const startDate =
                String(
                    form.startDate ||
                        "",
                ).trim();

            const endDate =
                String(
                    form.endDate ||
                        "",
                ).trim();

            const reason =
                String(
                    form.reason ||
                        "",
                ).trim();

            const remarks =
                String(
                    form.remarks ||
                        "",
                ).trim();

            /*
            |--------------------------------------------------------------------------
            | Validation
            |--------------------------------------------------------------------------
            */

            if (!employeeId) {
                setError(
                    "Please select an employee.",
                );

                return;
            }

            if (!leaveType) {
                setError(
                    "Please select a leave type.",
                );

                return;
            }

            if (!startDate) {
                setError(
                    "Start date is required.",
                );

                return;
            }

            if (!endDate) {
                setError(
                    "End date is required.",
                );

                return;
            }

            if (
                endDate <
                startDate
            ) {
                setError(
                    "End date cannot be before start date.",
                );

                return;
            }

            try {
                setSaving(true);

                /*
                |--------------------------------------------------------------------------
                | IMPORTANT
                |
                | Backend expects:
                | employeeId
                | leaveType
                | startDate
                | endDate
                | reason
                | remarks
                |
                | DO NOT send fromDate / toDate.
                |--------------------------------------------------------------------------
                */

                const payload = {
                    employeeId,
                    leaveType,
                    startDate,
                    endDate,
                    reason,
                    remarks,
                };

                if (isEdit) {
                    await leaveApi.update(
                        leave._id,
                        payload,
                    );
                } else {
                    await leaveApi.create(
                        payload,
                    );
                }

                await onSuccess();
            } catch (error) {
                console.error(
                    "Leave save error:",
                    error,
                );

                setError(
                    getErrorMessage(
                        error,
                        "Failed to save leave.",
                    ),
                );
            } finally {
                setSaving(false);
            }
        };

    return (
        <Modal
            title={
                isEdit
                    ? "Edit Leave"
                    : "Apply Leave"
            }
            onClose={
                saving
                    ? null
                    : onClose
            }
        >
            <form
                onSubmit={
                    handleSubmit
                }
                className="space-y-5"
            >
                {error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {/* EMPLOYEE */}

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Employee
                    </label>

                    <select
                        name="employeeId"
                        value={
                            form.employeeId
                        }
                        onChange={
                            handleChange
                        }
                        disabled={
                            isEdit ||
                            employeeLoading ||
                            saving
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400 disabled:bg-slate-50"
                    >
                        <option value="">
                            {employeeLoading
                                ? "Loading employees..."
                                : "Select Employee"}
                        </option>

                        {employees.map(
                            (
                                employee,
                            ) => (
                                <option
                                    key={
                                        employee._id
                                    }
                                    value={
                                        employee._id
                                    }
                                >
                                    {
                                        getEmployeeNumber(
                                            employee,
                                        )
                                    }{" "}
                                    -{" "}
                                    {
                                        getEmployeeName(
                                            employee,
                                        )
                                    }
                                </option>
                            ),
                        )}
                    </select>

                    {isEdit && (
                        <p className="mt-1 text-xs text-slate-500">
                            Employee cannot
                            be changed after
                            the leave is
                            created.
                        </p>
                    )}
                </div>

                {/* LEAVE TYPE */}

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Leave Type
                    </label>

                    <select
                        name="leaveType"
                        value={
                            form.leaveType
                        }
                        onChange={
                            handleChange
                        }
                        disabled={
                            saving
                        }
                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400"
                    >
                        <option value="">
                            Select Leave
                            Type
                        </option>

                        {LEAVE_TYPES.map(
                            (type) => (
                                <option
                                    key={
                                        type
                                    }
                                    value={
                                        type
                                    }
                                >
                                    {type}
                                </option>
                            ),
                        )}
                    </select>
                </div>

                {/* DATES */}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <FormField
                        label="Start Date"
                        name="startDate"
                        type="date"
                        value={
                            form.startDate
                        }
                        onChange={
                            handleChange
                        }
                        disabled={
                            saving
                        }
                    />

                    <FormField
                        label="End Date"
                        name="endDate"
                        type="date"
                        value={
                            form.endDate
                        }
                        onChange={
                            handleChange
                        }
                        disabled={
                            saving
                        }
                    />
                </div>

                {/* PREVIEW DAYS */}

                {form.startDate &&
                    form.endDate &&
                    form.endDate >=
                        form.startDate && (
                        <div className="rounded-lg bg-slate-50 px-4 py-3">
                            <p className="text-xs text-slate-500">
                                Leave Duration
                            </p>

                            <p className="mt-1 text-sm font-semibold text-slate-900">
                                {calculateClientDays(
                                    form.startDate,
                                    form.endDate,
                                )}{" "}
                                day(s)
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                                Final total
                                days are
                                calculated
                                by the
                                server.
                            </p>
                        </div>
                    )}

                {/* REASON */}

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Reason
                    </label>

                    <textarea
                        name="reason"
                        rows={4}
                        value={
                            form.reason
                        }
                        onChange={
                            handleChange
                        }
                        disabled={
                            saving
                        }
                        placeholder="Enter reason..."
                        className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400"
                    />
                </div>

                {/* REMARKS */}

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Remarks
                    </label>

                    <textarea
                        name="remarks"
                        rows={3}
                        value={
                            form.remarks
                        }
                        onChange={
                            handleChange
                        }
                        disabled={
                            saving
                        }
                        placeholder="Optional remarks..."
                        className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400"
                    />
                </div>

                {/* FOOTER */}

                <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
                    <button
                        type="button"
                        onClick={
                            onClose
                        }
                        disabled={
                            saving
                        }
                        className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm hover:bg-slate-50 disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={
                            saving ||
                            employeeLoading
                        }
                        className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {saving
                            ? "Saving..."
                            : isEdit
                              ? "Update Leave"
                              : "Submit Leave"}
                    </button>
                </div>
            </form>
        </Modal>
    );
};

/*
|--------------------------------------------------------------------------
| Reject Modal
|--------------------------------------------------------------------------
*/

const RejectModal = ({
    leave,
    onClose,
    onSuccess,
}) => {
    const [
        rejectionReason,
        setRejectionReason,
    ] = useState("");

    const [saving, setSaving] =
        useState(false);

    const [error, setError] =
        useState("");

    useEffect(() => {
        setRejectionReason("");
        setError("");
    }, [leave]);

    const submit = async (
        event,
    ) => {
        event.preventDefault();

        const reason =
            rejectionReason.trim();

        if (!reason) {
            setError(
                "Rejection reason is required.",
            );

            return;
        }

        try {
            setSaving(true);
            setError("");

            await leaveApi.reject(
                leave._id,
                {
                    rejectionReason:
                        reason,
                },
            );

            await onSuccess();
        } catch (error) {
            console.error(
                "Reject leave error:",
                error,
            );

            setError(
                getErrorMessage(
                    error,
                    "Failed to reject leave.",
                ),
            );
        } finally {
            setSaving(false);
        }
    };

    if (!leave) {
        return null;
    }

    return (
        <Modal
            title="Reject Leave"
            onClose={
                saving
                    ? null
                    : onClose
            }
        >
            <form
                onSubmit={submit}
                className="space-y-5"
            >
                {error && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {error}
                    </div>
                )}

                <div className="rounded-lg bg-slate-50 p-4">
                    <p className="text-sm font-medium text-slate-900">
                        {getEmployeeName(
                            leave.employeeId,
                        )}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                        Employee ID:{" "}
                        {getEmployeeNumber(
                            leave.employeeId,
                        )}
                    </p>

                    <p className="mt-2 text-xs text-slate-500">
                        {formatDate(
                            leave.startDate,
                        )}{" "}
                        -{" "}
                        {formatDate(
                            leave.endDate,
                        )}
                    </p>
                </div>

                <div>
                    <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Rejection Reason
                    </label>

                    <textarea
                        rows={4}
                        value={
                            rejectionReason
                        }
                        onChange={(
                            event,
                        ) =>
                            setRejectionReason(
                                event
                                    .target
                                    .value,
                            )
                        }
                        disabled={
                            saving
                        }
                        placeholder="Reason for rejection..."
                        className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400"
                    />
                </div>

                <div className="flex justify-end gap-3">
                    <button
                        type="button"
                        onClick={
                            onClose
                        }
                        disabled={
                            saving
                        }
                        className="rounded-lg border px-4 py-2.5 text-sm hover:bg-slate-50 disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={
                            saving
                        }
                        className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
                    >
                        {saving
                            ? "Rejecting..."
                            : "Reject Leave"}
                    </button>
                </div>
            </form>
        </Modal>
    );
};

/*
|--------------------------------------------------------------------------
| View Modal
|--------------------------------------------------------------------------
*/

const LeaveViewModal = ({
    leave,
    onClose,
}) => {
    if (!leave) {
        return null;
    }

    const employee =
        leave.employeeId;

    return (
        <Modal
            title="Leave Details"
            onClose={onClose}
        >
            <div className="space-y-5">
                <div className="flex items-center gap-4">
                    <Avatar
                        name={getEmployeeName(
                            employee,
                        )}
                    />

                    <div className="min-w-0">
                        <h2 className="font-semibold text-slate-900">
                            {getEmployeeName(
                                employee,
                            )}
                        </h2>

                        <p className="text-sm text-slate-500">
                            Employee ID:{" "}
                            {getEmployeeNumber(
                                employee,
                            )}
                        </p>
                    </div>

                    <div className="ml-auto">
                        <StatusBadge
                            status={
                                leave.status
                            }
                        />
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                    <Detail
                        label="Leave Type"
                        value={
                            leave.leaveType
                        }
                    />

                    <Detail
                        label="Total Days"
                        value={
                            leave.totalDays
                        }
                    />

                    <Detail
                        label="From"
                        value={formatDate(
                            leave.startDate,
                        )}
                    />

                    <Detail
                        label="To"
                        value={formatDate(
                            leave.endDate,
                        )}
                    />

                    <Detail
                        label="Applied On"
                        value={formatDate(
                            leave.appliedAt ||
                                leave.createdAt,
                        )}
                    />

                    <Detail
                        label="Updated On"
                        value={formatDate(
                            leave.updatedAt,
                        )}
                    />
                </div>

                <div className="rounded-lg bg-slate-50 p-4">
                    <p className="text-xs text-slate-500">
                        Reason
                    </p>

                    <p className="mt-1 text-sm text-slate-700">
                        {leave.reason ||
                            "-"}
                    </p>
                </div>

                {leave.remarks && (
                    <div className="rounded-lg bg-slate-50 p-4">
                        <p className="text-xs text-slate-500">
                            Remarks
                        </p>

                        <p className="mt-1 text-sm text-slate-700">
                            {
                                leave.remarks
                            }
                        </p>
                    </div>
                )}

                {leave.rejectionReason && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        <p className="font-semibold">
                            Rejection Reason
                        </p>

                        <p className="mt-1">
                            {
                                leave.rejectionReason
                            }
                        </p>
                    </div>
                )}

                {leave.cancellationReason && (
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                        <p className="font-semibold">
                            Cancellation
                            Reason
                        </p>

                        <p className="mt-1">
                            {
                                leave.cancellationReason
                            }
                        </p>
                    </div>
                )}

                {leave.approvedAt && (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                        Approved on{" "}
                        {formatDate(
                            leave.approvedAt,
                        )}
                    </div>
                )}
            </div>
        </Modal>
    );
};

/*
|--------------------------------------------------------------------------
| Action Menu
|--------------------------------------------------------------------------
*/

const ActionMenu = ({
    leave,
    onView,
    onEdit,
    onApprove,
    onReject,
    onCancel,
}) => {
    const status =
        normalizeStatus(
            leave?.status,
        );

    return (
        <div
            className="absolute right-4 top-12 z-30 w-48 rounded-lg border border-slate-200 bg-white p-1 text-left shadow-lg"
            onClick={(event) =>
                event.stopPropagation()
            }
        >
            <button
                type="button"
                onClick={() =>
                    onView(leave)
                }
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-slate-100"
            >
                <Eye size={16} />

                View
            </button>

            {status ===
                STATUS.PENDING && (
                <>
                    <button
                        type="button"
                        onClick={() =>
                            onEdit(
                                leave,
                            )
                        }
                        className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-slate-100"
                    >
                        <Pencil
                            size={16}
                        />

                        Edit
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            onApprove(
                                leave,
                            )
                        }
                        className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-emerald-600 hover:bg-emerald-50"
                    >
                        <Check
                            size={16}
                        />

                        Approve
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            onReject(
                                leave,
                            )
                        }
                        className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                        <X size={16} />

                        Reject
                    </button>
                </>
            )}

            {[
                STATUS.PENDING,
                STATUS.APPROVED,
            ].includes(status) && (
                <button
                    type="button"
                    onClick={() =>
                        onCancel(
                            leave,
                        )
                    }
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm hover:bg-slate-100"
                >
                    <Ban size={16} />

                    Cancel
                </button>
            )}
        </div>
    );
};

/*
|--------------------------------------------------------------------------
| Avatar
|--------------------------------------------------------------------------
*/

const Avatar = ({
    name,
}) => {
    const initials =
        String(
            name ||
                "Employee",
        )
            .split(" ")
            .filter(Boolean)
            .map(
                (word) =>
                    word[0],
            )
            .join("")
            .slice(0, 2)
            .toUpperCase();

    return (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700">
            {initials || "E"}
        </div>
    );
};

/*
|--------------------------------------------------------------------------
| Status Badge
|--------------------------------------------------------------------------
*/

const StatusBadge = ({
    status,
}) => {
    const normalized =
        normalizeStatus(
            status,
        );

    const styles = {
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
            {statusLabel(
                normalized,
            )}
        </span>
    );
};

/*
|--------------------------------------------------------------------------
| Detail
|--------------------------------------------------------------------------
*/

const Detail = ({
    label,
    value,
}) => {
    return (
        <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-500">
                {label}
            </p>

            <p className="mt-1 text-sm font-medium text-slate-900">
                {value ?? "-"}
            </p>
        </div>
    );
};

/*
|--------------------------------------------------------------------------
| Form Field
|--------------------------------------------------------------------------
*/

const FormField = ({
    label,
    name,
    type,
    value,
    onChange,
    disabled = false,
}) => {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {label}
            </label>

            <input
                name={name}
                type={
                    type || "text"
                }
                value={
                    value || ""
                }
                onChange={
                    onChange
                }
                disabled={
                    disabled
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400 disabled:bg-slate-50"
            />
        </div>
    );
};

/*
|--------------------------------------------------------------------------
| Stat Card
|--------------------------------------------------------------------------
*/

const StatCard = ({
    title,
    value,
    icon: Icon,
}) => {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-slate-500">
                        {title}
                    </p>

                    <p className="mt-2 text-2xl font-bold text-slate-900">
                        {value}
                    </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
                    <Icon
                        size={20}
                    />
                </div>
            </div>
        </div>
    );
};

/*
|--------------------------------------------------------------------------
| Modal
|--------------------------------------------------------------------------
*/

const Modal = ({
    title,
    onClose,
    children,
}) => {
    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
                <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
                    <h2 className="text-lg font-semibold text-slate-900">
                        {title}
                    </h2>

                    <button
                        type="button"
                        onClick={
                            onClose ||
                            undefined
                        }
                        disabled={
                            !onClose
                        }
                        className="rounded-lg p-2 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="p-5">
                    {children}
                </div>
            </div>
        </div>
    );
};

/*
|--------------------------------------------------------------------------
| Client preview only
|--------------------------------------------------------------------------
|
| Backend remains the source of truth.
|
*/

const calculateClientDays = (
    startDate,
    endDate,
) => {
    if (
        !startDate ||
        !endDate
    ) {
        return 0;
    }

    const start = new Date(
        `${startDate}T00:00:00`,
    );

    const end = new Date(
        `${endDate}T00:00:00`,
    );

    if (
        Number.isNaN(
            start.getTime(),
        ) ||
        Number.isNaN(
            end.getTime(),
        )
    ) {
        return 0;
    }

    const difference =
        end.getTime() -
        start.getTime();

    return (
        Math.floor(
            difference /
                86400000,
        ) + 1
    );
};

export default Leave;

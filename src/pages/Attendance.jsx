import { useEffect, useMemo, useState } from "react";
import {
    CalendarCheck,
    CalendarDays,
    Clock3,
    UserCheck,
    UserX,
    Search,
    Plus,
    MoreVertical,
    Eye,
    Pencil,
    LogIn,
    LogOut,
    Download,
    X,
    Loader2,
} from "lucide-react";

import { attendanceApi } from "src/apis/attendance.api";

/* =========================================================
   CONSTANTS
========================================================= */

const ATTENDANCE_STATUSES = [
    "Present",
    "Late",
    "Absent",
    "Half Day",
    "Leave",
    "Holiday",
    "Week Off",
];

/* =========================================================
   MAIN COMPONENT
========================================================= */

const Attendance = () => {
    const [attendance, setAttendance] = useState([]);

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [date, setDate] = useState(
        getTodayLocalDate(),
    );

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");

    const [offset, setOffset] = useState(0);
    const [limit] = useState(5);

    const [total, setTotal] = useState(0);

    const [selectedRows, setSelectedRows] =
        useState([]);

    const [selectedAttendance, setSelectedAttendance] =
        useState(null);

    const [showForm, setShowForm] =
        useState(false);

    const [showView, setShowView] =
        useState(false);

    const [openAction, setOpenAction] =
        useState(null);

    /* =====================================================
       LOAD ATTENDANCE
    ===================================================== */

    useEffect(() => {
        loadAttendance();
    }, [date, offset, status]);

    const loadAttendance = async () => {
        try {
            setLoading(true);
            setError("");

            const params = {
                date,
                offset,
                limit,
            };

            if (
                search &&
                search.trim()
            ) {
                params.search =
                    search.trim();
            }

            if (status !== "all") {
                params.status =
                    status;
            }

            const response =
                await attendanceApi.getAll(
                    params,
                );

            /*
             * Supports:
             *
             * {
             *   rows: [],
             *   total: 10
             * }
             *
             * OR
             *
             * {
             *   data: {
             *      rows: [],
             *      total: 10
             *   }
             * }
             */

            const result =
                response?.data ??
                response ??
                {};

            const rows =
                Array.isArray(result?.rows)
                    ? result.rows
                    : Array.isArray(
                          result?.data,
                      )
                    ? result.data
                    : [];

            const totalCount =
                result?.total ??
                result?.count ??
                rows.length;

            const normalizedRows =
                rows.map(
                    normalizeAttendance,
                );

            setAttendance(
                normalizedRows,
            );

            setTotal(
                Number(totalCount) || 0,
            );

            /*
             * Remove selected rows that
             * no longer exist on current page.
             */

            setSelectedRows(
                (previous) =>
                    previous.filter(
                        (id) =>
                            normalizedRows.some(
                                (row) =>
                                    row.id ===
                                    id,
                            ),
                    ),
            );
        } catch (err) {
            console.error(
                "Failed to load attendance:",
                err,
            );

            setAttendance([]);
            setTotal(0);

            setError(
                getApiErrorMessage(
                    err,
                    "Failed to load attendance.",
                ),
            );
        } finally {
            setLoading(false);
        }
    };

    /* =====================================================
       SEARCH
    ===================================================== */

    const handleSearch = () => {
        setOffset(0);
        setSelectedRows([]);
        loadAttendance();
    };

    /* =====================================================
       SELECT ALL
    ===================================================== */

    const handleSelectAll = (
        checked,
    ) => {
        if (checked) {
            setSelectedRows(
                attendance.map(
                    (item) => item.id,
                ),
            );
        } else {
            setSelectedRows([]);
        }
    };

    /* =====================================================
       SELECT SINGLE ROW
    ===================================================== */

    const handleSelectRow = (
        id,
    ) => {
        setSelectedRows(
            (previous) =>
                previous.includes(id)
                    ? previous.filter(
                          (itemId) =>
                              itemId !== id,
                      )
                    : [
                          ...previous,
                          id,
                      ],
        );
    };

    /* =====================================================
       VIEW
    ===================================================== */

    const handleView = (
        item,
    ) => {
        setSelectedAttendance(item);
        setShowView(true);
        setOpenAction(null);
    };

    /* =====================================================
       EDIT
    ===================================================== */

    const handleEdit = (
        item,
    ) => {
        setSelectedAttendance(item);
        setShowForm(true);
        setOpenAction(null);
    };

    /* =====================================================
       CREATE / UPDATE
    ===================================================== */

    const handleSaveAttendance =
        async (payload) => {
            try {
                setSaving(true);
                setError("");

                if (
                    selectedAttendance
                ) {
                    await attendanceApi.update(
                        selectedAttendance.id,
                        payload,
                    );
                } else {
                    await attendanceApi.create(
                        payload,
                    );
                }

                setShowForm(false);

                setSelectedAttendance(
                    null,
                );

                await loadAttendance();
            } catch (err) {
                console.error(
                    "Failed to save attendance:",
                    err,
                );

                setError(
                    getApiErrorMessage(
                        err,
                        "Unable to save attendance.",
                    ),
                );

                throw err;
            } finally {
                setSaving(false);
            }
        };

    /* =====================================================
       CHECK IN
    ===================================================== */

    const handleCheckIn =
        async (item) => {
            try {
                setSaving(true);
                setOpenAction(null);
                setError("");

                /*
                 * IMPORTANT:
                 *
                 * item.id
                 *     = attendance MongoDB ID
                 *
                 * item.employeeMongoId
                 *     = employee MongoDB ID
                 *
                 * Backend checkIn expects
                 * employee MongoDB ID.
                 */

                const employeeMongoId =
                    item?.employeeMongoId ||
                    item?.employee?._id;

                if (
                    !employeeMongoId
                ) {
                    throw new Error(
                        "Employee ID is missing.",
                    );
                }

                await attendanceApi.checkIn(
                    employeeMongoId,
                );

                await loadAttendance();
            } catch (err) {
                console.error(
                    "Check in failed:",
                    err,
                );

                setError(
                    getApiErrorMessage(
                        err,
                        "Check in failed.",
                    ),
                );
            } finally {
                setSaving(false);
            }
        };

    /* =====================================================
       CHECK OUT
    ===================================================== */

    const handleCheckOut =
        async (item) => {
            try {
                setSaving(true);
                setOpenAction(null);
                setError("");

                const employeeMongoId =
                    item?.employeeMongoId ||
                    item?.employee?._id;

                if (
                    !employeeMongoId
                ) {
                    throw new Error(
                        "Employee ID is missing.",
                    );
                }

                await attendanceApi.checkOut(
                    employeeMongoId,
                );

                await loadAttendance();
            } catch (err) {
                console.error(
                    "Check out failed:",
                    err,
                );

                setError(
                    getApiErrorMessage(
                        err,
                        "Check out failed.",
                    ),
                );
            } finally {
                setSaving(false);
            }
        };

    /* =====================================================
       EXPORT
    ===================================================== */

    const handleExport =
        async () => {
            try {
                setSaving(true);
                setError("");

                /*
                 * If API has export endpoint,
                 * use it.
                 */

                if (
                    typeof attendanceApi.exportAttendance ===
                    "function"
                ) {
                    await attendanceApi.exportAttendance(
                        {
                            date,
                            search:
                                search.trim() ||
                                undefined,
                            status:
                                status ===
                                "all"
                                    ? undefined
                                    : status,
                        },
                    );

                    return;
                }

                /*
                 * Otherwise generate CSV
                 * from loaded records.
                 */

                exportAttendanceCsv(
                    attendance,
                    date,
                );
            } catch (err) {
                console.error(
                    "Export failed:",
                    err,
                );

                setError(
                    getApiErrorMessage(
                        err,
                        "Export failed.",
                    ),
                );
            } finally {
                setSaving(false);
            }
        };

    /* =====================================================
       PAGINATION
    ===================================================== */

    const totalPages =
        Math.ceil(
            total / limit,
        );

    const currentPage =
        total === 0
            ? 1
            : Math.floor(
                  offset / limit,
              ) + 1;

    const handlePrevious =
        () => {
            if (
                offset <= 0 ||
                loading
            ) {
                return;
            }

            setOffset(
                (previous) =>
                    Math.max(
                        previous -
                            limit,
                        0,
                    ),
            );

            setSelectedRows([]);
        };

    const handleNext =
        () => {
            if (
                loading ||
                currentPage >=
                    totalPages
            ) {
                return;
            }

            setOffset(
                (previous) =>
                    previous + limit,
            );

            setSelectedRows([]);
        };

    /* =====================================================
       SUMMARY
    ===================================================== */

    const summary = useMemo(
        () => {
            return {
                total: attendance.length,

                present:
                    attendance.filter(
                        (item) =>
                            item.status ===
                            "Present",
                    ).length,

                late:
                    attendance.filter(
                        (item) =>
                            item.status ===
                            "Late",
                    ).length,

                absent:
                    attendance.filter(
                        (item) =>
                            item.status ===
                            "Absent",
                    ).length,

                leave:
                    attendance.filter(
                        (item) =>
                            item.status ===
                            "Leave",
                    ).length,
            };
        },
        [attendance],
    );

    const allSelected =
        attendance.length > 0 &&
        selectedRows.length ===
            attendance.length;

    /* =====================================================
       RENDER
    ===================================================== */

    return (
        <div className="space-y-6">
            {/* =================================================
                HEADER
            ================================================= */}

            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Attendance
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Track and manage employee
                        attendance.
                    </p>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                    <button
                        type="button"
                        onClick={
                            handleExport
                        }
                        disabled={
                            saving ||
                            loading
                        }
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {saving ? (
                            <Loader2
                                size={17}
                                className="animate-spin"
                            />
                        ) : (
                            <Download
                                size={17}
                            />
                        )}

                        Export
                    </button>

                    {/* <button
                        type="button"
                        onClick={() => {
                            setSelectedAttendance(
                                null,
                            );

                            setShowForm(
                                true,
                            );
                        }}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800"
                    >
                        <Plus size={18} />

                        Mark Attendance
                    </button> */}
                </div>
            </div>

            {/* =================================================
                ERROR
            ================================================= */}

            {error && (
                <div className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <span>
                        {error}
                    </span>

                    <button
                        type="button"
                        onClick={() =>
                            setError("")
                        }
                        className="rounded p-1 hover:bg-red-100"
                    >
                        <X size={16} />
                    </button>
                </div>
            )}

            {/* =================================================
                SUMMARY
            ================================================= */}

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
                <StatCard
                    title="Total"
                    value={
                        summary.total
                    }
                    icon={
                        CalendarDays
                    }
                />

                <StatCard
                    title="Present"
                    value={
                        summary.present
                    }
                    icon={
                        UserCheck
                    }
                />

                <StatCard
                    title="Late"
                    value={
                        summary.late
                    }
                    icon={
                        Clock3
                    }
                />

                <StatCard
                    title="Absent"
                    value={
                        summary.absent
                    }
                    icon={
                        UserX
                    }
                />

                <StatCard
                    title="Leave"
                    value={
                        summary.leave
                    }
                    icon={
                        CalendarCheck
                    }
                />
            </div>

            {/* =================================================
                MAIN CARD
            ================================================= */}

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                {/* FILTERS */}

                <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-1 flex-col gap-3 sm:flex-row">
                        {/* DATE */}

                        <div className="w-full sm:w-auto">
                            <input
                                type="date"
                                value={
                                    date
                                }
                                onChange={(
                                    event,
                                ) => {
                                    setDate(
                                        event
                                            .target
                                            .value,
                                    );

                                    setOffset(
                                        0,
                                    );

                                    setSelectedRows(
                                        [],
                                    );
                                }}
                                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
                            />
                        </div>

                        {/* SEARCH */}

                        <div className="relative flex w-full sm:max-w-sm">
                            <Search
                                size={18}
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
                                onKeyDown={(
                                    event,
                                ) => {
                                    if (
                                        event.key ===
                                        "Enter"
                                    ) {
                                        handleSearch();
                                    }
                                }}
                                placeholder="Search employee..."
                                className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-16 text-sm outline-none placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                            />

                            <button
                                type="button"
                                onClick={
                                    handleSearch
                                }
                                className="absolute right-1 top-1/2 -translate-y-1/2 rounded-md bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800"
                            >
                                Search
                            </button>
                        </div>

                        {/* STATUS */}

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

                                setSelectedRows(
                                    [],
                                );
                            }}
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
                        >
                            <option value="all">
                                All Status
                            </option>

                            {ATTENDANCE_STATUSES.map(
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

                    {selectedRows.length >
                        0 && (
                        <span className="text-sm text-slate-500">
                            {
                                selectedRows.length
                            }{" "}
                            selected
                        </span>
                    )}
                </div>

                {/* =================================================
                    DESKTOP TABLE
                ================================================= */}

                <div className="hidden overflow-x-auto md:block">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                    {/* <th className="w-12 px-4 py-3">
                                        <input
                                            type="checkbox"
                                            checked={
                                                allSelected
                                            }
                                            onChange={(
                                                event,
                                            ) =>
                                                handleSelectAll(
                                                    event
                                                        .target
                                                        .checked,
                                                )
                                            }
                                        />
                                    </th> */}

                                <th className="px-4 py-3">
                                    Employee
                                </th>

                                <th className="px-4 py-3">
                                    Designation
                                </th>

                                <th className="px-4 py-3">
                                    Check In
                                </th>

                                <th className="px-4 py-3">
                                    Check Out
                                </th>

                                <th className="px-4 py-3">
                                    Working Hours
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
                                        colSpan="8"
                                        className="px-4 py-10 text-center text-slate-500"
                                    >
                                        <div className="flex items-center justify-center gap-2">
                                            <Loader2
                                                size={
                                                    18
                                                }
                                                className="animate-spin"
                                            />

                                            Loading attendance...
                                        </div>
                                    </td>
                                </tr>
                            ) : attendance.length ===
                              0 ? (
                                <tr>
                                    <td
                                        colSpan="8"
                                        className="px-4 py-10 text-center text-slate-500"
                                    >
                                        No attendance
                                        records
                                        found.
                                    </td>
                                </tr>
                            ) : (
                                attendance.map(
                                    (
                                        item,
                                    ) => (
                                        <tr
                                            key={
                                                item.id
                                            }
                                            className="hover:bg-slate-50"
                                        >
                                            {/* CHECKBOX */}

                                            {/* <td className="px-4 py-3">
                                                <input
                                                    type="checkbox"
                                                    checked={selectedRows.includes(
                                                        item.id,
                                                    )}
                                                    onChange={() =>
                                                        handleSelectRow(
                                                            item.id,
                                                        )
                                                    }
                                                />
                                            </td> */}

                                            {/* EMPLOYEE */}

                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <Avatar
                                                        name={
                                                            item.employeeName
                                                        }
                                                        image={
                                                            item
                                                                .employee
                                                                ?.profileImage
                                                        }
                                                    />

                                                    <div>
                                                        <p className="font-medium text-slate-900">
                                                            {
                                                                item.employeeName
                                                            }
                                                        </p>

                                                        <p className="text-xs text-slate-500">
                                                            ID:{" "}
                                                            {
                                                                item.employeeId
                                                            }
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            {/* DESIGNATION */}

                                            <td className="px-4 py-3 text-slate-600">
                                                {
                                                    item.designation
                                                }
                                            </td>

                                            {/* CHECK IN */}

                                            <td className="px-4 py-3 text-slate-600">
                                                {
                                                    item.checkIn
                                                }
                                            </td>

                                            {/* CHECK OUT */}

                                            <td className="px-4 py-3 text-slate-600">
                                                {
                                                    item.checkOut
                                                }
                                            </td>

                                            {/* HOURS */}

                                            <td className="px-4 py-3 text-slate-600">
                                                {
                                                    item.workingHours
                                                }
                                            </td>

                                            {/* STATUS */}

                                            <td className="px-4 py-3">
                                                <StatusBadge
                                                    status={
                                                        item.status
                                                    }
                                                />
                                            </td>

                                            {/* ACTION */}

                                            <td className="relative px-4 py-3 text-right">
                                                <button
                                                    type="button"
                                                    disabled={
                                                        saving
                                                    }
                                                    onClick={() =>
                                                        setOpenAction(
                                                            openAction ===
                                                                item.id
                                                                ? null
                                                                : item.id,
                                                        )
                                                    }
                                                    className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
                                                >
                                                    <MoreVertical
                                                        size={
                                                            18
                                                        }
                                                    />
                                                </button>

                                                {openAction ===
                                                    item.id && (
                                                    <ActionMenu
                                                        item={
                                                            item
                                                        }
                                                        onView={
                                                            handleView
                                                        }
                                                        onEdit={
                                                            handleEdit
                                                        }
                                                        onCheckIn={
                                                            handleCheckIn
                                                        }
                                                        onCheckOut={
                                                            handleCheckOut
                                                        }
                                                    />
                                                )}
                                            </td>
                                        </tr>
                                    ),
                                )
                            )}
                        </tbody>
                    </table>
                </div>

                {/* =================================================
                    MOBILE
                ================================================= */}

                <div className="divide-y divide-slate-100 md:hidden">
                    {loading ? (
                        <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-slate-500">
                            <Loader2
                                size={
                                    18
                                }
                                className="animate-spin"
                            />

                            Loading attendance...
                        </div>
                    ) : attendance.length ===
                      0 ? (
                        <div className="px-4 py-10 text-center text-sm text-slate-500">
                            No attendance
                            records
                            found.
                        </div>
                    ) : (
                        attendance.map(
                            (
                                item,
                            ) => (
                                <div
                                    key={
                                        item.id
                                    }
                                    className="p-4"
                                >
                                    <div className="flex items-start gap-3">
                                        {/* <input
                                            type="checkbox"
                                            checked={selectedRows.includes(
                                                item.id,
                                            )}
                                            onChange={() =>
                                                handleSelectRow(
                                                    item.id,
                                                )
                                            }
                                            className="mt-1"
                                        /> */}

                                        <Avatar
                                            name={
                                                item.employeeName
                                            }
                                            image={
                                                item
                                                    .employee
                                                    ?.profileImage
                                            }
                                        />

                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-start justify-between gap-3">
                                                <div>
                                                    <p className="font-medium text-slate-900">
                                                        {
                                                            item.employeeName
                                                        }
                                                    </p>

                                                    <p className="text-xs text-slate-500">
                                                        ID:{" "}
                                                        {
                                                            item.employeeId
                                                        }
                                                    </p>
                                                </div>

                                                <StatusBadge
                                                    status={
                                                        item.status
                                                    }
                                                />
                                            </div>

                                            <p className="mt-1 text-xs text-slate-500">
                                                {
                                                    item.designation
                                                }
                                            </p>

                                            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                                                <Detail
                                                    label="Check In"
                                                    value={
                                                        item.checkIn
                                                    }
                                                />

                                                <Detail
                                                    label="Check Out"
                                                    value={
                                                        item.checkOut
                                                    }
                                                />

                                                <Detail
                                                    label="Hours"
                                                    value={
                                                        item.workingHours
                                                    }
                                                />

                                                <Detail
                                                    label="Date"
                                                    value={
                                                        item.date
                                                    }
                                                />
                                            </div>

                                            <div className="mt-3 flex flex-wrap gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleView(
                                                            item,
                                                        )
                                                    }
                                                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                                                >
                                                    View
                                                </button>

                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        handleEdit(
                                                            item,
                                                        )
                                                    }
                                                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                                                >
                                                    Edit
                                                </button>

                                                {!item.checkIn ||
                                                item.checkIn ===
                                                    "-" ? (
                                                    <button
                                                        type="button"
                                                        disabled={
                                                            saving
                                                        }
                                                        onClick={() =>
                                                            handleCheckIn(
                                                                item,
                                                            )
                                                        }
                                                        className="rounded-lg border border-emerald-200 px-3 py-1.5 text-xs font-medium text-emerald-600 hover:bg-emerald-50 disabled:opacity-50"
                                                    >
                                                        Check
                                                        In
                                                    </button>
                                                ) : null}

                                                {item.checkIn &&
                                                item.checkIn !==
                                                    "-" &&
                                                (!item.checkOut ||
                                                    item.checkOut ===
                                                        "-") ? (
                                                    <button
                                                        type="button"
                                                        disabled={
                                                            saving
                                                        }
                                                        onClick={() =>
                                                            handleCheckOut(
                                                                item,
                                                            )
                                                        }
                                                        className="rounded-lg border border-blue-200 px-3 py-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 disabled:opacity-50"
                                                    >
                                                        Check
                                                        Out
                                                    </button>
                                                ) : null}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ),
                        )
                    )}
                </div>

                {/* =================================================
                    PAGINATION
                ================================================= */}

                <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-slate-500">
                        Showing{" "}
                        {attendance.length}{" "}
                        of {total} records
                    </p>

                    <div className="flex items-center gap-2">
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
                            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Previous
                        </button>

                        <span className="px-2 text-xs text-slate-500">
                            Page{" "}
                            {
                                currentPage
                            }{" "}
                            of{" "}
                            {Math.max(
                                totalPages,
                                1,
                            )}
                        </span>

                        <button
                            type="button"
                            disabled={
                                loading ||
                                total ===
                                    0 ||
                                currentPage >=
                                    totalPages
                            }
                            onClick={
                                handleNext
                            }
                            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

            {/* =================================================
                VIEW MODAL
            ================================================= */}

            {showView && (
                <AttendanceViewModal
                    attendance={
                        selectedAttendance
                    }
                    onClose={() =>
                        setShowView(
                            false,
                        )
                    }
                />
            )}

            {/* =================================================
                FORM MODAL
            ================================================= */}

            {showForm && (
                <AttendanceFormModal
                    attendance={
                        selectedAttendance
                    }
                    date={date}
                    saving={saving}
                    onClose={() => {
                        setShowForm(
                            false,
                        );

                        setSelectedAttendance(
                            null,
                        );
                    }}
                    onSubmit={
                        handleSaveAttendance
                    }
                />
            )}
        </div>
    );
};

/* =============================================================
   NORMALIZE ATTENDANCE
============================================================= */

const normalizeAttendance = (
    item,
) => {
    /*
     * Your backend response is:
     *
     * employeeId: {
     *   _id: "...",
     *   firstName: "...",
     *   lastName: "...",
     *   email: "...",
     *   designation: "...",
     *   employeeId: 1006
     * }
     */

    const populatedEmployee =
        item?.employeeId &&
        typeof item.employeeId ===
            "object"
            ? item.employeeId
            : item?.employee &&
              typeof item.employee ===
                  "object"
            ? item.employee
            : null;

    /*
     * MongoDB employee ID
     */

    const employeeMongoId =
        populatedEmployee?._id ||
        (typeof item?.employeeId ===
        "string"
            ? item.employeeId
            : "");

    /*
     * Human employee ID
     *
     * Example:
     * 1006
     */

    const employeeCode =
        populatedEmployee?.employeeId ??
        item?.employeeCode ??
        item?.employeeNumber ??
        "-";

    /*
     * Employee name
     */

    const employeeName =
        item?.employeeName ||
        [
            populatedEmployee?.firstName,
            populatedEmployee?.lastName,
        ]
            .filter(Boolean)
            .join(" ") ||
        "-";

    /*
     * Designation
     */

    const designation =
        item?.designation ||
        populatedEmployee?.designation ||
        "-";

    /*
     * Department
     */

    const department =
        typeof item?.department ===
        "string"
            ? item.department
            : item?.department?.name ||
              populatedEmployee?.department
                  ?.name ||
              populatedEmployee?.department ||
              "-";

    /*
     * Date
     */

    const attendanceDate =
        item?.attendanceDate ||
        item?.date;

    /*
     * Status
     */

    const status =
        normalizeStatus(
            item?.status,
        );

    /*
     * IMPORTANT:
     *
     * Never overwrite employeeId
     * with the object.
     */

    return {
        ...item,

        /*
         * Attendance Mongo ID
         */

        id:
            item?._id ||
            item?.id ||
            `${employeeMongoId}-${attendanceDate || ""}`,

        /*
         * Employee Mongo ID
         */

        employeeMongoId,

        /*
         * Display employee ID
         */

        employeeId:
            String(employeeCode),

        /*
         * Employee object
         */

        employee:
            populatedEmployee,

        employeeName,

        designation,

        department,

        date:
            formatDate(
                attendanceDate,
            ),

        checkIn:
            formatTime(
                item?.checkIn,
            ),

        checkOut:
            formatTime(
                item?.checkOut,
            ),

        workingHours:
            item?.workingHours ||
            item?.totalHours ||
            formatWorkingMinutes(
                item?.workingMinutes,
            ),

        status,

        workingMinutes:
            Number(
                item?.workingMinutes,
            ) || 0,

        overtimeMinutes:
            Number(
                item?.overtimeMinutes,
            ) || 0,

        lateMinutes:
            Number(
                item?.lateMinutes,
            ) || 0,
    };
};

/* =============================================================
   STATUS NORMALIZER
============================================================= */

const normalizeStatus = (
    status,
) => {
    const value =
        String(
            status || "",
        )
            .trim()
            .toUpperCase();

    const map = {
        PRESENT: "Present",
        ABSENT: "Absent",
        LATE: "Late",
        HALF_DAY: "Half Day",
        LEAVE: "Leave",
        HOLIDAY: "Holiday",
        WEEK_OFF: "Week Off",
    };

    return (
        map[value] ||
        "Absent"
    );
};

/* =============================================================
   DATE HELPERS
============================================================= */

const getTodayLocalDate =
    () => {
        const now =
            new Date();

        const year =
            now.getFullYear();

        const month =
            String(
                now.getMonth() +
                    1,
            ).padStart(2, "0");

        const day =
            String(
                now.getDate(),
            ).padStart(2, "0");

        return `${year}-${month}-${day}`;
    };

    const buildAttendanceDate = (
    date,
    time,
) => {
    if (!date || !time) {
        return null;
    }

    const [hours, minutes] =
        time.split(":").map(Number);

    if (
        !Number.isInteger(hours) ||
        !Number.isInteger(minutes) ||
        hours < 0 ||
        hours > 23 ||
        minutes < 0 ||
        minutes > 59
    ) {
        return null;
    }

    const result = new Date(
        `${date}T${time}:00`,
    );

    if (
        Number.isNaN(
            result.getTime(),
        )
    ) {
        return null;
    }

    return result.toISOString();
};

const formatDate = (
    value,
) => {
    if (!value) {
        return "-";
    }

    if (
        typeof value ===
            "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(
            value,
        )
    ) {
        return value;
    }

    const parsed =
        new Date(value);

    if (
        Number.isNaN(
            parsed.getTime(),
        )
    ) {
        return "-";
    }

    const year =
        parsed.getFullYear();

    const month =
        String(
            parsed.getMonth() +
                1,
        ).padStart(2, "0");

    const day =
        String(
            parsed.getDate(),
        ).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

/* =============================================================
   TIME
============================================================= */

const formatTime = (
    value,
) => {
    if (!value) {
        return "-";
    }

    if (value === "-") {
        return "-";
    }

    /*
     * Already:
     * 09:05 AM
     */

    if (
        typeof value ===
            "string" &&
        /AM|PM/i.test(value)
    ) {
        return value;
    }

    /*
     * Already:
     * 09:05
     */

    if (
        typeof value ===
            "string" &&
        /^\d{2}:\d{2}$/.test(
            value,
        )
    ) {
        return value;
    }

    const parsed =
        new Date(value);

    if (
        !Number.isNaN(
            parsed.getTime(),
        )
    ) {
        return parsed.toLocaleTimeString(
            "en-IN",
            {
                hour: "2-digit",
                minute: "2-digit",
            },
        );
    }

    return String(value);
};

/* =============================================================
   WORKING MINUTES
============================================================= */

const formatWorkingMinutes =
    (minutes) => {
        const value =
            Number(minutes);

        if (
            !Number.isFinite(
                value,
            ) ||
            value <= 0
        ) {
            return "-";
        }

        const hours =
            Math.floor(
                value / 60,
            );

        const remainingMinutes =
            value % 60;

        return `${hours}h ${remainingMinutes}m`;
    };

/* =============================================================
   API ERROR
============================================================= */

const getApiErrorMessage =
    (
        error,
        fallback,
    ) => {
        return (
            error?.response
                ?.data?.message ||
            error?.response
                ?.data?.error ||
            error?.message ||
            fallback
        );
    };

/* =============================================================
   CSV EXPORT
============================================================= */

const exportAttendanceCsv =
    (
        rows,
        date,
    ) => {
        const headers = [
            "Employee ID",
            "Employee Name",
            "Designation",
            "Department",
            "Date",
            "Check In",
            "Check Out",
            "Working Hours",
            "Status",
        ];

        const csvRows =
            rows.map(
                (item) => [
                    item.employeeId,
                    item.employeeName,
                    item.designation,
                    item.department,
                    item.date,
                    item.checkIn,
                    item.checkOut,
                    item.workingHours,
                    item.status,
                ],
            );

        const csv = [
            headers,
            ...csvRows,
        ]
            .map(
                (row) =>
                    row
                        .map(
                            (
                                value,
                            ) =>
                                `"${String(
                                    value ??
                                        "",
                                ).replace(
                                    /"/g,
                                    '""',
                                )}"`,
                        )
                        .join(","),
            )
            .join("\n");

        const blob =
            new Blob(
                [csv],
                {
                    type: "text/csv;charset=utf-8;",
                },
            );

        const url =
            URL.createObjectURL(
                blob,
            );

        const link =
            document.createElement(
                "a",
            );

        link.href = url;

        link.download = `attendance-${date}.csv`;

        document.body.appendChild(
            link,
        );

        link.click();

        link.remove();

        URL.revokeObjectURL(
            url,
        );
    };

/* =============================================================
   STAT CARD
============================================================= */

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
                        className="text-slate-600"
                    />
                </div>
            </div>
        </div>
    );
};

/* =============================================================
   AVATAR
============================================================= */

const Avatar = ({
    name,
    image,
}) => {
    const safeName =
        name || "Employee";

    const initials =
        safeName
            .split(" ")
            .filter(Boolean)
            .map(
                (word) =>
                    word[0],
            )
            .join("")
            .slice(0, 2)
            .toUpperCase();

    if (image) {
        return (
            <img
                src={image}
                alt={safeName}
                className="h-10 w-10 shrink-0 rounded-full object-cover"
            />
        );
    }

    return (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700">
            {initials ||
                "E"}
        </div>
    );
};

/* =============================================================
   STATUS BADGE
============================================================= */

const StatusBadge = ({
    status,
}) => {
    const styles = {
        Present:
            "bg-emerald-50 text-emerald-700",

        Late:
            "bg-amber-50 text-amber-700",

        Absent:
            "bg-red-50 text-red-700",

        "Half Day":
            "bg-blue-50 text-blue-700",

        Leave:
            "bg-purple-50 text-purple-700",

        Holiday:
            "bg-cyan-50 text-cyan-700",

        "Week Off":
            "bg-slate-100 text-slate-600",
    };

    return (
        <span
            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${
                styles[
                    status
                ] ||
                "bg-slate-100 text-slate-600"
            }`}
        >
            {status || "-"}
        </span>
    );
};

/* =============================================================
   ACTION MENU
============================================================= */

const ActionMenu = ({
    item,
    onView,
    onEdit,
    onCheckIn,
    onCheckOut,
}) => {
    const hasCheckIn =
        item.checkIn &&
        item.checkIn !== "-";

    const hasCheckOut =
        item.checkOut &&
        item.checkOut !== "-";

    return (
        <div className="absolute right-4 top-12 z-20 w-44 rounded-lg border border-slate-200 bg-white p-1 text-left shadow-lg">
            <button
                type="button"
                onClick={() =>
                    onView(item)
                }
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
            >
                <Eye size={16} />
                View
            </button>

            <button
                type="button"
                onClick={() =>
                    onEdit(item)
                }
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
            >
                <Pencil size={16} />
                Edit
            </button>

            {!hasCheckIn && (
                <button
                    type="button"
                    onClick={() =>
                        onCheckIn(
                            item,
                        )
                    }
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-emerald-600 hover:bg-emerald-50"
                >
                    <LogIn
                        size={16}
                    />
                    Check In
                </button>
            )}

            {hasCheckIn &&
                !hasCheckOut && (
                    <button
                        type="button"
                        onClick={() =>
                            onCheckOut(
                                item,
                            )
                        }
                        className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-blue-600 hover:bg-blue-50"
                    >
                        <LogOut
                            size={16}
                        />
                        Check Out
                    </button>
                )}
        </div>
    );
};

/* =============================================================
   VIEW MODAL
============================================================= */

const AttendanceViewModal =
    ({
        attendance,
        onClose,
    }) => {
        if (!attendance) {
            return null;
        }

        return (
            <Modal
                title="Attendance Details"
                onClose={
                    onClose
                }
            >
                <div className="space-y-5">
                    <div className="flex items-center gap-4">
                        <Avatar
                            name={
                                attendance.employeeName
                            }
                            image={
                                attendance
                                    .employee
                                    ?.profileImage
                            }
                        />

                        <div>
                            <h2 className="font-semibold text-slate-900">
                                {
                                    attendance.employeeName
                                }
                            </h2>

                            <p className="text-sm text-slate-500">
                                Employee ID:{" "}
                                {
                                    attendance.employeeId
                                }
                            </p>
                        </div>

                        <div className="ml-auto">
                            <StatusBadge
                                status={
                                    attendance.status
                                }
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <Detail
                            label="Employee ID"
                            value={
                                attendance.employeeId
                            }
                        />

                        <Detail
                            label="Designation"
                            value={
                                attendance.designation
                            }
                        />

                        <Detail
                            label="Date"
                            value={
                                attendance.date
                            }
                        />

                        <Detail
                            label="Department"
                            value={
                                attendance.department
                            }
                        />

                        <Detail
                            label="Check In"
                            value={
                                attendance.checkIn
                            }
                        />

                        <Detail
                            label="Check Out"
                            value={
                                attendance.checkOut
                            }
                        />

                        <Detail
                            label="Working Hours"
                            value={
                                attendance.workingHours
                            }
                        />

                        <Detail
                            label="Late Minutes"
                            value={
                                attendance.lateMinutes
                            }
                        />

                        <Detail
                            label="Overtime"
                            value={formatWorkingMinutes(
                                attendance.overtimeMinutes,
                            )}
                        />

                        <Detail
                            label="Source"
                            value={
                                attendance.source
                            }
                        />

                        <Detail
                            label="Remarks"
                            value={
                                attendance.remarks
                            }
                        />
                    </div>
                </div>
            </Modal>
        );
    };

/* =============================================================
   FORM MODAL
============================================================= */

const AttendanceFormModal =
    ({
        attendance,
        date,
        saving,
        onClose,
        onSubmit,
    }) => {
        const isEdit =
            Boolean(
                attendance,
            );

        const [form, setForm] =
            useState({
                employeeId:
                    attendance?.employeeMongoId ||
                    attendance?.employee?._id ||
                    "",

                date:
                    attendance?.date ||
                    date,

                status:
                    attendance?.status ||
                    "Present",

                checkIn:
                    convertToInputTime(
                        attendance?.checkIn,
                    ),

                checkOut:
                    convertToInputTime(
                        attendance?.checkOut,
                    ),

                remarks:
                    attendance?.remarks ||
                    "",
            });

        const [
            formError,
            setFormError,
        ] = useState("");

        useEffect(() => {
            setForm({
                employeeId:
                    attendance?.employeeMongoId ||
                    attendance?.employee?._id ||
                    "",

                date:
                    attendance?.date ||
                    date,

                status:
                    attendance?.status ||
                    "Present",

                checkIn:
                    convertToInputTime(
                        attendance?.checkIn,
                    ),

                checkOut:
                    convertToInputTime(
                        attendance?.checkOut,
                    ),

                remarks:
                    attendance?.remarks ||
                    "",
            });

            setFormError("");
        }, [
            attendance,
            date,
        ]);

        const handleChange = (
            field,
            value,
        ) => {
            setForm(
                (
                    previous,
                ) => ({
                    ...previous,
                    [field]:
                        value,
                }),
            );
        };

        const handleSubmit =
            async (
                event,
            ) => {
                event.preventDefault();

                setFormError("");

                if (
                    !form.employeeId.trim()
                ) {
                    setFormError(
                        "Employee ID is required.",
                    );

                    return;
                }

                if (
                    !form.date
                ) {
                    setFormError(
                        "Date is required.",
                    );

                    return;
                }

                /*
                 * Backend expects:
                 *
                 * employeeId = MongoDB
                 * Employee _id
                 *
                 * NOT employee code 1006.
                 */

                const payload = {
    employeeId: form.employeeId.trim(),

    attendanceDate: form.date,

    status: convertStatusToApi(form.status),

    checkIn: form.checkIn
        ? buildAttendanceDate(
              form.date,
              form.checkIn,
          )
        : null,

    checkOut: form.checkOut
        ? buildAttendanceDate(
              form.date,
              form.checkOut,
          )
        : null,

    remarks: form.remarks.trim(),
};
                try {
                    await onSubmit(
                        payload,
                    );
                } catch (err) {
                    setFormError(
                        getApiErrorMessage(
                            err,
                            "Unable to save attendance.",
                        ),
                    );
                }
            };

        return (
            <Modal
                title={
                    isEdit
                        ? "Edit Attendance"
                        : "Mark Attendance"
                }
                onClose={
                    onClose
                }
            >
                <form
                    onSubmit={
                        handleSubmit
                    }
                    className="space-y-5"
                >
                    {formError && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {
                                formError
                            }
                        </div>
                    )}

                    {isEdit ? (
                        <div className="rounded-lg bg-slate-50 p-3">
                            <p className="text-xs text-slate-500">
                                Employee
                            </p>

                            <p className="mt-1 font-medium text-slate-900">
                                {
                                    attendance?.employeeName
                                }
                            </p>

                            <p className="text-xs text-slate-500">
                                ID:{" "}
                                {
                                    attendance?.employeeId
                                }
                            </p>
                        </div>
                    ) : (
                        <FormField
                            label="Employee Mongo ID"
                            value={
                                form.employeeId
                            }
                            onChange={(
                                value,
                            ) =>
                                handleChange(
                                    "employeeId",
                                    value,
                                )
                            }
                            required
                        />
                    )}

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormField
                            label="Date"
                            type="date"
                            value={
                                form.date
                            }
                            onChange={(
                                value,
                            ) =>
                                handleChange(
                                    "date",
                                    value,
                                )
                            }
                            required
                        />

                        <div>
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Status
                            </label>

                            <select
                                value={
                                    form.status
                                }
                                onChange={(
                                    event,
                                ) =>
                                    handleChange(
                                        "status",
                                        event
                                            .target
                                            .value,
                                    )
                                }
                                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                            >
                                {ATTENDANCE_STATUSES.map(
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

                        <FormField
                            label="Check In"
                            type="time"
                            value={
                                form.checkIn
                            }
                            onChange={(
                                value,
                            ) =>
                                handleChange(
                                    "checkIn",
                                    value,
                                )
                            }
                        />

                        <FormField
                            label="Check Out"
                            type="time"
                            value={
                                form.checkOut
                            }
                            onChange={(
                                value,
                            ) =>
                                handleChange(
                                    "checkOut",
                                    value,
                                )
                            }
                        />

                        <div className="sm:col-span-2">
                            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                                Remarks
                            </label>

                            <textarea
                                value={
                                    form.remarks
                                }
                                onChange={(
                                    event,
                                ) =>
                                    handleChange(
                                        "remarks",
                                        event
                                            .target
                                            .value,
                                    )
                                }
                                rows={
                                    3
                                }
                                className="w-full resize-none rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                                placeholder="Optional remarks..."
                            />
                        </div>
                    </div>

                    <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            disabled={
                                saving
                            }
                            onClick={
                                onClose
                            }
                            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={
                                saving
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving && (
                                <Loader2
                                    size={
                                        16
                                    }
                                    className="animate-spin"
                                />
                            )}

                            {isEdit
                                ? "Update Attendance"
                                : "Save Attendance"}
                        </button>
                    </div>
                </form>
            </Modal>
        );
    };

/* =============================================================
   FORM FIELD
============================================================= */

const FormField = ({
    label,
    type = "text",
    value = "",
    onChange,
    required = false,
}) => {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {label}

                {required && (
                    <span className="ml-1 text-red-500">
                        *
                    </span>
                )}
            </label>

            <input
                type={type}
                value={
                    value ?? ""
                }
                onChange={(
                    event,
                ) =>
                    onChange?.(
                        event.target
                            .value,
                    )
                }
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
            />
        </div>
    );
};

/* =============================================================
   DETAIL
============================================================= */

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
                {value !==
                    null &&
                value !==
                    undefined &&
                value !==
                    ""
                    ? String(
                          value,
                      )
                    : "-"}
            </p>
        </div>
    );
};

/* =============================================================
   MODAL
============================================================= */

const Modal = ({
    title,
    onClose,
    children,
}) => {
    return (
        <div
            className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4"
            onMouseDown={(
                event,
            ) => {
                if (
                    event.target ===
                    event.currentTarget
                ) {
                    onClose();
                }
            }}
        >
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
                <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
                    <h2 className="text-lg font-semibold text-slate-900">
                        {title}
                    </h2>

                    <button
                        type="button"
                        onClick={
                            onClose
                        }
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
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

/* =============================================================
   CONVERT UI STATUS -> API STATUS
============================================================= */

const convertStatusToApi =
    (status) => {
        const map = {
            Present: "PRESENT",
            Late: "LATE",
            Absent: "ABSENT",
            "Half Day":
                "HALF_DAY",
            Leave: "LEAVE",
            Holiday:
                "HOLIDAY",
            "Week Off":
                "WEEK_OFF",
        };

        return (
            map[status] ||
            String(
                status ||
                    "PRESENT",
            ).toUpperCase()
        );
    };

/* =============================================================
   TIME -> INPUT HH:mm
============================================================= */

const convertToInputTime =
    (value) => {
        if (
            !value ||
            value === "-"
        ) {
            return "";
        }

        if (
            typeof value ===
                "string" &&
            /^\d{2}:\d{2}$/.test(
                value,
            )
        ) {
            return value;
        }

        const match =
            String(
                value,
            ).match(
                /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i,
            );

        if (match) {
            let hours =
                Number(
                    match[1],
                );

            const minutes =
                match[2];

            const period =
                match[3].toUpperCase();

            if (
                period ===
                    "PM" &&
                hours !==
                    12
            ) {
                hours +=
                    12;
            }

            if (
                period ===
                    "AM" &&
                hours ===
                    12
            ) {
                hours = 0;
            }

            return `${String(
                hours,
            ).padStart(
                2,
                "0",
            )}:${minutes}`;
        }

        const parsed =
            new Date(value);

        if (
            !Number.isNaN(
                parsed.getTime(),
            )
        ) {
            return `${String(
                parsed.getHours(),
            ).padStart(
                2,
                "0",
            )}:${String(
                parsed.getMinutes(),
            ).padStart(
                2,
                "0",
            )}`;
        }

        return "";
    };

/* =============================================================
   EXPORT
============================================================= */

export default Attendance;
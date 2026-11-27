import { useEffect, useState } from "react";
import {
    Search,
    Plus,
    MoreVertical,
    Pencil,
    Eye,
    Trash2,
    RotateCcw,
    Users,
    X,
    Loader2,
    Mail,
    Phone,
    BriefcaseBusiness,
    CalendarDays,
    UserRound,
    MapPin,
} from "lucide-react";

import employeeApi from "src/apis/employee.api";

/* =========================================================
 * Constants
 * ======================================================= */

const createInitialForm = () => ({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    dateOfBirth: "",
    gender: "",
    joiningDate: "",
    designation: "",
    employmentType: "FULL_TIME",
    employmentStatus: "ACTIVE",
    workLocation: "",
    profileImage: "",

    address: {
        addressLine1: "",
        addressLine2: "",
        city: "",
        state: "",
        country: "India",
        postalCode: "",
    },

    emergencyContact: {
        name: "",
        relationship: "",
        phone: "",
    },
});

const EMPLOYMENT_TYPES = [
    {
        value: "FULL_TIME",
        label: "Full Time",
    },
    {
        value: "PART_TIME",
        label: "Part Time",
    },
    {
        value: "CONTRACT",
        label: "Contract",
    },
    {
        value: "INTERN",
        label: "Intern",
    },
    {
        value: "TEMPORARY",
        label: "Temporary",
    },
];

const EMPLOYMENT_STATUSES = [
    {
        value: "ACTIVE",
        label: "Active",
    },
    {
        value: "INACTIVE",
        label: "Inactive",
    },
    {
        value: "ON_NOTICE",
        label: "On Notice",
    },
    {
        value: "TERMINATED",
        label: "Terminated",
    },
    {
        value: "RESIGNED",
        label: "Resigned",
    },
];

/* =========================================================
 * Main Component
 * ======================================================= */

const Employee = () => {
    /* -----------------------------------------------------
     * Data
     * --------------------------------------------------- */

    const [employees, setEmployees] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    /* -----------------------------------------------------
     * Search / Filter
     * --------------------------------------------------- */

    const [search, setSearch] = useState("");
    const [status, setStatus] = useState("all");

    /* -----------------------------------------------------
     * Pagination
     * --------------------------------------------------- */

    const [offset, setOffset] = useState(0);
    const limit = 5;
    const [total, setTotal] = useState(0);

    /* -----------------------------------------------------
     * Selection
     * --------------------------------------------------- */

    const [selectedEmployees, setSelectedEmployees] =
        useState([]);

    /* -----------------------------------------------------
     * Modals
     * --------------------------------------------------- */

    const [showForm, setShowForm] = useState(false);
    const [showView, setShowView] = useState(false);

    const [selectedEmployee, setSelectedEmployee] =
        useState(null);

    /* -----------------------------------------------------
     * Action Menu
     * --------------------------------------------------- */

    const [openAction, setOpenAction] = useState(null);

    /* -----------------------------------------------------
     * Confirmation
     * --------------------------------------------------- */

    const [confirmAction, setConfirmAction] =
        useState(null);

    /* =====================================================
     * Load Employees
     * =================================================== */

    useEffect(() => {
        loadEmployees();
    }, [offset, search, status]);

    const loadEmployees = async () => {
        try {
            setLoading(true);

            const params = {
                offset,
                limit,
            };

            const trimmedSearch = search.trim();

            if (trimmedSearch) {
                params.search = trimmedSearch;
            }

            if (status !== "all") {
                params.status = status.toUpperCase();
            }

            const response =
                await employeeApi.getAll(params);

            /*
             * Actual API response:
             *
             * {
             *     rows: [],
             *     total: 4
             * }
             */

            const result =
                response?.data ?? {};

            const rows = Array.isArray(result.rows)
                ? result.rows
                : [];

            const totalCount =
                Number(result.total) || 0;

            setEmployees(rows);
            setTotal(totalCount);

            /*
             * Remove selections which are not
             * available anymore.
             */
            setSelectedEmployees((previous) =>
                previous.filter((id) =>
                    rows.some(
                        (employee) =>
                            employee?._id === id,
                    ),
                ),
            );
        } catch (error) {
            console.error(
                "Failed to load employees:",
                error,
            );

            setEmployees([]);
            setTotal(0);
        } finally {
            setLoading(false);
        }
    };

    /* =====================================================
     * Pagination
     * =================================================== */

    const totalPages =
        total > 0
            ? Math.ceil(total / limit)
            : 0;

    const currentPage =
        total === 0
            ? 0
            : Math.floor(offset / limit) + 1;

    const handlePrevious = () => {
        setOffset((previous) =>
            Math.max(previous - limit, 0),
        );
    };

    const handleNext = () => {
        if (currentPage < totalPages) {
            setOffset(
                (previous) =>
                    previous + limit,
            );
        }
    };

    /* =====================================================
     * Selection
     * =================================================== */

    const allSelected =
        employees.length > 0 &&
        employees.every((employee) =>
            selectedEmployees.includes(
                employee?._id,
            ),
        );

    const handleSelectAll = (checked) => {
        if (checked) {
            setSelectedEmployees(
                employees
                    .map(
                        (employee) =>
                            employee?._id,
                    )
                    .filter(Boolean),
            );
        } else {
            setSelectedEmployees([]);
        }
    };

    const handleSelectEmployee = (
        employeeId,
    ) => {
        if (!employeeId) {
            return;
        }

        setSelectedEmployees((previous) => {
            if (previous.includes(employeeId)) {
                return previous.filter(
                    (id) =>
                        id !== employeeId,
                );
            }

            return [
                ...previous,
                employeeId,
            ];
        });
    };

    /* =====================================================
     * Create
     * =================================================== */

    const handleCreate = () => {
        setSelectedEmployee(null);
        setShowForm(true);
        setOpenAction(null);
    };

    /* =====================================================
     * View
     * =================================================== */

    const handleView = (employee) => {
        setSelectedEmployee(employee);
        setShowView(true);
        setOpenAction(null);
    };

    /* =====================================================
     * Edit
     * =================================================== */

    const handleEdit = (employee) => {
        setSelectedEmployee(employee);
        setShowForm(true);
        setOpenAction(null);
    };

    /* =====================================================
     * Delete / Deactivate
     * =================================================== */

    const handleDeleteRequest = (
        employee,
    ) => {
        if (!employee?._id) {
            return;
        }

        setConfirmAction({
            type: "delete",
            employee,
        });

        setOpenAction(null);
    };

    /* =====================================================
     * Restore
     * =================================================== */

    const handleRestoreRequest = (
        employee,
    ) => {
        if (!employee?._id) {
            return;
        }

        setConfirmAction({
            type: "restore",
            employee,
        });

        setOpenAction(null);
    };

    /* =====================================================
     * Execute Delete / Restore
     * =================================================== */

    const executeConfirmAction =
        async () => {
            if (!confirmAction) {
                return;
            }

            const {
                type,
                employee,
            } = confirmAction;

            if (!employee?._id) {
                return;
            }

            try {
                setSaving(true);

                if (type === "delete") {
                    await employeeApi.delete(
                        employee._id,
                    );
                }

                if (type === "restore") {
                    await employeeApi.restore(
                        employee._id,
                    );
                }

                setConfirmAction(null);

                /*
                 * If current page becomes empty after
                 * delete, move to previous page.
                 */
                if (
                    type === "delete" &&
                    employees.length === 1 &&
                    offset > 0
                ) {
                    setOffset((previous) =>
                        Math.max(
                            previous - limit,
                            0,
                        ),
                    );
                } else {
                    await loadEmployees();
                }
            } catch (error) {
                console.error(
                    `Failed to ${type} employee:`,
                    error,
                );
            } finally {
                setSaving(false);
            }
        };

    /* =====================================================
     * Bulk Delete / Deactivate
     * =================================================== */

    const handleBulkDeleteRequest =
        () => {
            if (
                selectedEmployees.length ===
                0
            ) {
                return;
            }

            setConfirmAction({
                type: "bulk-delete",
                employees: [
                    ...selectedEmployees,
                ],
            });
        };

    const executeBulkDelete =
        async () => {
            if (
                selectedEmployees.length ===
                0
            ) {
                return;
            }

            try {
                setSaving(true);

                await employeeApi.bulkDelete(
                    selectedEmployees,
                );

                setSelectedEmployees([]);
                setConfirmAction(null);

                /*
                 * If deleting the only rows on a
                 * non-first page, go back one page.
                 */
                if (
                    employees.length ===
                        selectedEmployees.length &&
                    offset > 0
                ) {
                    setOffset((previous) =>
                        Math.max(
                            previous - limit,
                            0,
                        ),
                    );
                } else {
                    await loadEmployees();
                }
            } catch (error) {
                console.error(
                    "Failed to delete employees:",
                    error,
                );
            } finally {
                setSaving(false);
            }
        };

    /* =====================================================
     * Form Submit
     * =================================================== */

    const handleFormSubmit =
        async (formData) => {
            try {
                setSaving(true);

                if (
                    selectedEmployee?._id
                ) {
                    await employeeApi.update(
                        selectedEmployee._id,
                        formData,
                    );
                } else {
                    await employeeApi.create(
                        formData,
                    );
                }

                setShowForm(false);
                setSelectedEmployee(null);
                setOffset(0);

                await loadEmployees();
            } catch (error) {
                console.error(
                    "Failed to save employee:",
                    error,
                );

                throw error;
            } finally {
                setSaving(false);
            }
        };

    /* =====================================================
     * Helpers
     * =================================================== */

    const selectedCount =
        selectedEmployees.length;

    const showingFrom =
        total === 0
            ? 0
            : offset + 1;

    const showingTo =
        total === 0
            ? 0
            : Math.min(
                  offset +
                      employees.length,
                  total,
              );

    return (
        <div className="space-y-6">
            {/* =================================================
             * Page Header
             * =============================================== */}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        Employees
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage employees and
                        their employment
                        information.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={
                        handleCreate
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                    <Plus size={18} />
                    Add Employee
                </button>
            </div>

            {/* =================================================
             * Table Card
             * =============================================== */}

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                {/* Toolbar */}

                <div className="flex flex-col gap-3 border-b border-slate-200 p-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-1 flex-col gap-3 sm:flex-row">
                        {/* Search */}

                        <div className="relative w-full sm:max-w-sm">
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
                                placeholder="Search employees..."
                                className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                            />
                        </div>

                        {/* Status */}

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
                            className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-slate-400"
                        >
                            <option value="all">
                                All Status
                            </option>

                            {EMPLOYMENT_STATUSES.map(
                                (
                                    item,
                                ) => (
                                    <option
                                        key={
                                            item.value
                                        }
                                        value={
                                            item.value.toLowerCase()
                                        }
                                    >
                                        {
                                            item.label
                                        }
                                    </option>
                                ),
                            )}
                        </select>
                    </div>

                    {/* Bulk */}

                    {selectedCount >
                        0 && (
                        <button
                            type="button"
                            onClick={
                                handleBulkDeleteRequest
                            }
                            disabled={
                                saving
                            }
                            className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-3 py-2.5 text-sm font-medium text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <Trash2
                                size={17}
                            />

                            Deactivate
                            Selected (
                            {
                                selectedCount
                            }
                            )
                        </button>
                    )}
                </div>

                {/* =================================================
                 * Desktop Table
                 * =============================================== */}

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
                                    Location
                                </th>

                                <th className="px-4 py-3">
                                    Designation
                                </th>

                                <th className="px-4 py-3">
                                    Joining
                                    Date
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
                                <LoadingRow />
                            ) : employees.length ===
                              0 ? (
                                <EmptyRow />
                            ) : (
                                employees.map(
                                    (
                                        employee,
                                    ) => {
                                        const name =
                                            getEmployeeName(
                                                employee,
                                            );

                                        return (
                                            <tr
                                                key={
                                                    employee._id
                                                }
                                                className="hover:bg-slate-50"
                                            >
                                                {/* Checkbox */}

                                                {/* <td className="px-4 py-3">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedEmployees.includes(
                                                            employee._id,
                                                        )}
                                                        onChange={() =>
                                                            handleSelectEmployee(
                                                                employee._id,
                                                            )
                                                        }
                                                    />
                                                </td> */}

                                                {/* Employee */}

                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar
                                                            name={
                                                                name
                                                            }
                                                            image={
                                                                employee.profileImage
                                                            }
                                                        />

                                                        <div className="min-w-0">
                                                            <p className="font-medium text-slate-900">
                                                                {
                                                                    name
                                                                }
                                                            </p>

                                                            <p className="text-xs text-slate-500">
                                                                {
                                                                    employee.employeeId
                                                                }
                                                            </p>

                                                            <p className="max-w-[220px] truncate text-xs text-slate-400">
                                                                {
                                                                    employee.email
                                                                }
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                {/* Location */}

                                                <td className="px-4 py-3 text-slate-600">
                                                    {
                                                        employee.workLocation ||
                                                        "-"
                                                    }
                                                </td>

                                                {/* Designation */}

                                                <td className="px-4 py-3 text-slate-600">
                                                    {
                                                        employee.designation ||
                                                        "-"
                                                    }
                                                </td>

                                                {/* Joining Date */}

                                                <td className="px-4 py-3 text-slate-600">
                                                    {formatDate(
                                                        employee.joiningDate,
                                                    )}
                                                </td>

                                                {/* Status */}

                                                <td className="px-4 py-3">
                                                    <StatusBadge
                                                        status={
                                                            employee.employmentStatus
                                                        }
                                                    />
                                                </td>

                                                {/* Actions */}

                                                <td className="relative px-4 py-3 text-right">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setOpenAction(
                                                                openAction ===
                                                                    employee._id
                                                                    ? null
                                                                    : employee._id,
                                                            )
                                                        }
                                                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                                                    >
                                                        <MoreVertical
                                                            size={
                                                                18
                                                            }
                                                        />
                                                    </button>

                                                    {openAction ===
                                                        employee._id && (
                                                        <ActionMenu
                                                            employee={
                                                                employee
                                                            }
                                                            onView={
                                                                handleView
                                                            }
                                                            onEdit={
                                                                handleEdit
                                                            }
                                                            onDelete={
                                                                handleDeleteRequest
                                                            }
                                                            onRestore={
                                                                handleRestoreRequest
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

                {/* =================================================
                 * Mobile Cards
                 * =============================================== */}

                <div className="divide-y divide-slate-100 md:hidden">
                    {loading ? (
                        <MobileLoading />
                    ) : employees.length ===
                      0 ? (
                        <div className="px-4 py-10 text-center text-sm text-slate-500">
                            No employees
                            found.
                        </div>
                    ) : (
                        employees.map(
                            (
                                employee,
                            ) => {
                                const name =
                                    getEmployeeName(
                                        employee,
                                    );

                                return (
                                    <div
                                        key={
                                            employee._id
                                        }
                                        className="p-4"
                                    >
                                        <div className="flex items-start gap-3">
                                            <input
                                                type="checkbox"
                                                checked={selectedEmployees.includes(
                                                    employee._id,
                                                )}
                                                onChange={() =>
                                                    handleSelectEmployee(
                                                        employee._id,
                                                    )
                                                }
                                                className="mt-1"
                                            />

                                            <Avatar
                                                name={
                                                    name
                                                }
                                                image={
                                                    employee.profileImage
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
                                                            {
                                                                employee.employeeId
                                                            }
                                                        </p>
                                                    </div>

                                                    <StatusBadge
                                                        status={
                                                            employee.employmentStatus
                                                        }
                                                    />
                                                </div>

                                                <div className="mt-3 space-y-2 text-xs">
                                                    <InfoLine
                                                        icon={
                                                            Mail
                                                        }
                                                        value={
                                                            employee.email
                                                        }
                                                    />

                                                    <InfoLine
                                                        icon={
                                                            Phone
                                                        }
                                                        value={
                                                            employee.phone
                                                        }
                                                    />

                                                    <InfoLine
                                                        icon={
                                                            BriefcaseBusiness
                                                        }
                                                        value={
                                                            employee.designation
                                                        }
                                                    />

                                                    <InfoLine
                                                        icon={
                                                            MapPin
                                                        }
                                                        value={
                                                            employee.workLocation
                                                        }
                                                    />

                                                    <InfoLine
                                                        icon={
                                                            CalendarDays
                                                        }
                                                        value={formatDate(
                                                            employee.joiningDate,
                                                        )}
                                                    />
                                                </div>

                                                <div className="mt-3 flex gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleView(
                                                                employee,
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
                                                                employee,
                                                            )
                                                        }
                                                        className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                                                    >
                                                        Edit
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            },
                        )
                    )}
                </div>

                {/* =================================================
                 * Pagination
                 * =============================================== */}

                <div className="flex flex-col gap-3 border-t border-slate-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs text-slate-500">
                        Showing{" "}
                        {showingFrom}
                        –
                        {showingTo}{" "}
                        of{" "}
                        {total}{" "}
                        employees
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
                            {currentPage}{" "}
                            of{" "}
                            {totalPages ||
                                0}
                        </span>

                        <button
                            type="button"
                            disabled={
                                currentPage >=
                                    totalPages ||
                                loading ||
                                totalPages ===
                                    0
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
             * View Modal
             * =============================================== */}

            {showView && (
                <EmployeeViewModal
                    employee={
                        selectedEmployee
                    }
                    onClose={() => {
                        setShowView(false);
                        setSelectedEmployee(
                            null,
                        );
                    }}
                />
            )}

            {/* =================================================
             * Create / Edit Modal
             * =============================================== */}

            {showForm && (
                <EmployeeFormModal
                    employee={
                        selectedEmployee
                    }
                    saving={saving}
                    onClose={() => {
                        if (!saving) {
                            setShowForm(
                                false,
                            );
                            setSelectedEmployee(
                                null,
                            );
                        }
                    }}
                    onSubmit={
                        handleFormSubmit
                    }
                />
            )}

            {/* =================================================
             * Confirmation
             * =============================================== */}

            {confirmAction && (
                <ConfirmModal
                    action={
                        confirmAction
                    }
                    saving={saving}
                    onCancel={() =>
                        !saving &&
                        setConfirmAction(
                            null,
                        )
                    }
                    onConfirm={
                        confirmAction.type ===
                        "bulk-delete"
                            ? executeBulkDelete
                            : executeConfirmAction
                    }
                />
            )}
        </div>
    );
};

/* =========================================================
 * Employee View Modal
 * ======================================================= */

const EmployeeViewModal = ({
    employee,
    onClose,
}) => {
    if (!employee) {
        return null;
    }

    const name =
        getEmployeeName(employee);

    return (
        <Modal
            title="Employee Details"
            onClose={onClose}
            size="xl"
        >
            <div className="space-y-6">
                {/* Header */}

                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <Avatar
                        name={name}
                        image={
                            employee.profileImage
                        }
                    />

                    <div className="min-w-0">
                        <h2 className="text-lg font-semibold text-slate-900">
                            {name}
                        </h2>

                        <p className="text-sm text-slate-500">
                            {
                                employee.employeeId
                            }
                        </p>
                    </div>

                    <div className="sm:ml-auto">
                        <StatusBadge
                            status={
                                employee.employmentStatus
                            }
                        />
                    </div>
                </div>

                {/* Personal */}

                <DetailSection
                    title="Personal Information"
                    icon={UserRound}
                >
                    <Detail
                        label="First Name"
                        value={
                            employee.firstName
                        }
                    />

                    <Detail
                        label="Last Name"
                        value={
                            employee.lastName
                        }
                    />

                    <Detail
                        label="Email"
                        value={
                            employee.email
                        }
                    />

                    <Detail
                        label="Phone"
                        value={
                            employee.phone
                        }
                    />

                    <Detail
                        label="Date of Birth"
                        value={formatDate(
                            employee.dateOfBirth,
                        )}
                    />

                    <Detail
                        label="Gender"
                        value={formatEnum(
                            employee.gender,
                        )}
                    />
                </DetailSection>

                {/* Employment */}

                <DetailSection
                    title="Employment Information"
                    icon={
                        BriefcaseBusiness
                    }
                >
                    <Detail
                        label="Employee ID"
                        value={
                            employee.employeeId
                        }
                    />

                    <Detail
                        label="Designation"
                        value={
                            employee.designation
                        }
                    />

                    <Detail
                        label="Employment Type"
                        value={formatEnum(
                            employee.employmentType,
                        )}
                    />

                    <Detail
                        label="Employment Status"
                        value={formatEnum(
                            employee.employmentStatus,
                        )}
                    />

                    <Detail
                        label="Joining Date"
                        value={formatDate(
                            employee.joiningDate,
                        )}
                    />

                    <Detail
                        label="Work Location"
                        value={
                            employee.workLocation
                        }
                    />

                    <Detail
                        label="Manager"
                        value={getManagerName(
                            employee.managerId,
                        )}
                    />

                    <Detail
                        label="User Account"
                        value={getObjectId(
                            employee.userId,
                        )}
                    />
                </DetailSection>

                {/* Address */}

                <DetailSection
                    title="Address"
                    icon={MapPin}
                >
                    <Detail
                        label="Address Line 1"
                        value={
                            employee.address
                                ?.addressLine1
                        }
                    />

                    <Detail
                        label="Address Line 2"
                        value={
                            employee.address
                                ?.addressLine2
                        }
                    />

                    <Detail
                        label="City"
                        value={
                            employee.address
                                ?.city
                        }
                    />

                    <Detail
                        label="State"
                        value={
                            employee.address
                                ?.state
                        }
                    />

                    <Detail
                        label="Country"
                        value={
                            employee.address
                                ?.country
                        }
                    />

                    <Detail
                        label="Postal Code"
                        value={
                            employee.address
                                ?.postalCode
                        }
                    />
                </DetailSection>

                {/* Emergency */}

                <DetailSection
                    title="Emergency Contact"
                    icon={Phone}
                >
                    <Detail
                        label="Name"
                        value={
                            employee
                                .emergencyContact
                                ?.name
                        }
                    />

                    <Detail
                        label="Relationship"
                        value={
                            employee
                                .emergencyContact
                                ?.relationship
                        }
                    />

                    <Detail
                        label="Phone"
                        value={
                            employee
                                .emergencyContact
                                ?.phone
                        }
                    />
                </DetailSection>
            </div>
        </Modal>
    );
};

/* =========================================================
 * Employee Form Modal
 * ======================================================= */

const EmployeeFormModal = ({
    employee,
    saving,
    onClose,
    onSubmit,
}) => {
    const isEdit = Boolean(
        employee?._id,
    );

    const [form, setForm] = useState(
        createInitialForm(),
    );

    const [errors, setErrors] = useState(
        {},
    );

    /* -----------------------------------------------------
     * Populate Edit Form
     * --------------------------------------------------- */

    useEffect(() => {
        if (!employee) {
            setForm(
                createInitialForm(),
            );
            setErrors({});
            return;
        }

        setForm({
            firstName:
                employee.firstName ||
                "",

            lastName:
                employee.lastName ||
                "",

            email:
                employee.email ||
                "",

            phone:
                employee.phone ||
                "",

            dateOfBirth:
                toInputDate(
                    employee.dateOfBirth,
                ),

            gender:
                employee.gender || "",

            joiningDate:
                toInputDate(
                    employee.joiningDate,
                ),

            designation:
                employee.designation ||
                "",

            employmentType:
                employee.employmentType ||
                "FULL_TIME",

            employmentStatus:
                employee.employmentStatus ||
                "ACTIVE",

            workLocation:
                employee.workLocation ||
                "",

            profileImage:
                employee.profileImage ||
                "",

            address: {
                addressLine1:
                    employee.address
                        ?.addressLine1 ||
                    "",

                addressLine2:
                    employee.address
                        ?.addressLine2 ||
                    "",

                city:
                    employee.address
                        ?.city || "",

                state:
                    employee.address
                        ?.state || "",

                country:
                    employee.address
                        ?.country ||
                    "India",

                postalCode:
                    employee.address
                        ?.postalCode ||
                    "",
            },

            emergencyContact: {
                name:
                    employee
                        .emergencyContact
                        ?.name || "",

                relationship:
                    employee
                        .emergencyContact
                        ?.relationship ||
                    "",

                phone:
                    employee
                        .emergencyContact
                        ?.phone || "",
            },
        });

        setErrors({});
    }, [employee]);

    /* -----------------------------------------------------
     * Simple Change
     * --------------------------------------------------- */

    const handleChange = (
        field,
        value,
    ) => {
        setForm((previous) => ({
            ...previous,
            [field]: value,
        }));

        setErrors((previous) => ({
            ...previous,
            [field]: "",
        }));
    };

    /* -----------------------------------------------------
     * Nested Change
     * --------------------------------------------------- */

    const handleNestedChange = (
        section,
        field,
        value,
    ) => {
        setForm((previous) => ({
            ...previous,

            [section]: {
                ...previous[section],
                [field]: value,
            },
        }));

        setErrors((previous) => ({
            ...previous,
            [`${section}.${field}`]:
                "",
        }));
    };

    /* -----------------------------------------------------
     * Validation
     * --------------------------------------------------- */

    const validate = () => {
        const nextErrors = {};

        if (!form.firstName.trim()) {
            nextErrors.firstName =
                "First name is required.";
        }

        if (!form.email.trim()) {
            nextErrors.email =
                "Email is required.";
        } else if (
            !isValidEmail(form.email)
        ) {
            nextErrors.email =
                "Enter a valid email address.";
        }

        if (!form.joiningDate) {
            nextErrors.joiningDate =
                "Joining date is required.";
        }

        if (!form.designation.trim()) {
            nextErrors.designation =
                "Designation is required.";
        }

        if (
            form.phone &&
            !isValidPhone(form.phone)
        ) {
            nextErrors.phone =
                "Enter a valid phone number.";
        }

        return nextErrors;
    };

    /* -----------------------------------------------------
     * Submit
     * --------------------------------------------------- */

    const handleSubmit = async (
        event,
    ) => {
        event.preventDefault();

        const validationErrors =
            validate();

        if (
            Object.keys(
                validationErrors,
            ).length > 0
        ) {
            setErrors(
                validationErrors,
            );
            return;
        }

        /*
         * Payload matches API employee model.
         */

        const payload = {
            firstName:
                form.firstName.trim(),

            lastName:
                form.lastName.trim(),

            email:
                form.email
                    .trim()
                    .toLowerCase(),

            phone:
                form.phone.trim(),

            dateOfBirth:
                form.dateOfBirth ||
                null,

            gender:
                form.gender || null,

            joiningDate:
                form.joiningDate,

            designation:
                form.designation.trim(),

            employmentType:
                form.employmentType,

            employmentStatus:
                form.employmentStatus,

            workLocation:
                form.workLocation.trim(),

            profileImage:
                form.profileImage.trim() ||
                null,

            address: {
                addressLine1:
                    form.address
                        .addressLine1
                        .trim(),

                addressLine2:
                    form.address
                        .addressLine2
                        .trim(),

                city:
                    form.address.city.trim(),

                state:
                    form.address.state.trim(),

                country:
                    form.address.country.trim(),

                postalCode:
                    form.address.postalCode.trim(),
            },

            emergencyContact: {
                name:
                    form.emergencyContact.name.trim(),

                relationship:
                    form.emergencyContact.relationship.trim(),

                phone:
                    form.emergencyContact.phone.trim(),
            },
        };

        try {
            await onSubmit(payload);
        } catch (error) {
            /*
             * Try to display common backend
             * validation formats.
             */

            const backendErrors =
                error?.response?.data
                    ?.errors;

            if (
                Array.isArray(
                    backendErrors,
                )
            ) {
                const mapped = {};

                backendErrors.forEach(
                    (item) => {
                        if (
                            item?.field
                        ) {
                            mapped[
                                item.field
                            ] =
                                item.message ||
                                "Invalid value.";
                        }
                    },
                );

                setErrors(mapped);
            } else {
                const message =
                    error?.response
                        ?.data?.message;

                if (message) {
                    setErrors(
                        (previous) => ({
                            ...previous,
                            form:
                                message,
                        }),
                    );
                }
            }
        }
    };

    return (
        <Modal
            title={
                isEdit
                    ? "Edit Employee"
                    : "Add Employee"
            }
            onClose={onClose}
            size="xl"
        >
            <form
                onSubmit={
                    handleSubmit
                }
                className="space-y-6"
            >
                {/* Backend Error */}

                {errors.form && (
                    <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {errors.form}
                    </div>
                )}

                {/* =================================================
                 * Personal
                 * =============================================== */}

                <FormSection
                    title="Personal Information"
                    icon={UserRound}
                >
                    <FormField
                        label="First Name"
                        required
                        value={
                            form.firstName
                        }
                        error={
                            errors.firstName
                        }
                        onChange={(value) =>
                            handleChange(
                                "firstName",
                                value,
                            )
                        }
                    />

                    <FormField
                        label="Last Name"
                        value={
                            form.lastName
                        }
                        error={
                            errors.lastName
                        }
                        onChange={(value) =>
                            handleChange(
                                "lastName",
                                value,
                            )
                        }
                    />

                    <FormField
                        label="Email"
                        required
                        type="email"
                        value={
                            form.email
                        }
                        error={
                            errors.email
                        }
                        onChange={(value) =>
                            handleChange(
                                "email",
                                value,
                            )
                        }
                    />

                    <FormField
                        label="Phone"
                        type="tel"
                        value={
                            form.phone
                        }
                        error={
                            errors.phone
                        }
                        onChange={(value) =>
                            handleChange(
                                "phone",
                                value,
                            )
                        }
                    />

                    <FormField
                        label="Date of Birth"
                        type="date"
                        value={
                            form.dateOfBirth
                        }
                        error={
                            errors.dateOfBirth
                        }
                        onChange={(value) =>
                            handleChange(
                                "dateOfBirth",
                                value,
                            )
                        }
                    />

                    <FormSelect
                        label="Gender"
                        value={
                            form.gender
                        }
                        error={
                            errors.gender
                        }
                        onChange={(value) =>
                            handleChange(
                                "gender",
                                value,
                            )
                        }
                        options={[
                            {
                                value: "",
                                label: "Select Gender",
                            },
                            {
                                value: "MALE",
                                label: "Male",
                            },
                            {
                                value: "FEMALE",
                                label: "Female",
                            },
                            {
                                value: "OTHER",
                                label: "Other",
                            },
                        ]}
                    />
                </FormSection>

                {/* =================================================
                 * Employment
                 * =============================================== */}

                <FormSection
                    title="Employment Information"
                    icon={
                        BriefcaseBusiness
                    }
                >
                    {isEdit && (
                        <FormField
                            label="Employee ID"
                            value={
                                employee.employeeId ||
                                ""
                            }
                            disabled
                        />
                    )}

                    <FormField
                        label="Designation"
                        required
                        value={
                            form.designation
                        }
                        error={
                            errors.designation
                        }
                        onChange={(value) =>
                            handleChange(
                                "designation",
                                value,
                            )
                        }
                    />

                    <FormField
                        label="Joining Date"
                        required
                        type="date"
                        value={
                            form.joiningDate
                        }
                        error={
                            errors.joiningDate
                        }
                        onChange={(value) =>
                            handleChange(
                                "joiningDate",
                                value,
                            )
                        }
                    />

                    <FormSelect
                        label="Employment Type"
                        value={
                            form.employmentType
                        }
                        error={
                            errors.employmentType
                        }
                        onChange={(value) =>
                            handleChange(
                                "employmentType",
                                value,
                            )
                        }
                        options={
                            EMPLOYMENT_TYPES
                        }
                    />

                    <FormSelect
                        label="Employment Status"
                        value={
                            form.employmentStatus
                        }
                        error={
                            errors.employmentStatus
                        }
                        onChange={(value) =>
                            handleChange(
                                "employmentStatus",
                                value,
                            )
                        }
                        options={
                            EMPLOYMENT_STATUSES
                        }
                    />

                    <FormField
                        label="Work Location"
                        value={
                            form.workLocation
                        }
                        error={
                            errors.workLocation
                        }
                        placeholder="e.g. Pune"
                        onChange={(value) =>
                            handleChange(
                                "workLocation",
                                value,
                            )
                        }
                    />

                    <FormField
                        label="Profile Image URL"
                        value={
                            form.profileImage
                        }
                        error={
                            errors.profileImage
                        }
                        placeholder="https://..."
                        onChange={(value) =>
                            handleChange(
                                "profileImage",
                                value,
                            )
                        }
                    />
                </FormSection>

                {/* =================================================
                 * Address
                 * =============================================== */}

                <FormSection
                    title="Address"
                    icon={MapPin}
                >
                    <FormField
                        label="Address Line 1"
                        value={
                            form.address
                                .addressLine1
                        }
                        error={
                            errors[
                                "address.addressLine1"
                            ]
                        }
                        onChange={(value) =>
                            handleNestedChange(
                                "address",
                                "addressLine1",
                                value,
                            )
                        }
                    />

                    <FormField
                        label="Address Line 2"
                        value={
                            form.address
                                .addressLine2
                        }
                        error={
                            errors[
                                "address.addressLine2"
                            ]
                        }
                        onChange={(value) =>
                            handleNestedChange(
                                "address",
                                "addressLine2",
                                value,
                            )
                        }
                    />

                    <FormField
                        label="City"
                        value={
                            form.address.city
                        }
                        error={
                            errors[
                                "address.city"
                            ]
                        }
                        onChange={(value) =>
                            handleNestedChange(
                                "address",
                                "city",
                                value,
                            )
                        }
                    />

                    <FormField
                        label="State"
                        value={
                            form.address.state
                        }
                        error={
                            errors[
                                "address.state"
                            ]
                        }
                        onChange={(value) =>
                            handleNestedChange(
                                "address",
                                "state",
                                value,
                            )
                        }
                    />

                    <FormField
                        label="Country"
                        value={
                            form.address.country
                        }
                        error={
                            errors[
                                "address.country"
                            ]
                        }
                        onChange={(value) =>
                            handleNestedChange(
                                "address",
                                "country",
                                value,
                            )
                        }
                    />

                    <FormField
                        label="Postal Code"
                        value={
                            form.address
                                .postalCode
                        }
                        error={
                            errors[
                                "address.postalCode"
                            ]
                        }
                        onChange={(value) =>
                            handleNestedChange(
                                "address",
                                "postalCode",
                                value,
                            )
                        }
                    />
                </FormSection>

                {/* =================================================
                 * Emergency
                 * =============================================== */}

                <FormSection
                    title="Emergency Contact"
                    icon={Phone}
                >
                    <FormField
                        label="Name"
                        value={
                            form
                                .emergencyContact
                                .name
                        }
                        error={
                            errors[
                                "emergencyContact.name"
                            ]
                        }
                        onChange={(value) =>
                            handleNestedChange(
                                "emergencyContact",
                                "name",
                                value,
                            )
                        }
                    />

                    <FormField
                        label="Relationship"
                        value={
                            form
                                .emergencyContact
                                .relationship
                        }
                        error={
                            errors[
                                "emergencyContact.relationship"
                            ]
                        }
                        onChange={(value) =>
                            handleNestedChange(
                                "emergencyContact",
                                "relationship",
                                value,
                            )
                        }
                    />

                    <FormField
                        label="Phone"
                        type="tel"
                        value={
                            form
                                .emergencyContact
                                .phone
                        }
                        error={
                            errors[
                                "emergencyContact.phone"
                            ]
                        }
                        onChange={(value) =>
                            handleNestedChange(
                                "emergencyContact",
                                "phone",
                                value,
                            )
                        }
                    />
                </FormSection>

                {/* =================================================
                 * Buttons
                 * =============================================== */}

                <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
                    <button
                        type="button"
                        disabled={saving}
                        onClick={
                            onClose
                        }
                        className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {saving && (
                            <Loader2
                                size={16}
                                className="animate-spin"
                            />
                        )}

                        {isEdit
                            ? "Update Employee"
                            : "Create Employee"}
                    </button>
                </div>
            </form>
        </Modal>
    );
};

/* =========================================================
 * Form Section
 * ======================================================= */

const FormSection = ({
    title,
    icon: Icon,
    children,
}) => {
    return (
        <section>
            <div className="mb-4 flex items-center gap-2">
                <Icon
                    size={18}
                    className="text-slate-500"
                />

                <h3 className="font-semibold text-slate-900">
                    {title}
                </h3>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {children}
            </div>
        </section>
    );
};

/* =========================================================
 * Form Field
 * ======================================================= */

const FormField = ({
    label,
    type = "text",
    value = "",
    error,
    required = false,
    disabled = false,
    placeholder = "",
    onChange,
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
                value={value ?? ""}
                disabled={disabled}
                placeholder={
                    placeholder
                }
                onChange={(event) =>
                    onChange?.(
                        event.target
                            .value,
                    )
                }
                className={[
                    "w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none transition",
                    disabled
                        ? "cursor-not-allowed bg-slate-50 text-slate-500"
                        : "",
                    error
                        ? "border-red-300 focus:border-red-400 focus:ring-2 focus:ring-red-50"
                        : "border-slate-200 focus:border-slate-400 focus:ring-2 focus:ring-slate-100",
                ].join(" ")}
            />

            {error && (
                <p className="mt-1 text-xs text-red-600">
                    {error}
                </p>
            )}
        </div>
    );
};

/* =========================================================
 * Form Select
 * ======================================================= */

const FormSelect = ({
    label,
    value = "",
    options = [],
    error,
    required = false,
    onChange,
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

            <select
                value={value ?? ""}
                onChange={(event) =>
                    onChange?.(
                        event.target
                            .value,
                    )
                }
                className={[
                    "w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none transition",
                    error
                        ? "border-red-300"
                        : "border-slate-200 focus:border-slate-400 focus:ring-2 focus:ring-slate-100",
                ].join(" ")}
            >
                {options.map(
                    (option) => (
                        <option
                            key={
                                option.value
                            }
                            value={
                                option.value
                            }
                        >
                            {
                                option.label
                            }
                        </option>
                    ),
                )}
            </select>

            {error && (
                <p className="mt-1 text-xs text-red-600">
                    {error}
                </p>
            )}
        </div>
    );
};

/* =========================================================
 * Detail Section
 * ======================================================= */

const DetailSection = ({
    title,
    icon: Icon,
    children,
}) => {
    return (
        <section>
            <div className="mb-3 flex items-center gap-2">
                <Icon
                    size={17}
                    className="text-slate-500"
                />

                <h3 className="font-semibold text-slate-900">
                    {title}
                </h3>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {children}
            </div>
        </section>
    );
};

/* =========================================================
 * Detail
 * ======================================================= */

const Detail = ({
    label,
    value,
}) => {
    return (
        <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-xs text-slate-500">
                {label}
            </p>

            <p className="mt-1 break-words text-sm font-medium text-slate-900">
                {value || "-"}
            </p>
        </div>
    );
};

/* =========================================================
 * Confirm Modal
 * ======================================================= */

const ConfirmModal = ({
    action,
    saving,
    onCancel,
    onConfirm,
}) => {
    if (!action) {
        return null;
    }

    const isRestore =
        action.type ===
        "restore";

    const isBulk =
        action.type ===
        "bulk-delete";

    const name = action.employee
        ? getEmployeeName(
              action.employee,
          )
        : "";

    const title = isRestore
        ? "Restore Employee"
        : isBulk
          ? "Deactivate Employees"
          : "Deactivate Employee";

    const message = isRestore
        ? `Are you sure you want to restore ${name || "this employee"}?`
        : isBulk
          ? `Are you sure you want to deactivate ${
                action.employees
                    ?.length || 0
            } selected employees?`
          : `Are you sure you want to deactivate ${name || "this employee"}?`;

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-900/50 p-4">
            <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
                <div className="p-5">
                    <div className="flex items-start gap-4">
                        <div
                            className={[
                                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                                isRestore
                                    ? "bg-emerald-50"
                                    : "bg-red-50",
                            ].join(" ")}
                        >
                            {isRestore ? (
                                <RotateCcw
                                    size={20}
                                    className="text-emerald-600"
                                />
                            ) : (
                                <Trash2
                                    size={20}
                                    className="text-red-600"
                                />
                            )}
                        </div>

                        <div>
                            <h3 className="font-semibold text-slate-900">
                                {title}
                            </h3>

                            <p className="mt-1 text-sm leading-6 text-slate-500">
                                {message}
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            disabled={
                                saving
                            }
                            onClick={
                                onCancel
                            }
                            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            disabled={
                                saving
                            }
                            onClick={
                                onConfirm
                            }
                            className={[
                                "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white disabled:cursor-not-allowed disabled:opacity-50",
                                isRestore
                                    ? "bg-emerald-600 hover:bg-emerald-700"
                                    : "bg-red-600 hover:bg-red-700",
                            ].join(" ")}
                        >
                            {saving && (
                                <Loader2
                                    size={16}
                                    className="animate-spin"
                                />
                            )}

                            {isRestore
                                ? "Restore"
                                : "Deactivate"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

/* =========================================================
 * Action Menu
 * ======================================================= */

const ActionMenu = ({
    employee,
    onView,
    onEdit,
    onDelete,
    onRestore,
}) => {
    const active =
        employee?.employmentStatus ===
        "ACTIVE";

    return (
        <div className="absolute right-4 top-12 z-20 w-44 rounded-lg border border-slate-200 bg-white p-1 text-left shadow-lg">
            <button
                type="button"
                onClick={() =>
                    onView(employee)
                }
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
            >
                <Eye size={16} />
                View
            </button>

            <button
                type="button"
                onClick={() =>
                    onEdit(employee)
                }
                className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-slate-600 hover:bg-slate-100"
            >
                <Pencil size={16} />
                Edit
            </button>

            {active ? (
                <button
                    type="button"
                    onClick={() =>
                        onDelete(
                            employee,
                        )
                    }
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                    <Trash2
                        size={16}
                    />
                    Deactivate
                </button>
            ) : (
                <button
                    type="button"
                    onClick={() =>
                        onRestore(
                            employee,
                        )
                    }
                    className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-sm text-emerald-600 hover:bg-emerald-50"
                >
                    <RotateCcw
                        size={16}
                    />
                    Restore
                </button>
            )}
        </div>
    );
};

/* =========================================================
 * Info Line
 * ======================================================= */

const InfoLine = ({
    icon: Icon,
    value,
}) => {
    return (
        <div className="flex items-center gap-2 text-slate-500">
            <Icon
                size={14}
                className="shrink-0 text-slate-400"
            />

            <span className="truncate">
                {value || "-"}
            </span>
        </div>
    );
};

/* =========================================================
 * Modal
 * ======================================================= */

const Modal = ({
    title,
    onClose,
    children,
    size = "lg",
}) => {
    const sizes = {
        md: "max-w-md",
        lg: "max-w-2xl",
        xl: "max-w-5xl",
    };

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
                    onClose?.();
                }
            }}
        >
            <div
                className={[
                    "max-h-[92vh] w-full overflow-hidden rounded-xl bg-white shadow-xl",
                    sizes[size] ||
                        sizes.lg,
                ].join(" ")}
            >
                <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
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

                <div className="max-h-[calc(92vh-73px)] overflow-y-auto p-5">
                    {children}
                </div>
            </div>
        </div>
    );
};

/* =========================================================
 * Loading Row
 * ======================================================= */

const LoadingRow = () => {
    return (
        <tr>
            <td
                colSpan="7"
                className="px-4 py-12 text-center"
            >
                <div className="inline-flex items-center gap-2 text-sm text-slate-500">
                    <Loader2
                        size={18}
                        className="animate-spin"
                    />

                    Loading employees...
                </div>
            </td>
        </tr>
    );
};

/* =========================================================
 * Empty Row
 * ======================================================= */

const EmptyRow = () => {
    return (
        <tr>
            <td
                colSpan="7"
                className="px-4 py-12 text-center"
            >
                <div className="flex flex-col items-center">
                    <Users
                        size={32}
                        className="text-slate-300"
                    />

                    <p className="mt-3 text-sm font-medium text-slate-600">
                        No employees
                        found.
                    </p>

                    <p className="mt-1 text-xs text-slate-400">
                        Try changing your
                        search or filter.
                    </p>
                </div>
            </td>
        </tr>
    );
};

/* =========================================================
 * Mobile Loading
 * ======================================================= */

const MobileLoading = () => {
    return (
        <div className="flex items-center justify-center px-4 py-12 text-sm text-slate-500">
            <Loader2
                size={18}
                className="mr-2 animate-spin"
            />

            Loading employees...
        </div>
    );
};

/* =========================================================
 * Helpers
 * ======================================================= */

const getEmployeeName = (
    employee,
) => {
    if (!employee) {
        return "Employee";
    }

    return [
        employee.firstName,
        employee.lastName,
    ]
        .filter(
            (value) =>
                value &&
                String(value).trim(),
        )
        .join(" ")
        .trim() || "Employee";
};

const getManagerName = (
    manager,
) => {
    if (!manager) {
        return "-";
    }

    /*
     * API may return:
     *
     * managerId: null
     *
     * or:
     *
     * managerId: {
     *   _id,
     *   firstName,
     *   lastName
     * }
     */

    if (
        typeof manager ===
        "string"
    ) {
        return manager;
    }

    const name = [
        manager.firstName,
        manager.lastName,
    ]
        .filter(Boolean)
        .join(" ")
        .trim();

    return (
        name ||
        manager.employeeId ||
        manager._id ||
        "-"
    );
};

const getObjectId = (
    value,
) => {
    if (!value) {
        return "-";
    }

    if (
        typeof value ===
        "string"
    ) {
        return value;
    }

    return (
        value._id ||
        value.id ||
        "-"
    );
};

const formatDate = (
    value,
) => {
    if (!value) {
        return "-";
    }

    const date = new Date(
        value,
    );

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

const toInputDate = (
    value,
) => {
    if (!value) {
        return "";
    }

    const date = new Date(
        value,
    );

    if (
        Number.isNaN(
            date.getTime(),
        )
    ) {
        return "";
    }

    return date
        .toISOString()
        .slice(0, 10);
};

const formatEnum = (
    value,
) => {
    if (!value) {
        return "-";
    }

    return String(value)
        .toLowerCase()
        .split("_")
        .map(
            (word) =>
                word
                    .charAt(0)
                    .toUpperCase() +
                word.slice(1),
        )
        .join(" ");
};

const isValidEmail = (
    value,
) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
        value.trim(),
    );
};

const isValidPhone = (
    value,
) => {
    const cleaned =
        value.replace(
            /[\s\-+()]/g,
            "",
        );

    return /^\d{10,15}$/.test(
        cleaned,
    );
};

/* =========================================================
 * Avatar
 * ======================================================= */

const Avatar = ({
    name,
    image,
}) => {
    const initials = String(
        name || "Employee",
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

    const [imageError, setImageError] =
        useState(false);

    if (
        image &&
        !imageError
    ) {
        return (
            <img
                src={image}
                alt={
                    name ||
                    "Employee"
                }
                onError={() =>
                    setImageError(
                        true,
                    )
                }
                className="h-10 w-10 shrink-0 rounded-full object-cover"
            />
        );
    }

    return (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-semibold text-slate-700">
            {initials}
        </div>
    );
};

/* =========================================================
 * Status Badge
 * ======================================================= */

const StatusBadge = ({
    status,
}) => {
    const styles = {
        ACTIVE:
            "bg-emerald-50 text-emerald-700",

        INACTIVE:
            "bg-slate-100 text-slate-600",

        ON_NOTICE:
            "bg-amber-50 text-amber-700",

        TERMINATED:
            "bg-red-50 text-red-700",

        RESIGNED:
            "bg-orange-50 text-orange-700",
    };

    const labels = {
        ACTIVE: "Active",
        INACTIVE: "Inactive",
        ON_NOTICE: "On Notice",
        TERMINATED: "Terminated",
        RESIGNED: "Resigned",
    };

    return (
        <span
            className={[
                "inline-flex rounded-full px-2.5 py-1 text-xs font-medium",
                styles[status] ||
                    "bg-slate-100 text-slate-600",
            ].join(" ")}
        >
            {labels[status] ||
                formatEnum(
                    status,
                ) ||
                "-"}
        </span>
    );
};

export default Employee;
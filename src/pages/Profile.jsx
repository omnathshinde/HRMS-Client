import { useMemo, useState } from "react";
import {
    UserCircle,
    Mail,
    Phone,
    MapPin,
    BriefcaseBusiness,
    ShieldCheck,
    CalendarDays,
    Clock3,
    KeyRound,
    Edit3,
    Building2,
    BadgeCheck,
    Save,
    X,
    Eye,
    EyeOff,
} from "lucide-react";

import { useAuth } from "../auth/useAuth";

const Profile = () => {
    const {
        user,
        login,
    } = useAuth();

    const [showEdit, setShowEdit] =
        useState(false);

    const [showPassword, setShowPassword] =
        useState(false);

    const [saving, setSaving] =
        useState(false);

    const [message, setMessage] =
        useState("");

    /*
     * User comes from AuthContext.
     *
     * Current User schema:
     * email
     * roleId
     * employeeId
     * isActive
     * lastLoginAt
     */
    const profile = useMemo(() => {
        return {
            id: user?._id || user?.id || "-",

            email:
                user?.email || "-",

            roleId:
                user?.roleId || "-",

            employeeId:
                user?.employeeId || null,

            isActive:
                user?.isActive !== false,

            lastLoginAt:
                user?.lastLoginAt || null,

            /*
             * These fields may come from populated
             * employee data in future.
             */
            firstName:
                user?.employee?.firstName ||
                "",

            lastName:
                user?.employee?.lastName ||
                "",

            phone:
                user?.employee?.phone ||
                user?.employee?.mobile ||
                "",

            designation:
                user?.employee?.designation ||
                "",

            department:
                user?.employee?.department?.name ||
                user?.employee?.department ||
                "",

            joiningDate:
                user?.employee?.joiningDate ||
                user?.employee?.dateOfJoining ||
                "",

            location:
                user?.employee?.location ||
                "",
        };
    }, [user]);

    const displayName = useMemo(() => {
        const name = [
            profile.firstName,
            profile.lastName,
        ]
            .filter(Boolean)
            .join(" ")
            .trim();

        return (
            name ||
            profile.email ||
            "User"
        );
    }, [
        profile.firstName,
        profile.lastName,
        profile.email,
    ]);

    const roleName =
        user?.role?.name ||
        user?.roleName ||
        "System User";

    const initials = useMemo(() => {
        const words =
            displayName
                .split(" ")
                .filter(Boolean);

        if (words.length >= 2) {
            return (
                words[0][0] +
                words[1][0]
            ).toUpperCase();
        }

        return (
            words[0]?.[0] ||
            "U"
        ).toUpperCase();
    }, [displayName]);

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

    const formatDateTime = (
        value,
    ) => {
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

        return date.toLocaleString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
            },
        );
    };

    return (
        <div className="mx-auto w-full max-w-6xl space-y-6">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">
                        My Profile
                    </h1>

                    <p className="mt-1 text-sm text-slate-500">
                        Manage your account and profile information.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() =>
                        setShowEdit(true)
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
                >
                    <Edit3 size={17} />

                    Edit Profile
                </button>
            </div>

            {/* Success Message */}
            {message && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                    {message}
                </div>
            )}

            {/* Profile Header */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="h-28 bg-slate-900 sm:h-36" />

                <div className="px-5 pb-5 sm:px-7">
                    <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
                        <div className="flex items-end gap-4">
                            <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-slate-100 text-2xl font-bold text-slate-700 shadow-sm sm:h-28 sm:w-28">
                                {initials}
                            </div>

                            <div className="pb-1">
                                <h2 className="text-xl font-bold text-slate-900">
                                    {displayName}
                                </h2>

                                <p className="text-sm text-slate-500">
                                    {profile.designation ||
                                        roleName}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 pb-1">
                            <span
                                className={`h-2.5 w-2.5 rounded-full ${
                                    profile.isActive
                                        ? "bg-emerald-500"
                                        : "bg-red-500"
                                }`}
                            />

                            <span
                                className={`text-sm font-medium ${
                                    profile.isActive
                                        ? "text-emerald-600"
                                        : "text-red-600"
                                }`}
                            >
                                {profile.isActive
                                    ? "Active"
                                    : "Inactive"}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Information */}
            <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
                {/* Account Information */}
                <ProfileSection
                    title="Account Information"
                    icon={ShieldCheck}
                >
                    <InfoItem
                        icon={Mail}
                        label="Login Email"
                        value={
                            profile.email
                        }
                    />

                    <InfoItem
                        icon={ShieldCheck}
                        label="Role"
                        value={
                            roleName
                        }
                    />

                    <InfoItem
                        icon={BadgeCheck}
                        label="Account Status"
                        value={
                            profile.isActive
                                ? "Active"
                                : "Inactive"
                        }
                        valueClassName={
                            profile.isActive
                                ? "text-emerald-600"
                                : "text-red-600"
                        }
                    />

                    <InfoItem
                        icon={Clock3}
                        label="Last Login"
                        value={formatDateTime(
                            profile.lastLoginAt,
                        )}
                    />
                </ProfileSection>

                {/* Personal Information */}
                <ProfileSection
                    title="Personal Information"
                    icon={UserCircle}
                >
                    <InfoItem
                        icon={UserCircle}
                        label="Full Name"
                        value={
                            displayName
                        }
                    />

                    <InfoItem
                        icon={Mail}
                        label="Email Address"
                        value={
                            profile.email
                        }
                    />

                    <InfoItem
                        icon={Phone}
                        label="Phone Number"
                        value={
                            profile.phone ||
                            "-"
                        }
                    />

                    <InfoItem
                        icon={MapPin}
                        label="Location"
                        value={
                            profile.location ||
                            "-"
                        }
                    />
                </ProfileSection>

                {/* Employment Information */}
                <ProfileSection
                    title="Employment Information"
                    icon={
                        BriefcaseBusiness
                    }
                >
                    <InfoItem
                        icon={BadgeCheck}
                        label="Employee ID"
                        value={
                            profile.employeeId ||
                            "Not linked"
                        }
                    />

                    <InfoItem
                        icon={
                            BriefcaseBusiness
                        }
                        label="Designation"
                        value={
                            profile.designation ||
                            "-"
                        }
                    />

                    <InfoItem
                        icon={Building2}
                        label="Department"
                        value={
                            profile.department ||
                            "-"
                        }
                    />

                    <InfoItem
                        icon={
                            CalendarDays
                        }
                        label="Joining Date"
                        value={formatDate(
                            profile.joiningDate,
                        )}
                    />
                </ProfileSection>

                {/* Security */}
                <ProfileSection
                    title="Security"
                    icon={KeyRound}
                >
                    <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 p-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100">
                                <KeyRound
                                    size={19}
                                    className="text-slate-600"
                                />
                            </div>

                            <div>
                                <p className="text-sm font-medium text-slate-900">
                                    Password
                                </p>

                                <p className="text-xs text-slate-500">
                                    Your password is securely stored.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={() =>
                                setShowEdit(
                                    true,
                                )
                            }
                            className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
                        >
                            Change
                        </button>
                    </div>

                    <div className="flex items-center justify-between gap-4 rounded-lg border border-slate-200 p-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50">
                                <ShieldCheck
                                    size={19}
                                    className="text-emerald-600"
                                />
                            </div>

                            <div>
                                <p className="text-sm font-medium text-slate-900">
                                    Account Security
                                </p>

                                <p className="text-xs text-slate-500">
                                    Authentication is enabled.
                                </p>
                            </div>
                        </div>

                        <span className="text-xs font-medium text-emerald-600">
                            Secure
                        </span>
                    </div>
                </ProfileSection>
            </div>

            {/* Employee Link Information */}
            <ProfileSection
                title="Employee Account"
                icon={UsersIcon}
            >
                {profile.employeeId ? (
                    <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white">
                                <BadgeCheck
                                    size={20}
                                    className="text-emerald-600"
                                />
                            </div>

                            <div>
                                <p className="text-sm font-semibold text-slate-900">
                                    Employee account linked
                                </p>

                                <p className="mt-1 text-xs text-slate-600">
                                    Employee ID:{" "}
                                    {safeDisplay(
                                        profile.employeeId,
                                    )}
                                </p>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
                        <p className="text-sm font-medium text-amber-800">
                            No employee account linked
                        </p>

                        <p className="mt-1 text-xs text-amber-700">
                            This user is currently not linked to an employee record.
                        </p>
                    </div>
                )}
            </ProfileSection>

            {/* Edit Modal */}
            {showEdit && (
                <EditProfileModal
                    user={profile}
                    displayName={
                        displayName
                    }
                    onClose={() =>
                        setShowEdit(false)
                    }
                    onSuccess={(updatedUser) => {
                        /*
                         * Update AuthContext + localStorage.
                         *
                         * The backend update endpoint
                         * should return:
                         *
                         * {
                         *   user: {...}
                         * }
                         */
                        if (updatedUser) {
                            try {
                                login({
                                    token:
                                        localStorage.getItem(
                                            "accessToken",
                                        ),
                                    user:
                                        updatedUser,
                                });
                            } catch {
                                // Keep current UI stable
                            }
                        }

                        setShowEdit(false);

                        setMessage(
                            "Profile updated successfully.",
                        );

                        setTimeout(
                            () =>
                                setMessage(
                                    "",
                                ),
                            3000,
                        );
                    }}
                />
            )}
        </div>
    );
};

/* -------------------------------------------------------
   Edit Profile Modal
------------------------------------------------------- */

const EditProfileModal = ({
    user,
    displayName,
    onClose,
    onSuccess,
}) => {
    const [form, setForm] =
        useState({
            email:
                user.email === "-"
                    ? ""
                    : user.email,

            firstName:
                user.firstName || "",

            lastName:
                user.lastName || "",

            phone:
                user.phone || "",

            location:
                user.location || "",

            password: "",
        });

    const [saving, setSaving] =
        useState(false);

    const [error, setError] =
        useState("");

    const [showPassword, setShowPassword] =
        useState(false);

    const handleChange = (
        event,
    ) => {
        const {
            name,
            value,
        } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (
        event,
    ) => {
        event.preventDefault();

        setError("");

        if (!form.email.trim()) {
            setError(
                "Email address is required.",
            );
            return;
        }

        if (
            form.password &&
            form.password.length < 6
        ) {
            setError(
                "Password must contain at least 6 characters.",
            );
            return;
        }

        try {
            setSaving(true);

            /*
             * IMPORTANT:
             *
             * Connect your profile API here.
             *
             * Example:
             *
             * const response =
             *     await profileApi.update({
             *         email: form.email,
             *         firstName: form.firstName,
             *         lastName: form.lastName,
             *         phone: form.phone,
             *         location: form.location,
             *         password:
             *             form.password || undefined,
             *     });
             *
             * onSuccess(
             *     response.data.data.user,
             * );
             */

            const storedUser =
                JSON.parse(
                    localStorage.getItem(
                        "authUser",
                    ) || "{}",
                );

            const updatedUser = {
                ...storedUser,

                email:
                    form.email
                        .trim()
                        .toLowerCase(),

                employee:
                    storedUser.employee
                        ? {
                              ...storedUser.employee,

                              firstName:
                                  form.firstName,

                              lastName:
                                  form.lastName,

                              phone:
                                  form.phone,

                              location:
                                  form.location,
                          }
                        : storedUser.employee,
            };

            onSuccess(
                updatedUser,
            );
        } catch (err) {
            console.error(
                "Profile update failed:",
                err,
            );

            setError(
                err?.response?.data
                    ?.message ||
                    err?.message ||
                    "Unable to update profile.",
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl bg-white shadow-xl">
                {/* Header */}
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-5 py-4">
                    <div>
                        <h2 className="text-lg font-semibold text-slate-900">
                            Edit Profile
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                            Update your account information.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form
                    onSubmit={
                        handleSubmit
                    }
                    className="space-y-5 p-5"
                >
                    {error && (
                        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                            {error}
                        </div>
                    )}

                    {/* Name */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <FormField
                            label="First Name"
                            name="firstName"
                            value={
                                form.firstName
                            }
                            onChange={
                                handleChange
                            }
                        />

                        <FormField
                            label="Last Name"
                            name="lastName"
                            value={
                                form.lastName
                            }
                            onChange={
                                handleChange
                            }
                        />
                    </div>

                    {/* Email */}
                    <FormField
                        label="Email Address"
                        name="email"
                        type="email"
                        value={
                            form.email
                        }
                        onChange={
                            handleChange
                        }
                        required
                    />

                    {/* Phone */}
                    <FormField
                        label="Phone Number"
                        name="phone"
                        value={
                            form.phone
                        }
                        onChange={
                            handleChange
                        }
                    />

                    {/* Location */}
                    <FormField
                        label="Location"
                        name="location"
                        value={
                            form.location
                        }
                        onChange={
                            handleChange
                        }
                    />

                    {/* Password */}
                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            New Password
                        </label>

                        <div className="relative">
                            <input
                                type={
                                    showPassword
                                        ? "text"
                                        : "password"
                                }
                                name="password"
                                value={
                                    form.password
                                }
                                onChange={
                                    handleChange
                                }
                                placeholder="Leave blank to keep current password"
                                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 pr-11 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowPassword(
                                        (
                                            previous,
                                        ) =>
                                            !previous,
                                    )
                                }
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                            >
                                {showPassword ? (
                                    <EyeOff
                                        size={
                                            18
                                        }
                                    />
                                ) : (
                                    <Eye
                                        size={
                                            18
                                        }
                                    />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Read only */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <ReadOnlyField
                            label="Employee ID"
                            value={
                                safeDisplay(
                                    user.employeeId,
                                ) ||
                                "Not linked"
                            }
                        />

                        <ReadOnlyField
                            label="Role"
                            value={
                                safeDisplay(
                                    user.roleId,
                                )
                            }
                        />
                    </div>

                    {/* Buttons */}
                    <div className="flex flex-col-reverse gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
                        <button
                            type="button"
                            onClick={
                                onClose
                            }
                            disabled={
                                saving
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
                            <Save
                                size={17}
                            />

                            {saving
                                ? "Saving..."
                                : "Save Changes"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

/* -------------------------------------------------------
   Common Components
------------------------------------------------------- */

const ProfileSection = ({
    title,
    icon: Icon,
    children,
}) => {
    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center gap-3 border-b border-slate-100 pb-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-100">
                    <Icon
                        size={18}
                        className="text-slate-600"
                    />
                </div>

                <h2 className="text-base font-semibold text-slate-900">
                    {title}
                </h2>
            </div>

            <div className="space-y-3">
                {children}
            </div>
        </section>
    );
};

const InfoItem = ({
    icon: Icon,
    label,
    value,
    valueClassName = "text-slate-900",
}) => {
    return (
        <div className="flex items-start gap-3 rounded-lg p-2.5">
            <div className="mt-0.5 text-slate-400">
                <Icon size={18} />
            </div>

            <div className="min-w-0">
                <p className="text-xs text-slate-500">
                    {label}
                </p>

                <p
                    className={`mt-0.5 break-words text-sm font-medium ${valueClassName}`}
                >
                    {safeDisplay(
                        value,
                    )}
                </p>
            </div>
        </div>
    );
};

const FormField = ({
    label,
    name,
    type = "text",
    value,
    onChange,
    required = false,
}) => {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {label}
            </label>

            <input
                type={type}
                name={name}
                value={value}
                onChange={onChange}
                required={required}
                className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
            />
        </div>
    );
};

const ReadOnlyField = ({
    label,
    value,
}) => {
    return (
        <div>
            <label className="mb-1.5 block text-sm font-medium text-slate-700">
                {label}
            </label>

            <div className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-600">
                {safeDisplay(
                    value,
                )}
            </div>
        </div>
    );
};

const safeDisplay = (
    value,
) => {
    if (
        value === null ||
        value === undefined ||
        value === ""
    ) {
        return "-";
    }

    if (
        typeof value ===
        "object"
    ) {
        if (
            value.name
        ) {
            return String(
                value.name,
            );
        }

        if (
            value.email
        ) {
            return String(
                value.email,
            );
        }

        if (
            value._id
        ) {
            return String(
                value._id,
            );
        }

        return "-";
    }

    return String(value);
};

const UsersIcon = ({
    size = 18,
    className = "",
}) => {
    return (
        <UserCircle
            size={size}
            className={
                className
            }
        />
    );
};

export default Profile;

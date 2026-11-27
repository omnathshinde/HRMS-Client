import {
    X,
    LayoutDashboard,
    Users,
    CalendarCheck,
    CalendarDays,
    CircleUser,
    LogOut,
    ChevronRight,
} from "lucide-react";

import {
    NavLink,
    useNavigate,
} from "react-router-dom";

import { useAuth } from "src/auth/useAuth";

const navigation = [
    {
        label: "Dashboard",
        path: "/",
        icon: LayoutDashboard,
    },
    {
        label: "Employees",
        path: "/employees",
        icon: Users,
    },
    {
        label: "Attendance",
        path: "/attendance",
        icon: CalendarCheck,
    },
    {
        label: "Leave",
        path: "/leave",
        icon: CalendarDays,
    },
    {
        label: "Report",
        path: "/report",
        icon: CircleUser,
    },
    {
        label: "Profile",
        path: "/profile",
        icon: CircleUser,
    },
];

const Navbar = ({
    open,
    onClose,
}) => {
    const navigate = useNavigate();

    const {
        user,
        logout,
    } = useAuth();

    /*
     * Close navigation only on mobile.
     *
     * Mobile  : < 768px
     * Tablet  : 768px - 1023px
     * Desktop : >= 1024px
     */
    const handleNavigation = () => {
        if (
            window.matchMedia(
                "(max-width: 767px)",
            ).matches
        ) {
            onClose?.();
        }
    };

    const handleLogout = () => {
        logout();

        onClose?.();

        navigate("/login", {
            replace: true,
        });
    };

    const getInitial = () => {
        if (!user) {
            return "U";
        }

        const email =
            user.email || "";

        return (
            email
                .charAt(0)
                .toUpperCase() ||
            "U"
        );
    };

    return (
        <>
            {/* ------------------------------------------------
                MOBILE OVERLAY
            ------------------------------------------------ */}
            {open && (
                <div
                    className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-[1px] md:hidden"
                    onClick={onClose}
                    aria-hidden="true"
                />
            )}

            {/* ------------------------------------------------
                MOBILE SIDEBAR
            ------------------------------------------------ */}
            <aside
                className={[
                    "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-slate-200 bg-white shadow-xl transition-transform duration-300 md:hidden",

                    open
                        ? "translate-x-0"
                        : "-translate-x-full",
                ].join(" ")}
            >
                {/* Logo */}
                <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 px-5">
                    <Logo />

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close navigation"
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Navigation */}
                <Navigation
                    compact={false}
                    onNavigation={
                        handleNavigation
                    }
                />

                {/* Mobile Footer */}
                <UserFooter
                    user={user}
                    compact={false}
                    getInitial={
                        getInitial
                    }
                    onLogout={
                        handleLogout
                    }
                />
            </aside>

            {/* ------------------------------------------------
                TABLET ICON SIDEBAR
                768px - 1023px
            ------------------------------------------------ */}
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-20 flex-col border-r border-slate-200 bg-white md:flex lg:hidden">
                {/* Logo */}
                <div className="flex h-16 shrink-0 items-center justify-center border-b border-slate-200">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white shadow-sm">
                        H
                    </div>
                </div>

                {/* Navigation */}
                <Navigation
                    compact={true}
                    onNavigation={() => {}}
                />

                {/* Tablet Footer */}
                <UserFooter
                    user={user}
                    compact={true}
                    getInitial={
                        getInitial
                    }
                    onLogout={
                        handleLogout
                    }
                />
            </aside>

            {/* ------------------------------------------------
                DESKTOP SIDEBAR
                >= 1024px
            ------------------------------------------------ */}
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
                {/* Logo */}
                <div className="flex h-16 shrink-0 items-center border-b border-slate-200 px-5">
                    <Logo />
                </div>

                {/* Navigation */}
                <Navigation
                    compact={false}
                    onNavigation={
                        handleNavigation
                    }
                />

                {/* Desktop Footer */}
                <UserFooter
                    user={user}
                    compact={false}
                    getInitial={
                        getInitial
                    }
                    onLogout={
                        handleLogout
                    }
                />
            </aside>
        </>
    );
};

/* ============================================================
   LOGO
============================================================ */

const Logo = () => {
    return (
        <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-slate-900 text-sm font-bold text-white">
                H
            </div>

            <span className="text-lg font-bold tracking-tight text-slate-900">
                HRMS
            </span>
        </div>
    );
};

/* ============================================================
   NAVIGATION
============================================================ */

const Navigation = ({
    compact,
    onNavigation,
}) => {
    return (
        <nav
            className={[
                "flex-1 overflow-y-auto",
                compact
                    ? "px-2 py-4"
                    : "p-3",
            ].join(" ")}
        >
            <div
                className={
                    compact
                        ? "space-y-2"
                        : "space-y-1"
                }
            >
                {navigation.map(
                    (item) => {
                        const Icon =
                            item.icon;

                        return (
                            <NavLink
                                key={
                                    item.path
                                }
                                to={
                                    item.path
                                }
                                end={
                                    item.path ===
                                    "/"
                                }
                                onClick={
                                    onNavigation
                                }
                                title={
                                    compact
                                        ? item.label
                                        : undefined
                                }
                                className={({
                                    isActive,
                                }) =>
                                    [
                                        "group relative flex items-center rounded-lg text-sm font-medium transition",

                                        compact
                                            ? "h-11 w-11 justify-center mx-auto"
                                            : "gap-3 px-3 py-2.5",

                                        isActive
                                            ? "bg-slate-900 text-white"
                                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900",
                                    ].join(
                                        " ",
                                    )
                                }
                            >
                                <Icon
                                    size={
                                        compact
                                            ? 20
                                            : 19
                                    }
                                />

                                {!compact && (
                                    <span>
                                        {
                                            item.label
                                        }
                                    </span>
                                )}

                                {/* Tablet active indicator */}
                                {compact && (
                                    <span className="pointer-events-none absolute left-[-9px] hidden h-6 w-1 rounded-r-full bg-slate-900 group-[.active]:block" />
                                )}
                            </NavLink>
                        );
                    },
                )}
            </div>
        </nav>
    );
};

/* ============================================================
   USER FOOTER
============================================================ */

const UserFooter = ({
    user,
    compact,
    getInitial,
    onLogout,
}) => {
    if (compact) {
        return (
            <div className="shrink-0 border-t border-slate-200 p-2">
                {/* User Avatar */}
                <div
                    className="mb-2 flex h-11 w-11 mx-auto items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white"
                    title={
                        user?.email ||
                        "User"
                    }
                >
                    {getInitial()}
                </div>

                {/* Logout */}
                <button
                    type="button"
                    onClick={
                        onLogout
                    }
                    title="Logout"
                    aria-label="Logout"
                    className="mx-auto flex h-11 w-11 items-center justify-center rounded-lg text-red-600 transition hover:bg-red-50"
                >
                    <LogOut
                        size={19}
                    />
                </button>
            </div>
        );
    }

    return (
        <div className="shrink-0 border-t border-slate-200 p-4">
            {/* Logged In User */}
            <div className="mb-3 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-900 text-sm font-semibold text-white">
                    {getInitial()}
                </div>

                <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900">
                        {user?.email ||
                            "User"}
                    </p>

                    <p className="text-xs text-slate-500">
                        {user?.employeeId
                            ? "Employee"
                            : "HR / Admin"}
                    </p>
                </div>
            </div>

            {/* Logout */}
            <button
                type="button"
                onClick={
                    onLogout
                }
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
            >
                <LogOut
                    size={18}
                />

                <span>
                    Logout
                </span>
            </button>

            <p className="mt-3 text-center text-xs text-slate-400">
                HRMS v1.0.0
            </p>
        </div>
    );
};

export default Navbar;

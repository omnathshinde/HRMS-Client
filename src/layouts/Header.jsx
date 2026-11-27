import {
    Menu,
    Bell,
    UserCircle,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { useAuth } from "src/auth/useAuth";

const Header = ({
    onMenuClick,
    navbarOpen,
}) => {
    const navigate =
        useNavigate();

    const { user } =
        useAuth();

    const getInitial = () => {
        if (!user) {
            return "U";
        }

        return (
            user.email
                ?.charAt(0)
                ?.toUpperCase() ||
            "U"
        );
    };

    const handleProfile = () => {
        navigate(
            "/profile",
        );
    };

    return (
        <header className="sticky top-0 z-30 flex h-16 items-center border-b border-slate-200 bg-white px-3 sm:px-5 lg:px-6">
            {/* Menu Button
                Mobile + Tablet only
            */}
            <button
                type="button"
                onClick={
                    onMenuClick
                }
                aria-label={
                    navbarOpen
                        ? "Close navigation"
                        : "Open navigation"
                }
                className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 lg:hidden"
            >
                <Menu size={22} />
            </button>

            {/* Brand
                Mobile + Tablet
            */}
            <div className="ml-2 flex items-center gap-2 lg:hidden">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-900 text-xs font-bold text-white">
                    H
                </div>

                <span className="text-lg font-bold text-slate-900">
                    HRMS
                </span>
            </div>

            {/* Right Side */}
            <div className="ml-auto flex items-center gap-1 sm:gap-2">
                {/* Notification */}
                <button
                    type="button"
                    aria-label="Notifications"
                    className="relative rounded-lg p-2.5 text-slate-600 transition hover:bg-slate-100"
                >
                    <Bell
                        size={20}
                    />

                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-500" />
                </button>

                {/* Profile */}
                <button
                    type="button"
                    onClick={
                        handleProfile
                    }
                    aria-label="Open profile"
                    className="flex items-center gap-2 rounded-lg p-1.5 transition hover:bg-slate-100 sm:px-2"
                >
                    {/* Mobile / Tablet */}
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-900 text-xs font-semibold text-white lg:hidden">
                        {getInitial()}
                    </div>

                    {/* Desktop */}
                    <UserCircle
                        size={28}
                        className="hidden text-slate-500 lg:block"
                    />

                    <div className="hidden text-left xl:block">
                        <p className="max-w-32 truncate text-xs font-medium text-slate-900">
                            {user?.email ||
                                "User"}
                        </p>

                        <p className="text-[11px] text-slate-500">
                            {user?.employeeId
                                ? "Employee"
                                : "Admin"}
                        </p>
                    </div>
                </button>
            </div>
        </header>
    );
};

export default Header;

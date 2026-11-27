import { useState } from "react";
import {
    Link,
    useLocation,
    useNavigate,
} from "react-router-dom";

import {
    Eye,
    EyeOff,
    LockKeyhole,
    Mail,
    Loader2,
    AlertCircle,
    LogIn,
} from "lucide-react";

import { useAuth } from "../auth/useAuth";

export default function Login() {
    const navigate =
        useNavigate();

    const location =
        useLocation();

    const { login } =
        useAuth();

    const [showPassword, setShowPassword] =
        useState(false);

    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState("");

    const [form, setForm] =
        useState({
            email: "",
            password: "",
            remember: false,
        });

    /*
    |--------------------------------------------------------------------------
    | Handle Input
    |--------------------------------------------------------------------------
    */

    const handleChange = (
        event,
    ) => {
        const {
            name,
            value,
            type,
            checked,
        } = event.target;

        setForm(
            (previous) => ({
                ...previous,
                [name]:
                    type ===
                    "checkbox"
                        ? checked
                        : value,
            }),
        );

        if (error) {
            setError("");
        }
    };

    /*
    |--------------------------------------------------------------------------
    | Validate
    |--------------------------------------------------------------------------
    */

    const validate = () => {
        const email =
            form.email.trim();

        if (!email) {
            return "Email is required";
        }

        if (
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(
                email,
            )
        ) {
            return "Please enter a valid email address";
        }

        if (!form.password) {
            return "Password is required";
        }

        return "";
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

            const validationError =
                validate();

            if (validationError) {
                setError(
                    validationError,
                );
                return;
            }

            try {
                setLoading(true);

                await login(
                    {
                        email: form.email
                            .trim()
                            .toLowerCase(),

                        password:
                            form.password,
                    },
                    form.remember,
                );

                /*
                 * If user was redirected to
                 * login from a protected route,
                 * send them back there.
                 */

                const from =
                    location.state
                        ?.from
                        ?.pathname || "/";

                navigate(from, {
                    replace: true,
                });
            } catch (error) {
                console.error(
                    "Login failed:",
                    error,
                );

                const message =
                    error?.response?.data
                        ?.message ||
                    error?.message ||
                    "Unable to login. Please check your email and password.";

                setError(
                    message,
                );
            } finally {
                setLoading(false);
            }
        };

    return (
        <div className="min-h-screen bg-slate-50">
            <div className="flex min-h-screen items-center justify-center px-4 py-10">
                <div className="w-full max-w-md">

                    {/* Brand */}

                    <div className="mb-8 text-center">
                        <Link
                            to="/"
                            className="inline-flex items-center gap-2 text-2xl font-bold text-slate-900"
                        >
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-sm font-bold text-white">
                                HR
                            </span>

                            HRMS
                        </Link>

                        <h1 className="mt-7 text-2xl font-bold text-slate-900">
                            Welcome back
                        </h1>

                        <p className="mt-2 text-sm text-slate-500">
                            Sign in to your HRMS account
                        </p>
                    </div>

                    {/* Card */}

                    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">

                        {/* Error */}

                        {error && (
                            <div
                                role="alert"
                                className="mb-5 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                            >
                                <AlertCircle
                                    size={18}
                                    className="mt-0.5 shrink-0"
                                />

                                <span>
                                    {error}
                                </span>
                            </div>
                        )}

                        <form
                            onSubmit={
                                handleSubmit
                            }
                            noValidate
                            className="space-y-5"
                        >
                            {/* Email */}

                            <div>
                                <label
                                    htmlFor="email"
                                    className="mb-2 block text-sm font-medium text-slate-800"
                                >
                                    Email address
                                </label>

                                <div className="relative">
                                    <Mail
                                        size={18}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        autoComplete="email"
                                        value={
                                            form.email
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        placeholder="you@example.com"
                                        disabled={
                                            loading
                                        }
                                        className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 disabled:bg-slate-50"
                                    />
                                </div>
                            </div>

                            {/* Password */}

                            <div>
                                <div className="mb-2 flex items-center justify-between">
                                    <label
                                        htmlFor="password"
                                        className="text-sm font-medium text-slate-800"
                                    >
                                        Password
                                    </label>

                                    <Link
                                        to="/forgot-password"
                                        className="text-sm font-medium text-slate-700 hover:text-slate-900"
                                    >
                                        Forgot password?
                                    </Link>
                                </div>

                                <div className="relative">
                                    <LockKeyhole
                                        size={18}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                    />

                                    <input
                                        id="password"
                                        name="password"
                                        type={
                                            showPassword
                                                ? "text"
                                                : "password"
                                        }
                                        autoComplete="current-password"
                                        value={
                                            form.password
                                        }
                                        onChange={
                                            handleChange
                                        }
                                        placeholder="Enter your password"
                                        disabled={
                                            loading
                                        }
                                        className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-11 text-sm outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 disabled:bg-slate-50"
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
                                        disabled={
                                            loading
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

                            {/* Remember */}

                            <div className="flex items-center">
                                <input
                                    id="remember"
                                    name="remember"
                                    type="checkbox"
                                    checked={
                                        form.remember
                                    }
                                    onChange={
                                        handleChange
                                    }
                                    disabled={
                                        loading
                                    }
                                    className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
                                />

                                <label
                                    htmlFor="remember"
                                    className="ml-2 text-sm text-slate-600"
                                >
                                    Remember me
                                </label>
                            </div>

                            {/* Submit */}

                            <button
                                type="submit"
                                disabled={
                                    loading
                                }
                                className="flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {loading ? (
                                    <>
                                        <Loader2
                                            size={
                                                18
                                            }
                                            className="animate-spin"
                                        />

                                        Signing in...
                                    </>
                                ) : (
                                    <>
                                        <LogIn
                                            size={
                                                18
                                            }
                                        />

                                        Sign in
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    <p className="mt-6 text-center text-sm text-slate-500">
                        Don't have an account?{" "}
                        <Link
                            to="/register"
                            className="font-semibold text-slate-900 hover:underline"
                        >
                            Create an account
                        </Link>
                    </p>
                </div>
            </div>
        </div>
    );
}

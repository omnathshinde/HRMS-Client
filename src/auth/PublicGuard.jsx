import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "./useAuth";

export default function PublicGuard() {
    const {
        isAuthenticated,
        loading,
    } = useAuth();

    const location = useLocation();

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-slate-50">
                <div className="text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />

                    <p className="mt-3 text-sm text-slate-500">
                        Loading...
                    </p>
                </div>
            </div>
        );
    }

    /*
     * User is already logged in.
     * Do not allow /login.
     *
     * If the user originally tried to access
     * /attendance and was redirected to login,
     * send them back there.
     */

    if (isAuthenticated) {
        const from =
            location.state?.from?.pathname ||
            "/";

        return (
            <Navigate
                to={from}
                replace
            />
        );
    }

    return <Outlet />;
}
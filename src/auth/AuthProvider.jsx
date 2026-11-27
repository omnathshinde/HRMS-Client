import {
    useCallback,
    useEffect,
    useState,
} from "react";

import { AuthContext } from "./AuthContext";
import authApi from "src/apis/auth.api";

/*
|--------------------------------------------------------------------------
| Storage Keys
|--------------------------------------------------------------------------
*/

const TOKEN_KEY = "accessToken";
const USER_KEY = "authUser";
const EMPLOYEE_ID_KEY = "employeeId";
const ROLE_ID_KEY = "roleId";

/*
|--------------------------------------------------------------------------
| Helpers
|--------------------------------------------------------------------------
*/

const getStorage = () => {
    const localToken =
        localStorage.getItem(
            TOKEN_KEY,
        );

    if (localToken) {
        return localStorage;
    }

    const sessionToken =
        sessionStorage.getItem(
            TOKEN_KEY,
        );

    if (sessionToken) {
        return sessionStorage;
    }

    return null;
};

const clearAuthStorage = () => {
    localStorage.removeItem(
        TOKEN_KEY,
    );

    localStorage.removeItem(
        USER_KEY,
    );

    localStorage.removeItem(
        EMPLOYEE_ID_KEY,
    );

    localStorage.removeItem(
        ROLE_ID_KEY,
    );

    sessionStorage.removeItem(
        TOKEN_KEY,
    );

    sessionStorage.removeItem(
        USER_KEY,
    );

    sessionStorage.removeItem(
        EMPLOYEE_ID_KEY,
    );

    sessionStorage.removeItem(
        ROLE_ID_KEY,
    );
};

const saveAuth = (
    storage,
    token,
    user,
) => {
    storage.setItem(
        TOKEN_KEY,
        token,
    );

    storage.setItem(
        USER_KEY,
        JSON.stringify(user),
    );

    if (user?.employeeId) {
        storage.setItem(
            EMPLOYEE_ID_KEY,
            String(
                user.employeeId,
            ),
        );
    } else {
        storage.removeItem(
            EMPLOYEE_ID_KEY,
        );
    }

    if (user?.roleId) {
        storage.setItem(
            ROLE_ID_KEY,
            String(user.roleId),
        );
    } else {
        storage.removeItem(
            ROLE_ID_KEY,
        );
    }
};

/*
|--------------------------------------------------------------------------
| Provider
|--------------------------------------------------------------------------
*/

export default function AuthProvider({
    children,
}) {
    const [user, setUser] =
        useState(null);

    const [loading, setLoading] =
        useState(true);

    /*
    |--------------------------------------------------------------------------
    | Initialize Authentication
    |--------------------------------------------------------------------------
    */

    useEffect(() => {
        const initializeAuth =
            () => {
                try {
                    const storage =
                        getStorage();

                    if (!storage) {
                        setUser(null);
                        return;
                    }

                    const token =
                        storage.getItem(
                            TOKEN_KEY,
                        );

                    const storedUser =
                        storage.getItem(
                            USER_KEY,
                        );

                    if (
                        !token ||
                        !storedUser
                    ) {
                        clearAuthStorage();
                        setUser(null);
                        return;
                    }

                    let parsedUser;

                    try {
                        parsedUser =
                            JSON.parse(
                                storedUser,
                            );
                    } catch {
                        clearAuthStorage();
                        setUser(null);
                        return;
                    }

                    if (
                        !parsedUser ||
                        typeof parsedUser !==
                            "object"
                    ) {
                        clearAuthStorage();
                        setUser(null);
                        return;
                    }

                    setUser(
                        parsedUser,
                    );
                } catch (error) {
                    console.error(
                        "Auth initialization failed:",
                        error,
                    );

                    clearAuthStorage();
                    setUser(null);
                } finally {
                    setLoading(false);
                }
            };

        initializeAuth();
    }, []);

    /*
    |--------------------------------------------------------------------------
    | Login
    |--------------------------------------------------------------------------
    */

    const login = useCallback(
        async (
            credentials,
            remember = false,
        ) => {
            const response =
                await authApi.login(
                    credentials,
                );

            const responseBody =
                response?.data ?? {};

            /*
             * Your sendSuccess middleware
             * may return:
             *
             * {
             *   data: {
             *      user,
             *      token
             *   }
             * }
             *
             * or:
             *
             * {
             *   user,
             *   token
             * }
             */

            const loginData =
                responseBody?.data ??
                responseBody;

            const token =
                loginData?.token;

            const loggedInUser =
                loginData?.user;

            if (!token) {
                throw new Error(
                    "Authentication token was not returned by the server.",
                );
            }

            if (
                !loggedInUser ||
                typeof loggedInUser !==
                    "object"
            ) {
                throw new Error(
                    "User information was not returned by the server.",
                );
            }

            /*
             * Remove previous session
             * before creating a new one.
             */

            clearAuthStorage();

            const storage =
                remember
                    ? localStorage
                    : sessionStorage;

            saveAuth(
                storage,
                token,
                loggedInUser,
            );

            setUser(
                loggedInUser,
            );

            return {
                token,
                user: loggedInUser,
            };
        },
        [],
    );

    /*
    |--------------------------------------------------------------------------
    | Logout
    |--------------------------------------------------------------------------
    */

    const logout = useCallback(
        () => {
            clearAuthStorage();

            setUser(null);
        },
        [],
    );

    /*
    |--------------------------------------------------------------------------
    | Context Value
    |--------------------------------------------------------------------------
    */

    const value = {
        user,

        loading,

        isAuthenticated:
            Boolean(user),

        login,

        logout,
    };

    return (
        <AuthContext.Provider
            value={value}
        >
            {children}
        </AuthContext.Provider>
    );
}

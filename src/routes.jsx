import { createBrowserRouter } from "react-router-dom";

import Login from "src/components/Login";
import NotFound from "src/components/NotFound";

import AuthGuard from "src/auth/AuthGuard";
import PublicGuard from "src/auth/PublicGuard";
import Home from "src/layouts/Home";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import Employee from "./pages/Employee";
import Attendance from "./pages/Attendance";
import Leave from "./pages/Leave";
import Report from "./pages/Report";

const routes = [
	// Public routes
	{
        Component: PublicGuard,
        children: [
            {
                path: "/login",
                Component: Login,
            },
        ],
    },
	// Protected routes
	{
		Component: AuthGuard,
		children: [
			{
				Component: Home,
				children: [
					{
						index: true,
						Component: Dashboard,
					},
					{
						path: "/employees",
						Component: Employee,
					},
					{
						path: "/attendance",
						Component: Attendance,
					},
					{
						path: "/leave",
						Component: Leave,
					},
					{
						path: "/report",
						Component: Report,
					},
					{
						path: "/profile",
						Component: Profile,
					},
				],
			},
		],
	},
	// Not Found
	{
		path: "*",
		Component: NotFound,
	},
];

const router = createBrowserRouter(routes);

export default router;

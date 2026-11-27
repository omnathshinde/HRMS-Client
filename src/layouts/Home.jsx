import { useState } from "react";
import { Outlet } from "react-router-dom";

import Navbar from "./Navbar";
import Header from "./Header";

const Layout = () => {
    const [navbarOpen, setNavbarOpen] =
        useState(false);

    const toggleNavbar = () => {
        setNavbarOpen(
            (previous) =>
                !previous,
        );
    };

    const closeNavbar = () => {
        setNavbarOpen(false);
    };

    return (
        <div className="min-h-screen bg-slate-50">
            {/* Sidebar */}
            <Navbar
                open={navbarOpen}
                onClose={
                    closeNavbar
                }
            />

            {/* Main Application */}
            <div
                className={[
                    "min-h-screen transition-[padding] duration-300",

                    // Mobile
                    "pl-0",

                    // Tablet
                    "md:pl-20",

                    // Desktop
                    "lg:pl-64",
                ].join(" ")}
            >
                {/* Header */}
                <Header
                    onMenuClick={
                        toggleNavbar
                    }
                    navbarOpen={
                        navbarOpen
                    }
                />

                {/* Route Content */}
                <main className="min-h-[calc(100vh-4rem)] p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default Layout;

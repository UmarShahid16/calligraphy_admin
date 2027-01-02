
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/admin/Sidebar";
import Header from "@/components/admin/Header";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const router = useRouter();

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isAuthorized, setIsAuthorized] = useState(false);
    const [isChecking, setIsChecking] = useState(true);

    useEffect(() => {
        const verifyAdmin = async () => {
            const token =
                localStorage.getItem("noore_admin_token") ||
                sessionStorage.getItem("noore_admin_token");

            if (!token) {
                router.replace("/login");
                return;
            }

            try {
                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/auth/me`,
                    {
                        method: "GET",
                        headers: {
                            Authorization: `Bearer ${token}`,
                        },
                    }
                );

                const result = await response.json();

                if (!response.ok || result.data?.role !== "admin") {
                    localStorage.removeItem("noore_admin_token");
                    sessionStorage.removeItem("noore_admin_token");
                    router.replace("/login");
                    return;
                }

                setIsAuthorized(true);
            } catch (error) {
                console.error("Admin authentication error:", error);
                setIsAuthorized(false);
            } finally {
                setIsChecking(false);
            }
        };

        verifyAdmin();
    }, [router]);

    if (isChecking) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#f5f1e8]">
                <div className="text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[#d9d0bf] border-t-[#a17c45]" />
                    <p className="mt-4 text-xs tracking-widest text-[#777064]">
                        VERIFYING ACCESS...
                    </p>
                </div>
            </div>
        );
    }

    if (!isAuthorized) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#f5f1e8]">
                <div className="text-center">
                    <p className="text-sm text-[#777064]">
                        Unable to verify your session. Please try again.
                    </p>
                    <button
                        onClick={() => window.location.reload()}
                        className="mt-4 bg-[#171713] px-6 py-3 text-xs text-white"
                    >
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#f5f1e8]">
            <Sidebar
                isOpen={sidebarOpen}
                onClose={() => setSidebarOpen(false)}
            />

            <div className="min-h-screen md:ml-64">
                <Header
                    onMenuClick={() => setSidebarOpen(true)}
                />

                <main className="p-4 sm:p-6 lg:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}

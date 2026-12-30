
"use client";

import { useState } from "react";
import { AuthProvider } from "@/components/admin/AuthProvider";
import Sidebar from "@/components/admin/Sidebar";
import Header from "@/components/admin/Header";

export default function AdminLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    return (
        <AuthProvider>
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
        </AuthProvider>
    );
}

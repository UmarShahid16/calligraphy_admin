
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    ShoppingBag,
    Package,
    Layers,
    Users,
    MessageSquare,
    Settings,
    LogOut,
    Store,
    X,
} from "lucide-react";
import { useAuth } from "@/components/admin/AuthProvider";

const menuItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Orders", href: "/orders", icon: ShoppingBag },
    { name: "Products", href: "/products", icon: Package },
    { name: "Collections", href: "/collections", icon: Layers },
    { name: "Customers", href: "/customers", icon: Users },
    { name: "Messages", href: "/messages", icon: MessageSquare },
    { name: "Settings", href: "/settings", icon: Settings },
];

interface SidebarProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
    const pathname = usePathname();
    const { logout } = useAuth();

    return (
        <>
            {/* Mobile overlay */}
            {isOpen && (
                <button
                    type="button"
                    aria-label="Close sidebar"
                    onClick={onClose}
                    className="fixed inset-0 z-40 bg-black/50 md:hidden"
                />
            )}

            <aside
                className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col border-r border-white/10 bg-[#171713] text-white transition-transform duration-300 ${
                    isOpen ? "translate-x-0" : "-translate-x-full"
                } md:translate-x-0`}
            >
                {/* Brand */}
                <div className="flex items-start justify-between border-b border-white/10 px-7 py-8">
                    <div>
                        <h1 className="font-serif text-3xl tracking-[0.15em]">
                            NOORÉ
                        </h1>
                        <p className="mt-2 text-[9px] tracking-[0.3em] text-[#c3a16b]">
                            ADMINISTRATION
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close menu"
                        className="text-white/60 hover:text-white md:hidden"
                    >
                        <X size={21} />
                    </button>
                </div>

                {/* Navigation */}
                <div className="px-5 py-8">
                    <p className="mb-5 px-3 text-[9px] uppercase tracking-[0.25em] text-white/40">
                        Main Menu
                    </p>

                    <nav className="space-y-2">
                        {menuItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = pathname === item.href;

                            return (
                                <Link
                                    key={item.name}
                                    href={item.href}
                                    onClick={onClose}
                                    className={`flex items-center gap-3 px-4 py-3 text-sm transition ${
                                        isActive
                                            ? "bg-[#c3a16b] text-[#171713]"
                                            : "text-white/60 hover:bg-white/5 hover:text-[#c3a16b]"
                                    }`}
                                >
                                    <Icon size={18} strokeWidth={1.6} />
                                    {item.name}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                {/* Bottom actions */}
                <div className="mt-auto border-t border-white/10 p-5">
                    <Link
                        href="/"
                        onClick={onClose}
                        className="flex items-center gap-3 px-4 py-3 text-sm text-white/50 transition hover:text-[#c3a16b]"
                    >
                        <Store size={18} />
                        Visit Store
                    </Link>

                    <button
                        type="button"
                        onClick={() => {
                            onClose();
                            logout();
                        }}
                        className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-white/50 transition hover:text-red-400"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </aside>
        </>
    );
}

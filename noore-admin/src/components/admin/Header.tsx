
"use client";

import { useState } from "react";
import Link from "next/link";
import { Bell, Menu, Settings, LogOut } from "lucide-react";
import { useAuth } from "@/components/admin/AuthProvider";

interface HeaderProps {
    onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
    const { user, logout } = useAuth();
    const [showNotifications, setShowNotifications] = useState(false);
    const [showProfile, setShowProfile] = useState(false);

    const displayName = user?.name || "Administrator";
    const displayEmail = user?.email || "Store Manager";
    const initial = displayName.charAt(0).toUpperCase() || "A";

    const toggleNotifications = () => {
        setShowNotifications((prev) => !prev);
        setShowProfile(false);
    };

    const toggleProfile = () => {
        setShowProfile((prev) => !prev);
        setShowNotifications(false);
    };

    return (
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[#e5dfd3] bg-[#f5f1e8] px-4 sm:px-6 lg:px-8">

            <div className="flex items-center gap-3">
                <button
                    type="button"
                    onClick={onMenuClick}
                    aria-label="Open navigation menu"
                    className="flex h-10 w-10 items-center justify-center text-[#171713] hover:bg-[#eae4d8] md:hidden"
                >
                    <Menu size={23} />
                </button>

                <div>
                    <p className="text-[9px] uppercase tracking-[0.2em] text-[#a17c45] sm:text-[10px] sm:tracking-[0.25em]">
                        NOORÉ MANAGEMENT
                    </p>
                    <h2 className="mt-1 font-serif text-base text-[#171713] sm:text-xl">
                        Administration Panel
                    </h2>
                </div>
            </div>

            <div className="flex items-center gap-3 sm:gap-6">

                {/* NOTIFICATIONS */}
                <div className="relative">
                    <button
                        type="button"
                        onClick={toggleNotifications}
                        aria-label="Notifications"
                        aria-expanded={showNotifications}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d9d0bf] hover:bg-[#eae4d8] sm:h-10 sm:w-10"
                    >
                        <Bell size={17} className="cursor-pointer text-[#777064]" />
                    </button>

                    {showNotifications && (
                        <div className="absolute right-0 top-12 z-50 w-72 border border-[#e5dfd3] bg-[#fffdf8] shadow-xl sm:w-80">
                            <div className="border-b border-[#e5dfd3] px-4 py-4">
                                <h3 className="font-serif text-lg text-[#171713]">
                                    Notifications
                                </h3>
                                <p className="mt-1 text-xs text-[#777064]">
                                    Your latest store updates
                                </p>
                            </div>

                            <div className="px-4 py-8 text-center">
                                <Bell
                                    size={24}
                                    className="mx-auto text-[#a17c45]"
                                />
                                <p className="mt-3 text-sm text-[#171713]">
                                    No new notifications
                                </p>
                                <p className="mt-1 text-xs text-[#777064]">
                                    You are all caught up.
                                </p>
                            </div>
                        </div>
                    )}
                </div>

                {/* ADMIN PROFILE */}
                <div className="relative border-l border-[#d9d0bf] pl-3 sm:pl-6">
                    <button
                        type="button"
                        onClick={toggleProfile}
                        aria-expanded={showProfile}
                        className="cursor-pointer flex items-center gap-2 text-left sm:gap-3"
                    >
                        <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#171713] text-sm text-[#c3a16b] sm:h-10 sm:w-10">
                            {initial}
                        </div>

                        <div className="hidden sm:block">
                            <p className="text-xs font-medium text-[#171713]">
                                {displayName}
                            </p>
                            <p className="mt-1 text-[10px] text-[#777064]">
                                {displayEmail}
                            </p>
                        </div>
                    </button>

                    {showProfile && (
                        <div className="absolute right-0 top-14 z-50 w-56 border border-[#e5dfd3] bg-[#fffdf8] py-2 shadow-xl">

                            <div className="border-b border-[#e5dfd3] px-4 py-3">
                                <p className="truncate text-sm font-medium text-[#171713]">
                                    {displayName}
                                </p>
                                <p className="mt-1 truncate text-xs text-[#777064]">
                                    {displayEmail}
                                </p>
                            </div>

                            <Link
                                href="/settings"
                                onClick={() => setShowProfile(false)}
                                className="flex items-center gap-3 px-4 py-3 text-sm text-[#777064] hover:bg-[#f5f1e8] hover:text-[#171713]"
                            >
                                <Settings size={16} />
                                Account Settings
                            </Link>

                            <button
                                type="button"
                                onClick={() => {
                                    setShowProfile(false);
                                    logout();
                                }}
                                className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm text-red-700 hover:bg-red-50"
                            >
                                <LogOut size={16} />
                                Logout
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
}


"use client";

import { Bell, Menu } from "lucide-react";

interface HeaderProps {
    onMenuClick: () => void;
}

export default function Header({ onMenuClick }: HeaderProps) {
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
                <button
                    type="button"
                    aria-label="Notifications"
                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#d9d0bf] hover:bg-[#eae4d8] sm:h-10 sm:w-10"
                >
                    <Bell size={17} className="text-[#777064]" />
                </button>

                <div className="flex items-center gap-2 border-l border-[#d9d0bf] pl-3 sm:gap-3 sm:pl-6">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#171713] text-sm text-[#c3a16b] sm:h-10 sm:w-10">
                        A
                    </div>

                    <div className="hidden sm:block">
                        <p className="text-xs font-medium text-[#171713]">
                            Administrator
                        </p>
                        <p className="mt-1 text-[10px] text-[#777064]">
                            Store Manager
                        </p>
                    </div>
                </div>
            </div>

        </header>
    );
}

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
    Mail,
    Search,
    Eye,
    X,
    CalendarDays,
    Loader2,
    RefreshCw,
    AlertCircle,
    ChevronLeft,
    ChevronRight,
    MessageSquare,
    Reply,
} from "lucide-react";
import { ApiClientError, apiRequest, type ApiMeta } from "@/lib/api";

interface ContactMessage {
    id: string;
    name: string;
    email: string;
    message: string;
    createdAt: string;
}

interface MessagesResponse {
    items: ContactMessage[];
    meta: ApiMeta;
}

const PAGE_LIMIT = 20;

function formatDate(iso: string) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString("en-PK", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

export default function MessagesPage() {
    const [messages, setMessages] = useState<ContactMessage[]>([]);
    const [meta, setMeta] = useState<ApiMeta>({
        total: 0,
        page: 1,
        limit: PAGE_LIMIT,
        pages: 0,
    });
    const [page, setPage] = useState(1);
    const [reloadKey, setReloadKey] = useState(0);

    const [loading, setLoading] = useState(true);
    const [loadError, setLoadError] = useState("");
    const [search, setSearch] = useState("");
    const [selectedMessage, setSelectedMessage] =
        useState<ContactMessage | null>(null);

    useEffect(() => {
        let active = true;

        const loadMessages = async () => {
            setLoading(true);
            setLoadError("");
            try {
                const data = await apiRequest<MessagesResponse>(
                    `/contact?page=${page}&limit=${PAGE_LIMIT}`
                );
                if (!active) return;
                setMessages(Array.isArray(data.items) ? data.items : []);
                setMeta(
                    data.meta ?? {
                        total: 0,
                        page,
                        limit: PAGE_LIMIT,
                        pages: 0,
                    }
                );
            } catch (err) {
                if (!active) return;
                setLoadError(
                    err instanceof ApiClientError
                        ? err.message
                        : "Failed to load contact messages."
                );
            } finally {
                if (active) setLoading(false);
            }
        };

        void loadMessages();

        return () => {
            active = false;
        };
    }, [page, reloadKey]);

    const refreshMessages = useCallback(() => {
        setReloadKey((prev) => prev + 1);
    }, []);

    const filteredMessages = useMemo(() => {
        const query = search.trim().toLowerCase();
        if (!query) return messages;
        return messages.filter(
            (item) =>
                item.name.toLowerCase().includes(query) ||
                item.email.toLowerCase().includes(query) ||
                item.message.toLowerCase().includes(query)
        );
    }, [messages, search]);

    return (
        <div className="space-y-8">
            {/* HEADER */}
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                    <p className="text-[10px] uppercase tracking-[0.3em] text-[#a17c45]">
                        Store Management
                    </p>

                    <h1 className="mt-3 font-serif text-4xl text-[#171713]">
                        Messages
                    </h1>

                    <p className="mt-3 text-sm text-[#777064]">
                        View customer inquiries submitted through the contact
                        form.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={refreshMessages}
                    disabled={loading}
                    className="flex items-center justify-center gap-2 border border-[#d9d0bf] bg-white px-5 py-4 text-[10px] uppercase tracking-[0.2em] text-[#777064] transition hover:border-[#a17c45] hover:text-[#171713] disabled:opacity-60"
                >
                    <RefreshCw
                        size={15}
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* SUMMARY */}
            <div className="grid gap-5 sm:grid-cols-2">
                <div className="border border-[#e5dfd3] bg-white p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-xs uppercase tracking-wider text-[#777064]">
                            Total Messages
                        </p>
                        <div className="flex h-10 w-10 items-center justify-center bg-[#f5f1e8]">
                            <MessageSquare
                                size={18}
                                className="text-[#a17c45]"
                            />
                        </div>
                    </div>
                    <h3 className="mt-5 font-serif text-3xl text-[#171713]">
                        {loading ? "—" : meta.total}
                    </h3>
                </div>

                <div className="border border-[#e5dfd3] bg-white p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-xs uppercase tracking-wider text-[#777064]">
                            Showing On Page
                        </p>
                        <div className="flex h-10 w-10 items-center justify-center bg-[#f5f1e8]">
                            <Mail size={18} className="text-[#a17c45]" />
                        </div>
                    </div>
                    <h3 className="mt-5 font-serif text-3xl text-[#171713]">
                        {loading ? "—" : filteredMessages.length}
                    </h3>
                </div>
            </div>

            {/* MESSAGES TABLE */}
            <div className="border border-[#e5dfd3] bg-white">
                <div className="flex flex-col justify-between gap-5 border-b border-[#e5dfd3] p-5 lg:flex-row lg:items-center">
                    <div>
                        <h2 className="font-serif text-2xl text-[#171713]">
                            Inbox
                        </h2>
                        <p className="mt-1 text-xs text-[#777064]">
                            Latest customer inquiries from your storefront.
                        </p>
                    </div>

                    <div className="flex items-center border border-[#d9d0bf] px-3">
                        <Search size={16} className="text-[#a17c45]" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search messages on page..."
                            className="w-full bg-transparent px-3 py-3 text-xs outline-none sm:w-64"
                        />
                    </div>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 text-[#777064]">
                        <Loader2
                            size={28}
                            className="animate-spin text-[#a17c45]"
                        />
                        <p className="mt-4 text-xs uppercase tracking-[0.2em]">
                            Loading messages...
                        </p>
                    </div>
                ) : loadError ? (
                    <div className="py-20 text-center">
                        <AlertCircle
                            size={34}
                            className="mx-auto text-red-500"
                        />
                        <h3 className="mt-4 font-serif text-2xl text-[#171713]">
                            Could Not Load Messages
                        </h3>
                        <p className="mt-2 text-xs text-[#777064]">
                            {loadError}
                        </p>
                        <button
                            type="button"
                            onClick={refreshMessages}
                            className="mt-5 border border-[#171713] px-5 py-3 text-[10px] uppercase tracking-[0.2em] text-[#171713] transition hover:bg-[#171713] hover:text-white"
                        >
                            Try Again
                        </button>
                    </div>
                ) : (
                    <>
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[760px] text-left">
                                <thead>
                                    <tr className="border-b border-[#e5dfd3] bg-[#faf8f3]">
                                        {[
                                            "Sender",
                                            "Email",
                                            "Message",
                                            "Date",
                                            "Action",
                                        ].map((heading) => (
                                            <th
                                                key={heading}
                                                className="px-5 py-4 text-[9px] uppercase tracking-[0.15em] text-[#777064]"
                                            >
                                                {heading}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredMessages.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="border-b border-[#eee9df] transition hover:bg-[#faf8f3]"
                                        >
                                            <td className="px-5 py-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#eee8dc] font-serif text-base text-[#a17c45]">
                                                        {item.name
                                                            .charAt(0)
                                                            .toUpperCase()}
                                                    </div>
                                                    <span className="text-sm font-medium text-[#171713]">
                                                        {item.name}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-5 py-5 text-xs text-[#777064]">
                                                {item.email}
                                            </td>

                                            <td className="max-w-xs truncate px-5 py-5 text-xs text-[#777064]">
                                                {item.message}
                                            </td>

                                            <td className="px-5 py-5 text-xs text-[#777064]">
                                                {formatDate(item.createdAt)}
                                            </td>

                                            <td className="px-5 py-5">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setSelectedMessage(item)
                                                    }
                                                    className="cursor-pointer flex items-center gap-2 text-xs text-[#a17c45] transition hover:text-[#171713]"
                                                >
                                                    <Eye size={15} />
                                                    Read
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>

                        {filteredMessages.length === 0 && (
                            <div className="py-20 text-center">
                                <Mail
                                    size={35}
                                    strokeWidth={1}
                                    className="mx-auto text-[#c3a16b]"
                                />
                                <h3 className="mt-4 font-serif text-2xl text-[#171713]">
                                    No Messages Found
                                </h3>
                                <p className="mt-2 text-xs text-[#777064]">
                                    {meta.total === 0
                                        ? "Customer contact messages will appear here."
                                        : "Try another search query."}
                                </p>
                            </div>
                        )}

                        <div className="flex flex-col items-center justify-between gap-4 border-t border-[#e5dfd3] px-5 py-4 sm:flex-row">
                            <p className="text-xs text-[#777064]">
                                Showing {filteredMessages.length} of{" "}
                                {meta.total} messages
                                {meta.pages > 1
                                    ? ` (Page ${meta.page} of ${meta.pages})`
                                    : ""}
                            </p>

                            {meta.pages > 1 && (
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        disabled={page <= 1}
                                        onClick={() =>
                                            setPage((prev) =>
                                                Math.max(1, prev - 1)
                                            )
                                        }
                                        className="flex items-center gap-1 border border-[#d9d0bf] px-3 py-2 text-xs text-[#777064] transition hover:border-[#a17c45] hover:text-[#171713] disabled:opacity-40"
                                    >
                                        <ChevronLeft size={14} />
                                        Prev
                                    </button>

                                    <button
                                        type="button"
                                        disabled={page >= meta.pages}
                                        onClick={() =>
                                            setPage((prev) => prev + 1)
                                        }
                                        className="flex items-center gap-1 border border-[#d9d0bf] px-3 py-2 text-xs text-[#777064] transition hover:border-[#a17c45] hover:text-[#171713] disabled:opacity-40"
                                    >
                                        Next
                                        <ChevronRight size={14} />
                                    </button>
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>

            {/* MESSAGE DETAIL MODAL */}
            {selectedMessage && (
                <div
                    className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/60 px-4 py-8 backdrop-blur-sm sm:items-center"
                    onClick={() => setSelectedMessage(null)}
                >
                    <div
                        className="relative my-auto w-full max-w-xl bg-[#f5f1e8] p-6 shadow-2xl sm:p-8"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setSelectedMessage(null)}
                            aria-label="Close message"
                            className="absolute right-5 top-5 text-[#777064] hover:text-black"
                        >
                            <X size={20} />
                        </button>

                        <p className="text-[10px] uppercase tracking-[0.25em] text-[#a17c45]">
                            Customer Inquiry
                        </p>

                        <h2 className="mt-3 font-serif text-3xl text-[#171713]">
                            {selectedMessage.name}
                        </h2>

                        <div className="mt-5 flex flex-wrap gap-4 border-y border-[#d9d0bf] py-4 text-xs text-[#777064]">
                            <span className="flex items-center gap-2">
                                <Mail size={14} className="text-[#a17c45]" />
                                {selectedMessage.email}
                            </span>
                            <span className="flex items-center gap-2">
                                <CalendarDays
                                    size={14}
                                    className="text-[#a17c45]"
                                />
                                {formatDate(selectedMessage.createdAt)}
                            </span>
                        </div>

                        <div className="mt-6 border border-[#d9d0bf] bg-white p-5">
                            <p className="whitespace-pre-wrap text-sm leading-7 text-[#171713]">
                                {selectedMessage.message}
                            </p>
                        </div>

                        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row">
                            <button
                                type="button"
                                onClick={() => setSelectedMessage(null)}
                                className="flex-1 border border-[#d9d0bf] px-5 py-4 text-[10px] uppercase tracking-[0.2em] text-[#777064] transition hover:bg-white"
                            >
                                Close
                            </button>

                            <a
                                href={`mailto:${selectedMessage.email}?subject=${encodeURIComponent("Re: Your inquiry at NOORÉ")}`}
                                className="flex flex-1 items-center justify-center gap-2 bg-[#171713] px-5 py-4 text-[10px] uppercase tracking-[0.2em] text-white transition hover:bg-[#c3a16b] hover:text-[#171713]"
                            >
                                <Reply size={15} />
                                Reply via Email
                            </a>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

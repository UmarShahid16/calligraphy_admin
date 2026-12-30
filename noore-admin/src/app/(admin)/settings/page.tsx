"use client";

import { useEffect, useState } from "react";
import {
    Store,
    User,
    Truck,
    Bell,
    ShieldCheck,
    Save,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Eye,
    EyeOff,
} from "lucide-react";
import {
    ApiClientError,
    apiRequest,
    apiRequestFull,
    type AdminUser,
} from "@/lib/api";
import { useAuth } from "@/components/admin/AuthProvider";

type Tab = "profile" | "store" | "shipping" | "notifications";

interface StoreSettings {
    id: string;
    storeName: string;
    tagline: string;
    email: string | null;
    phone: string | null;
    address: string | null;
    website: string | null;
    currency: "PKR" | "USD" | "GBP" | "EUR";
    karachiShippingFee: number;
    otherCitiesMessage: string;
    deliveryEstimate: string;
    processingDays: string;
}

const NOTIFICATIONS_STORAGE_KEY = "noore-admin-notifications";

function loadSavedNotifications() {
    if (typeof window === "undefined") return null;
    try {
        const raw = window.localStorage.getItem(NOTIFICATIONS_STORAGE_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export default function SettingsPage() {
    const { user, updateUser } = useAuth();
    const [activeTab, setActiveTab] = useState<Tab>("profile");
    const [toast, setToast] = useState<{
        type: "success" | "error";
        message: string;
    } | null>(null);

    const [profileName, setProfileName] = useState(user?.name ?? "");
    const [profileEmail, setProfileEmail] = useState(user?.email ?? "");
    const [savingProfile, setSavingProfile] = useState(false);

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPasswords, setShowPasswords] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);

    const [loadingSettings, setLoadingSettings] = useState(true);
    const [savingSettings, setSavingSettings] = useState(false);

    const [store, setStore] = useState({
        storeName: "NOORÉ",
        tagline: "The Art of Sacred Expression",
        email: "",
        phone: "",
        address: "",
        website: "",
        currency: "PKR" as "PKR" | "USD" | "GBP" | "EUR",
    });

    const [shipping, setShipping] = useState({
        karachiShippingFee: "200",
        otherCitiesMessage:
            "Delivery charges for other cities will be confirmed via message.",
        deliveryEstimate: "3-7 business days",
        processingDays: "1-3 business days",
    });

    const [notifications, setNotifications] = useState(() => {
        const saved = loadSavedNotifications();
        return (
            saved ?? {
                newOrders: true,
                orderUpdates: true,
                lowStock: true,
                customerMessages: true,
                paymentUpdates: true,
            }
        );
    });

    useEffect(() => {
        let active = true;

        const fetchSettings = async () => {
            try {
                const s = await apiRequest<StoreSettings>("/admin/settings");
                if (!active) return;
                setStore({
                    storeName: s.storeName ?? "NOORÉ",
                    tagline: s.tagline ?? "",
                    email: s.email ?? "",
                    phone: s.phone ?? "",
                    address: s.address ?? "",
                    website: s.website ?? "",
                    currency: s.currency ?? "PKR",
                });
                setShipping({
                    karachiShippingFee: String(s.karachiShippingFee ?? 200),
                    otherCitiesMessage:
                        s.otherCitiesMessage ??
                        "Delivery charges for other cities will be confirmed via message.",
                    deliveryEstimate: s.deliveryEstimate ?? "3-7 business days",
                    processingDays: s.processingDays ?? "1-3 business days",
                });
            } catch (err) {
                if (!active) return;
                setToast({
                    type: "error",
                    message:
                        err instanceof ApiClientError
                            ? err.message
                            : "Failed to load store settings.",
                });
            } finally {
                if (active) setLoadingSettings(false);
            }
        };

        void fetchSettings();

        return () => {
            active = false;
        };
    }, []);

    const tabs = [
        { id: "profile", label: "Admin Profile", icon: User },
        { id: "store", label: "Store Information", icon: Store },
        { id: "shipping", label: "Shipping", icon: Truck },
        { id: "notifications", label: "Notifications", icon: Bell },
    ] as const;

    const showToast = (type: "success" | "error", message: string) => {
        setToast({ type, message });
        window.setTimeout(() => {
            setToast((prev) => (prev?.message === message ? null : prev));
        }, 4500);
    };

    const handleSaveProfile = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const name = profileName.trim();
        const email = profileEmail.trim();

        if (name.length < 2) {
            showToast("error", "Name must be at least 2 characters.");
            return;
        }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            showToast("error", "Enter a valid email address.");
            return;
        }

        setSavingProfile(true);
        try {
            const result = await apiRequestFull<AdminUser>("/admin/profile", {
                method: "PATCH",
                body: { name, email },
            });
            updateUser(result.data);
            setProfileName(result.data.name);
            setProfileEmail(result.data.email);
            showToast(
                "success",
                result.message || "Admin profile updated successfully."
            );
        } catch (err) {
            showToast(
                "error",
                err instanceof ApiClientError
                    ? err.message
                    : "Failed to update profile."
            );
        } finally {
            setSavingProfile(false);
        }
    };

    const handleChangePassword = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        if (!currentPassword) {
            showToast("error", "Enter your current password.");
            return;
        }
        if (newPassword.length < 8) {
            showToast("error", "New password must be at least 8 characters.");
            return;
        }
        if (newPassword !== confirmPassword) {
            showToast("error", "New passwords do not match.");
            return;
        }

        setSavingPassword(true);
        try {
            const result = await apiRequestFull<void>("/admin/password", {
                method: "PATCH",
                body: { currentPassword, newPassword },
            });
            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            showToast(
                "success",
                result.message || "Password updated successfully."
            );
        } catch (err) {
            showToast(
                "error",
                err instanceof ApiClientError
                    ? err.message
                    : "Failed to update password."
            );
        } finally {
            setSavingPassword(false);
        }
    };

    const handleSaveStoreSettings = async () => {
        const fee = Number(shipping.karachiShippingFee);
        if (!store.storeName.trim()) {
            showToast("error", "Store name is required.");
            return;
        }
        if (
            store.website.trim() &&
            !/^https?:\/\/\S+$/i.test(store.website.trim())
        ) {
            showToast(
                "error",
                "Website URL must start with http:// or https:// (or leave blank)."
            );
            return;
        }
        if (!Number.isInteger(fee) || fee < 0) {
            showToast(
                "error",
                "Karachi shipping fee must be 0 or a positive whole number."
            );
            return;
        }
        if (shipping.otherCitiesMessage.trim().length < 2) {
            showToast("error", "Other cities message is required.");
            return;
        }

        setSavingSettings(true);
        try {
            const result = await apiRequestFull<StoreSettings>(
                "/admin/settings",
                {
                    method: "PATCH",
                    body: {
                        storeName: store.storeName.trim(),
                        tagline: store.tagline.trim(),
                        email: store.email.trim() || null,
                        phone: store.phone.trim() || null,
                        address: store.address.trim() || null,
                        website: store.website.trim() || null,
                        currency: store.currency,
                        karachiShippingFee: fee,
                        otherCitiesMessage: shipping.otherCitiesMessage.trim(),
                        deliveryEstimate: shipping.deliveryEstimate.trim(),
                        processingDays: shipping.processingDays.trim(),
                    },
                }
            );
            const s = result.data;
            setStore({
                storeName: s.storeName,
                tagline: s.tagline,
                email: s.email ?? "",
                phone: s.phone ?? "",
                address: s.address ?? "",
                website: s.website ?? "",
                currency: s.currency,
            });
            setShipping({
                karachiShippingFee: String(s.karachiShippingFee),
                otherCitiesMessage: s.otherCitiesMessage,
                deliveryEstimate: s.deliveryEstimate,
                processingDays: s.processingDays,
            });
            showToast(
                "success",
                result.message || "Store & shipping settings saved to database."
            );
        } catch (err) {
            showToast(
                "error",
                err instanceof ApiClientError
                    ? err.message
                    : "Failed to save store settings."
            );
        } finally {
            setSavingSettings(false);
        }
    };

    const handleSaveNotifications = () => {
        window.localStorage.setItem(
            NOTIFICATIONS_STORAGE_KEY,
            JSON.stringify(notifications)
        );
        showToast("success", "Notification preferences saved in this browser.");
    };

    const updateStore = (field: keyof typeof store, value: string) => {
        setStore((prev) => ({ ...prev, [field]: value }));
    };

    const updateShipping = (field: keyof typeof shipping, value: string) => {
        setShipping((prev) => ({ ...prev, [field]: value }));
    };

    const updateNotification = (
        field: keyof typeof notifications,
        value: boolean
    ) => {
        setNotifications((prev: typeof notifications) => ({
            ...prev,
            [field]: value,
        }));
    };

    return (
        <div className="space-y-8">
            {/* HEADER */}
            <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
                <div>
                    <p className="text-[10px] uppercase tracking-[0.3em] text-[#a17c45]">
                        Administration
                    </p>

                    <h1 className="mt-3 font-serif text-4xl text-[#171713]">
                        Settings
                    </h1>

                    <p className="mt-3 text-sm text-[#777064]">
                        Manage your administrator account, store details, and
                        live shipping rates.
                    </p>
                </div>

                {(activeTab === "store" || activeTab === "shipping") && (
                    <button
                        type="button"
                        disabled={savingSettings || loadingSettings}
                        onClick={() => void handleSaveStoreSettings()}
                        className="cursor-pointer flex items-center justify-center gap-3 bg-[#171713] px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-white transition hover:bg-[#c3a16b] hover:text-[#171713] disabled:opacity-60"
                    >
                        {savingSettings ? (
                            <Loader2 size={16} className="animate-spin" />
                        ) : (
                            <Save size={16} />
                        )}
                        {savingSettings ? "Saving..." : "Save Settings"}
                    </button>
                )}

                {activeTab === "notifications" && (
                    <button
                        type="button"
                        onClick={handleSaveNotifications}
                        className="cursor-pointer flex items-center justify-center gap-3 bg-[#171713] px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-white transition hover:bg-[#c3a16b] hover:text-[#171713]"
                    >
                        <Save size={16} />
                        Save Preferences
                    </button>
                )}
            </div>

            {/* FEEDBACK BANNER */}
            {toast && (
                <div
                    role="status"
                    className={`flex items-center gap-3 border p-4 text-sm ${
                        toast.type === "success"
                            ? "border-green-200 bg-green-50 text-green-800"
                            : "border-red-200 bg-red-50 text-red-700"
                    }`}
                >
                    {toast.type === "success" ? (
                        <CheckCircle2 size={18} className="shrink-0" />
                    ) : (
                        <AlertCircle size={18} className="shrink-0" />
                    )}
                    {toast.message}
                </div>
            )}

            {/* SETTINGS LAYOUT */}
            <div className="grid gap-6 lg:grid-cols-[250px_1fr]">
                {/* SIDEBAR */}
                <aside className="h-fit border border-[#e5dfd3] bg-white p-3">
                    <p className="px-3 py-3 text-[9px] uppercase tracking-[0.2em] text-[#999080]">
                        Settings Menu
                    </p>

                    <div className="space-y-1">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const active = activeTab === tab.id;

                            return (
                                <button
                                    key={tab.id}
                                    type="button"
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex w-full items-center gap-3 px-3 py-4 text-left text-xs transition ${
                                        active
                                            ? "bg-[#171713] text-white"
                                            : "text-[#777064] hover:bg-[#f5f1e8]"
                                    }`}
                                >
                                    <Icon
                                        size={17}
                                        className={
                                            active ? "text-[#d5b77e]" : ""
                                        }
                                    />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </aside>

                {/* CONTENT */}
                <section className="min-w-0 border border-[#e5dfd3] bg-white p-5 sm:p-8">
                    {/* ADMIN PROFILE (LIVE DB) */}
                    {activeTab === "profile" && (
                        <div className="space-y-10">
                            <form onSubmit={handleSaveProfile}>
                                <div className="mb-8">
                                    <h2 className="font-serif text-2xl text-[#171713]">
                                        Admin Profile
                                    </h2>
                                    <p className="mt-2 text-xs text-[#777064]">
                                        Update your administrator name and login
                                        email (saved to database).
                                    </p>
                                </div>

                                <div className="mb-8 flex items-center gap-4 border border-[#e5dfd3] bg-[#faf8f3] p-5">
                                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#171713] font-serif text-2xl text-[#d5b77e]">
                                        {(profileName || user?.name || "A")
                                            .charAt(0)
                                            .toUpperCase()}
                                    </div>

                                    <div>
                                        <p className="font-serif text-xl text-[#171713]">
                                            {user?.name || "Administrator"}
                                        </p>
                                        <p className="mt-1 text-xs uppercase tracking-wider text-[#a17c45]">
                                            {user?.role || "admin"}
                                        </p>
                                    </div>
                                </div>

                                <div className="grid gap-6 sm:grid-cols-2">
                                    <Field
                                        label="Full Name"
                                        value={profileName}
                                        onChange={setProfileName}
                                    />

                                    <Field
                                        label="Email Address"
                                        type="email"
                                        value={profileEmail}
                                        onChange={setProfileEmail}
                                    />
                                </div>

                                <div className="mt-6 flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={savingProfile}
                                        className="flex items-center gap-2 bg-[#171713] px-6 py-3 text-[10px] uppercase tracking-[0.2em] text-white transition hover:bg-[#c3a16b] hover:text-[#171713] disabled:opacity-60"
                                    >
                                        {savingProfile ? (
                                            <Loader2
                                                size={14}
                                                className="animate-spin"
                                            />
                                        ) : (
                                            <Save size={14} />
                                        )}
                                        {savingProfile
                                            ? "Saving..."
                                            : "Update Profile"}
                                    </button>
                                </div>
                            </form>

                            <form
                                onSubmit={handleChangePassword}
                                className="border-t border-[#e5dfd3] pt-8"
                            >
                                <div className="mb-6 flex items-start justify-between gap-4">
                                    <div className="flex items-start gap-3">
                                        <ShieldCheck
                                            size={20}
                                            className="mt-1 text-[#a17c45]"
                                        />
                                        <div>
                                            <h3 className="font-serif text-2xl text-[#171713]">
                                                Change Password
                                            </h3>
                                            <p className="mt-1 text-xs text-[#777064]">
                                                Use a strong password with at
                                                least 8 characters.
                                            </p>
                                        </div>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPasswords((prev) => !prev)
                                        }
                                        className="flex items-center gap-1.5 text-xs text-[#777064] hover:text-[#171713]"
                                    >
                                        {showPasswords ? (
                                            <EyeOff size={15} />
                                        ) : (
                                            <Eye size={15} />
                                        )}
                                        {showPasswords ? "Hide" : "Show"}
                                    </button>
                                </div>

                                <div className="grid gap-5 sm:grid-cols-2">
                                    <div className="sm:col-span-2">
                                        <Field
                                            label="Current Password"
                                            type={
                                                showPasswords
                                                    ? "text"
                                                    : "password"
                                            }
                                            value={currentPassword}
                                            onChange={setCurrentPassword}
                                        />
                                    </div>

                                    <Field
                                        label="New Password"
                                        type={
                                            showPasswords ? "text" : "password"
                                        }
                                        value={newPassword}
                                        onChange={setNewPassword}
                                    />

                                    <Field
                                        label="Confirm New Password"
                                        type={
                                            showPasswords ? "text" : "password"
                                        }
                                        value={confirmPassword}
                                        onChange={setConfirmPassword}
                                    />
                                </div>

                                <div className="mt-6 flex justify-end">
                                    <button
                                        type="submit"
                                        disabled={savingPassword}
                                        className="flex items-center gap-2 bg-[#171713] px-6 py-3 text-[10px] uppercase tracking-[0.2em] text-white transition hover:bg-[#c3a16b] hover:text-[#171713] disabled:opacity-60"
                                    >
                                        {savingPassword ? (
                                            <Loader2
                                                size={14}
                                                className="animate-spin"
                                            />
                                        ) : (
                                            <ShieldCheck size={14} />
                                        )}
                                        {savingPassword
                                            ? "Updating..."
                                            : "Update Password"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}

                    {/* STORE INFORMATION (LIVE DB) */}
                    {activeTab === "store" && (
                        <div>
                            <div className="mb-8">
                                <h2 className="font-serif text-2xl text-[#171713]">
                                    Store Information
                                </h2>
                                <p className="mt-2 text-xs text-[#777064]">
                                    Basic information about your NOORÉ store
                                    (saved to database).
                                </p>
                            </div>

                            {loadingSettings ? (
                                <div className="flex items-center justify-center py-16 text-xs text-[#777064]">
                                    <Loader2
                                        size={20}
                                        className="mr-2 animate-spin text-[#a17c45]"
                                    />
                                    Loading settings...
                                </div>
                            ) : (
                                <div className="grid gap-6 sm:grid-cols-2">
                                    <Field
                                        label="Store Name"
                                        value={store.storeName}
                                        onChange={(v) =>
                                            updateStore("storeName", v)
                                        }
                                    />

                                    <Field
                                        label="Store Tagline"
                                        value={store.tagline}
                                        onChange={(v) =>
                                            updateStore("tagline", v)
                                        }
                                    />

                                    <Field
                                        label="Store Email (Optional)"
                                        value={store.email}
                                        type="email"
                                        onChange={(v) =>
                                            updateStore("email", v)
                                        }
                                    />

                                    <Field
                                        label="Contact Number (Optional)"
                                        value={store.phone}
                                        onChange={(v) =>
                                            updateStore("phone", v)
                                        }
                                    />

                                    <Field
                                        label="Website URL (Optional)"
                                        value={store.website}
                                        placeholder="https://nooreart.com"
                                        onChange={(v) =>
                                            updateStore("website", v)
                                        }
                                    />

                                    <div>
                                        <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                            Store Currency
                                        </label>
                                        <select
                                            value={store.currency}
                                            onChange={(e) =>
                                                updateStore(
                                                    "currency",
                                                    e.target.value
                                                )
                                            }
                                            className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                        >
                                            <option value="PKR">
                                                PKR — Pakistani Rupee
                                            </option>
                                            <option value="USD">
                                                USD — US Dollar
                                            </option>
                                            <option value="GBP">
                                                GBP — British Pound
                                            </option>
                                            <option value="EUR">
                                                EUR — Euro
                                            </option>
                                        </select>
                                    </div>

                                    <div className="sm:col-span-2">
                                        <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                            Store Address (Optional)
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={store.address}
                                            onChange={(e) =>
                                                updateStore(
                                                    "address",
                                                    e.target.value
                                                )
                                            }
                                            className="w-full resize-none border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* SHIPPING (LIVE DB) */}
                    {activeTab === "shipping" && (
                        <div>
                            <div className="mb-6">
                                <h2 className="font-serif text-2xl text-[#171713]">
                                    Shipping Configuration
                                </h2>
                                <p className="mt-2 text-xs text-[#777064]">
                                    Applied live during customer checkout.
                                </p>
                            </div>

                            {loadingSettings ? (
                                <div className="flex items-center justify-center py-16 text-xs text-[#777064]">
                                    <Loader2
                                        size={20}
                                        className="mr-2 animate-spin text-[#a17c45]"
                                    />
                                    Loading shipping settings...
                                </div>
                            ) : (
                                <div className="space-y-8">
                                    <div className="border border-[#c3a16b]/40 bg-[#faf8f3] p-5 text-xs leading-6 text-[#171713]">
                                        <p className="font-medium text-[#a17c45]">
                                            Active Checkout Rule
                                        </p>
                                        <p className="mt-1">
                                            • <strong>Karachi:</strong> Rs.{" "}
                                            {Number(
                                                shipping.karachiShippingFee || 0
                                            ).toLocaleString("en-PK")}{" "}
                                            flat shipping fee added to order
                                            total.
                                        </p>
                                        <p>
                                            • <strong>Other Cities:</strong>{" "}
                                            Shipping fee Rs. 0 at checkout with
                                            note:{" "}
                                            <span className="italic">
                                                &ldquo;
                                                {shipping.otherCitiesMessage}
                                                &rdquo;
                                            </span>
                                        </p>
                                    </div>

                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <Field
                                            label="Karachi Shipping Fee (PKR)"
                                            type="number"
                                            value={shipping.karachiShippingFee}
                                            onChange={(v) =>
                                                updateShipping(
                                                    "karachiShippingFee",
                                                    v
                                                )
                                            }
                                        />

                                        <Field
                                            label="Estimated Delivery"
                                            value={shipping.deliveryEstimate}
                                            onChange={(v) =>
                                                updateShipping(
                                                    "deliveryEstimate",
                                                    v
                                                )
                                            }
                                        />

                                        <div className="sm:col-span-2">
                                            <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                                Message For Other Cities
                                            </label>
                                            <textarea
                                                rows={2}
                                                value={
                                                    shipping.otherCitiesMessage
                                                }
                                                onChange={(e) =>
                                                    updateShipping(
                                                        "otherCitiesMessage",
                                                        e.target.value
                                                    )
                                                }
                                                className="w-full resize-none border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                            />
                                        </div>

                                        <Field
                                            label="Order Processing Time"
                                            value={shipping.processingDays}
                                            onChange={(v) =>
                                                updateShipping(
                                                    "processingDays",
                                                    v
                                                )
                                            }
                                        />
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* NOTIFICATIONS */}
                    {activeTab === "notifications" && (
                        <div>
                            <div className="mb-6">
                                <h2 className="font-serif text-2xl text-[#171713]">
                                    Notification Preferences
                                </h2>
                                <p className="mt-2 text-xs text-[#777064]">
                                    Choose which store events you want to
                                    receive notifications for.
                                </p>
                            </div>

                            <p className="mb-6 border border-[#c3a16b]/40 bg-[#faf8f3] p-3 text-xs text-[#777064]">
                                Currently saved locally in this browser.
                            </p>

                            <div className="divide-y divide-[#eee9df]">
                                {[
                                    {
                                        key: "newOrders" as const,
                                        title: "New Orders",
                                        description:
                                            "Get notified when a customer places a new order.",
                                    },
                                    {
                                        key: "orderUpdates" as const,
                                        title: "Order Updates",
                                        description:
                                            "Receive notifications about order status changes.",
                                    },
                                    {
                                        key: "lowStock" as const,
                                        title: "Low Stock Alerts",
                                        description:
                                            "Get notified when product inventory is running low.",
                                    },
                                    {
                                        key: "customerMessages" as const,
                                        title: "Customer Messages",
                                        description:
                                            "Receive alerts when customers contact your store.",
                                    },
                                    {
                                        key: "paymentUpdates" as const,
                                        title: "Payment Updates",
                                        description:
                                            "Get notified about payment confirmations and failures.",
                                    },
                                ].map((item) => (
                                    <div
                                        key={item.key}
                                        className="flex items-center justify-between gap-5 py-5"
                                    >
                                        <div>
                                            <p className="text-sm text-[#171713]">
                                                {item.title}
                                            </p>
                                            <p className="mt-1 text-xs leading-5 text-[#777064]">
                                                {item.description}
                                            </p>
                                        </div>

                                        <button
                                            type="button"
                                            role="switch"
                                            aria-checked={
                                                notifications[item.key]
                                            }
                                            onClick={() =>
                                                updateNotification(
                                                    item.key,
                                                    !notifications[item.key]
                                                )
                                            }
                                            className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                                                notifications[item.key]
                                                    ? "bg-[#a17c45]"
                                                    : "bg-[#d9d0bf]"
                                            }`}
                                        >
                                            <span
                                                className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                                                    notifications[item.key]
                                                        ? "left-6"
                                                        : "left-1"
                                                }`}
                                            />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </section>
            </div>
        </div>
    );
}

function Field({
    label,
    value,
    onChange,
    type = "text",
    placeholder,
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    type?: string;
    placeholder?: string;
}) {
    return (
        <div>
            <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                {label}
            </label>

            <input
                type={type}
                value={value}
                placeholder={placeholder}
                onChange={(e) => onChange(e.target.value)}
                className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#a17c45]"
            />
        </div>
    );
}

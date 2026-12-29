
"use client";

import { useState } from "react";
import {
    Store,
    User,
    Truck,
    Bell,
    ShieldCheck,
    Save,
    Mail,
    Phone,
    MapPin,
    Globe,
    CheckCircle2,
} from "lucide-react";

type Tab = "store" | "profile" | "shipping" | "notifications";

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState<Tab>("store");
    const [saved, setSaved] = useState(false);

    const [store, setStore] = useState({
        name: "NOORÉ",
        tagline: "The Art of Sacred Expression",
        email: "hello@nooreart.com",
        phone: "+92 300 1234567",
        address: "DHA Phase 6, Karachi, Pakistan",
        currency: "PKR",
        website: "https://nooreart.com",
    });

    const [profile, setProfile] = useState({
        name: "Administrator",
        email: "admin@noore.com",
        phone: "+92 300 1234567",
        role: "Store Manager",
    });

    const [shipping, setShipping] = useState({
        domesticFee: "250",
        freeShippingThreshold: "50000",
        domesticDays: "3-7 business days",
        internationalFee: "5000",
        internationalDays: "7-15 business days",
        processingDays: "1-3 business days",
    });

    const [notifications, setNotifications] = useState({
        newOrders: true,
        orderUpdates: true,
        lowStock: true,
        customerMessages: true,
        paymentUpdates: true,
    });

    const tabs = [
        { id: "store", label: "Store Information", icon: Store,},
        { id: "profile", label: "Admin Profile", icon: User },
        { id: "shipping", label: "Shipping", icon: Truck },
        { id: "notifications", label: "Notifications", icon: Bell },
    ] as const;

    const handleSave = () => {
        // Temporary frontend-only persistence.
        // Replace this with backend API integration later.
        const settings = {
            store,
            profile,
            shipping,
            notifications,
        };

        localStorage.setItem("noore-admin-settings", JSON.stringify(settings));

        setSaved(true);

        window.setTimeout(() => {
            setSaved(false);
        }, 3000);
    };

    const updateStore = (field: keyof typeof store, value: string) => {
        setStore((prev) => ({ ...prev, [field]: value }));
    };

    const updateProfile = (field: keyof typeof profile, value: string) => {
        setProfile((prev) => ({ ...prev, [field]: value }));
    };

    const updateShipping = (field: keyof typeof shipping, value: string) => {
        setShipping((prev) => ({ ...prev, [field]: value }));
    };

    const updateNotification = (
        field: keyof typeof notifications,
        value: boolean
    ) => {
        setNotifications((prev) => ({ ...prev, [field]: value }));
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
                        Manage your store preferences and administration details.
                    </p>
                </div>

                <button
                    onClick={handleSave}
                    className="cursor-pointer flex items-center justify-center gap-3 bg-[#171713] px-6 py-4 text-[10px] uppercase tracking-[0.2em] text-white transition hover:bg-[#c3a16b] hover:text-[#171713]"
                >
                    <Save size={16} />
                    Save Changes
                </button>
            </div>

            {/* SUCCESS MESSAGE */}
            {saved && (
                <div className="flex items-center gap-3 border border-green-200 bg-green-50 p-4 text-sm text-green-800">
                    <CheckCircle2 size={18} />
                    Settings saved successfully on this browser.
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
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex w-full items-center gap-3 px-3 py-4 text-left text-xs transition ${
                                        active
                                            ? "bg-[#171713] text-white"
                                            : "text-[#777064] hover:bg-[#f5f1e8]"
                                    }`}
                                >
                                    <Icon
                                        size={17}
                                        className={active ? "text-[#d5b77e]" : ""}
                                    />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </aside>

                {/* CONTENT */}
                <section className="min-w-0 border border-[#e5dfd3] bg-white p-5 sm:p-8">

                    {/* STORE INFORMATION */}
                    {activeTab === "store" && (
                        <div>
                            <div className="mb-8">
                                <h2 className="font-serif text-2xl text-[#171713]">
                                    Store Information
                                </h2>
                                <p className="mt-2 text-xs text-[#777064]">
                                    Basic information about your NOORÉ store.
                                </p>
                            </div>

                            <div className="grid gap-6 sm:grid-cols-2">

                                <Field
                                    label="Store Name"
                                    value={store.name}
                                    onChange={(v) => updateStore("name", v)}
                                />

                                <Field
                                    label="Store Tagline"
                                    value={store.tagline}
                                    onChange={(v) => updateStore("tagline", v)}
                                />

                                <Field
                                    label="Store Email"
                                    value={store.email}
                                    type="email"
                                    onChange={(v) => updateStore("email", v)}
                                />

                                <Field
                                    label="Contact Number"
                                    value={store.phone}
                                    onChange={(v) => updateStore("phone", v)}
                                />

                                <Field
                                    label="Website URL"
                                    value={store.website}
                                    onChange={(v) => updateStore("website", v)}
                                />

                                <div>
                                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                        Store Currency
                                    </label>
                                    <select
                                        value={store.currency}
                                        onChange={(e) => updateStore("currency", e.target.value)}
                                        className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                    >
                                        <option value="PKR">PKR — Pakistani Rupee</option>
                                        <option value="USD">USD — US Dollar</option>
                                        <option value="GBP">GBP — British Pound</option>
                                        <option value="EUR">EUR — Euro</option>
                                    </select>
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                                        Store Address
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={store.address}
                                        onChange={(e) => updateStore("address", e.target.value)}
                                        className="w-full resize-none border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none focus:border-[#a17c45]"
                                    />
                                </div>

                            </div>
                        </div>
                    )}

                    {/* ADMIN PROFILE */}
                    {activeTab === "profile" && (
                        <div>
                            <div className="mb-8">
                                <h2 className="font-serif text-2xl text-[#171713]">
                                    Admin Profile
                                </h2>
                                <p className="mt-2 text-xs text-[#777064]">
                                    Manage your administrator profile information.
                                </p>
                            </div>

                            <div className="mb-8 flex items-center gap-4 border border-[#e5dfd3] bg-[#faf8f3] p-5">
                                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#171713] font-serif text-2xl text-[#d5b77e]">
                                    {profile.name.charAt(0).toUpperCase()}
                                </div>

                                <div>
                                    <p className="font-serif text-xl text-[#171713]">
                                        {profile.name}
                                    </p>
                                    <p className="mt-1 text-xs text-[#777064]">
                                        {profile.role}
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-6 sm:grid-cols-2">
                                <Field
                                    label="Full Name"
                                    value={profile.name}
                                    onChange={(v) => updateProfile("name", v)}
                                />

                                <Field
                                    label="Email Address"
                                    type="email"
                                    value={profile.email}
                                    onChange={(v) => updateProfile("email", v)}
                                />

                                <Field
                                    label="Phone Number"
                                    value={profile.phone}
                                    onChange={(v) => updateProfile("phone", v)}
                                />

                                <Field
                                    label="Role"
                                    value={profile.role}
                                    onChange={(v) => updateProfile("role", v)}
                                />
                            </div>

                            <div className="mt-8 border-t border-[#e5dfd3] pt-6">
                                <div className="flex items-start gap-3">
                                    <ShieldCheck size={19} className="mt-1 text-[#a17c45]" />
                                    <div>
                                        <p className="text-sm text-[#171713]">
                                            Account Security
                                        </p>
                                        <p className="mt-1 text-xs leading-6 text-[#777064]">
                                            Password changes and account security will be
                                            managed through the backend authentication system.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* SHIPPING */}
                    {activeTab === "shipping" && (
                        <div>
                            <div className="mb-8">
                                <h2 className="font-serif text-2xl text-[#171713]">
                                    Shipping Configuration
                                </h2>
                                <p className="mt-2 text-xs text-[#777064]">
                                    Configure domestic and international shipping preferences.
                                </p>
                            </div>

                            <div className="space-y-8">

                                <div>
                                    <h3 className="mb-5 border-b border-[#e5dfd3] pb-3 text-xs uppercase tracking-[0.15em] text-[#a17c45]">
                                        Domestic Shipping — Pakistan
                                    </h3>

                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <Field
                                            label="Shipping Fee (PKR)"
                                            type="number"
                                            value={shipping.domesticFee}
                                            onChange={(v) => updateShipping("domesticFee", v)}
                                        />

                                        <Field
                                            label="Free Shipping Above (PKR)"
                                            type="number"
                                            value={shipping.freeShippingThreshold}
                                            onChange={(v) => updateShipping("freeShippingThreshold", v)}
                                        />

                                        <Field
                                            label="Estimated Delivery"
                                            value={shipping.domesticDays}
                                            onChange={(v) => updateShipping("domesticDays", v)}
                                        />

                                    </div>
                                </div>

                                <div>
                                    <h3 className="mb-5 border-b border-[#e5dfd3] pb-3 text-xs uppercase tracking-[0.15em] text-[#a17c45]">
                                        International Shipping
                                    </h3>

                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <Field
                                            label="Shipping Fee (PKR)"
                                            type="number"
                                            value={shipping.internationalFee}
                                            onChange={(v) => updateShipping("internationalFee", v)}
                                        />

                                        <Field
                                            label="Estimated Delivery"
                                            value={shipping.internationalDays}
                                            onChange={(v) => updateShipping("internationalDays", v)}
                                        />
                                    </div>
                                </div>

                                <div>
                                    <h3 className="mb-5 border-b border-[#e5dfd3] pb-3 text-xs uppercase tracking-[0.15em] text-[#a17c45]">
                                        Order Processing
                                    </h3>

                                    <div className="max-w-md">
                                        <Field
                                            label="Processing Time"
                                            value={shipping.processingDays}
                                            onChange={(v) => updateShipping("processingDays", v)}
                                        />
                                    </div>
                                </div>

                            </div>
                        </div>
                    )}

                    {/* NOTIFICATIONS */}
                    {activeTab === "notifications" && (
                        <div>
                            <div className="mb-8">
                                <h2 className="font-serif text-2xl text-[#171713]">
                                    Notification Preferences
                                </h2>
                                <p className="mt-2 text-xs text-[#777064]">
                                    Choose which store events you want to receive notifications for.
                                </p>
                            </div>

                            <div className="divide-y divide-[#eee9df]">
                                {[
                                    {
                                        key: "newOrders" as const,
                                        title: "New Orders",
                                        description: "Get notified when a customer places a new order.",
                                    },
                                    {
                                        key: "orderUpdates" as const,
                                        title: "Order Updates",
                                        description: "Receive notifications about order status changes.",
                                    },
                                    {
                                        key: "lowStock" as const,
                                        title: "Low Stock Alerts",
                                        description: "Get notified when product inventory is running low.",
                                    },
                                    {
                                        key: "customerMessages" as const,
                                        title: "Customer Messages",
                                        description: "Receive alerts when customers contact your store.",
                                    },
                                    {
                                        key: "paymentUpdates" as const,
                                        title: "Payment Updates",
                                        description: "Get notified about payment confirmations and failures.",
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
                                            aria-checked={notifications[item.key]}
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
}: {
    label: string;
    value: string;
    onChange: (value: string) => void;
    type?: string;
}) {
    return (
        <div>
            <label className="mb-2 block text-[10px] uppercase tracking-wider text-[#777064]">
                {label}
            </label>

            <input
                type={type}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full border border-[#d9d0bf] bg-white px-4 py-3 text-sm outline-none transition focus:border-[#a17c45]"
            />
        </div>
    );
}

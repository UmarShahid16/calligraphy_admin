import { LucideIcon } from "lucide-react";

interface StatCardProps {
    title: string;
    value: string;
    description: string;
    icon: LucideIcon;
}

export default function StatCard({
    title,
    value,
    description,
    icon: Icon,
}: StatCardProps) {
    return (
        <div className="border border-[#e5dfd3] bg-white p-6 transition hover:border-[#c3a16b]">

            <div className="flex items-center justify-between">
                <p className="text-xs uppercase tracking-wider text-[#777064]">
                    {title}
                </p>

                <div className="flex h-10 w-10 items-center justify-center bg-[#f5f1e8]">
                    <Icon size={19} className="text-[#a17c45]" />
                </div>
            </div>

            <h3 className="mt-5 font-serif text-3xl text-[#171713]">
                {value}
            </h3>

            <p className="mt-2 text-xs text-[#777064]">
                {description}
            </p>

        </div>
    );
}
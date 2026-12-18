import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: LucideIcon;
  accent?: "default" | "green" | "gray" | "cyan";
}

const ACCENT_CLASSES: Record<
  NonNullable<StatCardProps["accent"]>,
  { iconBg: string; iconText: string; valueText: string }
> = {
  default: {
    iconBg: "bg-blue-500/10 border-blue-500/20",
    iconText: "text-blue-400",
    valueText: "text-slate-100",
  },
  green: {
    iconBg: "bg-emerald-500/10 border-emerald-500/20",
    iconText: "text-emerald-400",
    valueText: "text-emerald-400",
  },
  gray: {
    iconBg: "bg-slate-500/10 border-slate-500/20",
    iconText: "text-slate-400",
    valueText: "text-slate-200",
  },
  cyan: {
    iconBg: "bg-cyan-500/10 border-cyan-500/20",
    iconText: "text-cyan-400",
    valueText: "text-cyan-300",
  },
};

export function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  accent = "default",
}: StatCardProps) {
  const styles = ACCENT_CLASSES[accent];

  return (
    <div className="rounded-xl border border-slate-800/80 bg-[#0d1424] p-5 shadow-sm">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {title}
          </p>
          <p className={`mt-2 text-2xl font-semibold ${styles.valueText}`}>
            {value}
          </p>
        </div>
        <div
          className={`flex h-10 w-10 items-center justify-center rounded-lg border ${styles.iconBg}`}
        >
          <Icon className={`h-5 w-5 ${styles.iconText}`} />
        </div>
      </div>
      <p className="mt-2 text-xs text-slate-500">{subtitle}</p>
    </div>
  );
}

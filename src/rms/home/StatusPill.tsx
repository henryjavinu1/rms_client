import type { ReactNode } from "react";

type Tone = "available" | "occupied" | "bill" | "reserved" | "cleaning" | "closed";

const toneClasses: Record<Tone, string> = {
  available: "bg-green-100 text-green-700",
  occupied: "bg-orange-100 text-orange-700",
  bill: "bg-amber-100 text-amber-700",
  reserved: "bg-blue-100 text-blue-700",
  cleaning: "bg-purple-100 text-purple-700",
  closed: "bg-gray-200 text-gray-600",
};

export function StatusPill({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${toneClasses[tone]}`}
    >
      {children}
    </span>
  );
}

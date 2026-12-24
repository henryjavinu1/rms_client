import { Card } from "@/rms/components/ui/Card";
import { StatusPill } from "./StatusPill";

const summary = [
  { label: "Disponible", count: 4, tone: "available" as const },
  { label: "Ocupada", count: 4, tone: "occupied" as const },
  { label: "Cuenta", count: 1, tone: "bill" as const },
  { label: "Reservada", count: 1, tone: "reserved" as const },
  { label: "Limpieza", count: 1, tone: "cleaning" as const },
];

const attention: {
  table: string;
  tone: "occupied" | "bill" | "reserved";
  status: string;
  detail: string;
}[] = [
  { table: "Mesa 4", tone: "bill", status: "Cuenta", detail: "6 pers. · Ana · 1 h 12 min · L 2,150.00" },
  { table: "Mesa 5", tone: "occupied", status: "Ocupada", detail: "4 pers. · Carlos · 45 min · L 1,600.00" },
  { table: "Mesa 2", tone: "occupied", status: "Ocupada", detail: "2 pers. · Carlos · 18 min · L 430.00" },
  { table: "Mesa 8", tone: "occupied", status: "Ocupada", detail: "3 pers. · Ana · 25 min · L 760.00" },
  { table: "Mesa 11", tone: "occupied", status: "Ocupada", detail: "2 pers. · Luis · 8 min · L 180.00" },
  { table: "Mesa 3", tone: "reserved", status: "Reservada", detail: "Fam. López · 19:30" },
];

export function TablesStatusCard() {
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-900">Salón</p>
        <span className="text-xs text-gray-500">12 mesas</span>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {summary.map((s) => (
          <StatusPill key={s.label} tone={s.tone}>
            {s.label} ({s.count})
          </StatusPill>
        ))}
      </div>

      <div className="space-y-2">
        {attention.map((row) => (
          <div
            key={row.table}
            className="flex items-center justify-between rounded-md border border-gray-100 px-3 py-2 text-sm"
          >
            <div>
              <span className="font-medium text-gray-900">{row.table}</span>{" "}
              <span className="text-gray-500">{row.detail}</span>
            </div>
            <StatusPill tone={row.tone}>{row.status}</StatusPill>
          </div>
        ))}
      </div>
    </Card>
  );
}

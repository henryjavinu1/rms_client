import { Card } from "@/rms/components/ui/Card";

type DayPoint = { label: string; value: number; display: string };

const days: DayPoint[] = [
  { label: "Lun", value: 14.2, display: "14.2k" },
  { label: "Mar", value: 12.8, display: "12.8k" },
  { label: "Mié", value: 15.6, display: "15.6k" },
  { label: "Jue", value: 16.9, display: "16.9k" },
  { label: "Vie", value: 24.1, display: "24.1k" },
  { label: "Sáb", value: 28.8, display: "28.8k" },
  { label: "Hoy", value: 18.4, display: "18.4k" },
];

const max = Math.max(...days.map((d) => d.value));

export function SalesChartCard() {
  return (
    <Card className="flex-1">
      <p className="mb-6 text-sm font-semibold text-gray-900">
        Ventas de los últimos 7 días
      </p>
      <div className="flex items-end justify-between gap-4">
        {days.map((day) => {
          const isToday = day.label === "Hoy";
          return (
            <div key={day.label} className="flex flex-1 flex-col items-center gap-2">
              <span className="text-xs text-gray-500">{day.display}</span>
              <div className="flex h-40 w-full items-end">
                <div
                  className={`w-full rounded-t-md ${
                    isToday ? "bg-brand-700" : "bg-brand-200"
                  }`}
                  style={{ height: `${(day.value / max) * 100}%` }}
                />
              </div>
              <span className="text-xs text-gray-500">{day.label}</span>
            </div>
          );
        })}
      </div>
    </Card>
  );
}

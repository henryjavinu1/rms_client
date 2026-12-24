import { Card } from "@/rms/components/ui/Card";

const delayed = [
  { item: "Lomo a la parrilla", origin: "Mesa 2", station: "Cocina caliente", time: "24 min" },
  { item: "Plato típico", origin: "Mesa 8", station: "Cocina caliente", time: "21 min" },
];

export function KitchenStatusCard() {
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-900">Cocina</p>
        <span className="text-xs text-gray-500">14 min promedio envío → listo</span>
      </div>

      <div className="mb-4 flex gap-4">
        <div>
          <p className="text-lg font-bold text-gray-900">6</p>
          <p className="text-xs text-gray-500">En curso</p>
        </div>
        <div>
          <p className="text-lg font-bold text-red-600">2</p>
          <p className="text-xs text-gray-500">Atrasadas (+20 min)</p>
        </div>
      </div>

      <div className="space-y-2">
        {delayed.map((d) => (
          <div
            key={`${d.origin}-${d.item}`}
            className="rounded-md border-l-4 border-red-500 bg-red-50 px-3 py-2 text-sm text-red-800"
          >
            <span className="font-semibold">{d.item}</span> · {d.origin} ·{" "}
            {d.station} · {d.time}
          </div>
        ))}
      </div>
    </Card>
  );
}

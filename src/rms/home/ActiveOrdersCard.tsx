import { Card } from "@/rms/components/ui/Card";

type StageTone = "pending" | "preparing" | "ready" | "delivered";

const stageClasses: Record<StageTone, string> = {
  pending: "bg-gray-100 text-gray-600",
  preparing: "bg-amber-100 text-amber-700",
  ready: "bg-green-100 text-green-700",
  delivered: "bg-blue-100 text-blue-700",
};

const stageLabel: Record<StageTone, string> = {
  pending: "Sin enviar",
  preparing: "En preparación",
  ready: "Listo para servir",
  delivered: "Entregado",
};

const orders: { origin: string; ref: string; time: string; stage: StageTone }[] = [
  { origin: "Mesa 5", ref: "Orden #128", time: "45 min", stage: "ready" },
  { origin: "Mesa 2", ref: "Orden #131", time: "18 min", stage: "preparing" },
  { origin: "Mesa 8", ref: "Orden #133", time: "25 min", stage: "preparing" },
  { origin: "Mesa 11", ref: "Orden #135", time: "8 min", stage: "pending" },
  { origin: "Para llevar", ref: "Orden #089", time: "6 min", stage: "preparing" },
  { origin: "Domicilio", ref: "Orden #044", time: "12 min", stage: "delivered" },
];

export function ActiveOrdersCard() {
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-900">Pedidos activos</p>
        <span className="text-xs text-gray-500">{orders.length} en curso</span>
      </div>

      <div className="space-y-2">
        {orders.map((o) => (
          <div
            key={o.ref}
            className="flex items-center justify-between rounded-md border border-gray-100 px-3 py-2 text-sm"
          >
            <div>
              <span className="font-medium text-gray-900">{o.origin}</span>{" "}
              <span className="text-gray-500">
                · {o.ref} · {o.time}
              </span>
            </div>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${stageClasses[o.stage]}`}>
              {stageLabel[o.stage]}
            </span>
          </div>
        ))}
      </div>
    </Card>
  );
}

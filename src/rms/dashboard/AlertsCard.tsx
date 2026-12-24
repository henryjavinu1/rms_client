import { Card } from "@/rms/components/ui/Card";

type AlertTone = "error" | "warning" | "success";

const toneClasses: Record<AlertTone, string> = {
  error: "border-red-500 bg-red-50 text-red-800",
  warning: "border-amber-400 bg-amber-50 text-amber-800",
  success: "border-green-400 bg-green-50 text-green-800",
};

const alerts: {
  tone: AlertTone;
  lead: string;
  rest: string;
  action?: string;
}[] = [
  {
    tone: "error",
    lead: "2 comandas atrasadas",
    rest: "en Cocina caliente (más de 20 min)",
    action: "Ver cocina",
  },
  {
    tone: "warning",
    lead: "3 insumos bajo mínimo:",
    rest: "Pan para hamburguesa, Carne molida, Lechuga",
    action: "Ver inventario",
  },
  {
    tone: "error",
    lead: "Caja 3 abierta desde ayer sin cierre",
    rest: "",
    action: "Cierre forzado",
  },
  {
    tone: "success",
    lead: "CAI de facturas:",
    rest: "quedan 1,388 correlativos (vence 30/06/2027)",
  },
];

export function AlertsCard() {
  return (
    <Card>
      <p className="mb-4 text-sm font-semibold text-gray-900">Alertas</p>
      <div className="space-y-2">
        {alerts.map((alert, i) => (
          <div
            key={i}
            className={`rounded-md border-l-4 px-4 py-3 text-sm ${toneClasses[alert.tone]}`}
          >
            <span className="font-semibold">{alert.lead}</span>{" "}
            {alert.rest}
            {alert.action ? (
              <>
                {" "}
                · <span className="font-semibold underline">{alert.action}</span>
              </>
            ) : null}
          </div>
        ))}
      </div>
    </Card>
  );
}

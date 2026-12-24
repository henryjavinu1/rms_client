import { Card } from "@/rms/components/ui/Card";

const pending = [
  { origin: "Mesa 4", detail: "Cuenta pedida · 1 h 12 min", amount: "L 2,150.00" },
  { origin: "Domicilio #044", detail: "Entregado · por liquidar", amount: "L 540.00" },
];

export function AccountsCard() {
  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <p className="text-sm font-semibold text-gray-900">Cuentas por cobrar</p>
        <span className="text-lg font-bold text-green-700">L 2,690.00</span>
      </div>

      <div className="space-y-2">
        {pending.map((p) => (
          <div
            key={p.origin}
            className="flex items-center justify-between rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm"
          >
            <div>
              <span className="font-medium text-gray-900">{p.origin}</span>{" "}
              <span className="text-gray-500">· {p.detail}</span>
            </div>
            <span className="font-semibold text-gray-900">{p.amount}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

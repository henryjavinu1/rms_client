import { Card } from "@/rms/components/ui/Card";

export function ClientsNowCard() {
  return (
    <Card>
      <p className="mb-3 text-sm font-semibold text-gray-900">Clientes</p>

      <div className="mb-4 flex gap-4">
        <div>
          <p className="text-lg font-bold text-gray-900">17</p>
          <p className="text-xs text-gray-500">En sala ahora</p>
        </div>
        <div>
          <p className="text-lg font-bold text-gray-900">64</p>
          <p className="text-xs text-gray-500">Atendidos hoy</p>
        </div>
      </div>

      <p className="mb-2 text-xs font-medium text-gray-500">Próximas reservas</p>
      <div className="rounded-md border border-gray-100 px-3 py-2 text-sm">
        <span className="font-medium text-gray-900">Fam. López</span>{" "}
        <span className="text-gray-500">· Mesa 3 · 19:30</span>
      </div>
    </Card>
  );
}

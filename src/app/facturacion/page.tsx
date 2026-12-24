import Link from "next/link";
import { AppShell } from "@/rms/app-shell/AppShell";
import { Card } from "@/rms/components/ui/Card";

export default function Page() {
  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Facturación</h1>
        <p className="mt-1 text-sm text-gray-500">Cobrar una orden y emitir factura</p>
      </div>

      <Card className="max-w-xl space-y-3">
        <p className="text-sm text-gray-700">
          El cobro (pago mixto + factura) se hace directamente desde la orden que se está
          cobrando, no desde esta pantalla:
        </p>
        <ul className="list-disc space-y-1 pl-5 text-sm text-gray-700">
          <li>
            <Link href="/mesas" className="font-medium text-brand-700 hover:underline">
              Mesas y pedidos
            </Link>{" "}
            — abrí la mesa con la cuenta y usá el botón "Cobrar".
          </li>
          <li>
            <Link href="/venta-rapida" className="font-medium text-brand-700 hover:underline">
              Venta rápida
            </Link>{" "}
            — para mostrador, el mismo flujo de cobro está integrado ahí.
          </li>
        </ul>
        <p className="text-sm text-gray-500">
          Para ver las ventas y facturas ya registradas, andá a{" "}
          <Link href="/reportes" className="font-medium text-brand-700 hover:underline">
            Reportes
          </Link>
          .
        </p>
      </Card>
    </AppShell>
  );
}

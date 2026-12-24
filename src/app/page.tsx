import { AppShell } from "@/rms/app-shell/AppShell";
import { Button } from "@/rms/components/ui/Button";
import { MetricCard } from "@/rms/dashboard/MetricCard";
import { SalesChartCard } from "@/rms/dashboard/SalesChartCard";
import { TopProductsCard } from "@/rms/dashboard/TopProductsCard";
import { AlertsCard } from "@/rms/dashboard/AlertsCard";

export default function Home() {
  return (
    <AppShell>
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Panel de control
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            Hoy · lunes 14 de diciembre · Sucursal Centro · se actualiza en
            tiempo real
          </p>
        </div>
        <Button>Ver reportes</Button>
      </div>

      <div className="mb-6 flex flex-col gap-4 lg:flex-row">
        <MetricCard
          label="Ventas de hoy"
          value="L 18,450.00"
          caption="+12% vs. lunes anterior"
          highlight
        />
        <MetricCard
          label="Órdenes"
          value="64"
          caption="Ticket promedio L 288.28"
        />
        <MetricCard
          label="Mesas ocupadas"
          value="5 / 12"
          caption="2 con cuenta pedida"
        />
        <MetricCard
          label="Domicilios en curso"
          value="3"
          caption="1 por liquidar"
        />
        <MetricCard
          label="Tiempo de cocina"
          value="14 min"
          caption="promedio envío → listo"
        />
      </div>

      <div className="mb-6 flex flex-col gap-4 lg:flex-row">
        <SalesChartCard />
        <TopProductsCard />
      </div>

      <AlertsCard />
    </AppShell>
  );
}

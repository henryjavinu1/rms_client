import Link from "next/link";
import { AppShell } from "@/rms/app-shell/AppShell";
import { TablesStatusCard } from "@/rms/home/TablesStatusCard";
import { ActiveOrdersCard } from "@/rms/home/ActiveOrdersCard";
import { KitchenStatusCard } from "@/rms/home/KitchenStatusCard";
import { ClientsNowCard } from "@/rms/home/ClientsNowCard";
import { AccountsCard } from "@/rms/home/AccountsCard";
import { AlertsCard } from "@/rms/dashboard/AlertsCard";

export default function Home() {
  return (
    <AppShell>
      <div className="mb-6 flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Inicio</h1>
          <p className="mt-1 text-sm text-gray-500">
            Hoy · lunes 14 de diciembre · Sucursal Centro · se actualiza en
            tiempo real
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/venta-rapida"
            className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Venta rápida
          </Link>
          <Link
            href="/mesas"
            className="rounded-md border border-brand-600 bg-brand-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-brand-700"
          >
            + Abrir mesa
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <TablesStatusCard />
        <ActiveOrdersCard />
        <KitchenStatusCard />
        <ClientsNowCard />
        <div className="lg:col-span-2">
          <AccountsCard />
        </div>
      </div>

      <div className="mt-4">
        <AlertsCard />
      </div>
    </AppShell>
  );
}

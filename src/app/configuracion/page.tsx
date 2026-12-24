"use client";

import { useState } from "react";
import { AppShell } from "@/rms/app-shell/AppShell";
import { CompanyTaxProfileTab } from "@/rms/configuracion/CompanyTaxProfileTab";
import { FiscalAuthorizationsTab } from "@/rms/configuracion/FiscalAuthorizationsTab";
import { OperationSettingsTab } from "@/rms/configuracion/OperationSettingsTab";
import { PaymentMethodsTab } from "@/rms/configuracion/PaymentMethodsTab";
import { PrintersTab } from "@/rms/configuracion/PrintersTab";
import { StationsTab } from "@/rms/configuracion/StationsTab";
import { TaxRatesTab } from "@/rms/configuracion/TaxRatesTab";

type Tab =
  | "impresoras"
  | "estaciones"
  | "operativa"
  | "perfil-fiscal"
  | "tasas"
  | "metodos-pago"
  | "autorizaciones";

const TABS: { key: Tab; label: string }[] = [
  { key: "impresoras", label: "Impresoras" },
  { key: "estaciones", label: "Estaciones" },
  { key: "operativa", label: "Config. operativa" },
  { key: "perfil-fiscal", label: "Perfil fiscal" },
  { key: "tasas", label: "Tasas de impuesto" },
  { key: "metodos-pago", label: "Métodos de pago" },
  { key: "autorizaciones", label: "Autorizaciones fiscales (CAI)" },
];

export default function Page() {
  const [tab, setTab] = useState<Tab>("impresoras");

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Configuración</h1>
        <p className="mt-1 text-sm text-gray-500">
          Impresoras, estaciones, configuración operativa y fiscal de la sucursal
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-6 border-b border-gray-200">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`-mb-px border-b-2 px-1 pb-2 text-sm font-medium ${
              tab === t.key
                ? "border-brand-600 text-brand-700"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "impresoras" ? <PrintersTab /> : null}
      {tab === "estaciones" ? <StationsTab /> : null}
      {tab === "operativa" ? <OperationSettingsTab /> : null}
      {tab === "perfil-fiscal" ? <CompanyTaxProfileTab /> : null}
      {tab === "tasas" ? <TaxRatesTab /> : null}
      {tab === "metodos-pago" ? <PaymentMethodsTab /> : null}
      {tab === "autorizaciones" ? <FiscalAuthorizationsTab /> : null}
    </AppShell>
  );
}

"use client";

import { useState } from "react";
import { AppShell } from "@/rms/app-shell/AppShell";
import { FacturasTab } from "@/rms/reportes/FacturasTab";
import { VentasTab } from "@/rms/reportes/VentasTab";

type Tab = "ventas" | "facturas";

const TABS: { key: Tab; label: string }[] = [
  { key: "ventas", label: "Ventas" },
  { key: "facturas", label: "Facturas" },
];

export default function Page() {
  const [tab, setTab] = useState<Tab>("ventas");

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Reportes</h1>
        <p className="mt-1 text-sm text-gray-500">Ventas y facturas emitidas</p>
      </div>

      <div className="mb-6 flex gap-6 border-b border-gray-200">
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

      {tab === "ventas" ? <VentasTab /> : null}
      {tab === "facturas" ? <FacturasTab /> : null}
    </AppShell>
  );
}

"use client";

import { useState } from "react";
import { AppShell } from "@/rms/app-shell/AppShell";
import { OrdenesCompraTab } from "@/rms/compras/OrdenesCompraTab";
import { ProveedoresTab } from "@/rms/compras/ProveedoresTab";

type Tab = "proveedores" | "ordenes";

const TABS: { key: Tab; label: string }[] = [
  { key: "proveedores", label: "Proveedores" },
  { key: "ordenes", label: "Órdenes de compra" },
];

export default function Page() {
  const [tab, setTab] = useState<Tab>("proveedores");

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Compras</h1>
        <p className="mt-1 text-sm text-gray-500">Proveedores, órdenes de compra y recepciones</p>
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

      {tab === "proveedores" ? <ProveedoresTab /> : null}
      {tab === "ordenes" ? <OrdenesCompraTab /> : null}
    </AppShell>
  );
}

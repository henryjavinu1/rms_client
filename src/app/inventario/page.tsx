"use client";

import { useState } from "react";
import { AppShell } from "@/rms/app-shell/AppShell";
import { AlmacenesTab } from "@/rms/inventario/AlmacenesTab";
import { ExistenciasTab } from "@/rms/inventario/ExistenciasTab";
import { MovimientosTab } from "@/rms/inventario/MovimientosTab";
import { TomaFisicaTab } from "@/rms/inventario/TomaFisicaTab";

type Tab = "existencias" | "movimientos" | "toma-fisica" | "almacenes";

const TABS: { key: Tab; label: string }[] = [
  { key: "existencias", label: "Existencias" },
  { key: "movimientos", label: "Movimientos" },
  { key: "toma-fisica", label: "Toma física" },
  { key: "almacenes", label: "Almacenes y catálogo" },
];

export default function Page() {
  const [tab, setTab] = useState<Tab>("existencias");

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Inventario</h1>
        <p className="mt-1 text-sm text-gray-500">Existencias, movimientos y tomas físicas</p>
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

      {tab === "existencias" ? <ExistenciasTab /> : null}
      {tab === "movimientos" ? <MovimientosTab /> : null}
      {tab === "toma-fisica" ? <TomaFisicaTab /> : null}
      {tab === "almacenes" ? <AlmacenesTab /> : null}
    </AppShell>
  );
}

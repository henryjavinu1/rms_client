"use client";

import { useState } from "react";
import { AppShell } from "@/rms/app-shell/AppShell";
import { CategoriesTab } from "@/rms/menu/CategoriesTab";
import { ModifierGroupsTab } from "@/rms/menu/ModifierGroupsTab";
import { ProductsTab } from "@/rms/menu/ProductsTab";

type Tab = "categorias" | "productos" | "modificadores";

export default function MenuPage() {
  const [tab, setTab] = useState<Tab>("productos");

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Menú</h1>
        <p className="mt-1 text-sm text-gray-500">Categorías, productos y modificadores</p>
      </div>

      <div className="mb-6 flex gap-6 border-b border-gray-200">
        {(
          [
            { key: "productos", label: "Productos" },
            { key: "categorias", label: "Categorías" },
            { key: "modificadores", label: "Modificadores" },
          ] as const
        ).map((t) => (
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

      {tab === "productos" ? (
        <ProductsTab />
      ) : tab === "categorias" ? (
        <CategoriesTab />
      ) : (
        <ModifierGroupsTab />
      )}
    </AppShell>
  );
}

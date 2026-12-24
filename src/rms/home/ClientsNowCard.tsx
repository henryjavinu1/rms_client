"use client";

import { useEffect, useState } from "react";
import { Card } from "@/rms/components/ui/Card";
import { searchCustomers } from "@/rms/clientes/clientes.service";
import type { CustomerRow } from "@/rms/clientes/clientes.types";

export function ClientsNowCard() {
  const [customers, setCustomers] = useState<CustomerRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await searchCustomers("");
        if (active) setCustomers(data);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "No se pudieron cargar los clientes.");
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const total = Number(customers[0]?.total_count ?? customers.length);
  const recent = customers.slice(0, 5);

  return (
    <Card>
      <p className="mb-3 text-sm font-semibold text-gray-900">Clientes</p>

      {loading ? (
        <p className="text-sm text-gray-500">Cargando…</p>
      ) : error ? (
        <p className="text-sm text-red-600">No se pudo cargar: {error}</p>
      ) : (
        <>
          <div className="mb-4 flex gap-4">
            <div>
              <p className="text-lg font-bold text-gray-900">{total}</p>
              <p className="text-xs text-gray-500">Clientes registrados</p>
            </div>
          </div>

          <p className="mb-2 text-xs font-medium text-gray-500">Registrados recientemente</p>
          {recent.length === 0 ? (
            <p className="text-sm text-gray-500">No hay clientes registrados.</p>
          ) : (
            <div className="space-y-2">
              {recent.map((c) => (
                <div
                  key={c.id_customer}
                  className="rounded-md border border-gray-100 px-3 py-2 text-sm"
                >
                  <span className="font-medium text-gray-900">{c.full_name}</span>{" "}
                  <span className="text-gray-500">· {c.phone}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </Card>
  );
}

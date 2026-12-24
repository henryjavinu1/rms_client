"use client";

import { useState, type FormEvent } from "react";
import { AppShell } from "@/rms/app-shell/AppShell";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { createCustomer, searchCustomers } from "@/rms/clientes/clientes.service";
import type { CustomerRow } from "@/rms/clientes/clientes.types";

export default function ClientesPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<CustomerRow[]>([]);
  const [searching, setSearching] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [firstSurname, setFirstSurname] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSearch(e?: FormEvent) {
    e?.preventDefault();
    setSearching(true);
    setError(null);
    try {
      setResults(await searchCustomers(query.trim()));
      setSearched(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo buscar.");
    } finally {
      setSearching(false);
    }
  }

  async function handleCreate(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const result = await createCustomer({
        firstName: firstName.trim(),
        firstSurname: firstSurname.trim(),
        phone: phone.trim(),
        address: address.trim(),
        email: email.trim(),
      });
      setNotice(`Cliente ${result.o_code} creado.`);
      setFirstName("");
      setFirstSurname("");
      setPhone("");
      setAddress("");
      setEmail("");
      setShowForm(false);
      await handleSearch();
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo crear el cliente.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
        <p className="mt-1 text-sm text-gray-500">
          Búsqueda y alta mínima — desbloquea pedidos a domicilio
        </p>
      </div>

      <div className="mb-4 flex items-center justify-between">
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nombre…"
            className="w-64 rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <Button type="submit" disabled={searching}>
            Buscar
          </Button>
        </form>
        <Button
          onClick={() => setShowForm((v) => !v)}
          className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700"
        >
          + Nuevo cliente
        </Button>
      </div>

      {notice ? (
        <p className="mb-4 rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">{notice}</p>
      ) : null}

      {showForm ? (
        <Card className="mb-4 max-w-lg">
          <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 md:grid-cols-2">
            <input
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Nombre"
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <input
              required
              value={firstSurname}
              onChange={(e) => setFirstSurname(e.target.value)}
              placeholder="Apellido"
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="Teléfono"
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <input
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Correo"
              className="rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <input
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="Dirección"
              className="rounded-md border border-gray-300 px-3 py-2 text-sm md:col-span-2"
            />
            <p className="text-xs text-gray-400 md:col-span-2">
              El correo es obligatorio por un bug de la API (columna NOT NULL sin default pese a
              ser opcional en la validación).
            </p>
            {error ? <p className="text-sm text-red-700 md:col-span-2">{error}</p> : null}
            <div className="md:col-span-2">
              <Button
                type="submit"
                disabled={busy}
                className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {busy ? "Creando…" : "Crear cliente"}
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <Card className="p-0">
        {!searched ? (
          <p className="p-4 text-sm text-gray-500">Buscá por nombre para ver resultados.</p>
        ) : error ? (
          <p className="p-4 text-sm text-red-700">{error}</p>
        ) : results.length === 0 ? (
          <p className="p-4 text-sm text-gray-500">Sin resultados.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200 text-left text-xs uppercase text-gray-500">
                <th className="px-4 py-3">Nombre</th>
                <th className="px-4 py-3">Teléfono</th>
                <th className="px-4 py-3">Correo</th>
                <th className="px-4 py-3">Estado</th>
              </tr>
            </thead>
            <tbody>
              {results.map((c) => (
                <tr key={c.id_customer} className="border-b border-gray-100 last:border-0">
                  <td className="px-4 py-3 font-medium text-gray-900">{c.full_name}</td>
                  <td className="px-4 py-3 text-gray-700">{c.phone}</td>
                  <td className="px-4 py-3 text-gray-500">{c.email ?? "—"}</td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        c.active_status
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {c.active_status ? "Activo" : "Inactivo"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </Card>
    </AppShell>
  );
}

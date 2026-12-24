"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { AppShell } from "@/rms/app-shell/AppShell";
import { useAuthStore } from "@/rms/auth/auth.store";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { createArea, fetchAreas } from "@/rms/tables/areas.service";
import type { AreaRow } from "@/rms/tables/areas.types";
import {
  fetchActiveSession,
  fetchCashRegisters,
  openCashRegisterSession,
} from "@/rms/cashier/cashRegisters.service";
import type { CashRegisterRow } from "@/rms/cashier/cashRegisters.types";
import { CustomerPicker } from "@/rms/clientes/CustomerPicker";
import { ACTIVE_BRANCH_ID } from "@/rms/tables/constants";
import { createOrder } from "@/rms/tables/orders.service";
import { OrderPanel } from "@/rms/tables/OrderPanel";
import { TableStatusPill } from "@/rms/tables/TableStatusPill";
import { createTable, fetchTablesFloor } from "@/rms/tables/tables.service";
import type { TableFloorRow, TableStatus } from "@/rms/tables/tables.types";

const STATUS_ORDER: TableStatus[] = [
  "DISPONIBLE",
  "OCUPADA",
  "RESERVADA",
  "LIMPIEZA",
  "FUERA_DE_SERVICIO",
];
const STATUS_LABELS: Record<TableStatus, string> = {
  DISPONIBLE: "Disponible",
  OCUPADA: "Ocupada",
  RESERVADA: "Reservada",
  LIMPIEZA: "Limpieza",
  FUERA_DE_SERVICIO: "Fuera de servicio",
};
const STATUS_DOTS: Record<TableStatus, string> = {
  DISPONIBLE: "bg-green-500",
  OCUPADA: "bg-orange-500",
  RESERVADA: "bg-blue-500",
  LIMPIEZA: "bg-purple-500",
  FUERA_DE_SERVICIO: "bg-gray-400",
};

type View = "planta" | "lista" | "llevar";

export default function MesasPage() {
  const user = useAuthStore((s) => s.user);

  const [areas, setAreas] = useState<AreaRow[]>([]);
  const [tables, setTables] = useState<TableFloorRow[]>([]);
  const [activeAreaId, setActiveAreaId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [cashRegisters, setCashRegisters] = useState<CashRegisterRow[]>([]);
  const [idCashRegisterSession, setIdCashRegisterSession] = useState<string | null>(null);
  const [showOpenCaja, setShowOpenCaja] = useState(false);
  const [openingAmount, setOpeningAmount] = useState(500);
  const [openingCaja, setOpeningCaja] = useState(false);
  const [cajaError, setCajaError] = useState<string | null>(null);

  const [selectedTable, setSelectedTable] = useState<TableFloorRow | null>(null);

  const [newAreaName, setNewAreaName] = useState("");
  const [creatingArea, setCreatingArea] = useState(false);
  const [areaError, setAreaError] = useState<string | null>(null);

  const [showNewTable, setShowNewTable] = useState(false);
  const [tableNumber, setTableNumber] = useState(1);
  const [tableCapacity, setTableCapacity] = useState(4);
  const [creatingTable, setCreatingTable] = useState(false);
  const [tableError, setTableError] = useState<string | null>(null);

  const [view, setView] = useState<View>("planta");
  const [viewNotice, setViewNotice] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const [showOpenMesa, setShowOpenMesa] = useState(false);
  const [openMesaTableId, setOpenMesaTableId] = useState("");
  const [openMesaGuests, setOpenMesaGuests] = useState(2);
  const [openMesaBusy, setOpenMesaBusy] = useState(false);
  const [openMesaError, setOpenMesaError] = useState<string | null>(null);

  const [showParaLlevar, setShowParaLlevar] = useState(false);
  const [llevarCustomerName, setLlevarCustomerName] = useState("");
  const [llevarBusy, setLlevarBusy] = useState(false);
  const [llevarError, setLlevarError] = useState<string | null>(null);
  const [llevarNotice, setLlevarNotice] = useState<string | null>(null);

  const [showDomicilio, setShowDomicilio] = useState(false);
  const [domicilioBusy, setDomicilioBusy] = useState(false);
  const [domicilioError, setDomicilioError] = useState<string | null>(null);
  const [domicilioNotice, setDomicilioNotice] = useState<string | null>(null);

  const hasOpenSession = cashRegisters.some((r) => r.has_open_session);

  async function loadFloor(): Promise<TableFloorRow[]> {
    setLoading(true);
    setError(null);
    try {
      const [areasData, tablesData, registersData] = await Promise.all([
        fetchAreas(ACTIVE_BRANCH_ID),
        fetchTablesFloor(ACTIVE_BRANCH_ID),
        fetchCashRegisters(ACTIVE_BRANCH_ID),
      ]);
      setAreas(areasData);
      setTables(tablesData);
      setCashRegisters(registersData);
      setActiveAreaId((prev) => prev ?? areasData[0]?.id_area ?? null);

      const openRegister = registersData.find((r) => r.has_open_session);
      if (openRegister) {
        const session = await fetchActiveSession(openRegister.id_cash_register);
        setIdCashRegisterSession(session?.id_cash_register_session ?? null);
      } else {
        setIdCashRegisterSession(null);
      }

      return tablesData;
    } catch (err) {
      setError(err instanceof Error ? err.message : "No se pudo cargar el salón.");
      return [];
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadFloor();
  }, []);

  async function handleCreateArea(e: FormEvent) {
    e.preventDefault();
    setCreatingArea(true);
    setAreaError(null);
    try {
      await createArea({
        idBranch: ACTIVE_BRANCH_ID,
        name: newAreaName.trim(),
        displayOrder: areas.length,
      });
      setNewAreaName("");
      await loadFloor();
    } catch (err) {
      setAreaError(err instanceof Error ? err.message : "No se pudo crear el área.");
    } finally {
      setCreatingArea(false);
    }
  }

  async function handleCreateTable(e: FormEvent) {
    e.preventDefault();
    if (!activeAreaId) return;
    setCreatingTable(true);
    setTableError(null);
    try {
      await createTable({
        idBranch: ACTIVE_BRANCH_ID,
        idArea: activeAreaId,
        number: tableNumber,
        capacity: tableCapacity,
      });
      setShowNewTable(false);
      await loadFloor();
    } catch (err) {
      setTableError(err instanceof Error ? err.message : "No se pudo crear la mesa.");
    } finally {
      setCreatingTable(false);
    }
  }

  async function handleOpenCaja(e: FormEvent) {
    e.preventDefault();
    const register = cashRegisters[0];
    if (!register) return;
    setOpeningCaja(true);
    setCajaError(null);
    try {
      await openCashRegisterSession({
        idCashRegister: register.id_cash_register,
        openingAmount,
      });
      setShowOpenCaja(false);
      await loadFloor();
    } catch (err) {
      setCajaError(err instanceof Error ? err.message : "No se pudo abrir la caja.");
    } finally {
      setOpeningCaja(false);
    }
  }

  const availableTables = tables.filter((t) => t.status === "DISPONIBLE");

  async function handleOpenMesaShortcut(e: FormEvent) {
    e.preventDefault();
    if (!openMesaTableId) return;
    setOpenMesaBusy(true);
    setOpenMesaError(null);
    try {
      await createOrder({
        idBranch: ACTIVE_BRANCH_ID,
        orderType: "MESA",
        idTable: openMesaTableId,
        idWaiter: user?.id_user,
        guests: openMesaGuests,
      });
      setShowOpenMesa(false);
      const freshTables = await loadFloor();
      const opened = freshTables.find((t) => t.id_table === openMesaTableId) ?? null;
      setSelectedTable(opened);
    } catch (err) {
      setOpenMesaError(err instanceof Error ? err.message : "No se pudo abrir la mesa.");
    } finally {
      setOpenMesaBusy(false);
    }
  }

  async function handleCreateParaLlevar(e: FormEvent) {
    e.preventDefault();
    setLlevarBusy(true);
    setLlevarError(null);
    setLlevarNotice(null);
    try {
      await createOrder({
        idBranch: ACTIVE_BRANCH_ID,
        orderType: "LLEVAR",
        idWaiter: user?.id_user,
      });
      setLlevarNotice(
        `Pedido para llevar (${llevarCustomerName || "sin nombre"}) creado. La vista "Llevar y domicilio" para gestionarlo todavía no está implementada.`,
      );
      setLlevarCustomerName("");
      setShowParaLlevar(false);
    } catch (err) {
      setLlevarError(err instanceof Error ? err.message : "No se pudo crear el pedido.");
    } finally {
      setLlevarBusy(false);
    }
  }

  async function handlePickDomicilioCustomer(customer: { id_customer: string; label: string }) {
    setDomicilioBusy(true);
    setDomicilioError(null);
    try {
      await createOrder({
        idBranch: ACTIVE_BRANCH_ID,
        orderType: "DOMICILIO",
        idWaiter: user?.id_user,
        idCustomer: customer.id_customer,
      });
      setDomicilioNotice(
        `Pedido a domicilio para ${customer.label} creado. El tablero de despacho todavía no está implementado.`,
      );
      setShowDomicilio(false);
    } catch (err) {
      setDomicilioError(err instanceof Error ? err.message : "No se pudo crear el pedido.");
    } finally {
      setDomicilioBusy(false);
    }
  }

  const tablesInArea = tables.filter((t) => t.id_area === activeAreaId);
  const visibleTables = useMemo(() => {
    if (!search.trim()) return tablesInArea;
    const q = search.trim().toLowerCase();
    return tablesInArea.filter(
      (t) => t.number.toString().includes(q) || (t.name ?? "").toLowerCase().includes(q),
    );
  }, [tablesInArea, search]);

  const statusCounts = STATUS_ORDER.map((status) => ({
    status,
    count: tables.filter((t) => t.status === status).length,
  }));

  function handleInertView(v: View, label: string) {
    setView(v);
    setViewNotice(`Vista "${label}" no implementada todavía.`);
  }

  return (
    <AppShell>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Mesas y Pedidos</h1>
          <p className="mt-1 text-sm text-gray-500">Estado del salón en vivo</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar mesa u orden..."
            className="rounded-md border border-gray-300 px-3 py-2 text-sm"
          />
          <Button
            type="button"
            onClick={() => setShowParaLlevar((v) => !v)}
            disabled={!hasOpenSession}
            title={!hasOpenSession ? "Necesita una caja abierta" : undefined}
            className="disabled:opacity-50"
          >
            Para llevar
          </Button>
          <Button
            type="button"
            onClick={() => setShowDomicilio((v) => !v)}
            disabled={!hasOpenSession}
            title={!hasOpenSession ? "Necesita una caja abierta" : undefined}
            className="disabled:opacity-50"
          >
            Domicilio
          </Button>
          <Button
            type="button"
            onClick={() => setShowOpenMesa((v) => !v)}
            disabled={!hasOpenSession || availableTables.length === 0}
            title={!hasOpenSession ? "Necesita una caja abierta" : undefined}
            className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-50"
          >
            + Abrir mesa
          </Button>
        </div>
      </div>

      {!loading && cashRegisters.length > 0 && !hasOpenSession ? (
        <Card className="mb-4 border-amber-300 bg-amber-50">
          <p className="mb-2 text-sm font-medium text-amber-900">
            No hay sesión de caja abierta — no se pueden crear órdenes nuevas hasta abrir una.
          </p>
          {showOpenCaja ? (
            <form onSubmit={handleOpenCaja} className="flex items-center gap-2">
              <span className="text-sm text-gray-700">{cashRegisters[0]?.name}</span>
              <input
                type="number"
                min={0}
                value={openingAmount}
                onChange={(e) => setOpeningAmount(Number(e.target.value))}
                className="w-28 rounded-md border border-gray-300 px-2 py-1 text-sm"
              />
              <Button
                type="submit"
                disabled={openingCaja}
                className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700"
              >
                {openingCaja ? "Abriendo…" : "Confirmar"}
              </Button>
            </form>
          ) : (
            <Button
              type="button"
              onClick={() => setShowOpenCaja(true)}
              className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700"
            >
              Abrir caja
            </Button>
          )}
          {cajaError ? <p className="mt-2 text-sm text-red-700">{cajaError}</p> : null}
        </Card>
      ) : null}

      {showOpenMesa ? (
        <Card className="mb-4 max-w-md">
          <form onSubmit={handleOpenMesaShortcut} className="flex items-center gap-2">
            <select
              required
              value={openMesaTableId}
              onChange={(e) => setOpenMesaTableId(e.target.value)}
              className="flex-1 rounded-md border border-gray-300 px-2 py-1.5 text-sm"
            >
              <option value="">Mesa…</option>
              {availableTables.map((t) => (
                <option key={t.id_table} value={t.id_table}>
                  Mesa {t.number}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              value={openMesaGuests}
              onChange={(e) => setOpenMesaGuests(Math.max(1, Number(e.target.value)))}
              className="w-20 rounded-md border border-gray-300 px-2 py-1.5 text-sm"
            />
            <Button
              type="submit"
              disabled={openMesaBusy}
              className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700"
            >
              Abrir
            </Button>
          </form>
          {openMesaError ? <p className="mt-2 text-sm text-red-700">{openMesaError}</p> : null}
        </Card>
      ) : null}

      {showParaLlevar ? (
        <Card className="mb-4 max-w-md">
          <form onSubmit={handleCreateParaLlevar} className="flex items-center gap-2">
            <input
              value={llevarCustomerName}
              onChange={(e) => setLlevarCustomerName(e.target.value)}
              placeholder="Nombre del cliente (opcional)"
              className="flex-1 rounded-md border border-gray-300 px-2 py-1.5 text-sm"
            />
            <Button
              type="submit"
              disabled={llevarBusy}
              className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700"
            >
              Crear pedido
            </Button>
          </form>
          {llevarError ? <p className="mt-2 text-sm text-red-700">{llevarError}</p> : null}
        </Card>
      ) : null}
      {llevarNotice ? (
        <p className="mb-4 rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">
          {llevarNotice}
        </p>
      ) : null}

      {showDomicilio ? (
        <Card className="mb-4 max-w-md">
          <CustomerPicker
            onPick={handlePickDomicilioCustomer}
            onCancel={() => setShowDomicilio(false)}
          />
          {domicilioBusy ? <p className="mt-2 text-sm text-gray-500">Creando pedido…</p> : null}
          {domicilioError ? (
            <p className="mt-2 text-sm text-red-700">{domicilioError}</p>
          ) : null}
        </Card>
      ) : null}
      {domicilioNotice ? (
        <p className="mb-4 rounded-md bg-green-50 px-3 py-2 text-sm text-green-800">
          {domicilioNotice}
        </p>
      ) : null}

      <div className="mb-4 flex gap-1 border-b border-gray-200">
        {(
          [
            { key: "planta", label: "Vista en planta" },
            { key: "lista", label: "Vista en lista" },
            { key: "llevar", label: "Llevar y domicilio (0)" },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            onClick={() =>
              t.key === "planta" ? setView("planta") : handleInertView(t.key, t.label)
            }
            className={`-mb-px border-b-2 px-2 pb-2 text-sm font-medium ${
              view === t.key
                ? "border-brand-600 text-brand-700"
                : "border-transparent text-gray-500 hover:text-gray-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {viewNotice ? <p className="mb-4 text-xs text-gray-400">{viewNotice}</p> : null}

      {loading ? (
        <p className="text-sm text-gray-500">Cargando…</p>
      ) : error ? (
        <p className="text-sm text-red-700">{error}</p>
      ) : areas.length === 0 ? (
        <Card className="max-w-md">
          <p className="mb-3 text-sm text-gray-700">
            Todavía no hay áreas configuradas para esta sucursal. Creá la primera para empezar a
            agregar mesas.
          </p>
          <form onSubmit={handleCreateArea} className="flex gap-2">
            <input
              required
              value={newAreaName}
              onChange={(e) => setNewAreaName(e.target.value)}
              placeholder="Nombre del área, ej. Salón"
              className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
            />
            <Button
              type="submit"
              disabled={creatingArea}
              className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60"
            >
              {creatingArea ? "Creando…" : "+ Nueva área"}
            </Button>
          </form>
          {areaError ? <p className="mt-2 text-sm text-red-700">{areaError}</p> : null}
        </Card>
      ) : (
        <div className="flex gap-6">
          <div className="flex-1">
            {areas.length > 1 ? (
              <div className="mb-3 flex gap-2">
                {areas.map((area) => (
                  <button
                    key={area.id_area}
                    onClick={() => setActiveAreaId(area.id_area)}
                    className={`rounded-full px-3 py-1 text-sm font-medium ${
                      activeAreaId === area.id_area
                        ? "bg-brand-600 text-white"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {area.name}
                  </button>
                ))}
              </div>
            ) : null}

            <div className="mb-3 flex flex-wrap items-center gap-3 text-xs text-gray-600">
              {statusCounts.map(({ status, count }) => (
                <span key={status} className="flex items-center gap-1">
                  <span className={`h-2 w-2 rounded-full ${STATUS_DOTS[status]}`} />
                  {STATUS_LABELS[status]} ({count})
                </span>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {visibleTables.map((table) => (
                <button
                  key={table.id_table}
                  onClick={() => setSelectedTable(table)}
                  className={`rounded-lg border p-3 text-left hover:border-brand-400 ${
                    selectedTable?.id_table === table.id_table
                      ? "border-brand-600 ring-1 ring-brand-600"
                      : "border-gray-200"
                  }`}
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="font-semibold text-gray-900">Mesa {table.number}</span>
                    <TableStatusPill status={table.status} />
                  </div>
                  <p className="text-xs text-gray-500">{table.capacity} personas</p>
                  {table.id_order ? (
                    <p className="text-xs text-gray-500">
                      {table.guests ?? "—"} comensales
                      {table.total != null ? ` · L ${Number(table.total).toFixed(2)}` : ""}
                    </p>
                  ) : null}
                </button>
              ))}

              <div className="rounded-lg border border-dashed border-gray-300 p-3">
                {showNewTable ? (
                  <form onSubmit={handleCreateTable} className="space-y-2">
                    <input
                      type="number"
                      min={1}
                      value={tableNumber}
                      onChange={(e) => setTableNumber(Number(e.target.value))}
                      placeholder="Número"
                      className="w-full rounded-md border border-gray-300 px-2 py-1 text-sm"
                    />
                    <input
                      type="number"
                      min={1}
                      value={tableCapacity}
                      onChange={(e) => setTableCapacity(Number(e.target.value))}
                      placeholder="Capacidad"
                      className="w-full rounded-md border border-gray-300 px-2 py-1 text-sm"
                    />
                    {tableError ? <p className="text-xs text-red-700">{tableError}</p> : null}
                    <div className="flex gap-1">
                      <Button
                        type="submit"
                        disabled={creatingTable}
                        className="border-brand-600 bg-brand-600 text-xs text-white hover:bg-brand-700"
                      >
                        Crear
                      </Button>
                      <Button
                        type="button"
                        onClick={() => setShowNewTable(false)}
                        className="text-xs"
                      >
                        Cancelar
                      </Button>
                    </div>
                  </form>
                ) : (
                  <button
                    onClick={() => setShowNewTable(true)}
                    className="flex h-full w-full items-center justify-center text-sm text-gray-400 hover:text-brand-600"
                  >
                    + Nueva mesa
                  </button>
                )}
              </div>
            </div>
          </div>

          {selectedTable ? (
            <div className="w-80 shrink-0">
              <OrderPanel
                table={selectedTable}
                otherTables={tables.filter((t) => t.id_table !== selectedTable.id_table)}
                idCashRegisterSession={idCashRegisterSession}
                onClose={() => setSelectedTable(null)}
                onFloorChanged={loadFloor}
              />
            </div>
          ) : null}
        </div>
      )}
    </AppShell>
  );
}

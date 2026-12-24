"use client";

import { useEffect, useState } from "react";
import { AppShell } from "@/rms/app-shell/AppShell";
import { RolesTab } from "@/rms/users/RolesTab";
import { fetchRoles } from "@/rms/users/roles.service";
import type { RoleRow } from "@/rms/users/roles.types";
import { UsersTab } from "@/rms/users/UsersTab";

type Tab = "usuarios" | "roles";

export default function UsuariosPage() {
  const [tab, setTab] = useState<Tab>("usuarios");

  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [rolesError, setRolesError] = useState<string | null>(null);

  async function loadRoles() {
    setRolesLoading(true);
    setRolesError(null);
    try {
      setRoles(await fetchRoles());
    } catch (err) {
      setRolesError(err instanceof Error ? err.message : "No se pudieron cargar los roles.");
    } finally {
      setRolesLoading(false);
    }
  }

  useEffect(() => {
    loadRoles();
  }, []);

  return (
    <AppShell>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Usuarios y roles</h1>
        <p className="mt-1 text-sm text-gray-500">Gestión de usuarios, roles y permisos</p>
      </div>

      <div className="mb-6 flex gap-6 border-b border-gray-200">
        {(
          [
            { key: "usuarios", label: "Usuarios" },
            { key: "roles", label: "Roles y permisos" },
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

      {tab === "usuarios" ? (
        <UsersTab roles={roles} />
      ) : (
        <RolesTab
          roles={roles}
          loading={rolesLoading}
          error={rolesError}
          onRoleCreated={loadRoles}
        />
      )}
    </AppShell>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { login } from "@/rms/auth/auth.service";
import { useAuthStore } from "@/rms/auth/auth.store";

export default function LoginPage() {
  const router = useRouter();
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const token = useAuthStore((s) => s.token);
  const setSession = useAuthStore((s) => s.setSession);

  const [nickName, setNickName] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (hasHydrated && token) {
      router.replace("/");
    }
  }, [hasHydrated, token, router]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const result = await login(nickName, password);
      setSession(result.token, result.user);
      router.replace("/");
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Usuario o contraseña incorrectos.";
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 flex-col justify-between bg-brand-800 p-10 text-white lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-sm font-bold text-brand-800">
            RMS
          </div>
          <p className="text-lg font-bold">[NOMBRE DEL RESTAURANTE]</p>
        </div>

        <div>
          <h2 className="text-4xl font-bold leading-tight">
            Mesas, cocina, caja y facturación en un solo lugar.
          </h2>
          <p className="mt-4 text-brand-100">
            Sistema de gestión integral para restaurantes · CODEXAH
          </p>
        </div>

        <p className="text-sm text-brand-200">Sucursal Centro · Choluteca</p>
      </div>

      <div className="flex w-full items-center justify-center bg-gray-50 p-8 lg:w-1/2">
        <form onSubmit={handleSubmit} className="w-full max-w-sm">
          <h1 className="text-2xl font-bold text-gray-900">Iniciar sesión</h1>
          <p className="mt-1 text-sm text-gray-500">
            Use su usuario asignado por el administrador
          </p>

          <label className="mt-6 block text-sm font-medium text-gray-700">
            Usuario
          </label>
          <input
            value={nickName}
            onChange={(e) => setNickName(e.target.value)}
            autoComplete="username"
            required
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
          />

          <label className="mt-4 block text-sm font-medium text-gray-700">
            Contraseña
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
            className="mt-1 w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
          />

          <div className="mt-3 flex items-center justify-between text-sm">
            <label className="flex items-center gap-2 text-gray-700">
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                className="rounded border-gray-300"
              />
              Recordarme
            </label>
            <a href="#" className="font-medium text-brand-700 hover:underline">
              ¿Olvidó su contraseña?
            </a>
          </div>

          {error ? (
            <p className="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="mt-4 w-full rounded-md bg-brand-600 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {loading ? "Ingresando…" : "Ingresar"}
          </button>

          <p className="mt-4 rounded-md bg-gray-100 px-3 py-2 text-xs text-gray-500">
            Después de 5 intentos fallidos el usuario queda BLOQUEADO. En el
            primer ingreso se pide cambiar la contraseña.
          </p>
        </form>
      </div>
    </div>
  );
}

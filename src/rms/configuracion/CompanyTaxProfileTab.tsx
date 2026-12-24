"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Button } from "@/rms/components/ui/Button";
import { Card } from "@/rms/components/ui/Card";
import { fetchCompanyTaxProfile, updateCompanyTaxProfile } from "./configuracion.service";

export function CompanyTaxProfileTab() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [exists, setExists] = useState(false);

  const [legalName, setLegalName] = useState("");
  const [rtn, setRtn] = useState("");
  const [commercialName, setCommercialName] = useState("");
  const [fiscalAddress, setFiscalAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [mobilePhone, setMobilePhone] = useState("");
  const [email, setEmail] = useState("");
  const [emailSecondary, setEmailSecondary] = useState("");

  useEffect(() => {
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const profile = await fetchCompanyTaxProfile();
        if (profile) {
          setExists(true);
          setLegalName(profile.legal_name);
          setRtn(profile.rtn);
          setCommercialName(profile.commercial_name ?? "");
          setFiscalAddress(profile.fiscal_address ?? "");
          setPhone(profile.phone ?? "");
          setMobilePhone(profile.mobile_phone ?? "");
          setEmail(profile.email ?? "");
          setEmailSecondary(profile.email_secondary ?? "");
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : "No se pudo cargar el perfil fiscal.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    setSaved(false);
    try {
      await updateCompanyTaxProfile({
        legalName: legalName.trim(),
        rtn: rtn.trim(),
        commercialName: commercialName.trim() || undefined,
        fiscalAddress: fiscalAddress.trim() || undefined,
        phone: phone.trim() || undefined,
        mobilePhone: mobilePhone.trim() || undefined,
        email: email.trim() || undefined,
        emailSecondary: emailSecondary.trim() || undefined,
      });
      setExists(true);
      setSaved(true);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "No se pudo guardar el perfil fiscal.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p className="text-sm text-gray-500">Cargando…</p>;
  if (error) return <p className="text-sm text-red-700">{error}</p>;

  return (
    <Card>
      {!exists ? (
        <p className="mb-3 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
          La empresa aún no tiene un perfil fiscal registrado. Complete al menos razón social y
          RTN para crearlo.
        </p>
      ) : null}
      <form onSubmit={handleSave} className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className="block text-xs font-medium text-gray-700">Razón social</label>
          <input
            required
            value={legalName}
            onChange={(e) => setLegalName(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700">RTN</label>
          <input
            required
            value={rtn}
            onChange={(e) => setRtn(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700">Nombre comercial</label>
          <input
            value={commercialName}
            onChange={(e) => setCommercialName(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700">Dirección fiscal</label>
          <input
            value={fiscalAddress}
            onChange={(e) => setFiscalAddress(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700">Teléfono</label>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700">Celular</label>
          <input
            value={mobilePhone}
            onChange={(e) => setMobilePhone(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700">Correo</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700">Correo secundario</label>
          <input
            type="email"
            value={emailSecondary}
            onChange={(e) => setEmailSecondary(e.target.value)}
            className="mt-1 w-full rounded-md border border-gray-300 px-2 py-1.5 text-sm"
          />
        </div>

        {saveError ? <p className="text-sm text-red-700 md:col-span-2">{saveError}</p> : null}
        {saved ? <p className="text-sm text-green-700 md:col-span-2">Perfil guardado.</p> : null}

        <Button
          type="submit"
          disabled={saving}
          className="border-brand-600 bg-brand-600 text-white hover:bg-brand-700 disabled:opacity-60 md:col-span-2"
        >
          {saving ? "Guardando…" : "Guardar perfil fiscal"}
        </Button>
      </form>
    </Card>
  );
}

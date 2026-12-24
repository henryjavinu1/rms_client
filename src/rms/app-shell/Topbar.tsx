export function Topbar() {
  return (
    <header className="flex items-center justify-between border-b border-gray-200 bg-white px-6 py-3">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-600 text-sm font-bold text-white">
          RMS
        </div>
        <div>
          <p className="text-sm font-semibold text-gray-900">
            [NOMBRE DEL RESTAURANTE]
          </p>
          <p className="text-xs text-gray-500">Sucursal Centro</p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <span className="flex items-center gap-1.5 rounded-full bg-brand-100 px-3 py-1 text-xs font-medium text-brand-700">
          <span className="h-1.5 w-1.5 rounded-full bg-brand-600" />
          Caja 1 abierta
        </span>
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700">
            MR
          </div>
          <div>
            <p className="text-sm font-medium text-gray-900">María Reyes</p>
            <p className="text-xs text-gray-500">Cajera</p>
          </div>
        </div>
      </div>
    </header>
  );
}

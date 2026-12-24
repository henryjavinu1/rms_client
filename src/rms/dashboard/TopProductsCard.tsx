import { Card } from "@/rms/components/ui/Card";

const products = [
  { rank: 1, name: "Hamburguesa clásica", units: "42 u.", total: "L 7,560" },
  { rank: 2, name: "Baleada especial", units: "38 u.", total: "L 1,710" },
  { rank: 3, name: "Plato típico", units: "21 u.", total: "L 8,400" },
  { rank: 4, name: "Refresco en lata", units: "64 u.", total: "L 1,600" },
  { rank: 5, name: "Pollo a la plancha", units: "17 u.", total: "L 4,080" },
];

export function TopProductsCard() {
  return (
    <Card className="w-full lg:w-80">
      <p className="mb-4 text-sm font-semibold text-gray-900">
        Más vendidos hoy
      </p>
      <ul className="space-y-3">
        {products.map((p) => (
          <li key={p.rank} className="flex items-center gap-3">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gray-100 text-xs font-semibold text-gray-700">
              {p.rank}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm text-gray-900">{p.name}</p>
              <p className="text-xs text-gray-500">{p.units}</p>
            </div>
            <span className="text-sm font-semibold text-gray-900">
              {p.total}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

import { Card } from "./Card";

export function ComingSoon({ title }: { title: string }) {
  return (
    <Card className="flex flex-col items-center justify-center gap-1 py-16 text-center">
      <p className="text-lg font-semibold text-gray-900">{title}</p>
      <p className="text-sm text-gray-500">Módulo en construcción.</p>
    </Card>
  );
}

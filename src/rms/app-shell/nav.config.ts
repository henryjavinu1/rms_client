import {
  Home,
  Utensils,
  Zap,
  Bell,
  List,
  Package,
  ShoppingCart,
  CreditCard,
  FileText,
  Users,
  BarChart3,
  Shield,
  Settings,
  type LucideIcon,
} from "lucide-react";

export type NavItem = {
  key: string;
  label: string;
  icon: LucideIcon;
  badge?: number;
};

export const navItems: NavItem[] = [
  { key: "inicio", label: "Inicio", icon: Home },
  { key: "mesas", label: "Mesas y pedidos", icon: Utensils },
  { key: "venta-rapida", label: "Venta rápida", icon: Zap },
  { key: "cocina", label: "Cocina", icon: Bell, badge: 3 },
  { key: "menu", label: "Menú", icon: List },
  { key: "inventario", label: "Inventario", icon: Package, badge: 2 },
  { key: "compras", label: "Compras", icon: ShoppingCart },
  { key: "caja", label: "Caja", icon: CreditCard },
  { key: "facturacion", label: "Facturación", icon: FileText },
  { key: "clientes", label: "Clientes", icon: Users },
  { key: "reportes", label: "Reportes", icon: BarChart3 },
  { key: "usuarios", label: "Usuarios", icon: Shield },
  { key: "configuracion", label: "Configuración", icon: Settings },
];

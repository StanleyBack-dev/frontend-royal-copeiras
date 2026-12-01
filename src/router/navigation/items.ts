import {
  Briefcase,
  Calculator,
  CalendarDays,
  Contact,
  CreditCard,
  FileSignature,
  FolderOpen,
  Handshake,
  LayoutDashboard,
  Layers,
  Link2,
  Package,
  ScrollText,
  ClipboardList,
  Target,
  UserRound,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type { ActiveView } from "../../types/views";
import { routePaths } from "./paths";

export interface NavigationItem {
  id: ActiveView;
  label: string;
  href: string;
  icon: LucideIcon;
}

export interface NavigationSection {
  id: string;
  label: string;
  icon: LucideIcon;
  items: NavigationItem[];
}

export type NavigationEntry = NavigationItem | NavigationSection;

const item = (
  id: ActiveView,
  label: string,
  icon: LucideIcon,
): NavigationItem => ({ id, label, icon, href: routePaths[id] });

/** The sidebar: pages by area, following the path of a sale. */
export const mainNavigation: NavigationEntry[] = [
  item("dashboard", "Painel", LayoutDashboard),
  {
    id: "sales",
    label: "Comercial",
    icon: Handshake,
    items: [
      item("publicIntake", "Links de orçamento", Link2),
      item("leads", "Leads", Target),
      item("budgets", "Orçamentos", Calculator),
      item("clients", "Clientes", Contact),
    ],
  },
  {
    id: "documents",
    label: "Contratos",
    icon: FolderOpen,
    items: [
      item("contracts", "Contratos", ScrollText),
      item("signatures", "Assinaturas", FileSignature),
    ],
  },
  item("events", "Eventos", CalendarDays),
  item("payments", "Pagamentos", CreditCard),
  {
    id: "records",
    label: "Cadastros",
    icon: ClipboardList,
    items: [
      item("employees", "Funcionários", Briefcase),
      item("positions", "Cargos", Layers),
      item("supplies", "Materiais", Package),
    ],
  },
];

/** The account card, at the foot of the sidebar. */
export const accountNavigation: NavigationItem[] = [
  item("profile", "Perfil da empresa", UserRound),
  item("users", "Usuários", UsersRound),
];

/**
 * Candidates to the phone's bottom bar, most used first: the first ones the
 * person can open become the tabs.
 */
export const tabNavigation: NavigationItem[] = [
  item("leads", "Leads", Target),
  item("budgets", "Orçamentos", Calculator),
  item("contracts", "Contratos", ScrollText),
  item("payments", "Pagamentos", CreditCard),
  item("events", "Eventos", CalendarDays),
  item("dashboard", "Painel", LayoutDashboard),
  item("profile", "Perfil", UserRound),
];

export function isNavigationSection(
  entry: NavigationEntry,
): entry is NavigationSection {
  return "items" in entry;
}

/**
 * What the person can open: a section left without pages goes away, and one
 * left with a single page becomes that page.
 */
export function getVisibleNavigation(
  entries: NavigationEntry[],
  canOpen: (view: ActiveView) => boolean,
): NavigationEntry[] {
  return entries.flatMap((entry): NavigationEntry[] => {
    if (!isNavigationSection(entry)) {
      return canOpen(entry.id) ? [entry] : [];
    }

    const items = entry.items.filter((child) => canOpen(child.id));
    if (items.length === 0) return [];
    return items.length === 1 ? items : [{ ...entry, items }];
  });
}

export function flattenNavigation(entries: NavigationEntry[]) {
  return entries.flatMap((entry) =>
    isNavigationSection(entry) ? entry.items : [entry],
  );
}

import { NAV_ITEMS } from "@/content/site";

/** Rótulo del botón del menú móvil según la ruta actual. */
export function currentPageLabel(pathname: string): string {
  if (pathname === "/") return "Home";
  const item = NAV_ITEMS.find((nav) => isNavActive(pathname, nav.href));
  return item?.label ?? "Menu";
}

/** La sección del menú está activa en su página y en sus páginas internas. */
export function isNavActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** La sección del menú está activa en su página y en sus páginas internas. */
export function isNavActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

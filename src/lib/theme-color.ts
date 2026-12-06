/**
 * Color de la ventana del navegador por tema: el mismo fondo que la página (bg-white / dark:bg-black).
 * iOS lo usa en la zona que aparece al estirar la página hacia abajo para recargar.
 */
export const THEME_COLORS = { light: "#ffffff", dark: "#000000" } as const;

export function themeColor(resolvedTheme: string | undefined): string {
  return resolvedTheme === "dark" ? THEME_COLORS.dark : THEME_COLORS.light;
}

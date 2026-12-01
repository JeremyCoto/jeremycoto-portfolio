import type { ReactNode } from "react";

import { FloatingNav } from "@/components/floating-nav/floating-nav";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header/header";
import { PageTransition } from "@/components/page-transition";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-svh w-full flex-col overflow-x-clip">
      <Header />
      <main className="flex-auto">
        <PageTransition>{children}</PageTransition>
      </main>
      <Footer />
      {/* Deja el pie de página libre sobre la barra flotante. */}
      <div aria-hidden="true" className="h-10 flex-none" />
      <FloatingNav />
    </div>
  );
}

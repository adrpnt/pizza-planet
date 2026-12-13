import type { ReactNode } from "react";

import { Starfield } from "@/components/brand/Starfield";

import { AppHeader } from "./AppHeader";

interface AppShellProps {
  children: ReactNode;
}

// Base frame for the app's pages: space background, header and a centered
// content column. Full-screen flows (such as /login) live outside it.
export function AppShell({ children }: AppShellProps) {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden">
      <div className="pointer-events-none fixed inset-0" aria-hidden="true">
        {/* white stars only make sense on the dark theme */}
        <Starfield count={80} className="hidden opacity-60 dark:block" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_0%,rgba(76,201,240,0.12),transparent_55%)]" />
      </div>

      <div className="relative z-10 flex flex-1 flex-col">
        <AppHeader />
        <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-12">
          {children}
        </main>
      </div>
    </div>
  );
}

import { Suspense, type ReactNode } from "react";
import { AdminShell } from "@/components/admin/shell";

/** Every signed-in admin screen: the menu around the page, and the sign-in check. */
export default function PanelLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}
